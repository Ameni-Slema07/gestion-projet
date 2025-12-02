# app/services/llm_analyzer.py
from __future__ import annotations
from typing import List, Dict, Optional, Tuple
import logging, json, re, os
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
from app.services.embedding_service import embedding_service

logger = logging.getLogger(__name__)

# ---- LLM (Ollama) ----
OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://ollama:11434")
OLLAMA_MODEL    = os.getenv("OLLAMA_MODEL",    "tinyllama")
LLM_TEMPERATURE = float(os.getenv("LLM_TEMPERATURE", "0.2"))
LLM_NUM_PREDICT = int(os.getenv("LLM_NUM_PREDICT", "512"))
N_SAMPLES       = int(os.getenv("LLM_SAMPLES", "3"))

# ---- Dédoublonnage ----
DEDUP_SIM_THRESHOLD = float(os.getenv("DEDUP_SIM_THRESHOLD", "0.80"))

# ---- Domaines ----
_DOMAIN_LABELS: Dict[str, str] = {
    "ecommerce":   "produits, panier, paiement, catalogue, livraison",
    "kanban_pm":   "projets, tableaux, colonnes, cartes, drag and drop, commentaires",
    "crm":         "contacts, opportunités, pipeline, activités, emails",
    "elearning":   "cours, leçons, quiz, progression, certification",
    "blog_cms":    "articles, catégories, tags, commentaires, publication",
    "saas_billing":"abonnements, facturation, paiement récurrent, plans",
    "helpdesk":    "tickets, SLA, priorités, agents, base de connaissance",
    "social_app":  "profils, posts, likes, followers, messages",
}

# ---- Fallback features si LLM down ----
FALLBACK_FEATURES = {
    "kanban_pm": [
        {"name":"boards (tableaux)",       "estimated_days":8,  "complexity":"MODERATE","confidence":0.75},
        {"name":"columns (listes)",        "estimated_days":6,  "complexity":"MODERATE","confidence":0.75},
        {"name":"cards CRUD",              "estimated_days":10, "complexity":"HIGH",    "confidence":0.75},
        {"name":"drag & drop",             "estimated_days":8,  "complexity":"HIGH",    "confidence":0.72},
        {"name":"labels & tags",           "estimated_days":5,  "complexity":"LOW",     "confidence":0.72},
        {"name":"comments & mentions",     "estimated_days":6,  "complexity":"MODERATE","confidence":0.73},
        {"name":"search & filters",        "estimated_days":6,  "complexity":"MODERATE","confidence":0.73},
        {"name":"roles & permissions",     "estimated_days":8,  "complexity":"HIGH",    "confidence":0.74},
        {"name":"notifications",           "estimated_days":5,  "complexity":"MODERATE","confidence":0.70},
        {"name":"calendar / gantt",        "estimated_days":7,  "complexity":"MODERATE","confidence":0.70},
    ],
    "ecommerce": [
        {"name":"catalogue produits",      "estimated_days":8,  "complexity":"MODERATE","confidence":0.75},
        {"name":"panier",                  "estimated_days":6,  "complexity":"MODERATE","confidence":0.75},
        {"name":"paiement",                "estimated_days":9,  "complexity":"HIGH",    "confidence":0.75},
        {"name":"commandes",               "estimated_days":7,  "complexity":"MODERATE","confidence":0.72},
        {"name":"livraison",               "estimated_days":6,  "complexity":"MODERATE","confidence":0.72},
        {"name":"comptes clients",         "estimated_days":5,  "complexity":"LOW",     "confidence":0.72},
    ]
}

def _fallback_features_for_domain(domain_label: str) -> List[Dict]:
    return [dict(x) for x in FALLBACK_FEATURES.get(domain_label, [])]

# ---- Prompts ----
SYS_PROMPT = (
    "Tu es un estimateur logiciel. Extrait des FEATURES métier claires (pas techniques) d'un projet. "
    "Réponds STRICTEMENT en JSON valide:\n"
    "{"
    '"features":[{"feature_name":str,"estimated_days":int,"complexity":"LOW|MODERATE|HIGH","confidence":float}],'
    '"tech":[str],"integrations":[str]'
    "}\n"
    "Règles: 1) 6 à 12 features. 2) estimated_days >= 1. 3) Déduplique sans doublons. "
    "4) Utilise le contexte domaine si fourni. 5) Pas de texte hors JSON."
)

