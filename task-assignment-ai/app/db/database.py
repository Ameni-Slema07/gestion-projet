# app/db/database.py
import pymysql
from pymysql.cursors import DictCursor
from contextlib import contextmanager
from typing import Generator, List, Dict, Any
import logging
from app.core.config import settings

logger = logging.getLogger(__name__)

class DatabaseManager:
    """Gestionnaire de base de données pour les 4 services"""

    def __init__(self):
        self.services = {
            'auth': {
                'host': settings.AUTH_DB_HOST,
                'port': settings.AUTH_DB_PORT,
                'database': settings.AUTH_DB_NAME,
                'user': settings.AUTH_DB_USER,
                'password': settings.AUTH_DB_PASSWORD,
            },
            'project': {
                'host': settings.PROJECT_DB_HOST,
                'port': settings.PROJECT_DB_PORT,
                'database': settings.PROJECT_DB_NAME,
                'user': settings.PROJECT_DB_USER,
                'password': settings.PROJECT_DB_PASSWORD,
            },
            'task': {
                'host': settings.TASK_DB_HOST,
                'port': settings.TASK_DB_PORT,
                'database': settings.TASK_DB_NAME,
                'user': settings.TASK_DB_USER,
                'password': settings.TASK_DB_PASSWORD,
            },
            'competence': {
                'host': settings.COMPETENCE_DB_HOST,
                'port': settings.COMPETENCE_DB_PORT,
                'database': settings.COMPETENCE_DB_NAME,
                'user': settings.COMPETENCE_DB_USER,
                'password': settings.COMPETENCE_DB_PASSWORD,
            }
        }

    @contextmanager
    def get_cursor(self, service: str = 'project') -> Generator:
        """
        Context manager pour obtenir un curseur de base de données
        """
        if service not in self.services:
            raise ValueError(f"Service {service} non reconnu")

        conn = None
        cursor = None
        try:
            conn = pymysql.connect(
                host=self.services[service]['host'],
                port=self.services[service]['port'],
                user=self.services[service]['user'],
                password=self.services[service]['password'],
                database=self.services[service]['database'],
                charset='utf8mb4',
                cursorclass=DictCursor,
                autocommit=False
            )
            cursor = conn.cursor()
            yield cursor
            conn.commit()
        except Exception as e:
            if conn:
                conn.rollback()
            logger.error(f"Erreur DB {service}: {e}")
            raise
        finally:
            if cursor:
                cursor.close()
            if conn:
                conn.close()

    def execute_query(self, service: str, query: str, params: tuple = None) -> List[Dict[str, Any]]:
        """Exécute une requête et retourne les résultats"""
        with self.get_cursor(service) as cursor:
            cursor.execute(query, params or ())
            return cursor.fetchall()

    def execute_one(self, service: str, query: str, params: tuple = None) -> Dict[str, Any]:
        """Exécute une requête et retourne un seul résultat"""
        with self.get_cursor(service) as cursor:
            cursor.execute(query, params or ())
            return cursor.fetchone()

# Instance globale
db_manager = DatabaseManager()