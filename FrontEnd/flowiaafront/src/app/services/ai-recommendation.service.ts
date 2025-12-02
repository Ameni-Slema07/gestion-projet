// src/app/services/ai-recommendation.service.ts
import { Injectable, Inject, Optional } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { catchError, map, Observable, throwError } from 'rxjs';
import { environment } from '../environments/environment';


export const AI_API_URL = 'AI_API_URL';

// --------- Types requête/réponse ----------
export type RecommendationRequest = {
  task_title?: string;
  task_description: string;
  project_id?: number | string;
  required_competences?: string[];
  estimated_hours?: number;
  duration_days?: number;
  due_date?: string;     // 'YYYY-MM-DD'
  topN?: number;
};

export type BackendRecommendation = {
  user_id: string | number;
  username: string;
  first_name?: string; last_name?: string; email?: string;
  score: number; raw_score?: number;
  matching_competences?: string[];
  years_of_experience?: number;
  current_workload?: number;
  is_available: boolean;
  availability_status: string;
  workload_details?: {
    total_hours_committed?: number;
    available_hours?: number;
    capacity_percentage?: number;
    can_take_task?: boolean;
  };
};

export type UiWorkload = {
  total_hours_committed: number;
  available_hours: number;
  capacity_percentage: number;
  active_tasks_count: number;
  can_take_task: boolean;
};
export type UiRecommendation = {
  user_id: number;
  username: string;
  email: string;
  full_name: string;
  score: number;
  matching_competences: string[];
  all_competences: string[];
  is_available: boolean;
  availability_status: string;
  workload_details: UiWorkload;
};
export type UiRecommendationResponse = {
  task_title: string;
  total_candidates_analyzed: number;
  recommendations: UiRecommendation[];
};

// --------- Helper ----------
function resolveBaseUrl(injected?: string | null): string {
  const envUrl = environment?.aiApiUrl || '';
  const base = (injected || envUrl || '/api/v1/ai').replace(/\/+$/,'');
  return base;
}

@Injectable({ providedIn: 'root' })
export class AiRecommendationService {
  private readonly json = new HttpHeaders({ 'Content-Type': 'application/json' });
  private readonly base: string;

  constructor(
    private http: HttpClient,
    @Optional() @Inject(AI_API_URL) injectedBaseUrl?: string
  ) {
    // initialisation ici pour éviter ts(2729)
    this.base = resolveBaseUrl(injectedBaseUrl);
  }

  recommendMembers(req: RecommendationRequest): Observable<UiRecommendationResponse> {
    if (!req.task_description?.trim()) {
      throw new Error('La description de la tâche est requise');
    }
    if (!req.project_id) {
      throw new Error("L'ID du projet est requis");
    }

    // Normaliser les valeurs pour l'API
    const projectId = typeof req.project_id === 'string' ? parseInt(req.project_id, 10) : req.project_id;
    if (isNaN(projectId)) {
      throw new Error('ID de projet invalide');
    }
    
    const payload = {
      task_description: req.task_description.trim(),
      project_id: projectId,
      required_competences: req.required_competences?.filter(c => c?.trim()),
      estimated_hours: req.estimated_hours ? Math.max(0, Math.round(req.estimated_hours)) : undefined,
      duration_days: req.duration_days ? Math.max(1, Math.round(req.duration_days)) : undefined,
      due_date: req.due_date?.trim(),
      topN: Number.isFinite(req.topN as number) ? Math.max(1, Math.round(req.topN as number)) : 5
    };

    return this.http
      .post<BackendRecommendation[]>(`${this.base}/recommend`, payload, {
        headers: this.json,
      })
      .pipe(
        map(list => {
          if (!Array.isArray(list)) {
            throw new Error('Format de réponse invalide');
          }
          return this.adaptResponse(list, req.task_description);
        }),
        catchError((error: HttpErrorResponse) => {
          let message: string;
          
          if (error.error instanceof ErrorEvent) {
            // Erreur client-side ou réseau
            message = "Erreur réseau lors de l'appel au service d'IA";
          } else {
            // Erreur backend
            switch (error.status) {
              case 404:
                message = "Le service d'IA n'est pas disponible";
                break;
              case 400:
                message = error.error?.detail || 'Paramètres invalides';
                break;
              case 401:
              case 403:
                message = 'Non autorisé';
                break;
              case 408:
              case 504:
                message = "Le service d'IA met trop de temps à répondre";
                break;
              case 500:
                message = "Erreur interne du service d'IA";
                break;
              default:
                message = "Erreur lors de l'appel au service d'IA";
            }
          }
          
          return throwError(() => new Error(message));
        })
      );
  }

  health(): Observable<{ status: string }> {
    return this.http.get<{ status: string }>(`${this.base}/health`);
  }

  // --------- Adaptation Back -> UI ----------
  private adaptResponse(list: BackendRecommendation[], taskDesc: string): UiRecommendationResponse {
    const recs: UiRecommendation[] = (list || []).map(r => {
      const first = (r.first_name ?? '').trim();
      const last  = (r.last_name ?? '').trim();
      const wl: UiWorkload = {
        total_hours_committed: r.workload_details?.total_hours_committed ?? 0,
        available_hours:       r.workload_details?.available_hours ?? 0,
        capacity_percentage:   r.workload_details?.capacity_percentage ?? 0,
        active_tasks_count:    r.current_workload ?? 0,
        can_take_task:         r.workload_details?.can_take_task ?? true
      };
      return {
        user_id: Number(r.user_id),
        username: r.username,
        email: r.email ?? '',
        full_name: `${first} ${last}`.trim() || r.username,
        score: r.score,
        matching_competences: r.matching_competences ?? [],
        all_competences: [],
        is_available: r.is_available,
        availability_status: r.availability_status,
        workload_details: wl
      };
    });

    return {
      task_title: taskDesc,
      total_candidates_analyzed: recs.length,
      recommendations: recs
    };
  }
}
