# app/models/recommendation.py
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import date


class TaskAssignmentRequest(BaseModel):
    """Requête de recommandation de membre pour une tâche"""
    task_title: str = Field(..., min_length=1, max_length=120, description="Titre de la tâche")
    task_description: str = Field(..., description="Description détaillée de la tâche")
    required_competences: Optional[List[str]] = Field(default=[], description="Compétences requises")
    priority: str = Field(..., description="Priorité: LOW, MEDIUM, HIGH, URGENT")
    duration: Optional[int] = Field(default=None, ge=1, description="Durée estimée en jours")
    estimated_hours: Optional[int] = Field(default=None, ge=1, description="Heures estimées pour cette tâche")
    project_id: int = Field(..., gt=0, description="ID du projet")
    topN: int = Field(default=5, ge=1, le=20, description="Nombre de recommandations à retourner")
    due_date: Optional[date] = Field(default=None, description="Date limite de la tâche")
    
    class Config:
        json_schema_extra = {
            "example": {
                "task_title": "Développer API REST",
                "task_description": "Créer endpoints CRUD avec authentification JWT",
                "required_competences": ["Java", "Spring Boot", "PostgreSQL"],
                "priority": "HIGH",
                "duration": 5,
                "estimated_hours": 40,
                "project_id": 1,
                "due_date": "2025-11-20",
                "topN": 3
            }
        }


class WorkloadDetails(BaseModel):
    """Détails de la charge de travail d'un membre"""
    total_hours_committed: int = Field(description="Heures déjà engagées dans la période")
    available_hours: int = Field(description="Heures disponibles dans la période")
    capacity_percentage: float = Field(description="Pourcentage de capacité utilisée (0-100)")
    can_take_task: bool = Field(description="Indique si le membre peut prendre cette tâche")
    
    class Config:
        json_schema_extra = {
            "example": {
                "total_hours_committed": 24,
                "available_hours": 40,
                "capacity_percentage": 60.0,
                "can_take_task": True
            }
        }


class MemberRecommendation(BaseModel):
    """Recommandation de membre avec disponibilité enrichie"""
    user_id: str = Field(description="ID unique du membre")
    username: str = Field(description="Nom d'utilisateur")
    firstName: str = Field(description="Prénom")
    lastName: str = Field(description="Nom de famille")
    email: str = Field(description="Email")
    score: float = Field(ge=0, le=1, description="Score de correspondance (0-1)")
    matching_competences: List[str] = Field(description="Compétences correspondantes")
    years_of_experience: int = Field(ge=0, description="Années d'expérience maximale")
    current_workload: int = Field(default=0, ge=0, description="Nombre de tâches actives")
    
    # Disponibilité enrichie
    is_available: bool = Field(description="Indique si le membre est disponible")
    availability_status: str = Field(description="Message explicatif de la disponibilité")
    workload_details: Optional[WorkloadDetails] = Field(
        default=None, 
        description="Détails de la charge de travail (si dates fournies)"
    )
    conflicting_tasks_count: int = Field(default=0, ge=0, description="Nombre de tâches en conflit")
    next_available_date: Optional[date] = Field(
        default=None, 
        description="Prochaine date de disponibilité (si surchargé)"
    )
    
    class Config:
        json_schema_extra = {
            "example": {
                "user_id": "user-001",
                "username": "john_doe",
                "firstName": "John",
                "lastName": "Doe",
                "email": "john.doe@example.com",
                "score": 0.8523,
                "matching_competences": ["Java", "Spring Boot", "PostgreSQL"],
                "years_of_experience": 5,
                "current_workload": 2,
                "is_available": True,
                "availability_status": "Disponible avec charge partielle - 2 tâches en cours (24h engagées sur 40h disponibles). Il reste 16h de capacité pour cette tâche (40h requises)",
                "workload_details": {
                    "total_hours_committed": 24,
                    "available_hours": 40,
                    "capacity_percentage": 60.0,
                    "can_take_task": True
                },
                "conflicting_tasks_count": 2,
                "next_available_date": None
            }
        }


class RecommendationResponse(BaseModel):
    """Réponse de l'API de recommandation"""
    recommendations: List[MemberRecommendation] = Field(
        description="Liste des membres recommandés, triés par score décroissant"
    )
    total_candidates: int = Field(ge=0, description="Nombre total de candidats évalués")
    task_context: str = Field(description="Contexte complet de la tâche analysée")
    
    class Config:
        json_schema_extra = {
            "example": {
                "recommendations": [
                    {
                        "user_id": "user-001",
                        "username": "john_doe",
                        "firstName": "John",
                        "lastName": "Doe",
                        "email": "john.doe@example.com",
                        "score": 0.8523,
                        "matching_competences": ["Java", "Spring Boot", "PostgreSQL"],
                        "years_of_experience": 5,
                        "current_workload": 2,
                        "is_available": True,
                        "availability_status": "Disponible avec charge partielle",
                        "workload_details": {
                            "total_hours_committed": 24,
                            "available_hours": 40,
                            "capacity_percentage": 60.0,
                            "can_take_task": True
                        },
                        "conflicting_tasks_count": 2,
                        "next_available_date": None
                    }
                ],
                "total_candidates": 3,
                "task_context": "Développer API REST. Créer endpoints CRUD avec authentification JWT. Compétences requises: Java, Spring Boot, PostgreSQL. Priorité: HIGH. Durée estimée: 5 jours. Heures estimées: 40h."
            }
        }
