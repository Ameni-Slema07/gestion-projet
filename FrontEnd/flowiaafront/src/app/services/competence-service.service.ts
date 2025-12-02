// src/app/services/competence.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from '../environments/environment';
import { Competence } from '../models/competence.model';

@Injectable({ providedIn: 'root' })
export class CompetenceService {
  private base = environment.apiCompetence; // ex: http://localhost:8085/api/competences

  constructor(private http: HttpClient) {}

  /** 🔹 Ajouter une compétence */
  create(competence: Competence): Observable<Competence> {
    return this.http.post<Competence>(this.base, competence)
      .pipe(catchError(this.err));
  }

  /** 🔹 Récupérer toutes les compétences */
  listAll(): Observable<Competence[]> {
    return this.http.get<Competence[]>(this.base)
      .pipe(catchError(this.err));
  }

  /** 🔹 Récupérer les compétences d’un utilisateur */
  listByUser(userId: string): Observable<Competence[]> {
    return this.http.get<Competence[]>(`${this.base}/user/${userId}`)
      .pipe(catchError(this.err));
  }

  /** 🔹 Mettre à jour une compétence */
  update(id: number, patch: Partial<Competence>): Observable<Competence> {
    return this.http.put<Competence>(`${this.base}/${id}`, patch)
      .pipe(catchError(this.err));
  }

  /** 🔹 Supprimer une compétence */
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`)
      .pipe(catchError(this.err));
  }

  /** ⚠️ Gestion des erreurs */
  private err = (e: any) => throwError(() => e);
}
