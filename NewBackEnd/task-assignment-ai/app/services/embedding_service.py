# app/services/embedding_service.py
from __future__ import annotations
import os
import numpy as np

USE_ANGLE = True
try:
    from angle_emb import AnglE  # type: ignore
except Exception:
    USE_ANGLE = False

HF_HOME = os.getenv("HF_HOME", "/app/.cache/huggingface")
os.environ.setdefault("HF_HOME", HF_HOME)
os.makedirs(HF_HOME, exist_ok=True)

MODEL_NAME = os.getenv("EMBED_MODEL_NAME", "WhereIsAI/UAE-Large-V1")

class EmbeddingService:
    def __init__(self):
        self.backend = None
        self.dim = 1024
        if USE_ANGLE:
            try:
                self.backend = AnglE.from_pretrained(
                    MODEL_NAME,
                    pooling_strategy="cls",
                    apply_lora=False,
                    is_llm=False
                )
                try:
                    v = self.backend.encode(["dim_probe"], to_numpy=True)
                    self.dim = int(v.shape[-1])
                except Exception:
                    pass
                return
            except Exception:
                pass

        from sentence_transformers import SentenceTransformer  # type: ignore
        self.backend = SentenceTransformer(MODEL_NAME)
        try:
            v = self.backend.encode(["dim_probe"], convert_to_numpy=True, normalize_embeddings=False)
            self.dim = int(v.shape[-1])
        except Exception:
            self.dim = 768

    @staticmethod
    def _l2(x: np.ndarray) -> np.ndarray:
        x = x.astype(np.float32, copy=False)
        n = np.linalg.norm(x)
        if not np.isfinite(n) or n == 0:
            return np.zeros_like(x, dtype=np.float32)
        return x / n

    def embed(self, text: str) -> np.ndarray:
        if not text:
            return np.zeros((self.dim,), dtype=np.float32)
        if USE_ANGLE and hasattr(self.backend, "encode"):
            v = self.backend.encode([text], to_numpy=True)[0]
            return self._l2(v)
        v = self.backend.encode([text], convert_to_numpy=True, normalize_embeddings=False)[0]
        return self._l2(v)

    def embed_many(self, texts: list[str]) -> np.ndarray:
        if not texts:
            return np.zeros((0, self.dim), dtype=np.float32)
        if USE_ANGLE and hasattr(self.backend, "encode"):
            mat = self.backend.encode(texts, to_numpy=True)
        else:
            mat = self.backend.encode(texts, convert_to_numpy=True, normalize_embeddings=False)
        mat = np.asarray(mat, dtype=np.float32)
        n = np.linalg.norm(mat, axis=1, keepdims=True)
        n[~np.isfinite(n)] = 1.0
        n[n == 0] = 1.0
        return mat / n

embedding_service = EmbeddingService()
