import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';

import { UserDTO } from '../../../models/auth/userDTO';
import { Competence } from '../../../models/competence.model';
import { AccountService } from '../../../services/auth/account.service';
import { CompetenceService } from '../../../services/competence-service.service';

interface UserWithCompetences extends UserDTO { competences: Competence[]; }

@Component({
  selector: 'app-accounts-competences',
  standalone: true,
  imports: [CommonModule, FormsModule, DialogModule, ButtonModule, TagModule],
  templateUrl: './accounts-competences.component.html',
  styleUrls: ['./accounts-competences.component.css']
})
export class AccountsCompetencesComponent implements OnInit {
  users: UserDTO[] = [];
  filtered: UserWithCompetences[] = [];
  allCompetences: Competence[] = [];

  q = '';
  selectedRole = '';
  selectedDomain = '';
  selectedLevel = '';

  showDialog = false;
  selectedUser: UserWithCompetences | null = null;

  editingComp: Competence | null = null;
  newComp: Partial<Competence> = { name: '', domain: '', level: '', yearsOfExperience: 0 };
  predefined: string[] = ['Spring Boot', 'Angular', 'React', 'Docker', 'AWS', 'Java', 'Python', 'SQL', 'Kubernetes', 'GraphQL'];

  loading = false;
  error?: string;

  domainColors: Record<string,string> = {
    Backend:'#6e3cff', Frontend:'#ff6b6b', DevOps:'#10ac84', Data:'#f39c12',
    Mobile:'#9b59b6', IA:'#e84393', Cloud:'#00d2d3'
  };

  constructor(
    private accountSvc: AccountService,
    private competenceSvc: CompetenceService
  ) {}

  ngOnInit(): void { this.loadAllData(); }

  loadAllData(): void {
    this.loading = true;
    this.accountSvc.listAccounts().subscribe({
      next: users => { this.users = users || []; this.loadCompetences(); },
      error: () => { this.error = 'Erreur chargement utilisateurs'; this.loading = false; }
    });
  }

  loadCompetences(): void {
    this.competenceSvc.listAll().subscribe({
      next: comps => {
        this.allCompetences = comps || [];
        this.onFiltersChange();
        this.loading = false;
      },
      error: () => { this.error = 'Erreur chargement compétences'; this.loading = false; }
    });
  }

  onFiltersChange(): void {
    const q = (this.q||'').toLowerCase();
    this.filtered = this.users
      .map(u => ({...u, competences: this.allCompetences.filter(c => c.userId === String(u.id))}))
      .filter(u => {
        const roleOk = !this.selectedRole || this.formatRole(u.role) === this.selectedRole;
        const domOk  = !this.selectedDomain || u.competences.some(c => (c.domain||'') === this.selectedDomain);
        const lvlOk  = !this.selectedLevel || u.competences.some(c => (c.level||'') === this.selectedLevel);
        const qOk =
          (u.userName||'').toLowerCase().includes(q) ||
          (u.email||'').toLowerCase().includes(q) ||
          u.competences.some(c => (c.name||'').toLowerCase().includes(q) || (c.domain||'').toLowerCase().includes(q));
        return roleOk && domOk && lvlOk && qOk;
      });
  }

  openDetails(user: UserWithCompetences): void {
    this.selectedUser = { ...user, competences: [] };
    this.showDialog = true;

    this.competenceSvc.listByUser(String(user.id)).subscribe({
      next: cs => { if (this.selectedUser) this.selectedUser.competences = cs || []; },
      error: () => { if (this.selectedUser) this.selectedUser.competences = []; }
    });

    this.resetNewComp();
    this.editingComp = null;
  }

  closeDetails(): void {
    this.showDialog = false;
    this.selectedUser = null;
    this.editingComp = null;
  }

  selectPredefined(name: string): void { this.newComp.name = name; }

  addCompetence(): void {
    if (!this.selectedUser || !this.newComp.name?.trim() || !this.newComp.domain?.trim()) return;

    const comp: Competence = {
      name: this.newComp.name.trim(),
      domain: this.newComp.domain.trim(),
      level: (this.newComp.level || '').trim(),
      yearsOfExperience: this.newComp.yearsOfExperience || 0,
      userId: String(this.selectedUser.id)
    };

    this.competenceSvc.create(comp).subscribe({
      next: () => { this.refreshSelectedUser(); this.resetNewComp(); },
      error: () => {}
    });
  }

  startEdit(c: Competence): void { this.editingComp = { ...c }; }
  cancelEdit(): void { this.editingComp = null; }

  saveEdit(): void {
    if (!this.editingComp?.id) return;
    this.competenceSvc.update(this.editingComp.id, this.editingComp).subscribe({
      next: () => { this.editingComp = null; this.refreshSelectedUser(); },
      error: () => {}
    });
  }

  deleteCompetence(id?: number): void {
    if (id == null) return;
    this.competenceSvc.delete(id).subscribe({
      next: () => { this.refreshSelectedUser(); },
      error: () => {}
    });
  }

  private refreshSelectedUser(): void {
    if (!this.selectedUser) return;
    this.competenceSvc.listByUser(String(this.selectedUser.id)).subscribe({
      next: cs => { if (this.selectedUser) this.selectedUser.competences = cs || []; this.onFiltersChange(); },
      error: () => {}
    });
  }

  private resetNewComp(): void {
    this.newComp = { name: '', domain: '', level: '', yearsOfExperience: 0 };
  }

  getUniqueDomains(): string[] {
    return [...new Set(this.allCompetences.map(c => c.domain).filter(Boolean))].sort();
  }
  getUniqueLevels(): string[] {
    return [...new Set(this.allCompetences.map(c => c.level).filter(Boolean))].sort();
  }

  /** Normalise tous les formats de rôle vers Admin/Manager/Membre/Inconnu */
  formatRole(role?: string): 'Admin'|'Manager'|'Membre'|'Inconnu' {
    const raw = (role || '').replace(/^ROLE_/, '').trim().toLowerCase();
    if (raw === 'admin') return 'Admin';
    if (raw === 'manager') return 'Manager';
    if (['user','utilisateur','member','membre'].includes(raw)) return 'Membre';
    return 'Inconnu';
  }

  getDomainColor(d: string): string { return this.domainColors[d] || '#888'; }
}
