// src/app/pages/my-work/my-work.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin, of } from 'rxjs';
import { switchMap, map } from 'rxjs/operators';

import { Project } from '../../../models/project.model';
import { Team } from '../../../models/team.model';
import { Task } from '../../../models/task.model';
import { TaskStatus } from '../../../models/task-status.model';
import { TaskPriority } from '../../../models/task-priority.model';
import { UserDTO } from '../../../models/auth/userDTO';

import { ProjectService } from '../../../services/project.service';
import { TaskService } from '../../../services/task.service';
import { AccountService } from '../../../services/auth/account.service';

type TeamInfo = { id: string; name: string };
type ProjectView = {
  project: Project;
  myTeams: TeamInfo[];
  tasks: Task[];
  byStatus: Record<TaskStatus, Task[]>;
  filtered: Record<TaskStatus, Task[]>;
};

@Component({
  standalone: true,
  selector: 'app-my-work',
  imports: [CommonModule, FormsModule],
  templateUrl: './my-work.component.html',
  styleUrls: ['./my-work.component.css'],
})
export class MyWorkComponent implements OnInit {
  TaskStatus = TaskStatus;
  TaskPriority = TaskPriority;

  me?: UserDTO;
  loading = false;
  error?: string;
  views: ProjectView[] = [];

  // Filtres
  q = '';
  selStatuses = new Set<TaskStatus>([
    TaskStatus.TO_DO, TaskStatus.IN_PROGRESS, TaskStatus.BLOCKED, TaskStatus.DONE
  ]);
  selPriorities = new Set<TaskPriority>([
    TaskPriority.LOW, TaskPriority.MEDIUM, TaskPriority.HIGH, TaskPriority.CRITICAL
  ]);
  onlyLate = false;
  soonDays = 3;

  constructor(
    private account: AccountService,
    private projects: ProjectService,
    private tasks: TaskService
  ) {}

  private asId(v: unknown) { return v == null ? '' : String(v); }

  ngOnInit(): void {
    this.loading = true;

    this.account.getPrincipal().pipe(
      switchMap(u => {
        this.me = u;
        const myId = this.asId(u.id);
        return forkJoin({
          m: this.projects.byManager(myId),
          a: this.projects.byMember(myId),
        }).pipe(
          map(({ m, a }) => {
            const mapP = new Map<string, Project>();
            [...(m ?? []), ...(a ?? [])].forEach(p => mapP.set(this.asId(p.id), p));
            return Array.from(mapP.values());
          })
        );
      }),
      switchMap((projList: Project[]) => {
        if (!this.me) return of([]);
        const meId = this.asId(this.me.id);

        const perProject$ = projList.map(p => {
          const pid = this.asId(p.id);
          return forkJoin({
            teams: this.projects.listTeams(pid),
            allTasks: this.tasks.listByProject(Number(pid), meId),
          }).pipe(
            map(({ teams, allTasks }) => {
              const myTasks = (allTasks ?? [])
                .filter(t => this.asId(t.assignedUserId) === meId)
                .map(t => this.normalizePriority(t)); // assure une priorité
              if (!myTasks.length) return null;

              const myTeams = (teams ?? [])
                .filter(t => (t.memberIds ?? []).map(this.asId.bind(this)).includes(meId))
                .map((t: Team) => ({ id: this.asId(t.id), name: t.name || 'Équipe' }));

              const byStatus = this.buildBuckets(myTasks);
              const filtered = this.applyFilterOn(byStatus);
              const view: ProjectView = { project: p, myTeams, tasks: myTasks, byStatus, filtered };
              return view;
            })
          );
        });

        return perProject$.length ? forkJoin(perProject$) : of([]);
      }),
      map(arr => (arr as (ProjectView | null)[]).filter(Boolean) as ProjectView[])
    ).subscribe({
      next: v => { this.views = v; this.loading = false; },
      error: () => { this.error = 'Chargement impossible'; this.loading = false; }
    });
  }

  // Normalisation priorité
  private normalizePriority(t: Task): Task {
    if (t.priority == null) t.priority = TaskPriority.MEDIUM;
    return t;
  }
  labelPriority(p?: TaskPriority): string {
    switch (p) {
      case TaskPriority.CRITICAL: return 'Critique';
      case TaskPriority.HIGH:     return 'Haute';
      case TaskPriority.MEDIUM:   return 'Moyenne';
      case TaskPriority.LOW:      return 'Faible';
      default:                    return 'Moyenne';
    }
  }

