// src/app/services/ai-estimation.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { environment } from '../environments/environment';

/**
 * Interfaces alignées sur app/models/project_estimation.py
 */

export type ComplexityLevel = 'SIMPLE' | 'MODERATE' | 'COMPLEX' | 'VERY_COMPLEX';
export type AlertLevel = 'NONE' | 'OVERESTIMATED' | 'REASONABLE' | 'WARNING' | 'CRITICAL';

export interface ProjectEstimationRequest {
  project_id?: number;
  project_name: string;
  description: string;                 // min 50 chars côté backend
  planned_start_date: string;          // 'YYYY-MM-DD'
  planned_end_date: string;            // 'YYYY-MM-DD'
  team_size: number;                   // 1..50
}

export interface FeatureAnalysis {
  feature_name: string;
  estimated_days: number;
  complexity: ComplexityLevel;
  confidence: number;                  // 0..1
}

export interface ComplexityAnalysis {
  total_features: number;
  complexity_score: number;            // 0..100
  complexity_level: ComplexityLevel;
  technologies: string[];
  integrations: string[];
  estimated_workload_hours: number;
  features_breakdown: FeatureAnalysis[];
}

export interface DurationEstimation {
  estimated_duration_days: number;
  min_duration_days: number;
  max_duration_days: number;
  estimated_end_date: string;          // 'YYYY-MM-DD'
  confidence_score: number;            // 0..1
  methodology: string;
}

export interface DeadlineAlert {
  alert_level: AlertLevel;
  message: string;
  should_alert: boolean;
  planned_duration_days: number;
  estimated_duration_days: number;
  deviation_percentage: number;
  recommendations: string[];
}

export interface SimilarProject {
  project_id: number;
  project_name: string;
  similarity_score: number;            // 0..1
  planned_duration_days: number;
  actual_duration_days: number;
  deviation_percentage: number;
  team_size: number;
}

export interface ProjectEstimationResponse {
  project_name: string;
  analysis_date: string;               // 'YYYY-MM-DD'
  complexity_analysis: ComplexityAnalysis;
  duration_estimation: DurationEstimation;
  deadline_alert: DeadlineAlert;
  similar_projects: SimilarProject[];
  summary: string;
  detailed_breakdown: { [key: string]: number };
}

@Injectable({ providedIn: 'root' })
export class AiEstimationService {

  private readonly AI_API_URL: string;

  constructor(private http: HttpClient) {
    // Doit finir par /api/v1/ai pour matcher FastAPI (cf. main.py)
    this.AI_API_URL = environment.aiApiUrl
      ? `${environment.aiApiUrl}`
      : 'http://localhost:8000/api/v1/ai';

    console.log('🤖 AI Estimation Service:', this.AI_API_URL);
  }

  /**
   * Estimation de durée de projet via IA
   * POST /api/v1/ai/estimate
   */
  estimateProjectDuration(request: ProjectEstimationRequest): Observable<ProjectEstimationResponse> {
    console.log('🤖 Appel IA /estimate payload:', request);

    return this.http.post<ProjectEstimationResponse>(
      `${this.AI_API_URL}/estimate`,
      request
    ).pipe(
      tap((response) => {
        console.log('✅ Estimation IA:', response);
        console.log(`📊 Jours estimés: ${response.duration_estimation.estimated_duration_days}`);
        console.log(`⚠️ Niveau alerte: ${response.deadline_alert.alert_level}`);
      }),
      catchError(this.handleError)
    );
  }

  /**
   * Healthcheck API IA
   * GET /api/v1/ai/health
   */
  checkHealth(): Observable<any> {
    const url = `${this.AI_API_URL}/health`;
    return this.http.get<any>(url).pipe(
      tap((res) => console.log('✅ Health IA:', res)),
      catchError(this.handleError)
    );
  }

  /**
   * Gestion des erreurs HTTP
   */
  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'Une erreur est survenue';
    if (error.error instanceof ErrorEvent) {
      errorMessage = `Erreur: ${error.error.message}`;
    } else {
      // FastAPI renvoie souvent { detail: "..."}
      const detail = (error.error && (error.error.detail || error.error.message)) || error.message;
      errorMessage = `Erreur ${error.status}: ${detail}`;
    }
    console.error('❌ Erreur API IA:', errorMessage, error);
    return throwError(() => new Error(errorMessage));
  }
}
