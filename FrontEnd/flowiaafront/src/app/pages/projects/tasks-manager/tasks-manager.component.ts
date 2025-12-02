// src/app/pages/tasks/tasks-manager.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';

// Modèles existants
import { Project } from '../../../models/project.model';
import { UserDTO } from '../../../models/auth/userDTO';
import { Team } from '../../../models/team.model';
import { TaskPriority } from '../../../models/task-priority.model';
import { TaskStatus } from '../../../models/task-status.model';
import { Task } from '../../../models/task.model';

// Services existants
import { ProjectService } from '../../../services/project.service';
import { AccountService } from '../../../services/auth/account.service';
import { TaskService } from '../../../services/task.service';

// 🤖 Service IA (nouvelle version)
import {
  AiRecommendationService,
  RecommendationRequest,
  UiRecommendation
} from '../../../services/ai-recommendation.service';

type TaskForm = {
  title: string;
  description?: string;
  dueDate?: string;
  duration?: number;
  priority: TaskPriority;
  assignedUserId?: string;
};

@Component({
  selector: 'app-tasks-manager',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './tasks-manager.component.html',
  styleUrls: ['./tasks-manager.component.css'],
})
export class TasksManagerComponent implements OnInit {
  me?: UserDTO;
  projects: Project[] = [];
  selectedProjectId?: string;
  accounts: UserDTO[] = [];
  projectMemberIds: string[] = [];
  tasks: Task[] = [];
  loading = false;
  error?: string;
  showDialog = false;
  isEditing = false;
  editingId?: number;

  form: TaskForm = {
    title: '',
    description: '',
    dueDate: '',
    duration: undefined,
    priority: TaskPriority.MEDIUM,
    assignedUserId: '',
  };

  // 🤖 IA
  selectedTaskForAI?: Task;
  aiRecommendations: UiRecommendation[] = [];
  showAIPanel = false;
  aiLoading = false;
  aiError?: string;

  statusOptions = [
    { label: 'À faire', value: TaskStatus.TO_DO },
    { label: 'En cours', value: TaskStatus.IN_PROGRESS },
    { label: 'Terminé', value: TaskStatus.DONE },
    { label: 'Bloqué', value: TaskStatus.BLOCKED },
  ];

  priorityOptions = [
    { label: 'Faible', value: TaskPriority.LOW },
    { label: 'Moyenne', value: TaskPriority.MEDIUM },
    { label: 'Haute', value: TaskPriority.HIGH },
    { label: 'Critique', value: TaskPriority.CRITICAL },
  ];

  constructor(
    private projectSvc: ProjectService,
    private accountSvc: AccountService,
    private taskSvc: TaskService,
    private aiRecoSvc: AiRecommendationService,
  ) {}

  asId(v: unknown): string { return v == null ? '' : String(v); }

  ngOnInit(): void {
    this.loading = true;
    this.accountSvc.getPrincipal().subscribe({
      next: u => {
        this.me = u;
        this.loadProjects(this.asId(u.id));
        this.loadAccounts();
      },
      error: () => { this.error = 'Profil introuvable'; this.loading = false; },
    });
  }

  private loadProjects(userId: string) {
    forkJoin({ m: this.projectSvc.byManager(userId), a: this.projectSvc.byMember(userId) })
      .subscribe({
        next: ({ m, a }) => {
          const map = new Map<string, Project>();
          [...(m ?? []), ...(a ?? [])].forEach(p => map.set(this.asId(p.id), p));
          this.projects = Array.from(map.values());
          if (this.projects.length && !this.selectedProjectId) {
            this.selectedProjectId = this.asId(this.projects[0].id);
            this.onSelectProject();
          }
          this.loading = false;
        },
        error: () => { this.error = 'Erreur chargement projets'; this.loading = false; }
      });
  }

  private loadAccounts() {
    this.accountSvc.listAccounts().subscribe({
      next: list => this.accounts = list ?? [],
      error: () => this.accounts = [],
    });
  }

  onSelectProject(): void {
    if (!this.selectedProjectId || !this.me) { this.tasks = []; this.projectMemberIds = []; return; }
    this.projectSvc.listTeams(this.selectedProjectId).subscribe({
      next: (ts: Team[]) => {
        const set = new Set<string>();
        ts.forEach(t => (t.memberIds ?? []).forEach(mid => set.add(this.asId(mid))));
        this.projectMemberIds = Array.from(set);
        this.loadTasks();
      },
      error: () => { this.projectMemberIds = []; this.tasks = []; },
    });
  }

