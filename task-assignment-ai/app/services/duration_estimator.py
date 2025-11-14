# app/services/duration_estimator.py
from datetime import date, timedelta
from typing import List, Dict, Optional
import logging
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity

from app.db.database import db_manager
from app.services.llm_analyzer import llm_analyzer
from app.services.embedding_service import embedding_service
from app.models.project_estimation import (
    DurationEstimation, DeadlineAlert, ComplexityAnalysis,
    FeatureAnalysis, SimilarProjectReference, AlertLevel,
    ComplexityLevel, ProjectEstimationResponse
)

logger = logging.getLogger(__name__)

class DurationEstimator:
    """Estimateur de durée de projet avec IA sémantique — robuste au schéma 'projects' sans dates."""

    def estimate_project(
            self,
            project_name: str,
            description: str,
            planned_start_date: date,
            planned_end_date: date,
            team_size: int,
            project_id: int = None
    ) -> ProjectEstimationResponse:
        logger.info(f"Début estimation pour '{project_name}'")
        try:
            analysis = llm_analyzer.analyze_description(description) or {}

            complexity_analysis = self._build_complexity_analysis(analysis)
            duration_estimation = self._estimate_duration(analysis, team_size, planned_start_date)

            similar_projects: List[SimilarProjectReference] = []
            try:
                emb = analysis.get("embedding", None)
                if emb is not None:
                    similar_projects = self._find_similar_projects_semantic(
                        description, np.asarray(emb), project_id
                    )
            except Exception as e:
                logger.info(f"Similarité ignorée: {e}")

            if similar_projects:
                duration_estimation = self._adjust_with_history(duration_estimation, similar_projects)
                avg_sim = float(np.mean([p.similarity_score for p in similar_projects]))
                if avg_sim > 0.7:
                    duration_estimation.confidence_score = min(duration_estimation.confidence_score + 0.1, 0.95)

            deadline_alert = self._check_deadline_feasibility(
                planned_start_date, planned_end_date, duration_estimation, team_size
            )
            detailed_breakdown = self._create_detailed_breakdown(analysis)
            summary = self._generate_summary(project_name, duration_estimation, deadline_alert)

            return ProjectEstimationResponse(
                project_name=project_name,
                analysis_date=date.today(),
                complexity_analysis=complexity_analysis,
                duration_estimation=duration_estimation,
                deadline_alert=deadline_alert,
                similar_projects=similar_projects,
                summary=summary,
                detailed_breakdown=detailed_breakdown,
            )

        except Exception as e:
            logger.error(f"Erreur lors de l'estimation: {e}")
            return self._get_fallback_estimation(project_name, description, planned_start_date, planned_end_date, team_size)

    # ---------- Fallback ----------
    def _get_fallback_estimation(self, project_name, description, start_date, end_date, team_size):
        base_days = max(30, len(description or "") // 10)
        estimated_days = max(1, base_days // max(1, team_size))

        return ProjectEstimationResponse(
            project_name=project_name,
            analysis_date=date.today(),
            complexity_analysis=ComplexityAnalysis(
                total_features=0,
                complexity_score=50,
                complexity_level=ComplexityLevel.MODERATE,
                technologies=[],
                integrations=[],
                estimated_workload_hours=estimated_days * 8,
                features_breakdown=[]
            ),
            duration_estimation=DurationEstimation(
                estimated_duration_days=estimated_days,
                min_duration_days=int(estimated_days * 0.7),
                max_duration_days=int(estimated_days * 1.3),
                estimated_end_date=start_date + timedelta(days=estimated_days),
                confidence_score=0.5,
                methodology="Estimation de secours (analyse basique)"
            ),
            deadline_alert=DeadlineAlert(
                alert_level=AlertLevel.REASONABLE,
                message="Estimation basique - analyse IA non disponible",
                should_alert=False,
                planned_duration_days=(end_date - start_date).days,
                estimated_duration_days=estimated_days,
                deviation_percentage=0,
                recommendations=["Vérifier manuellement l'estimation"]
            ),
            similar_projects=[],
            summary=f"Estimation basique: {estimated_days} jours",
            detailed_breakdown={"development": estimated_days}
        )

    # ---------- Complexité ----------
    def _build_complexity_analysis(self, analysis: Dict) -> ComplexityAnalysis:
        complexity_score = float(analysis.get("complexity_score", 50))

        if complexity_score < 30: level = ComplexityLevel.SIMPLE
        elif complexity_score < 60: level = ComplexityLevel.MODERATE
        elif complexity_score < 80: level = ComplexityLevel.COMPLEX
        else: level = ComplexityLevel.VERY_COMPLEX

        features_breakdown: List[FeatureAnalysis] = []
        for f in (analysis.get("features") or []):
            cx = str(f.get("complexity", "MODERATE")).upper()
            if cx == "LOW": cx_lvl = ComplexityLevel.SIMPLE
            elif cx == "HIGH": cx_lvl = ComplexityLevel.COMPLEX
            else: cx_lvl = ComplexityLevel.MODERATE

            try:
                days = int(f.get("estimated_days", 5))
            except Exception:
                days = 5
            days = max(1, days)

            try:
                conf = float(f.get("confidence", 0.75))
            except Exception:
                conf = 0.75

            features_breakdown.append(
                FeatureAnalysis(
                    feature_name=f.get("name", "Feature"),
                    estimated_days=days,
                    complexity=cx_lvl,
                    confidence=conf
                )
            )

        base_days_in = analysis.get("estimated_base_days")
        if base_days_in is None or base_days_in == 0:
            base_days_in = max(30, sum(f.estimated_days for f in features_breakdown) or 30)
        estimated_hours = int(base_days_in * 8)

        return ComplexityAnalysis(
            total_features=len(features_breakdown),
            complexity_score=round(complexity_score, 1),
            complexity_level=level,
            technologies=analysis.get("technologies", []),
            integrations=analysis.get("integrations", []),
            estimated_workload_hours=estimated_hours,
            features_breakdown=features_breakdown
        )

    # ---------- Durée ----------
    def _estimate_duration(self, analysis: Dict, team_size: int, start_date: date) -> DurationEstimation:
        base_days_calc = analysis.get("estimated_base_days")
        if base_days_calc is None or base_days_calc == 0:
            base_days_calc = max(30, sum(int(f.get("estimated_days", 0)) for f in analysis.get("features", [])) or 30)
        try:
            base_days = int(base_days_calc)
        except Exception:
            base_days = 30

        if team_size <= 0: team_size = 1
        if team_size == 1: eff = 1.0
        elif team_size <= 3: eff = 0.85
        elif team_size <= 5: eff = 0.75
        elif team_size <= 8: eff = 0.65
        else: eff = 0.55

        adjusted_days = base_days / (team_size * eff)
        estimated_days = max(1, int(adjusted_days))
        min_days = max(1, int(adjusted_days * 0.85))
        max_days = max(min_days + 1, int(adjusted_days * 1.15))
        estimated_end_date = start_date + timedelta(days=estimated_days)

        try:
            sem_conf = float(analysis.get("semantic_confidence", 0))
        except Exception:
            sem_conf = 0.0
        confidence = 0.85 if sem_conf > 0.7 else 0.75

        return DurationEstimation(
            estimated_duration_days=estimated_days,
            min_duration_days=min_days,
            max_duration_days=max_days,
            estimated_end_date=estimated_end_date,
            confidence_score=confidence,
            methodology=f"Analyse {analysis.get('analysis_method', 'semantic_heavy')} avec IA sémantique"
        )

    # ---------- Similarité projets ----------
    def _find_similar_projects_semantic(
            self,
            description: str,
            embedding: np.ndarray,
            current_project_id: int = None
    ) -> List[SimilarProjectReference]:
        """
        Dérive start/end depuis tasks.created_at et tasks.deadline|due_date.
        Pas d’hypothèse sur des colonnes 'projects.start_date/end_date'.
        """
        query = """
            SELECT
                p.id,
                p.name,
                p.description,
                MIN(t.created_at)                              AS start_date,
                MAX(COALESCE(t.deadline, t.due_date))          AS end_date,
                COALESCE(DATEDIFF(
                    MAX(COALESCE(t.deadline, t.due_date)),
                    MIN(t.created_at)
                ), 0)                                          AS actual_duration,
                (
                    SELECT COUNT(DISTINCT ptm.member_id)
                    FROM project_teams pt
                    JOIN project_team_members ptm ON pt.id = ptm.team_id
                    WHERE pt.project_id = p.id
                )                                              AS team_size
            FROM projects p
            JOIN tasks t ON t.project_id = p.id
            WHERE
                p.description IS NOT NULL
                AND LENGTH(p.description) > 20
                AND (%s IS NULL OR p.id != %s)
            GROUP BY p.id, p.name, p.description
            HAVING start_date IS NOT NULL AND end_date IS NOT NULL
            ORDER BY end_date DESC
            LIMIT 100
        """
        try:
            rows = db_manager.execute_query('project', query, (current_project_id, current_project_id))
            if not rows:
                return []

            past_embeddings = []
            past_rows = []
            for r in rows:
                desc = r["description"]
                if not desc or len(desc) <= 10:
                    continue
                try:
                    emb = embedding_service.embed(desc)
                    past_embeddings.append(np.asarray(emb))
                    past_rows.append(r)
                except Exception as e:
                    logger.warning(f"Embedding projet {r.get('id')} KO: {e}")

            if not past_embeddings:
                return []

            past_mat = np.vstack(past_embeddings)
            cur = embedding.reshape(1, -1)
            sims = cosine_similarity(cur, past_mat)[0]

            idxs = np.argsort(sims)[::-1][:10]
            out: List[SimilarProjectReference] = []
            for i in idxs:
                score = float(sims[i])
                if score < 0.3:
                    continue
                row = past_rows[i]
                planned = 90  # valeur neutre si pas d'historique de planning
                actual = int(row["actual_duration"] or 0)
                deviation = ((actual - planned) / planned * 100) if planned > 0 else 0.0

                out.append(SimilarProjectReference(
                    project_id=row["id"],
                    project_name=row["name"],
                    similarity_score=round(score, 2),
                    planned_duration_days=planned,
                    actual_duration_days=actual,
                    deviation_percentage=round(deviation, 1),
                    team_size=int(row["team_size"] or 1)
                ))
            return out
        except Exception as e:
            logger.info(f"Recherche sémantique ignorée: {e}")
            return []

    # ---------- Ajustement par historique ----------
    def _adjust_with_history(self, est: DurationEstimation, refs: List[SimilarProjectReference]) -> DurationEstimation:
        if not refs:
            return est
        avg_actual = np.mean([r.actual_duration_days for r in refs if r.actual_duration_days is not None] or [est.estimated_duration_days])
        if avg_actual > est.estimated_duration_days:
            delta = int((avg_actual - est.estimated_duration_days) * 0.4)
            est.max_duration_days = max(est.max_duration_days, est.estimated_duration_days + delta)
        return est

    # ---------- Deadline ----------
    def _check_deadline_feasibility(
            self,
            planned_start: date,
            planned_end: date,
            estimation: DurationEstimation,
            team_size: int
    ) -> DeadlineAlert:
        planned_duration = max(0, (planned_end - planned_start).days)
        estimated_duration = estimation.estimated_duration_days
        deviation_pct = ((estimated_duration - planned_duration) / planned_duration * 100) if planned_duration > 0 else 100.0

        if deviation_pct < -20:
            alert_level = AlertLevel.OVERESTIMATED
            message = f"Deadline très confortable: {abs(deviation_pct):.0f}% de marge."
            should_alert = False
            recs = ["Profiter de la marge pour améliorer la qualité", "Ajouter des features si souhaité"]
        elif deviation_pct < 15:
            alert_level = AlertLevel.REASONABLE
            message = f"Deadline réaliste. Écart {deviation_pct:.0f}%."
            should_alert = False
            recs = ["Suivi régulier", "Prévoir 10-15% de marge"]
        elif deviation_pct < 50:
            alert_level = AlertLevel.WARNING
            message = f"Deadline serrée: {deviation_pct:.0f}% au-dessus de l'estimation."
            should_alert = True
            recs = [f"Augmenter l'équipe à {team_size + 1}-{team_size + 2}",
                    "Prioriser les features critiques", "Réduire le scope de 15-20%"]
        else:
            alert_level = AlertLevel.CRITICAL
            message = f"Deadline irréaliste: {deviation_pct:.0f}% de sous-estimation."
            should_alert = True
            recs = [f"Renégocier la deadline: min {estimation.min_duration_days} jours",
                    "Réduire fortement le scope", "Augmenter l'équipe", "Planifier en phases"]

        return DeadlineAlert(
            alert_level=alert_level,
            message=message,
            should_alert=should_alert,
            planned_duration_days=planned_duration,
            estimated_duration_days=estimated_duration,
            deviation_percentage=round(deviation_pct, 1),
            recommendations=recs
        )

    # ---------- Breakdown ----------
    def _create_detailed_breakdown(self, analysis: Dict) -> Dict[str, int]:
        breakdown = dict(analysis.get("tech_breakdown", {}))
        feature_days = sum(int(f.get("estimated_days", 0)) for f in analysis.get("features", []))
        if feature_days > 0:
            breakdown["features"] = feature_days
        total_days = max(1, sum(breakdown.values()) or 1)
        breakdown["tests_qa"] = int(total_days * 0.2)
        breakdown["deployment_devops"] = int(total_days * 0.1)
        breakdown["documentation"] = int(total_days * 0.1)
        return breakdown

    # ---------- Summary ----------
    def _generate_summary(self, project_name: str, estimation: DurationEstimation, alert: DeadlineAlert) -> str:
        summary = (
            f"Projet '{project_name}': "
            f"Estimation IA {estimation.estimated_duration_days} j "
            f"({estimation.min_duration_days}-{estimation.max_duration_days}). "
        )
        if alert.alert_level == AlertLevel.CRITICAL:
            summary += f"ALERTE CRITIQUE: Deadline {abs(alert.deviation_percentage):.0f}% trop optimiste."
        elif alert.alert_level == AlertLevel.WARNING:
            summary += f"Attention: Deadline serrée ({alert.deviation_percentage:+.0f}%)."
        else:
            summary += "Deadline réaliste."
        return summary

duration_estimator = DurationEstimator()
