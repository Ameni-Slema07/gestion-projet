import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from '../environments/environment';

// ⚠️ Utilise le modèle de l’app, pas dhtmlx-gantt
import { Task as AppTask } from '../models/task.model';
import { TaskStatus } from '../models/task-status.model';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private base = environment.apiTask;
  constructor(private http: HttpClient) {}

  create(task: AppTask, requesterId: string): Observable<AppTask> {
    const params = new HttpParams().set('requesterId', requesterId);
    return this.http.post<AppTask>(this.base, task, { params }).pipe(catchError(this.err));
  }

  listByProject(projectId: number, requesterId: string): Observable<AppTask[]> {
    const params = new HttpParams().set('requesterId', requesterId);
    return this.http.get<AppTask[]>(`${this.base}/project/${projectId}`, { params }).pipe(catchError(this.err));
  }

  update(id: number, patch: Partial<AppTask>, requesterId: string): Observable<AppTask> {
    const params = new HttpParams().set('requesterId', requesterId);
    return this.http.put<AppTask>(`${this.base}/${id}`, patch, { params }).pipe(catchError(this.err));
  }

  delete(id: number, requesterId: string): Observable<void> {
    const params = new HttpParams().set('requesterId', requesterId);
    return this.http.delete<void>(`${this.base}/${id}`, { params }).pipe(catchError(this.err));
  }

  changeStatus(id: number, status: TaskStatus, requesterId: string): Observable<AppTask> {
    const params = new HttpParams().set('status', status).set('requesterId', requesterId);
    return this.http.put<AppTask>(`${this.base}/${id}/status`, null, { params }).pipe(catchError(this.err));
  }
  getAllTasksByProject(projectId: number): Observable<AppTask[]> {
    return this.http.get<AppTask[]>(`${this.base}/internal/project/${projectId}`).pipe(catchError(this.err));
  }
  private err = (e: any) => throwError(() => e);
}