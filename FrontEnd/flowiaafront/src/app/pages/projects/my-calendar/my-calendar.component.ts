// src/app/pages/my-calendar/my-calendar.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin, of } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

import { Project } from '../../../models/project.model';
import { Task } from '../../../models/task.model';
import { TaskStatus } from '../../../models/task-status.model';
import { TaskPriority } from '../../../models/task-priority.model';
import { UserDTO } from '../../../models/auth/userDTO';

import { ProjectService } from '../../../services/project.service';
import { TaskService } from '../../../services/task.service';
import { AccountService } from '../../../services/auth/account.service';

type CalTask = Task & { project?: Project };

@Component({
  standalone: true,
  selector: 'app-my-calendar',
  imports: [CommonModule, FormsModule, DatePipe],
  templateUrl: './my-calendar.component.html',
  styleUrls: ['./my-calendar.component.css'],
})
export class MyCalendarComponent implements OnInit {
  TaskStatus = TaskStatus;
  TaskPriority = TaskPriority;

  me?: UserDTO;
  loading = false;
  error?: string;

  // calendrier
  viewYear = new Date().getFullYear();
  viewMonth = new Date().getMonth(); // 0..11
  weeks: { days: { date: Date; inMonth: boolean; items: CalTask[] }[] }[] = [];

  // données
  projects: Project[] = [];
  allMyTasks: CalTask[] = [];

  // filtres
  q = '';
  selStatuses = new Set<TaskStatus>([TaskStatus.TO_DO, TaskStatus.IN_PROGRESS, TaskStatus.BLOCKED, TaskStatus.DONE]);
  selPriorities = new Set<TaskPriority>([TaskPriority.LOW, TaskPriority.MEDIUM, TaskPriority.HIGH, TaskPriority.CRITICAL]);
  onlyLate = false;
  soonDays = 3;
  selectedProjectId: string = 'ALL'; // 'ALL' | projectId

  // popup
  showDialog = false;
  selected?: CalTask;

  constructor(
    private account: AccountService,
    private projectsSvc: ProjectService,
    private tasksSvc: TaskService,
  ) {}

  private asId(v: unknown) { return v == null ? '' : String(v); }

  ngOnInit(): void {
    this.loading = true;
    this.account.getPrincipal().pipe(
      switchMap(u => {
        this.me = u;
        const myId = this.asId(u.id);
        return forkJoin({ m: this.projectsSvc.byManager(myId), a: this.projectsSvc.byMember(myId) }).pipe(
          map(({ m, a }) => {
            const mapP = new Map<string, Project>();
            [...(m ?? []), ...(a ?? [])].forEach(p => mapP.set(this.asId(p.id), p));
            return Array.from(mapP.values());
          })
        );
      }),
      switchMap((ps: Project[]) => {
        this.projects = ps;
        if (!this.me || !ps.length) return of<CalTask[]>([]);
        const meId = this.asId(this.me.id);
        const calls = ps.map(p =>
          this.tasksSvc.listByProject(Number(this.asId(p.id)), meId).pipe(
            map(tasks => (tasks ?? [])
              .filter(t => this.asId(t.assignedUserId) === meId)
              .map(t => this.normalizePriority({ ...t, project: p }))
            )
          )
        );
        return calls.length ? forkJoin(calls).pipe(map(arr => arr.flat())) : of<CalTask[]>([]);
      })
    ).subscribe({
      next: tasks => { this.allMyTasks = tasks; this.buildCalendar(); this.loading = false; },
      error: () => { this.error = 'Chargement impossible'; this.loading = false; }
    });
  }

  // ===== calendrier =====
  buildCalendar(): void {
    const y = this.viewYear, m = this.viewMonth;
    const first = new Date(y, m, 1);
    const start = new Date(first);
    start.setDate(first.getDate() - ((first.getDay() + 6) % 7)); // Lundi=0
    const weeks: any[] = [];
    for (let w = 0; w < 6; w++) {
      const days: any[] = [];
      for (let d = 0; d < 7; d++) {
        const cur = new Date(start);
        cur.setDate(start.getDate() + w * 7 + d);
        const inMonth = cur.getMonth() === m;
        const items = this.tasksOnDate(cur);
        days.push({ date: cur, inMonth, items });
      }
      weeks.push({ days });
    }
    while (weeks.length && weeks[weeks.length - 1].days.every((x: any) => !x.inMonth && (x.items?.length ?? 0) === 0)) {
      weeks.pop();
    }
    this.weeks = weeks;
  }