  // Filtres
  onFiltersChange(): void {
    this.views = this.views.map(v => ({
      ...v,
      filtered: this.applyFilterOn(v.byStatus),
    }));
  }
  toggleStatus(s: TaskStatus, on: boolean) {
    on ? this.selStatuses.add(s) : this.selStatuses.delete(s);
    this.onFiltersChange();
  }
  togglePriority(p: TaskPriority, on: boolean) {
    on ? this.selPriorities.add(p) : this.selPriorities.delete(p);
    this.onFiltersChange();
  }
  private applyFilterOn(by: Record<TaskStatus, Task[]>): Record<TaskStatus, Task[]> {
    const out: Record<TaskStatus, Task[]> = {
      [TaskStatus.TO_DO]: [],
      [TaskStatus.IN_PROGRESS]: [],
      [TaskStatus.DONE]: [],
      [TaskStatus.BLOCKED]: [],
    };
    const q = this.q.trim().toLowerCase();
    const keep = (t: Task) => {
      if (!this.selStatuses.has(t.status as TaskStatus)) return false;
      if (!this.selPriorities.has((t.priority as TaskPriority) ?? TaskPriority.MEDIUM)) return false;
      if (q) {
        const s = `${t.title ?? ''} ${t.description ?? ''}`.toLowerCase();
        if (!s.includes(q)) return false;
      }
      if (this.onlyLate && !this.isLate(t)) return false;
      return true;
    };
    (Object.keys(by) as (keyof typeof by)[]).forEach(k => {
      out[k as TaskStatus] = (by[k as TaskStatus] ?? []).filter(keep);
    });
    return out;
  }

  private buildBuckets(tasks: Task[]) {
    const byStatus: Record<TaskStatus, Task[]> = {
      [TaskStatus.TO_DO]: [],
      [TaskStatus.IN_PROGRESS]: [],
      [TaskStatus.DONE]: [],
      [TaskStatus.BLOCKED]: [],
    };
    tasks.forEach(t => {
      const k = (t.status as TaskStatus) ?? TaskStatus.TO_DO;
      byStatus[k].push(t);
    });
    return byStatus;
  }

  // Couleurs / classes
  daysUntil(t?: Task): number | null {
    if (!t?.dueDate) return null;
    const d = new Date(t.dueDate);
    const today = new Date();
    d.setHours(0,0,0,0);
    today.setHours(0,0,0,0);
    const diff = (d.getTime() - today.getTime()) / 86400000;
    return Math.trunc(diff);
  }
  isLate(t: Task): boolean {
    const d = this.daysUntil(t);
    return d !== null && d < 0;
  }
  isSoon(t: Task): boolean {
    const d = this.daysUntil(t);
    return d !== null && d >= 0 && d <= this.soonDays;
  }
  priorityClass(t: Task): string {
    const p = (t.priority as TaskPriority) ?? TaskPriority.MEDIUM;
    switch (p) {
      case TaskPriority.CRITICAL: return 'prio-critical';
      case TaskPriority.HIGH:     return 'prio-high';
      case TaskPriority.MEDIUM:   return 'prio-medium';
      default:                    return 'prio-low';
    }
  }
  dueClass(t: Task): string {
    if (this.isLate(t)) return 'due-late';
    if (this.isSoon(t)) return 'due-soon';
    return 'due-normal';
  }
  cardClass(t: Task): string {
    return `card ${this.priorityClass(t)} ${this.dueClass(t)}`;
  }

  // Affichage équipes
  teamNames(v: { myTeams?: { name?: string }[] }): string {
    return (v.myTeams ?? []).map(t => t?.name ?? 'Équipe').join(', ');
  }

  // Drag simple via boutons
  move(t: Task, s: TaskStatus) {
    if (!this.me || !t.id) return;
    const requesterId = this.asId(this.me.id);
    this.tasks.changeStatus(Number(t.id), s, requesterId).subscribe({
      next: () => {
        t.status = s;
        const pv = this.views.find(x => this.asId(x.project.id) === this.asId(t.projectId));
        if (!pv) return;
        pv.byStatus = this.buildBuckets(pv.tasks);
        pv.filtered = this.applyFilterOn(pv.byStatus);
      },
      error: () => this.error = 'Changement de statut refusé',
    });
  }
}