  private loadTasks(): void {
    if (!this.selectedProjectId || !this.me) return;
    const projectIdNum = Number(this.selectedProjectId);
    const requesterId = this.asId(this.me.id);

    forkJoin({
      isMgr: this.projectSvc.isManager(this.selectedProjectId, requesterId),
      isMem: this.projectSvc.isMember(this.selectedProjectId, requesterId),
    }).subscribe({
      next: ({ isMgr, isMem }) => {
        if (!isMgr && !isMem) { this.tasks = []; this.error = "Vous n'avez pas accès à ce projet"; return; }
        this.taskSvc.listByProject(projectIdNum, requesterId).subscribe({
          next: ts => this.tasks = isMgr ? (ts ?? []) : (ts ?? []).filter(t => this.asId(t.assignedUserId) === requesterId),
          error: () => this.error = 'Erreur chargement tâches',
        });
      },
      error: () => this.error = 'Erreur de vérification des droits',
    });
  }

  availableMembers(): UserDTO[] {
    return this.accounts.filter(a => this.projectMemberIds.includes(this.asId(a.id)));
  }

  displayUser(u?: UserDTO): string {
    if (!u) return '-';
    const fn = (u as any).firstName ?? (u as any).firsName ?? '';
    const ln = (u as any).lastName ?? '';
    return `${fn} ${ln}`.trim() || (u as any).username || this.asId(u.id);
  }

  openCreate(): void {
    this.isEditing = false;
    this.editingId = undefined;
    this.form = { title: '', description: '', dueDate: '', duration: undefined, priority: TaskPriority.MEDIUM, assignedUserId: '' };
    this.showDialog = true;
  }

  openEdit(t: Task): void {
    this.isEditing = true;
    this.editingId = Number(t.id);
    this.form = {
      title: t.title || '',
      description: t.description || '',
      dueDate: t.dueDate ? t.dueDate.slice(0, 10) : '',
      duration: t.duration || undefined,
      priority: t.priority ?? TaskPriority.MEDIUM,
      assignedUserId: t.assignedUserId ? this.asId(t.assignedUserId) : '',
    };
    this.showDialog = true;
  }

  save(): void {
    if (!this.me || !this.selectedProjectId || !this.form.title.trim()) return;

    if (this.form.assignedUserId && !this.projectMemberIds.includes(this.form.assignedUserId)) {
      this.error = 'Le membre sélectionné ne fait pas partie de ce projet'; return;
    }

    const payload: Partial<Task> = {
      title: this.form.title.trim(),
      description: this.form.description?.trim() || '',
      projectId: Number(this.selectedProjectId),
      assignedUserId: this.form.assignedUserId ? String(this.form.assignedUserId) : undefined,
      priority: this.form.priority,
      status: this.isEditing ? undefined : TaskStatus.TO_DO,
      dueDate: this.form.dueDate ? `${this.form.dueDate}T00:00:00` : undefined,
      duration: this.form.duration,
    };

    const requesterId = this.asId(this.me.id);

    this.projectSvc.isManager(this.selectedProjectId, requesterId).subscribe({
      next: isMgr => {
        if (!isMgr) { this.error = "Vous n'êtes pas le manager de ce projet"; return; }
        const req$ = this.isEditing && this.editingId
          ? this.taskSvc.update(this.editingId, payload, requesterId)
          : this.taskSvc.create(payload as Task, requesterId);

        req$.subscribe({
          next: () => { this.showDialog = false; this.loadTasks(); },
          error: () => this.error = 'Erreur lors de la sauvegarde',
        });
      },
      error: () => this.error = 'Erreur de vérification du manager',
    });
  }

  remove(t: Task): void {
    if (!this.me || !t.id) return;
    const requesterId = this.asId(this.me.id);
    this.taskSvc.delete(Number(t.id), requesterId).subscribe({
      next: () => this.loadTasks(),
      error: () => this.error = 'Suppression refusée',
    });
  }

  setStatus(t: Task, s: TaskStatus): void {
    if (!this.me || !t.id) return;
    const requesterId = this.asId(this.me.id);
    this.taskSvc.changeStatus(Number(t.id), s, requesterId).subscribe({
      next: () => this.loadTasks(),
      error: () => this.error = 'Changement de statut refusé',
    });
  }

  userById(id?: string): UserDTO | undefined {
    if (!id) return undefined;
    return this.accounts.find(a => this.asId(a.id) === this.asId(id));
  }

  labelStatus(s?: TaskStatus): string {
    switch (s) {
      case TaskStatus.TO_DO: return 'À faire';
      case TaskStatus.IN_PROGRESS: return 'En cours';
      case TaskStatus.DONE: return 'Terminé';
      case TaskStatus.BLOCKED: return 'Bloqué';
      default: return '-';
    }
  }

