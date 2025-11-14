# app/core/config.py

from pydantic_settings import BaseSettings
from pathlib import Path
from typing import List

class Settings(BaseSettings):
    # Application
    APP_NAME: str = "AI Recommendation System"
    APP_VERSION: str = "1.0.0"

    # CORS
    CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://localhost:4200",
        "http://127.0.0.1:3000",
    ]

    # Database Configuration - Docker Environment
    AUTH_DB_HOST: str = "mysql"
    AUTH_DB_PORT: int = 3306
    AUTH_DB_NAME: str = "auth_service"
    AUTH_DB_USER: str = "root"
    AUTH_DB_PASSWORD: str = "root"

    PROJECT_DB_HOST: str = "mysql"
    PROJECT_DB_PORT: int = 3306
    PROJECT_DB_NAME: str = "project_service"
    PROJECT_DB_USER: str = "root"
    PROJECT_DB_PASSWORD: str = "root"

    TASK_DB_HOST: str = "mysql"
    TASK_DB_PORT: int = 3306
    TASK_DB_NAME: str = "task_service"
    TASK_DB_USER: str = "root"
    TASK_DB_PASSWORD: str = "root"

    COMPETENCE_DB_HOST: str = "mysql"
    COMPETENCE_DB_PORT: int = 3306
    COMPETENCE_DB_NAME: str = "competence_service"
    COMPETENCE_DB_USER: str = "root"
    COMPETENCE_DB_PASSWORD: str = "root"

    # Cache
    CACHE_DIR: Path = Path("/app/cache")
    CACHE_TTL_DAYS: int = 7

    # API
    API_HOST: str = "0.0.0.0"
    API_PORT: int = 8000
    DEBUG: bool = False  # Désactivé en production

    # Service URLs (pour référence)
    COMPETENCE_SERVICE_URL: str = "http://competence-service1:8089"
    AUTH_SERVICE_URL: str = "http://auth-service:8085"
    TASK_SERVICE_URL: str = "http://task-service:8086"
    PROJECT_SERVICE_URL: str = "http://project-service:8087"

    # ===== OLLAMA CONFIGURATION (NEW) =====
    OLLAMA_BASE_URL: str = "http://ollama:11434"  # URL du service Ollama
    OLLAMA_MODEL: str = "tinyllama"  # Modèle à utiliser
    OLLAMA_TIMEOUT: int = 60  # Timeout requête (secondes)
    OLLAMA_RETRIES: int = 2  # Nombre de retries
    OLLAMA_CHECK_INTERVAL: int = 30  # Cache vérification (secondes)
    OLLAMA_ENABLED: bool = True  # Activer/désactiver LLM

    # LLM Parameters
    LLM_TEMPERATURE: float = 0.2
    LLM_NUM_PREDICT: int = 512
    LLM_SAMPLES: int = 3
    DEDUP_SIM_THRESHOLD: float = 0.80

    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()