USER_PROMPT_TEMPLATE = (
    "Description du projet:\n{desc}\n\n"
    "Indice de domaine (optionnel): {domain}.\n"
    "Consignes: identifie les fonctionnalités majeures attendues par un utilisateur final. "
    "Donne une estimation en jours pour chacune (taille relative), la complexité (LOW/MODERATE/HIGH) "
    "et une confiance [0.6..0.9]."
)

def _safe_upper_complexity(x) -> str:
    cx = str(x).upper()
    return cx if cx in {"LOW", "MODERATE", "HIGH"} else "MODERATE"

def _normalize_feature(obj: Dict) -> Dict:
    name = str(obj.get("feature_name") or obj.get("name") or "").strip()
    try:
        d = int(obj.get("estimated_days", obj.get("days", 5)))
    except Exception:
        d = 5
    d = max(1, d)
    cx = _safe_upper_complexity(obj.get("complexity", "MODERATE"))
    try:
        conf = float(obj.get("confidence", 0.75))
    except Exception:
        conf = 0.75
    conf = max(0.5, min(conf, 0.95))
    return {"name": name, "estimated_days": d, "complexity": cx, "confidence": conf}

def _json_only(text: str) -> Optional[Dict]:
    if not text:
        return None
    t = text.strip()
    try:
        return json.loads(t)
    except Exception:
        pass
    import re as _re
    fenced = _re.search(r"```(?:json)?\s*(\{.*?\})\s*```", t, flags=_re.S)
    if fenced:
        try:
            return json.loads(fenced.group(1))
        except Exception:
            pass
    if "{" in t and "}" in t:
        start, end = t.find("{"), t.rfind("}") + 1
        try:
            return json.loads(t[start:end])
        except Exception:
            return None
    return None

# ---------- Auto-pull modèle Ollama et retry ----------
def _ensure_ollama_model(model: str, base: str, timeout: int = 300) -> None:
    try:
        import requests
        r = requests.get(f"{base}/api/tags", timeout=10)
        r.raise_for_status()
        tags = (r.json() or {}).get("models", [])
        have = any(m.get("name","").split(":")[0] == model.split(":")[0] for m in tags)
        if have:
            return
        pr = requests.post(f"{base}/api/pull", json={"name": model}, timeout=timeout, stream=True)
        pr.raise_for_status()
        for _ in pr.iter_lines():
            pass
    except Exception:
        return