  prevMonth(){ if (this.viewMonth === 0){ this.viewMonth = 11; this.viewYear--; } else this.viewMonth--; this.buildCalendar(); }
  nextMonth(){ if (this.viewMonth === 11){ this.viewMonth = 0; this.viewYear++; } else this.viewMonth++; this.buildCalendar(); }
  today(){ const n = new Date(); this.viewYear = n.getFullYear(); this.viewMonth = n.getMonth(); this.buildCalendar(); }

  private sameDay(a: Date, b: Date): boolean {
    return a.getFullYear()===b.getFullYear() && a.getMonth()===b.getMonth() && a.getDate()===b.getDate();
  }

  private tasksOnDate(d: Date): CalTask[] {
    const pool = this.filteredPool();
    return pool.filter(t => {
      if (!t.dueDate) return false;
      const td = new Date(t.dueDate); td.setHours(0,0,0,0);
      return this.sameDay(td, d);
    }).sort((a, b) => this.priorityRank(b.priority) - this.priorityRank(a.priority));
  }

  // ===== filtres =====
  onFiltersChange(): void { this.buildCalendar(); }

  toggleStatus(s: TaskStatus, on: boolean) {
    on ? this.selStatuses.add(s) : this.selStatuses.delete(s);
    this.onFiltersChange();
  }
  togglePriority(p: TaskPriority, on: boolean) {
    on ? this.selPriorities.add(p) : this.selPriorities.delete(p);
    this.onFiltersChange();
  }
  private filteredPool(): CalTask[] {
    const q = this.q.trim().toLowerCase();
    return this.allMyTasks.filter(t => {
      if (this.selectedProjectId !== 'ALL' && this.asId(t.project?.id) !== this.selectedProjectId) return false;
      if (!this.selStatuses.has(t.status as TaskStatus)) return false;
      if (!this.selPriorities.has((t.priority as TaskPriority) ?? TaskPriority.MEDIUM)) return false;
      if (this.onlyLate && !this.isLate(t)) return false;
      if (q) {
        const s = `${t.title ?? ''} ${t.description ?? ''} ${t.project?.name ?? ''}`.toLowerCase();
        if (!s.includes(q)) return false;
      }
      return true;
    });
  }

  // ===== popup =====
  open(t: CalTask){ this.selected = t; this.showDialog = true; }
  close(){ this.showDialog = false; this.selected = undefined; }
  move(s: TaskStatus){
    if (!this.selected?.id || !this.me) return;
    const id = Number(this.selected.id);
    const requesterId = this.asId(this.me.id);
    this.tasksSvc.changeStatus(id, s, requesterId).subscribe({
      next: () => { if (this.selected) this.selected.status = s; this.buildCalendar(); this.close(); },
      error: () => this.error = 'Changement de statut refusé',
    });
  }

  // ===== styles/labels =====
  private normalizePriority<T extends Task>(t: T): T { if (t.priority == null) (t as any).priority = TaskPriority.MEDIUM; return t; }
  private priorityRank(p: TaskPriority | undefined): number {
    switch (p) { case TaskPriority.CRITICAL: return 4; case TaskPriority.HIGH: return 3; case TaskPriority.MEDIUM: return 2; case TaskPriority.LOW: return 1; default: return 2; }
  }
  labelPriority(p?: TaskPriority): string {
    switch (p) { case TaskPriority.CRITICAL: return 'Critique'; case TaskPriority.HIGH: return 'Haute'; case TaskPriority.MEDIUM: return 'Moyenne'; case TaskPriority.LOW: return 'Faible'; default: return 'Moyenne'; }
  }
  monthLabel(y: number, m: number): string { return new Date(y, m, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' }); }
  isToday(d: Date): boolean { const n = new Date(); n.setHours(0,0,0,0); const c = new Date(d); c.setHours(0,0,0,0); return this.sameDay(n, c); }
  priorityClass(t: Task): string {
    const p = (t.priority as TaskPriority) ?? TaskPriority.MEDIUM;
    switch (p) { case TaskPriority.CRITICAL: return 'prio-critical'; case TaskPriority.HIGH: return 'prio-high'; case TaskPriority.MEDIUM: return 'prio-medium'; default: return 'prio-low'; }
  }
  statusDot(s?: TaskStatus): string {
    switch (s) { case TaskStatus.DONE: return 'st-done'; case TaskStatus.IN_PROGRESS: return 'st-ip'; case TaskStatus.BLOCKED: return 'st-block'; default: return 'st-todo'; }
  }
  daysUntil(t?: Task): number | null {
    if (!t?.dueDate) return null; const d = new Date(t.dueDate), today = new Date();
    d.setHours(0,0,0,0); today.setHours(0,0,0,0);
    return Math.trunc((d.getTime() - today.getTime()) / 86400000);
  }
  isLate(t: Task): boolean { const d = this.daysUntil(t); return d !== null && d < 0; }
}
