import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError, map, throwError } from 'rxjs';
import { environment } from '../environments/environment';
import { Project } from '../models/project.model';
import { ProjectStatus } from '../models/project-status.model';
import { Team } from '../models/team.model';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private base = environment.apiProject; // ex: http://localhost:8087/projects
  
  // ✅ RETIRÉ - ChatService n'est plus injecté ici
  constructor(private http: HttpClient) {}

  // ------- Projects -------
  create(body: Project): Observable<Project> {
    return this.http.post<Project>(this.base, body).pipe(catchError(this.err));
  }

  get(id: string): Observable<Project> {
    return this.http.get<Project>(`${this.base}/${id}`).pipe(catchError(this.err));
  }

  byManager(managerId: string): Observable<Project[]> {
    return this.http.get<Project[]>(`${this.base}/manager/${managerId}`).pipe(catchError(this.err));
  }

  byMember(memberId: string): Observable<Project[]> {
    return this.http.get<Project[]>(`${this.base}/member/${memberId}`).pipe(catchError(this.err));
  }

  update(id: string, body: Partial<Project>, requesterId: string): Observable<Project> {
    const params = new HttpParams().set('requesterId', requesterId);
    return this.http.put<Project>(`${this.base}/${id}`, body, { params }).pipe(catchError(this.err));
  }

  delete(id: string, requesterId: string): Observable<void> {
    const params = new HttpParams().set('requesterId', requesterId);
    return this.http.delete<void>(`${this.base}/${id}`, { params }).pipe(catchError(this.err));
  }

  byStatus(status: ProjectStatus): Observable<Project[]> {
    return this.http.get<Project[]>(`${this.base}/status/${status}`).pipe(catchError(this.err));
  }

  exists(id: string): Observable<boolean> {
    return this.http.get<boolean>(`${this.base}/${id}/exists`).pipe(catchError(this.err));
  }

  members(id: string): Observable<string[]> {
    return this.http.get<string[]>(`${this.base}/${id}/members`).pipe(catchError(this.err));
  }

  addMember(projectId: string, memberId: string, requesterId: string): Observable<Project> {
    const params = new HttpParams().set('memberId', memberId).set('requesterId', requesterId);
    return this.http.post<Project>(`${this.base}/${projectId}/members`, null, { params }).pipe(catchError(this.err));
  }

  removeMember(projectId: string, memberId: string, requesterId: string): Observable<Project> {
    const params = new HttpParams().set('memberId', memberId).set('requesterId', requesterId);
    return this.http.delete<Project>(`${this.base}/${projectId}/members`, { params }).pipe(catchError(this.err));
  }

  // ------- Teams (per project) -------
  listTeams(projectId: string): Observable<Team[]> {
    return this.http.get<Project>(`${this.base}/${projectId}`)
      .pipe(
        map(p => p?.teams ?? []),
        catchError(this.err)
      );
  }

  // ------- Teams (create/rename/delete) -------
  createTeam(projectId: string, name: string, requesterId: string): Observable<Team> {
    const params = new HttpParams().set('name', name).set('requesterId', requesterId);
    return this.http.post<Team>(`${this.base}/${projectId}/teams`, null, { params })
      .pipe(catchError(this.err));
  }

  renameTeam(teamId: string, name: string, requesterId: string): Observable<Team> {
    const params = new HttpParams().set('name', name).set('requesterId', requesterId);
    return this.http.put<Team>(`${this.base}/teams/${teamId}`, null, { params })
      .pipe(catchError(this.err));
  }

  // ✅ CORRIGÉ - Plus de synchronisation automatique avec le chat
  // La synchronisation est gérée dans le component
  deleteTeam(teamId: string, requesterId: string): Observable<void> {
    const params = new HttpParams().set('requesterId', requesterId);
    return this.http.delete<void>(`${this.base}/teams/${teamId}`, { params })
      .pipe(catchError(this.err));
  }

  // ------- Team members -------
  // ✅ CORRIGÉ - Plus de synchronisation automatique avec le chat
  // La synchronisation est gérée dans le component
  addMemberToTeam(teamId: string, memberId: string, requesterId: string): Observable<Team> {
    const params = new HttpParams().set('memberId', memberId).set('requesterId', requesterId);
    return this.http.post<Team>(`${this.base}/teams/${teamId}/members`, null, { params })
      .pipe(catchError(this.err));
  }

  // ✅ CORRIGÉ - Plus de synchronisation automatique avec le chat
  // La synchronisation est gérée dans le component
  removeMemberFromTeam(teamId: string, memberId: string, requesterId: string): Observable<Team> {
    const params = new HttpParams().set('memberId', memberId).set('requesterId', requesterId);
    return this.http.delete<Team>(`${this.base}/teams/${teamId}/members`, { params })
      .pipe(catchError(this.err));
  }

  /** Vérifie si userId est manager du projet */
  isManager(projectId: string, userId: string): Observable<boolean> {
    return this.http
      .get<boolean>(`${this.base}/${projectId}/isManager/${userId}`)
      .pipe(catchError(this.err));
  }

  /** Vérifie si userId est membre du projet (agrégé sur toutes les équipes) */
  isMember(projectId: string, userId: string): Observable<boolean> {
    return this.http
      .get<boolean>(`${this.base}/${projectId}/isMember/${userId}`)
      .pipe(catchError(this.err));
  }

  // ------- Get All Projects with Teams -------
  getAll(): Observable<Project[]> {
    return this.http.get<Project[]>(this.base).pipe(catchError(this.err));
  }

  private err = (e: any) => throwError(() => e);
}