class LLMAnalyzer:
    def __init__(self):
        self._domain_keys = list(_DOMAIN_LABELS.keys())
        domain_texts = list(_DOMAIN_LABELS.values())
        self._domain_matrix = embedding_service.embed_many(domain_texts)

    def _detect_domain(self, text: str) -> Tuple[str, float]:
        v = embedding_service.embed(text).reshape(1, -1)
        sims = cosine_similarity(v, self._domain_matrix)[0]
        idx = int(np.argmax(sims))
        return self._domain_keys[idx], float(sims[idx])

    def _llm_extract_features(self, desc: str, domain_label: str, samples: int = 1) -> List[Dict]:
        try:
            import requests
        except Exception:
            logger.warning("requests indisponible → extraction LLM sautée")
            return []
        payload_base = {
            "model": OLLAMA_MODEL,
            "system": SYS_PROMPT,
            "options": {"temperature": LLM_TEMPERATURE, "num_predict": LLM_NUM_PREDICT},
            "format": "json",
            "stream": False,
        }
        user_prompt = USER_PROMPT_TEMPLATE.format(desc=desc, domain=domain_label)

        _ensure_ollama_model(OLLAMA_MODEL, OLLAMA_BASE_URL)

        out = []
        for _ in range(max(1, samples)):
            try:
                r = requests.post(f"{OLLAMA_BASE_URL}/api/generate",
                                  json={**payload_base, "prompt": user_prompt},
                                  timeout=60)
                if r.status_code == 404:
                    _ensure_ollama_model(OLLAMA_MODEL, OLLAMA_BASE_URL)
                    r = requests.post(f"{OLLAMA_BASE_URL}/api/generate",
                                      json={**payload_base, "prompt": user_prompt},
                                      timeout=60)
                r.raise_for_status()
                data = _json_only((r.json() or {}).get("response", ""))
                if data:
                    out.append(data)
            except Exception as e:
                logger.warning(f"LLM extraction fail: {e}")
        return out

    def _semantic_dedupe(self, feats: List[Dict]) -> List[Dict]:
        feats = [f for f in feats if f.get("name")]
        if not feats:
            return []
        names = [f["name"].lower().strip() for f in feats]
        mat = embedding_service.embed_many(names)
        n = len(feats)
        used = [False] * n
        result: List[Dict] = []
        sims_all = cosine_similarity(mat, mat)
        for i in range(n):
            if used[i]:
                continue
            cluster_idx = [i]
            used[i] = True
            sims = sims_all[i]
            for j in range(i + 1, n):
                if not used[j] and sims[j] >= DEDUP_SIM_THRESHOLD:
                    used[j] = True
                    cluster_idx.append(j)
            cluster = [feats[k] for k in cluster_idx]
            names_cluster = [c["name"].strip() for c in cluster]
            canon = max(names_cluster, key=lambda s: (names_cluster.count(s), len(s)))
            est_days = max(1, int(np.median([int(c.get("estimated_days", 5)) for c in cluster])))
            cx_vals = [_safe_upper_complexity(c.get("complexity", "MODERATE")) for c in cluster]
            cx = self._majority(cx_vals) or "MODERATE"
            conf = float(np.mean([float(c.get("confidence", 0.75)) for c in cluster]))
            result.append({
                "name": canon,
                "estimated_days": est_days,
                "complexity": cx,
                "confidence": float(np.clip(conf, 0.6, 0.9))
            })
        return result

    @staticmethod
    def _majority(arr: List[str]) -> Optional[str]:
        if not arr:
            return None
        counts = {}
        for a in arr:
            counts[a] = counts.get(a, 0) + 1
        best = max(counts.items(), key=lambda x: x[1])[0]
        if list(counts.values()).count(counts[best]) > 1:
            return "MODERATE"
        return best

    def _consistency(self, feats_all: List[Dict]) -> float:
        feats_all = [f for f in feats_all if f.get("name")]
        if len(feats_all) < 2:
            return 0.6
        names = [f["name"].lower().strip() for f in feats_all]
        mat = embedding_service.embed_many(names)
        sims = cosine_similarity(mat, mat)
        m = sims.shape[0]
        score = (np.sum(sims) - np.trace(sims)) / (m * (m - 1))
        return float(np.clip(score, 0.0, 1.0))

    def analyze_description(self, description: str) -> Dict:
        desc = (description or "").strip()
        if not desc:
            return {
                "features": [], "technologies": [], "integrations": [],
                "estimated_base_days": 30, "complexity_score": 50.0,
                "semantic_confidence": 0.6, "analysis_method": "semantic_heavy",
                "detected_domain": "unknown", "detected_domain_score": 0.0,
                "embedding": embedding_service.embed(""),
            }

        domain_label, domain_score = self._detect_domain(desc)
        packs = self._llm_extract_features(desc, domain_label, samples=N_SAMPLES)

        features_all: List[Dict] = []
        tech_all: List[str] = []
        integ_all: List[str] = []

        for p in packs or []:
            feats = [_normalize_feature(f) for f in (p.get("features") or [])
                     if (f.get("feature_name") or f.get("name"))]
            features_all.extend(feats)
            tech_all.extend([str(t) for t in (p.get("tech") or [])])
            integ_all.extend([str(i) for i in (p.get("integrations") or [])])

        features = self._semantic_dedupe(features_all)
        if not features:
            fb = _fallback_features_for_domain(domain_label)
            if fb:
                logger.warning(f"Aucun feature extrait — fallback domaine: {domain_label}")
                features = fb

        technologies = sorted({t.strip() for t in tech_all if t and t.strip()})
        integrations = sorted({i.strip() for i in integ_all if i and i.strip()})

        estimated_base_days = sum(int(f["estimated_days"]) for f in features) or 30
        cx_map = {"LOW": 30, "MODERATE": 50, "HIGH": 70}
        cxs = [cx_map.get(_safe_upper_complexity(f["complexity"]), 50) for f in features] or [50]
        complexity_score = float(np.mean(cxs))
        semantic_confidence = self._consistency(features_all) * 0.5 + float(min(1.0, domain_score)) * 0.5
        embedding = embedding_service.embed(desc)

        logger.info(
            f"Analyse sémantique: {len(technologies)} techs, {len(features)} features, "
            f"complexité={complexity_score:.1f}, méthode=semantic_heavy, domaine={domain_label}({domain_score:.2f})"
        )

        return {
            "features": features,
            "technologies": technologies,
            "integrations": integrations,
            "estimated_base_days": int(estimated_base_days),
            "complexity_score": round(complexity_score, 1),
            "semantic_confidence": float(np.clip(semantic_confidence, 0.55, 0.95)),
            "analysis_method": "semantic_heavy",
            "detected_domain": domain_label,
            "detected_domain_score": float(domain_score),
            "embedding": embedding.astype(np.float32),
        }

llm_analyzer = LLMAnalyzer()
