# app/api/v1/endpoints/recommendation.py
from fastapi import APIRouter, HTTPException
from typing import List, Optional
from datetime import date
import logging
from pydantic import BaseModel

from app.services.recommendation_service import recommendation_service

router = APIRouter()
logger = logging.getLogger(__name__)

class WorkloadDetails(BaseModel):
    total_hours_committed: int
    available_hours: int
    capacity_percentage: float
    can_take_task: bool

class MemberRecommendation(BaseModel):
    user_id: str
    username: str
    firstName: str = ""
    lastName: str = ""
    email: str
    score: float
    matching_competences: List[str] = []
    years_of_experience: int = 0
    current_workload: int = 0
    is_available: bool = True
    availability_status: str = ""
    workload_details: Optional[WorkloadDetails] = None
    conflicting_tasks_count: int = 0
    next_available_date: Optional[date] = None

class RecommendationRequest(BaseModel):
    task_description: str
    project_id: int
    required_competences: Optional[List[str]] = None
    topN: Optional[int] = 5
    due_date: Optional[date] = None
    duration_days: Optional[int] = None
    estimated_hours: Optional[int] = None

@router.post("/recommend", response_model=List[MemberRecommendation])
async def recommend_member(request: RecommendationRequest):
    """Recommande les meilleurs membres pour une tâche"""
    try:
        if not request.task_description or not request.project_id:
            raise HTTPException(
                status_code=400, 
                detail="task_description et project_id sont requis"
            )
        
        recommendations = recommendation_service.recommend_members(
            task_description=request.task_description,
            project_id=request.project_id,
            required_competences=request.required_competences or [],
            topN=request.topN or 5,
            due_date=request.due_date,
            duration_days=request.duration_days,
            estimated_hours=request.estimated_hours
        )
        
        # Convertir en objets MemberRecommendation
        result = []
        for rec in recommendations:
            workload_details = None
            if rec.get('workload_details'):
                workload_details = WorkloadDetails(**rec['workload_details'])
            
            result.append(MemberRecommendation(
                user_id=rec['user_id'],
                username=rec['username'],
                firstName=rec.get('first_name', ''),
                lastName=rec.get('last_name', ''),
                email=rec['email'],
                score=rec['score'],
                matching_competences=rec.get('matching_competences', []),
                years_of_experience=rec.get('years_of_experience', 0),
                current_workload=rec.get('current_workload', 0),
                is_available=rec.get('is_available', True),
                availability_status=rec.get('availability_status', ''),
                workload_details=workload_details,
                conflicting_tasks_count=rec.get('conflicting_tasks_count', 0),
                next_available_date=rec.get('next_available_date')
            ))
        
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Erreur recommandation: {e}")
        raise HTTPException(status_code=500, detail=f"Erreur lors de la recommandation: {str(e)}")

@router.get("/project/{project_id}/members")
async def get_project_members(project_id: int):
    """Liste les membres d'un projet"""
    try:
        members = recommendation_service.get_project_members(project_id)
        return {
            "project_id": project_id, 
            "members_count": len(members), 
            "members": list(members)
        }
    except Exception as e:
        logger.error(f"Erreur récupération membres: {e}")
        raise HTTPException(status_code=500, detail=str(e))