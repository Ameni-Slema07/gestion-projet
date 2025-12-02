# app/utils/cache_manager.py
from __future__ import annotations
import joblib, os, time
from pathlib import Path
from typing import Dict, Any, Optional

# Emplacement et TTL
CACHE_DIR   = Path(os.getenv("EMB_CACHE", "/app/cache"))
CACHE_DIR.mkdir(parents=True, exist_ok=True)
CACHE_FILE  = CACHE_DIR / "member_embeddings.pkl"
CACHE_TTL_S = int(os.getenv("EMB_CACHE_TTL_SECONDS", str(7*24*3600)))  # 7 jours

class CacheManager:
    def __init__(self, file_path: Path = CACHE_FILE, ttl_seconds: int = CACHE_TTL_S):
        self.file_path = file_path
        self.ttl = ttl_seconds
        self._mem: Optional[Dict[str, Any]] = None
        self._ts: Optional[float] = None

    # === API attendue par les services ===
    def needs_refresh(self, force: bool = False) -> bool:
        if force:
            return True
        # mémoire
        if self._mem is None or self._ts is None:
            # disque
            if not self.file_path.exists():
                return True
            age = time.time() - self.file_path.stat().st_mtime
            return age > self.ttl
        # mémoire valide ?
        age = time.time() - self._ts
        return age > self.ttl

    def get(self) -> Optional[Dict[str, Any]]:
        # retourne le cache mémoire si présent, sinon charge disque si frais
        if self._mem is not None and self._ts is not None and not self.needs_refresh(False):
            return self._mem
        if self.file_path.exists():
            try:
                data = joblib.load(self.file_path)
                self._mem = data
                self._ts = self.file_path.stat().st_mtime
                return data
            except Exception:
                return None
        return None

    def save(self, data: Dict[str, Any]) -> None:
        self._mem = data
        self._ts = time.time()
        joblib.dump(data, self.file_path)

    def load(self) -> Optional[Dict[str, Any]]:
        # alias “secours” utilisé par certains services
        if self.file_path.exists():
            try:
                data = joblib.load(self.file_path)
                self._mem = data
                self._ts = self.file_path.stat().st_mtime
                return data
            except Exception:
                return None
        return None

# instance globale
cache_manager = CacheManager()
