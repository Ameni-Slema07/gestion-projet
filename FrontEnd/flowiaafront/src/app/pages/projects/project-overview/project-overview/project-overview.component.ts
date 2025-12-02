// src/app/pages/project-overview/project-overview.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { forkJoin, map, switchMap } from 'rxjs';
import { Project } from '../../../../models/project.model';
import { Task } from '../../../../models/task.model';
import { UserDTO } from '../../../../models/auth/userDTO';
import { Team } from '../../../../models/team.model';
import { ProjectStatus } from '../../../../models/project-status.model';
import { TaskStatus } from '../../../../models/task-status.model';
import { TaskPriority } from '../../../../models/task-priority.model';
import { ProjectService } from '../../../../services/project.service';
import { TaskService } from '../../../../services/task.service';
import { AccountService } from '../../../../services/auth/account.service';
import { RouterModule } from '@angular/router';



interface ProjectWithDetails extends Project {
  teamsWithMembers?: TeamWithMembers[];
  tasks?: Task[];
  unassignedTasks?: Task[];
  assignedTasks?: Task[];
  memberCount?: number;
  taskCount?: number;
  managerInfo?: UserDTO;
  createdByInfo?: UserDTO;
}

interface TeamWithMembers extends Team {
  members?: UserDTO[];
}

@Component({
  selector: 'app-project-overview',
  standalone: true,
  imports: [CommonModule,RouterModule],
  templateUrl: './project-overview.component.html',
  styleUrls: ['./project-overview.component.css']
})
export class ProjectOverviewComponent implements OnInit {
  projects: ProjectWithDetails[] = [];
  loading = false;
  error?: string;
  expandedProjectId?: string;
  allAccounts: UserDTO[] = [];

  ProjectStatus = ProjectStatus;
  TaskStatus = TaskStatus;
  TaskPriority = TaskPriority;

  constructor(
    private projectService: ProjectService,
    private taskService: TaskService,
    private accountService: AccountService
  ) {}

  ngOnInit(): void {
    this.loadAllProjectsWithDetails();
  }

  asId(v: unknown): string { return v == null ? '' : String(v); }

  loadAllProjectsWithDetails(): void {
    this.loading = true;
    this.error = undefined;

    // Charger tous les comptes d'abord
    this.accountService.listAccounts().subscribe({
      next: accounts => {
        this.allAccounts = accounts || [];
        
        // Ensuite charger tous les projets avec leurs équipes
        this.projectService.getAll().pipe(
          switchMap(projects => {
            const projectDetails$ = projects.map(project => 
              this.getProjectDetails(project as ProjectWithDetails)
            );
            return forkJoin(projectDetails$);
          })
        ).subscribe({
          next: (projectsWithDetails) => {
            this.projects = projectsWithDetails;
            this.loading = false;
          },
          error: (err) => {
            this.error = 'Erreur lors du chargement des projets';
            this.loading = false;
            console.error('Error loading projects:', err);
          }
        });
      },
      error: (err) => {
        this.error = 'Erreur lors du chargement des utilisateurs';
        this.loading = false;
      }
    });
  }

  private getProjectDetails(project: ProjectWithDetails) {
    const projectId = this.asId(project.id);
    
    return this.taskService.getAllTasksByProject(Number(projectId)).pipe(
      map(tasks => {
        // Trouver les informations du manager et créateur
        project.managerInfo = this.getUserById(project.managerId);
        
        // Enrichir les équipes avec les membres détaillés
        project.teamsWithMembers = this.enrichTeamsWithMembers(project.teams || []);
        
        // Séparer les tâches assignées et non assignées
        const projectTasks = tasks || [];
        project.tasks = projectTasks;
        project.assignedTasks = projectTasks.filter(task => task.assignedUserId) || [];
        project.unassignedTasks = projectTasks.filter(task => !task.assignedUserId) || [];
        
        // Calculer les statistiques
        project.memberCount = this.calculateMemberCount(project.teamsWithMembers);
        project.taskCount = projectTasks.length;
        
        return project;
      })
    );
  }

