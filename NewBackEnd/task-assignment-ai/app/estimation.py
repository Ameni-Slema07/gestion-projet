# app/api/v1/endpoints/estimation.py
from fastapi import APIRouter, HTTPException
import logging
from datetime import date
from pydantic import BaseModel
from typing import Optional

from app.services.duration_estimator import duration_estimator

router = APIRouter()
logger = logging.getLogger(__name__)

class EstimationRequest(BaseModel):
    project_name: str
    description: str
    planned_start_date: date
    planned_end_date: date
    team_size: int
    project_id: Optional[int] = None

@router.post("/estimate")
async def estimate_project(request: EstimationRequest):
    """Estime la durée d'un projet avec IA"""
    try:
        if not request.description or not request.project_name:
            raise HTTPException(status_code=400, detail="project_name et description sont requis")
        
        if request.team_size < 1:
            raise HTTPException(status_code=400, detail="team_size doit être au moins 1")
        
        result = duration_estimator.estimate_project(
            project_name=request.project_name,
            description=request.description,
            planned_start_date=request.planned_start_date,
            planned_end_date=request.planned_end_date,
            team_size=request.team_size,
            project_id=request.project_id
        )
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Erreur estimation projet: {e}")
        raise HTTPException(status_code=500, detail=f"Erreur lors de l'estimation: {str(e)}")