# app/models/project_estimation.py
from pydantic import BaseModel, Field
from typing import List, Optional, Dict
from datetime import date
from enum import Enum


class AlertLevel(str, Enum):
    """Niveau d'alerte de deadline"""
    NONE = "NONE"
    OVERESTIMATED = "OVERESTIMATED"
    REASONABLE = "REASONABLE"
    WARNING = "WARNING"
    CRITICAL = "CRITICAL"


class ComplexityLevel(str, Enum):
    """Niveau de complexité du projet"""
    SIMPLE = "SIMPLE"
    MODERATE = "MODERATE"
    COMPLEX = "COMPLEX"
    VERY_COMPLEX = "VERY_COMPLEX"


class ProjectEstimationRequest(BaseModel):
    """Requête d'estimation de durée de projet"""
    project_id: Optional[int] = Field(default=None, description="ID du projet existant (optionnel)")
    project_name: str = Field(..., min_length=3, max_length=150)
    description: str = Field(..., min_length=50, description="Description détaillée du projet")
    planned_start_date: date
    planned_end_date: date
    team_size: int = Field(..., ge=1, le=50, description="Nombre de développeurs dans l'équipe")
    
    class Config:
        json_schema_extra = {
            "example": {
                "project_name": "E-commerce Platform",
                "description": "Développer application e-commerce complète avec authentification JWT, catalogue de 5000 produits, panier d'achat, système de paiement Stripe, gestion des commandes, dashboard admin avec analytics, API REST avec Spring Boot, frontend React, base de données PostgreSQL, déploiement sur AWS",
                "planned_start_date": "2025-11-01",
                "planned_end_date": "2025-12-31",
                "team_size": 3
            }
        }


class FeatureAnalysis(BaseModel):
    """Analyse d'une fonctionnalité détectée"""
    feature_name: str
    estimated_days: int
    complexity: ComplexityLevel
    confidence: float = Field(ge=0, le=1)


class ComplexityAnalysis(BaseModel):
    """Analyse de complexité du projet"""
    total_features: int
    complexity_score: float = Field(ge=0, le=100, description="Score de complexité global")
    complexity_level: ComplexityLevel
    technologies: List[str]
    integrations: List[str]
    estimated_workload_hours: int
    features_breakdown: List[FeatureAnalysis]


class SimilarProjectReference(BaseModel):
    """Référence à un projet similaire passé"""
    project_id: int
    project_name: str
    similarity_score: float = Field(ge=0, le=1)
    planned_duration_days: int
    actual_duration_days: int
    deviation_percentage: float
    team_size: int


class DurationEstimation(BaseModel):
    """Estimation de durée du projet"""
    estimated_duration_days: int
    min_duration_days: int
    max_duration_days: int
    estimated_end_date: date
    confidence_score: float = Field(ge=0, le=1, description="Confiance de l'estimation")
    methodology: str = Field(description="Méthode utilisée pour l'estimation")


class DeadlineAlert(BaseModel):
    """Alerte de faisabilité de deadline"""
    alert_level: AlertLevel
    message: str
    should_alert: bool
    planned_duration_days: int
    estimated_duration_days: int
    deviation_percentage: float
    recommendations: List[str]


class ProjectEstimationResponse(BaseModel):
    """Réponse complète de l'estimation"""
    project_name: str
    analysis_date: date
    
    complexity_analysis: ComplexityAnalysis
    duration_estimation: DurationEstimation
    deadline_alert: DeadlineAlert
    
    similar_projects: List[SimilarProjectReference]
    
    summary: str
    detailed_breakdown: Dict[str, int]  # Ex: {"Backend": 45, "Frontend": 30, ...}