  private enrichTeamsWithMembers(teams: Team[]): TeamWithMembers[] {
    return teams.map(team => ({
      ...team,
      members: team.memberIds?.map(memberId => this.getUserById(memberId))
        .filter((member): member is UserDTO => !!member) || []
    }));
  }

  private calculateMemberCount(teams: TeamWithMembers[] = []): number {
    const allMembers = new Set<string>();
    teams.forEach(team => {
      team.memberIds?.forEach(memberId => allMembers.add(this.asId(memberId)));
    });
    return allMembers.size;
  }

  getUserById(userId: string): UserDTO | undefined {
    return this.allAccounts.find(account => this.asId(account.id) === this.asId(userId));
  }

  toggleProject(projectId: string): void {
    this.expandedProjectId = this.expandedProjectId === projectId ? undefined : projectId;
  }

  isExpanded(projectId: string): boolean {
    return this.expandedProjectId === projectId;
  }

  getStatusLabel(status: ProjectStatus): string {
    switch (status) {
      case ProjectStatus.PLANNED: return 'Planifié';
      case ProjectStatus.IN_PROGRESS: return 'En cours';
      case ProjectStatus.ON_HOLD: return 'En pause';
      case ProjectStatus.COMPLETED: return 'Terminé';
      case ProjectStatus.CANCELLED: return 'Annulé';
      default: return status;
    }
  }

  getTaskStatusLabel(status: TaskStatus): string {
    switch (status) {
      case TaskStatus.TO_DO: return 'À faire';
      case TaskStatus.IN_PROGRESS: return 'En cours';
      case TaskStatus.DONE: return 'Terminé';
      case TaskStatus.BLOCKED: return 'Bloqué';
      default: return status;
    }
  }

  getPriorityLabel(priority: TaskPriority): string {
    switch (priority) {
      case TaskPriority.LOW: return 'Faible';
      case TaskPriority.MEDIUM: return 'Moyenne';
      case TaskPriority.HIGH: return 'Haute';
      case TaskPriority.CRITICAL: return 'Critique';
      default: return priority;
    }
  }

  displayUser(user: UserDTO | undefined): string {
    if (!user) return 'Non assigné';
    const fn = (user as any).firstName ?? (user as any).firsName ?? '';
    const ln = (user as any).lastName ?? '';
    const username = (user as any).username ?? '';
    return `${fn} ${ln}`.trim() || username || this.asId(user.id);
  }

  getStatusClass(status: ProjectStatus): string {
    switch (status) {
      case ProjectStatus.PLANNED: return 'status-planned';
      case ProjectStatus.IN_PROGRESS: return 'status-in-progress';
      case ProjectStatus.ON_HOLD: return 'status-on-hold';
      case ProjectStatus.COMPLETED: return 'status-completed';
      case ProjectStatus.CANCELLED: return 'status-cancelled';
      default: return '';
    }
  }

  getTaskStatusClass(status: TaskStatus): string {
    switch (status) {
      case TaskStatus.TO_DO: return 'task-todo';
      case TaskStatus.IN_PROGRESS: return 'task-in-progress';
      case TaskStatus.DONE: return 'task-done';
      case TaskStatus.BLOCKED: return 'task-blocked';
      default: return '';
    }
  }

  getPriorityClass(priority: TaskPriority): string {
    switch (priority) {
      case TaskPriority.LOW: return 'priority-low';
      case TaskPriority.MEDIUM: return 'priority-medium';
      case TaskPriority.HIGH: return 'priority-high';
      case TaskPriority.CRITICAL: return 'priority-critical';
      default: return '';
    }
  }

  formatDate(dateString: string | undefined): string {
    if (!dateString) return 'Non définie';
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }
}