# app/main.py

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app import estimation, recommendation, health
from app.db.database import db_manager
from apscheduler.schedulers.background import BackgroundScheduler
from app.services.recommendation_service import recommendation_service
from app.services.ollama_manager import ollama_manager
import logging
import os
import time

# Configuration du logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler("/app/logs/app.log"),
        logging.StreamHandler()
    ]
)

# Créer le dossier logs s'il n'existe pas
os.makedirs("/app/logs", exist_ok=True)

logger = logging.getLogger(__name__)

# Création de l'application FastAPI
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="Système de recommandation IA pour l'affectation de tâches",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configuration CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:4200","http://127.0.0.1:3000", "http://127.0.0.1:4200"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

# Inclure les routes API
app.include_router(estimation.router, prefix="/api/v1/ai", tags=["AI Estimation"])
app.include_router(recommendation.router, prefix="/api/v1/ai", tags=["AI Recommendation"])
app.include_router(health.router, prefix="/api/v1/ai", tags=["Health"])

# Route de santé simple pour le healthcheck Docker
@app.get("/health")
async def simple_health_check():
    """Healthcheck simple pour Docker"""
    return {"status": "healthy"}

# Planificateur pour le rafraîchissement du cache
scheduler = BackgroundScheduler()

def initialize_services():
    """Initialisation asynchrone des services"""
    max_retries = 3
    retry_delay = 10

    for attempt in range(max_retries):
        try:
            # Test des connexions aux bases de données
            logger.info(f"Tentative {attempt + 1}/{max_retries} de connexion aux bases de données...")

            # Test de chaque base de données
            db_manager.execute_one('auth', "SELECT 1 as test")
            logger.info("✅ Base auth_service connectée")

            db_manager.execute_one('project', "SELECT 1 as test")
            logger.info("✅ Base project_service connectée")

            db_manager.execute_one('task', "SELECT 1 as test")
            logger.info("✅ Base task_service connectée")

            db_manager.execute_one('competence', "SELECT 1 as test")
            logger.info("✅ Base competence_service connectée")

            logger.info("✅ Toutes les bases de données sont connectées")

            # Chargement du cache
            embeddings_count = len(recommendation_service.build_member_embeddings())
            logger.info(f"✅ Cache d'embeddings initialisé: {embeddings_count} membres")

            return True

        except Exception as e:
            logger.warning(f"⚠️ Tentative {attempt + 1} échouée: {e}")
            if attempt < max_retries - 1:
                logger.info(f"⏳ Nouvelle tentative dans {retry_delay} secondes...")
                time.sleep(retry_delay)
            else:
                logger.error("❌ Échec de l'initialisation après plusieurs tentatives")
                return False

@app.on_event("startup")
async def startup_event():
    """Initialisation au démarrage"""
    logger.info(f"🚀 Démarrage de {settings.APP_NAME} v{settings.APP_VERSION}")

    # Initialisation asynchrone pour ne pas bloquer le démarrage
    success = initialize_services()

    # ✅ NOUVEAU: Vérifier Ollama
    if settings.OLLAMA_ENABLED:
        logger.info("🔍 Vérification de la connexion Ollama...")
        if ollama_manager.is_available():
            logger.info(f"✅ Ollama connecté: {settings.OLLAMA_BASE_URL} (modèle: {settings.OLLAMA_MODEL})")
        else:
            logger.warning(f"⚠️ Ollama indisponible: {settings.OLLAMA_BASE_URL}")
            logger.warning("ℹ️ Le système fonctionnera en mode fallback (pas d'extraction LLM)")
    else:
        logger.info("ℹ️ Ollama désactivé (OLLAMA_ENABLED=false)")

    if success:
        # Planification du rafraîchissement hebdomadaire
        try:
            scheduler.add_job(
                lambda: recommendation_service.build_member_embeddings(force=True),
                'cron',
                day_of_week='mon',
                hour=3,
                minute=0,
                id='weekly_refresh'
            )

            scheduler.start()
            logger.info("⏰ Planificateur de rafraîchissement activé (tous les lundis à 3h)")
        except Exception as e:
            logger.error(f"❌ Erreur démarrage planificateur: {e}")
    else:
        logger.error("❌ Service démarré avec des erreurs - certaines fonctionnalités peuvent être limitées")

@app.on_event("shutdown")
async def shutdown_event():
    """Nettoyage à l'arrêt"""
    logger.info("🛑 Arrêt de l'application")
    if scheduler.running:
        scheduler.shutdown()
    logger.info("⏰ Planificateur arrêté")

@app.get("/", tags=["Root"])
async def root():
    """Page d'accueil de l'API"""
    return {
        "message": f"Bienvenue sur {settings.APP_NAME}",
        "version": settings.APP_VERSION,
        "docs": "/docs",
        "health": "/health",
        "api_health": "/api/v1/ai/health",
        "endpoints": {
            "estimation": "/api/v1/ai/estimate",
            "recommendation": "/api/v1/ai/recommend",
            "project_members": "/api/v1/ai/project/{project_id}/members"
        }
    }
