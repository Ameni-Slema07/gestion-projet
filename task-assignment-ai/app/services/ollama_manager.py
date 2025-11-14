# app/services/ollama_manager.py
import logging
import requests
from typing import Dict
from app.core.config import settings
from datetime import datetime

logger = logging.getLogger(__name__)

class OllamaConnectionManager:
    """Gère la connexion et la santé du service Ollama"""

    def __init__(self):
        self.base_url = settings.OLLAMA_BASE_URL
        self.model = settings.OLLAMA_MODEL
        self.timeout = settings.OLLAMA_TIMEOUT
        self.retries = settings.OLLAMA_RETRIES
        self._is_healthy = False
        self._last_check = None
        self._check_interval = settings.OLLAMA_CHECK_INTERVAL

    def is_available(self) -> bool:
        now = datetime.now()
        if self._last_check and (now - self._last_check).total_seconds() < self._check_interval:
            return self._is_healthy
        self._is_healthy = self._ping_ollama()
        self._last_check = now
        return self._is_healthy

    def _ping_ollama(self) -> bool:
        try:
            response = requests.get(f"{self.base_url}/api/tags", timeout=5)
            is_available = response.status_code == 200
            if is_available:
                logger.info(f"✅ Ollama disponible ({self.base_url})")
            else:
                logger.warning(f"❌ Ollama indisponible: HTTP {response.status_code}")
            return is_available
        except requests.exceptions.ConnectionError as e:
            logger.warning(f"❌ Ollama connexion échouée: {e}")
            return False
        except requests.exceptions.Timeout:
            logger.warning("❌ Ollama timeout (>5s)")
            return False
        except Exception as e:
            logger.error(f"❌ Erreur vérification Ollama: {e}")
            return False

    def get_health_status(self) -> Dict:
        is_healthy = self.is_available()
        return {
            "status": "healthy" if is_healthy else "unhealthy",
            "service": "Ollama LLM",
            "base_url": self.base_url,
            "model": self.model,
            "last_check": self._last_check.isoformat() if self._last_check else None,
            "is_available": is_healthy,
        }

ollama_manager = OllamaConnectionManager()
