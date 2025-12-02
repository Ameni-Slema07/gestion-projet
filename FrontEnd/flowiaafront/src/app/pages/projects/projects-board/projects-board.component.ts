import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { Project } from '../../../models/project.model';
import { ProjectStatus } from '../../../models/project-status.model';

import { ProjectService } from '../../../services/project.service';
import { AuthService } from '../../../services/auth/auth.service';
import { AccountService } from '../../../services/auth/account.service';
import { UserDTO } from '../../../models/auth/userDTO';

import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';

import { AiEstimationService, ProjectEstimationResponse, ProjectEstimationRequest } from '../../../services/ai-estimation.service';

import { Chart, ChartConfiguration, registerables } from 'chart.js';
Chart.register(...registerables);

type ProjectForm = { name: string; description: string; status: ProjectStatus; deadline: Date; };

@Component({
  selector: 'app-projects-board',
  standalone: true,
  imports: [CommonModule, FormsModule, DialogModule, ButtonModule],
  templateUrl: './projects-board.component.html',
  styleUrls: ['./projects-board.component.css']
})
export class ProjectsBoardComponent implements OnInit {
  projects: Project[] = [];
  me?: UserDTO;

  statuses = Object.values(ProjectStatus);
  statusOptions = [
    { label: 'En attente', value: ProjectStatus.PLANNED },
    { label: 'En cours',   value: ProjectStatus.IN_PROGRESS },
    { label: 'En pause',   value: ProjectStatus.ON_HOLD },
    { label: 'Terminé',    value: ProjectStatus.COMPLETED },
    { label: 'Annulé',     value: ProjectStatus.CANCELLED }
  ];

  searchQuery = '';
  selectedStatus: ProjectStatus | '' = '';

  showDialog = false;
  isEditing = false;
  editingId?: string;

  form: ProjectForm = { name: '', description: '', status: ProjectStatus.PLANNED, deadline: new Date() };

  // tampon pour <input type="date"> (format yyyy-MM-dd)
  deadlineInput = '';

  // IA
  showAiDialog = false;
  aiLoading = false;
  aiError = '';
  aiData?: ProjectEstimationResponse;
  aiTargetProject?: Project;

  // Charts
  @ViewChild('cDuration') cDuration!: ElementRef<HTMLCanvasElement>;
  @ViewChild('cComplexity') cComplexity!: ElementRef<HTMLCanvasElement>;
  @ViewChild('cFeatures') cFeatures!: ElementRef<HTMLCanvasElement>;
  durationChart?: Chart;
  complexityChart?: Chart;
  featuresChart?: Chart;

  constructor(
    private projectService: ProjectService,
    private auth: AuthService,
    private account: AccountService,
    private ai: AiEstimationService
  ) {}

  ngOnInit(): void {
    this.account.getPrincipal().subscribe({
      next: u => { this.me = u; this.loadProjectsFor(u); },
      error: () => { this.projects = []; }
    });
  }

  private loadProjectsFor(u: UserDTO): void {
    const id = String(u.id || '').trim(); if (!id) return;
    const role = (u.role || this.auth.getUserRole() || '').toString().toLowerCase();
    const isManager = role === 'manager';
    (isManager ? this.projectService.byManager(id) : this.projectService.byMember(id))
      .subscribe({ next: d => this.projects = d ?? [], error: () => this.projects = [] });
  }

