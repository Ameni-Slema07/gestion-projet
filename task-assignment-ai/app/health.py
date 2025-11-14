# app/api/v1/endpoints/health.py

from fastapi import APIRouter, HTTPException
import logging
from app.db.database import db_manager
from app.services.ollama_manager import ollama_manager
from app.core.config import settings

router = APIRouter()
logger = logging.getLogger(__name__)

@router.get("/health")
async def health_check():
    """Vérification complète de l'état de l'API"""
    health_status = {
        "status": "healthy",
        "service": "AI Recommendation System",
        "version": "1.0.0",
        "database_connections": {},
        "components": {}
    }

    # Test des connexions aux bases de données
    databases = ['auth', 'project', 'task', 'competence']
    for db in databases:
        try:
            db_manager.execute_one(db, "SELECT 1 as test")
            health_status["database_connections"][db] = "connected"
        except Exception as e:
            health_status["database_connections"][db] = f"error: {str(e)}"
            health_status["status"] = "degraded"

    # Vérification des composants critiques
    try:
        from app.services.embedding_service import embedding_service
        if embedding_service.model is not None:
            health_status["components"]["embedding_model"] = "loaded"
        else:
            health_status["components"]["embedding_model"] = "not_loaded"
            health_status["status"] = "degraded"
    except Exception as e:
        health_status["components"]["embedding_model"] = f"error: {str(e)}"
        health_status["status"] = "degraded"

    # Vérification du cache
    try:
        from app.utils.cache_manager import cache_manager
        cache_status = "empty"
        if cache_manager.get():
            cache_status = f"loaded ({len(cache_manager.get())} embeddings)"
        health_status["components"]["cache"] = cache_status
    except Exception as e:
        health_status["components"]["cache"] = f"error: {str(e)}"

    # ✅ NOUVEAU: Vérification Ollama
    if settings.OLLAMA_ENABLED:
        try:
            ollama_status = ollama_manager.get_health_status()
            health_status["components"]["ollama"] = ollama_status
            if ollama_status["status"] != "healthy":
                health_status["status"] = "degraded"
        except Exception as e:
            health_status["components"]["ollama"] = {
                "status": "error",
                "service": "Ollama LLM",
                "error": str(e)
            }
            health_status["status"] = "degraded"
    else:
        health_status["components"]["ollama"] = {
            "status": "disabled",
            "service": "Ollama LLM",
            "message": "Ollama est désactivé"
        }

    # Si toutes les bases sont en erreur, le service est unhealthy
    if all(status.startswith("error") for status in health_status["database_connections"].values()):
        health_status["status"] = "unhealthy"
        raise HTTPException(status_code=503, detail=health_status)

    return health_status
