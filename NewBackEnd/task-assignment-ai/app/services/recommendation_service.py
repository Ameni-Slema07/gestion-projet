# app/services/recommendation_service.py
from typing import List, Dict, Set, Optional, Tuple
from datetime import date, timedelta
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
import math, logging

from app.db.database import db_manager
from app.services.embedding_service import embedding_service
from app.utils.cache_manager import cache_manager

logger = logging.getLogger(__name__)

class RecommendationService:
    """Recommandation membres basée UAE-Large-V1 + charge + dispo."""

    def build_member_embeddings(self, force: bool = False) -> Dict[str, np.ndarray]:
        if not cache_manager.needs_refresh(force):
            cached = cache_manager.get()
            if cached:
                logger.info(f"📦 Utilisation du cache: {len(cached)} membres")
                return cached

        logger.info("🔄 Reconstruction des embeddings membres...")
        embeddings: Dict[str, np.ndarray] = {}

        try:
            users = {row['id']: row for row in db_manager.execute_query(
                'auth', "SELECT id, username, first_name, last_name, email FROM users WHERE disabled = FALSE"
            )}

            competences_data = db_manager.execute_query(
                'competence',
                "SELECT user_id, name, domain, level, description, years_of_experience FROM competences"
            )
            comp_by_user: Dict[str, List[Dict]] = {}
            for c in competences_data:
                comp_by_user.setdefault(c['user_id'], []).append(c)

            tasks_data = db_manager.execute_query(
                'task',
                "SELECT assigned_user_id, title, description FROM tasks WHERE status = 'DONE' AND assigned_user_id IS NOT NULL"
            )
            tasks_by_user: Dict[str, List[Dict]] = {}
            for t in tasks_data:
                tasks_by_user.setdefault(t['assigned_user_id'], []).append(t)

            for uid, uinfo in users.items():
                parts = []
                for c in comp_by_user.get(uid, []):
                    parts.append(f"{c['name']} {c.get('domain','')} {c.get('level','')} {c.get('description','')} "
                                 f"expérience {c.get('years_of_experience',0)} ans")
                for t in tasks_by_user.get(uid, []):
                    parts.append(f"{t['title']} {t.get('description','')}")
                parts.append(f"{uinfo['first_name']} {uinfo['last_name']} {uinfo['username']}")
                text = " ".join(p for p in parts if p).strip()

                if text and len(text) > 10:
                    try:
                        embeddings[uid] = embedding_service.embed(text)
                    except Exception as e:
                        logger.warning(f"Embedding KO user {uid}: {e}")

            logger.info(f"✅ Embeddings créés: {len(embeddings)} membres")
            cache_manager.save(embeddings)

        except Exception as e:
            logger.error(f"❌ Erreur construction embeddings: {e}")
            cached = cache_manager.load()
            if cached:
                logger.info("📦 Utilisation du cache de secours")
                return cached
            raise

        return embeddings

    def get_project_members(self, project_id: int) -> Set[str]:
        try:
            rows = db_manager.execute_query('project', """
                SELECT DISTINCT ptm.member_id
                FROM project_teams pt
                JOIN project_team_members ptm ON pt.id = ptm.team_id
                WHERE pt.project_id = %s
            """, (project_id,))
            # Normalize to strings to avoid type mismatches with other DB sources
            return {str(row['member_id']) for row in rows}
        except Exception as e:
            logger.error(f"Erreur membres projet {project_id}: {e}")
            return set()

    def get_member_workload_detailed(self, project_id: int) -> Dict[str, Dict]:
        try:
            rows = db_manager.execute_query('task', """
                SELECT 
                    assigned_user_id,
                    COUNT(*) as total_tasks,
                    SUM(CASE WHEN status = 'TO_DO' THEN 1 ELSE 0 END) as todo_tasks,
                    SUM(CASE WHEN status = 'IN_PROGRESS' THEN 1 ELSE 0 END) as in_progress_tasks,
                    COALESCE(SUM(duration), 0) as total_estimated_hours
                FROM tasks
                WHERE project_id = %s
                  AND status IN ('TO_DO', 'IN_PROGRESS')
                  AND assigned_user_id IS NOT NULL
                GROUP BY assigned_user_id
            """, (project_id,))
            out = {}
            for r in rows:
                out[str(r['assigned_user_id'])] = {
                    'total_tasks': r['total_tasks'],
                    'todo_tasks': r['todo_tasks'],
                    'in_progress_tasks': r['in_progress_tasks'],
                    'total_estimated_hours': r['total_estimated_hours']
                }
            return out
        except Exception as e:
            logger.error(f"Erreur charge projet {project_id}: {e}")
            return {}

    def check_member_availability_from_tasks(
            self,
            user_id: str,
            due_date: Optional[date],
            duration_days: Optional[int],
            estimated_hours: Optional[int]
    ) -> Tuple[bool, str, Optional[Dict], int, Optional[date]]:
        if not due_date or not duration_days:
            return True, "Disponible immédiatement (aucune contrainte temporelle)", None, 0, None
        try:
            start_date = due_date - timedelta(days=duration_days)
            total_days = (due_date - start_date).days + 1
            working_days = max(1, math.ceil(total_days * 5 / 7))
            available_hours = working_days * 8

            default_hours = duration_days * 8 if duration_days else 40
            rows = db_manager.execute_query('task', """
                SELECT 
                    id, title, due_date, created_at,
                    COALESCE(duration, %s) as estimated_hours, status
                FROM tasks
                WHERE assigned_user_id = %s
                  AND status IN ('TO_DO', 'IN_PROGRESS')
                  AND due_date IS NOT NULL
                  AND due_date >= CURRENT_DATE
                  AND (
                        (due_date >= %s AND due_date <= %s)
                     OR (DATE(created_at) <= %s AND due_date >= %s)
                  )
                ORDER BY due_date
            """, (default_hours, user_id, start_date, due_date, due_date, start_date))

            total_committed = sum(r['estimated_hours'] for r in rows)
            conflicting = len(rows)
            new_task_hours = estimated_hours if estimated_hours else (duration_days * 8)
            total_required = total_committed + new_task_hours
            capacity_pct = (total_committed / available_hours * 100) if available_hours > 0 else 0
            can_take = total_required <= available_hours

            workload_details = {
                'total_hours_committed': int(total_committed),
                'available_hours': int(available_hours),
                'capacity_percentage': round(capacity_pct, 1),
                'can_take_task': can_take
            }

            if conflicting == 0:
                return True, f"Totalement disponible - Aucune tâche planifiée. Capacité: {available_hours}h sur {duration_days} jours", workload_details, 0, None

            if can_take:
                remaining = available_hours - total_committed
                msg = (f"Disponible avec charge partielle - {conflicting} tâche(s) en cours "
                       f"({int(total_committed)}h engagées sur {available_hours}h). "
                       f"Reste {int(remaining)}h de capacité")
                return True, msg, workload_details, conflicting, None

            latest_due = max((r['due_date'] for r in rows), default=None)
            next_avail = latest_due + timedelta(days=1) if latest_due else None
            over = int(total_required - available_hours)
            msg = (f"Surchargé - Capacité dépassée de {over}h. "
                   f"{int(total_committed)}h engagées + {int(new_task_hours)}h requises "
                   f"= {int(total_required)}h (max: {available_hours}h). "
                   f"Disponible le: {next_avail.strftime('%d/%m/%Y') if next_avail else 'Non défini'}")
            return False, msg, workload_details, conflicting, next_avail

        except Exception as e:
            logger.error(f"Erreur disponibilité {user_id}: {e}")
            return True, f"Disponible (erreur calcul charge: {str(e)})", None, 0, None

    def get_member_metadata(self, user_ids: List[str]) -> Dict[str, Dict]:
        if not user_ids:
            return {}
        try:
            placeholders = ','.join(['%s'] * len(user_ids))
            users_data = db_manager.execute_query('auth', f"""
                SELECT id, username, first_name, last_name, email
                FROM users
                WHERE id IN ({placeholders})
            """, tuple(user_ids))

            comp_data = db_manager.execute_query('competence', f"""
                SELECT user_id, name, years_of_experience
                FROM competences
                WHERE user_id IN ({placeholders})
                ORDER BY years_of_experience DESC
            """, tuple(user_ids))

            meta = {}
            for u in users_data:
                # store keys as strings for consistency
                meta[str(u['id'])] = {
                    'username': u['username'],
                    'first_name': u['first_name'],
                    'last_name': u['last_name'],
                    'email': u['email'],
                    'competences': [],
                    'max_experience': 0
                }
            for c in comp_data:
                uid = str(c['user_id'])
                if uid in meta:
                    meta[uid]['competences'].append(c['name'])
                    meta[uid]['max_experience'] = max(meta[uid]['max_experience'], c['years_of_experience'])
            return meta
        except Exception as e:
            logger.error(f"Erreur métadonnées: {e}")
            return {}

    def recommend_members(
            self,
            task_description: str,
            project_id: int,
            required_competences: List[str] = None,
            topN: int = 5,
            due_date: Optional[date] = None,
            duration_days: Optional[int] = None,
            estimated_hours: Optional[int] = None
    ) -> List[Dict]:
        try:
            ctx = task_description
            if required_competences:
                ctx += " " + " ".join(required_competences)
            task_vec = embedding_service.embed(ctx)

            member_vecs = self.build_member_embeddings()
            active = self.get_project_members(project_id)
            # normalize active ids to strings (defensive)
            active = {str(a) for a in active}
            if not active:
                logger.warning(f"Aucun membre actif pour le projet {project_id}")
                return []

            workload_det = self.get_member_workload_detailed(project_id)

            sims = []
            for uid, mvec in member_vecs.items():
                uid_str = str(uid)
                if uid_str not in active:
                    continue
                raw = float(cosine_similarity([task_vec], [mvec])[0][0])
                is_avail, status_msg, workload_info, conflict_cnt, next_avail = \
                    self.check_member_availability_from_tasks(uid_str, due_date, duration_days, estimated_hours)

                current_load = workload_det.get(uid_str, {}).get('total_tasks', 0)
                load_pen = 0.05 * current_load
                cap_pen = 0.3 if workload_info and not workload_info.get('can_take_task', True) else 0.0
                adj = raw * (1 - min(load_pen + cap_pen, 0.7))

                sims.append((uid_str, adj, raw, current_load, is_avail, status_msg, workload_info, conflict_cnt, next_avail))

            sims.sort(key=lambda x: x[1], reverse=True)
            top = sims[:topN]
            if not top:
                return []

            meta = self.get_member_metadata([uid for uid, *_ in top])
            out = []
            for (uid, adj, raw, cload, is_av, status, wld, conflicts, next_av) in top:
                # uid is a string here and meta keys are strings (see get_member_metadata)
                if uid in meta:
                    m = meta[uid]
                    out.append({
                        'user_id': uid,
                        'username': m['username'],
                        'first_name': m['first_name'],
                        'last_name': m['last_name'],
                        'email': m['email'],
                        'score': round(adj, 4),
                        'raw_score': round(raw, 4),
                        'matching_competences': m['competences'],
                        'years_of_experience': m['max_experience'],
                        'current_workload': cload,
                        'is_available': is_av,
                        'availability_status': status,
                        'workload_details': wld,
                        'conflicting_tasks_count': conflicts,
                        'next_available_date': next_av
                    })
            logger.info(f"✅ {len(out)} recommandations générées pour le projet {project_id}")
            return out

        except Exception as e:
            logger.error(f"❌ Erreur recommandation: {e}")
            return []

recommendation_service = RecommendationService()