  filteredProjects(): Project[] {
    const q = this.searchQuery.toLowerCase();
    return this.projects.filter(p =>
      (!q || p.name?.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q)) &&
      (!this.selectedStatus || p.status === this.selectedStatus)
    );
  }

  labelOf(s?: ProjectStatus) {
    switch (s) {
      case ProjectStatus.PLANNED: return 'En attente';
      case ProjectStatus.IN_PROGRESS: return 'En cours';
      case ProjectStatus.ON_HOLD: return 'En pause';
      case ProjectStatus.COMPLETED: return 'Terminé';
      case ProjectStatus.CANCELLED: return 'Annulé';
      default: return '';
    }
  }
  getCssClass(s?: ProjectStatus) {
    switch (s) {
      case ProjectStatus.IN_PROGRESS: return 'chip in-progress';
      case ProjectStatus.COMPLETED:   return 'chip done';
      case ProjectStatus.CANCELLED:   return 'chip cancelled';
      case ProjectStatus.ON_HOLD:     return 'chip hold';
      default:                        return 'chip planned';
    }
  }

  // ===== Date helpers (Bootstrap <input type="date">) =====
  private toDateInputValue(d?: Date): string {
    if (!d) return '';
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }
  onDeadlineInput(v: string): void {
    this.deadlineInput = v || '';
    if (v) {
      const d = new Date(v);
      if (!isNaN(d.getTime())) this.form.deadline = d;
    }
  }

  // ===== CRUD =====
  openCreate(): void {
    this.isEditing = false; this.editingId = undefined;
    this.form = { name:'', description:'', status:ProjectStatus.PLANNED, deadline:new Date() };
    this.deadlineInput = this.toDateInputValue(this.form.deadline);
    this.showDialog = true;
  }
  openEdit(p: Project): void {
    this.isEditing = true; this.editingId = String(p.id!);
    this.form = {
      name: p.name ?? '',
      description: p.description ?? '',
      status: (p.status as ProjectStatus) ?? ProjectStatus.PLANNED,
      deadline: p.deadline ? new Date(p.deadline) : new Date()
    };
    this.deadlineInput = this.toDateInputValue(this.form.deadline);
    this.showDialog = true;
  }
  save(): void {
    if (!this.form.name.trim() || !this.me) return;
    const managerIdCreate = this.me.id ? String(this.me.id).trim() : '';
    if (!this.isEditing && !managerIdCreate) return;

    const body: Partial<Project> = {
      name: this.form.name.trim(),
      description: this.form.description?.trim() || '',
      status: this.form.status,
      deadline: this.form.deadline.toISOString().slice(0, 10),
      memberIds: this.isEditing ? undefined : [managerIdCreate],
      managerId: this.isEditing ? undefined : managerIdCreate
    };

    const req$ = this.isEditing && this.editingId
      ? this.projectService.update(this.editingId, body, managerIdCreate)
      : this.projectService.create(body as Project);

    req$.subscribe({
      next: () => {
        this.showDialog = false;
        this.loadProjectsFor(this.me!);
        try {
          const pid = this.isEditing ? this.editingId! : '';
          if (pid) this.clearAiCacheForProject(pid);
        } catch {}
      }
    });
  }
  deleteProject(p: Project): void {
    if (!p.id) return;
    const requesterId = String(this.me?.id || '');
    this.projectService.delete(String(p.id), requesterId).subscribe({
      next: () => {
        this.loadProjectsFor(this.me!);
        try { this.clearAiCacheForProject(String(p.id)); } catch {}
      }
    });
  }

  // ===== IA payload/cache =====
  private buildPayload(p: Project): ProjectEstimationRequest {
    const teamSize = Array.isArray(p.memberIds) ? p.memberIds.length || 1 : 1;
    return {
      project_id: Number(p.id) || undefined,
      project_name: p.name || '',
      description: (p.description || p.name || '').slice(0, 4000),
      planned_start_date: new Date().toISOString().slice(0,10),
      planned_end_date: new Date(p.deadline!).toISOString().slice(0,10),
      team_size: teamSize
    };
  }
  private signature(obj: unknown): string {
    const stable = (v: any): any =>
      v && typeof v === 'object' && !Array.isArray(v)
        ? Object.keys(v).sort().reduce((o,k)=>{ o[k]=stable(v[k]); return o; }, {} as any)
        : Array.isArray(v) ? v.map(stable) : v;
    const s = JSON.stringify(stable(obj));
    let h = 0;
    for (let i = 0; i < s.length; i++) h = ((h<<5)-h) + s.charCodeAt(i) | 0;
    return `${s.length}:${h}`;
  }
  private cacheKey(projectId: string, sign: string): string {
    return `ai:estimation:${projectId}:${sign}`;
  }
  private readCache(projectId: string, sign: string): ProjectEstimationResponse | null {
    try {
      const raw = localStorage.getItem(this.cacheKey(projectId, sign));
      if (!raw) return null;
      return JSON.parse(raw) as ProjectEstimationResponse;
    } catch { return null; }
  }
  private writeCache(projectId: string, sign: string, data: ProjectEstimationResponse): void {
    try { localStorage.setItem(this.cacheKey(projectId, sign), JSON.stringify(data)); } catch {}
  }
  private clearAiCacheForProject(projectId: string): void {
    try {
      const prefix = `ai:estimation:${projectId}:`;
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith(prefix)) {
          localStorage.removeItem(k);
          i = -1;
        }
      }
    } catch {}
  }

  // ===== IA =====
  estimateProject(p: Project): void {
    if (!p?.name || !p?.deadline) return;

    this.aiError = '';
    this.showAiDialog = true;
    this.aiTargetProject = p;

    const payload = this.buildPayload(p);
    const sign = this.signature({
      project_id: payload.project_id || p.id || '',
      name: payload.project_name,
      desc: payload.description,
      end: payload.planned_end_date,
      team: payload.team_size
    });

    const pid = String(p.id || 'tmp');
    const cached = this.readCache(pid, sign);

    if (cached) {
      this.aiData = cached;
      this.aiLoading = false;
      setTimeout(() => this.renderCharts(), 0);
      return;
    }

    this.aiLoading = true;
    this.ai.estimateProjectDuration(payload).subscribe({
      next: data => {
        this.aiData = data;
        this.aiLoading = false;
        this.writeCache(pid, sign, data);
        setTimeout(() => this.renderCharts(), 0);
      },
      error: err => { this.aiError = String(err?.message || err); this.aiLoading = false; }
    });
  }

  private renderCharts(): void {
    if (!this.aiData) return;
    this.durationChart?.destroy(); this.complexityChart?.destroy(); this.featuresChart?.destroy();

    const alert = this.aiData.deadline_alert?.alert_level || 'REASONABLE';
    const alertColor =
      alert === 'CRITICAL' ? '#e11d48' :
      alert === 'WARNING' ? '#f59e0b' :
      alert === 'OVERESTIMATED' ? '#0ea5e9' :
      '#10b981';

    const plannedRaw = this.aiData.deadline_alert?.planned_duration_days as any;
    const planned = Number.isFinite(Number(plannedRaw)) && Number(plannedRaw) > 0
      ? Number(plannedRaw)
      : Math.max(0, Math.ceil(
          (new Date(this.aiData.duration_estimation.estimated_end_date).getTime()
          - new Date(this.aiTargetProject?.deadline || this.aiData.analysis_date).getTime()) / 86400000
        ));

    const estimated = this.aiData.duration_estimation.estimated_duration_days;

    this.durationChart = new Chart(this.cDuration.nativeElement, <ChartConfiguration>{
      type: 'bar',
      data: {
        labels: ['Planifiée', 'Estimée'],
        datasets: [{
          label: 'Jours',
          data: [planned, estimated],
          backgroundColor: [ '#6366f1', alertColor ],
          categoryPercentage: 0.55,
          barPercentage: 0.65,
          maxBarThickness: 16
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { titleFont:{size:11}, bodyFont:{size:10} } },
        scales: {
          x: { ticks: { font: { size: 10 } } },
          y: { beginAtZero: true, ticks: { font: { size: 10 }, precision: 0 } }
        },
        layout: { padding: 2 }
      }
    });

    const score = this.aiData.complexity_analysis.complexity_score;
    this.complexityChart = new Chart(this.cComplexity.nativeElement, <ChartConfiguration>{
      type: 'doughnut',
      data: { labels: ['Score', 'Reste'], datasets: [{ data: [score, 100 - score], backgroundColor: ['#8b5cf6', '#e9eaf7'] }] },
      options: { cutout: '72%', radius: '88%', plugins: { legend: { display: false }, tooltip: { bodyFont:{size:10}, titleFont:{size:11} } } }
    });

    const feats = (this.aiData.complexity_analysis.features_breakdown || []).slice(0, 6);
    this.featuresChart = new Chart(this.cFeatures.nativeElement, <ChartConfiguration>{
      type: 'bar',
      data: {
        labels: feats.map(f => f.feature_name),
        datasets: [{
          label: 'Jours',
          data: feats.map(f => f.estimated_days),
          backgroundColor: '#22c55e',
          categoryPercentage: 0.6,
          barPercentage: 0.7,
          maxBarThickness: 14
        }]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { bodyFont:{size:10}, titleFont:{size:11} } },
        scales: { x: { ticks: { font: { size: 10 } } }, y: { ticks: { font: { size: 10 } } } },
        layout: { padding: 2 }
      }
    });
  }

  async downloadAiPdf(): Promise<void> {
    const wrapper = document.getElementById('ai-dashboard-content');
    if (!wrapper) return;
    const [{ default: html2canvas }, jsPDFModule] = await Promise.all([ import('html2canvas'), import('jspdf') ]);
    const JsPDFCtor: any = (jsPDFModule as any).jsPDF || (jsPDFModule as any).default;

    const canvas = await html2canvas(wrapper, { scale: 2, useCORS: true, logging: false });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new JsPDFCtor('p', 'mm', 'a4');
    const pageWidth = 210, imgWidth = pageWidth - 20;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    pdf.text(this.aiTargetProject?.name || 'Estimation IA', 10, 12);
    pdf.addImage(imgData, 'PNG', 10, 18, imgWidth, imgHeight);
    pdf.save(`estimation_${(this.aiTargetProject?.name || 'projet').replace(/\s+/g, '_')}.pdf`);
  }

  onAiDialogShown(): void {
    if (this.aiData) setTimeout(() => this.renderCharts(), 0);
  }

  createProject(): void { this.openCreate(); }
  editProject(p: Project): void { this.openEdit(p); }
}