  // ===================== 🤖 IA =====================

  openAIRecommendations(task: Task): void {
    if (!this.selectedProjectId) { this.error = 'Aucun projet sélectionné'; return; }

    this.selectedTaskForAI = task;
    this.showAIPanel = true;
    this.aiError = undefined;
    this.aiLoading = true;
    this.aiRecommendations = [];

    const durationHours = task.duration ?? 8;
    const durationDays = Math.max(1, Math.ceil(durationHours / 8));

    // Combine title and description for better context
    const description = [
      task.title,
      task.description
    ].filter(t => t).join('\n\n').trim() || 'Tâche sans description';

    const aiRequest: RecommendationRequest = {
      task_description: description,
      project_id: Number(this.selectedProjectId),
      required_competences: this.extractCompetences(task),
      estimated_hours: durationHours,
      duration_days: durationDays,
      due_date: task.dueDate ? task.dueDate.slice(0, 10) : undefined,
      topN: 5,
    };

    this.aiRecoSvc.recommendMembers(aiRequest).subscribe({
      next: response => {
        this.aiLoading = false;
        this.aiRecommendations = response.recommendations;
      },
      error: err => {
        this.aiLoading = false;
        this.aiError = err?.message || 'Erreur IA';
      },
    });
  }

  assignWithAI(rec: UiRecommendation): void {
    if (!this.selectedTaskForAI || !this.me) return;

    const userId = String(rec.user_id);
    const taskId = Number(this.selectedTaskForAI.id);
    const requesterId = this.asId(this.me.id);

    if (!this.selectedProjectId) return;

    this.projectSvc.isManager(this.selectedProjectId, requesterId).subscribe({
      next: isMgr => {
        if (!isMgr) { this.error = "Vous n'êtes pas le manager de ce projet"; return; }

        const patch: Partial<Task> = { assignedUserId: userId };
        this.taskSvc.update(taskId, patch, requesterId).subscribe({
          next: () => {
            this.closeAIPanel();
            this.loadTasks();
            const score = (rec.score * 100).toFixed(1);
            const msg = rec.is_available
              ? `✅ Tâche affectée à ${rec.full_name} (Score IA: ${score}%)`
              : `⚠️ Tâche affectée à ${rec.full_name} malgré sa charge actuelle (Score IA: ${score}%)`;
            alert(msg);
          },
          error: (err) => {
            this.error = err?.message || "Erreur lors de l'affectation";
            this.closeAIPanel();
          },
        });
      },
      error: () => {
        this.error = 'Erreur : vérifiez vos droits de manager sur ce projet';
        this.closeAIPanel();
      },
    });
  }

  closeAIPanel(): void {
    this.showAIPanel = false;
    this.selectedTaskForAI = undefined;
    this.aiRecommendations = [];
    this.aiError = undefined;
  }

  private extractCompetences(task: Task): string[] {
    const competences = new Set<string>();
    
    // Keywords communs (garder casse d'origine pour affichage)
    const keywords = [
      // Langages
      'Java', 'Python', 'JavaScript', 'TypeScript', 'C#', 'PHP', 'Ruby', 'Go', 'Rust', 'C++',
      // Frontend
      'React', 'Angular', 'Vue.js', 'Next.js', 'HTML', 'CSS', 'SCSS', 'Bootstrap', 'Material UI',
      // Backend
      'Spring Boot', 'Node.js', 'Django', 'Flask', 'Laravel', 'Express.js', 'NestJS', 'FastAPI',
      // Data
      'MySQL', 'PostgreSQL', 'MongoDB', 'Redis', 'Elasticsearch', 'SQL', 'NoSQL',
      // DevOps/Cloud
      'Docker', 'Kubernetes', 'AWS', 'Azure', 'GCP', 'CI/CD', 'Jenkins', 'Git',
      // Testing
      'JUnit', 'Jest', 'Cypress', 'Selenium', 'TestNG',
      // Mobile
      'Android', 'iOS', 'React Native', 'Flutter'
    ];

    // Text normalisé pour recherche
    const text = `${task.title} ${task.description || ''}`.toLowerCase();
    
    // Patterns exacts (casse ignorée)
    keywords.forEach(k => {
      if (text.includes(k.toLowerCase())) {
        competences.add(k);
      }
    });

    // Patterns avec variations communes
    if (text.includes('react')) competences.add('React');
    if (text.includes('angular')) competences.add('Angular');
    if (text.includes('spring')) competences.add('Spring Boot');
    if (text.includes('node')) competences.add('Node.js');
    if (text.includes('devops')) competences.add('DevOps');
    if (text.includes('test')) competences.add('Testing');

    return Array.from(competences);
  }
}
