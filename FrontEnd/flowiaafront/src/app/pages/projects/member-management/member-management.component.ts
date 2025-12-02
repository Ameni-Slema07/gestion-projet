import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserDTO } from '../../../models/auth/userDTO';
import { SignupRequest } from '../../../models/auth/signupRequest';
import { AccountService } from '../../../services/auth/account.service';


type Msg = { type: 'success'|'error'|'info'; text: string };

@Component({
  selector: 'app-member-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './member-management.component.html',
  styleUrls: ['./member-management.component.css']
})
export class MemberManagementComponent implements OnInit {
  // données
  accountsList: UserDTO[] = [];        // uniquement les membres (normalisés)
  accountsFiltered: UserDTO[] = [];    // résultat filtré
  search = '';

  // popups
  signupDialog = false;
  editDialog = false;
  displayBanAccount = false;
  displayEnableAccount = false;

  // sélection
  selectedUser?: UserDTO;
  selectedId?: number | string;
  userName = '';

  // formulaires
  submitted = false;
  signupRequest: SignupRequest = {}; // rôle injecté en 'MEMBER' à l'ouverture
  editRequest: Partial<SignupRequest & { id?: number | string }> = {};

  // alert
  alert?: Msg;

  constructor(private accountService: AccountService) {}

  ngOnInit(): void { this.getListAccounts(); }

  // ---------- utils ----------
  private digits(v?: string) { return v ? v.replace(/\D+/g,'') : v; }

  private notify(type: Msg['type'], text: string, ms=2500) {
    this.alert = { type, text };
    setTimeout(() => { if (this.alert?.text===text) this.alert=undefined; }, ms);
  }

  // back: status=true => désactivé
  isActive(u: UserDTO) { return !u.status; }

  private normalizeRole(r: any): 'MEMBER' | string {
    if (r === 3) return 'MEMBER';
    if (typeof r === 'string') {
      const up = r.toUpperCase();
      if (up === 'MEMBER' || up === 'MEMBRE') return 'MEMBER';
    }
    return r;
  }

  roleLabel(r: any): string { return this.normalizeRole(r) === 'MEMBER' ? 'Membre' : String(r ?? '—'); }

  // ---------- data ----------
  getListAccounts() {
    this.accountService.listAccounts().subscribe({
      next: (d: UserDTO[]) => {
        const onlyMembers = (d || [])
          .map(u => ({ ...u, role: this.normalizeRole((u as any).role) }))
          .filter(u => (u as any).role === 'MEMBER')
          .slice().reverse();
        this.accountsList = onlyMembers;
        this.applyFilter();
      },
      error: () => this.notify('error','Erreur chargement des comptes')
    });
  }

  // ---------- search ----------
  onSearch(event: Event) {
    this.search = (event.target as HTMLInputElement).value || '';
    this.applyFilter();
  }
  private applyFilter() {
    const q = this.search.trim().toLowerCase();
    if (!q) { this.accountsFiltered = this.accountsList.slice(); return; }
    const norm = (v: any) => (v ?? '').toString().toLowerCase();
    this.accountsFiltered = this.accountsList.filter(u =>
      norm(u.userName).includes(q) ||
      norm((u as any).firstName ?? (u as any).firsName).includes(q) ||
      norm(u.lastName).includes(q) ||
      norm(u.email).includes(q) ||
      norm(u.phoneNumber).includes(q) ||
      norm(this.roleLabel((u as any).role)).includes(q)
    );
  }

  // ---------- create ----------
  openCreate() {
    this.signupRequest = { role: 'MEMBER' }; // imposé
    this.signupDialog = true;
    this.submitted = false;
  }

  createAccount() {
    this.submitted = true;
    const r = this.signupRequest;
    if (r.username && r.email && r.password && r.firstName && r.lastName && r.phoneNumber) {
      const payload = {
        ...r,
        role: 'MEMBER',
        phoneNumber: this.digits(r.phoneNumber)
      };
      this.accountService.createAccount(payload as any).subscribe({
        next: () => {
          this.signupDialog = false;
          this.submitted = false;
          this.signupRequest = {};
          this.getListAccounts();
          this.notify('success','Membre créé avec succès');
        },
        error: (e) => {
          this.submitted = false;
          this.notify('error', e?.error?.message || 'Erreur lors de la création');
        }
      });
    } else {
      this.notify('error', 'Veuillez remplir tous les champs obligatoires');
    }
  }

  // ---------- edit ----------
  openEdit(u: UserDTO) {
    this.selectedUser = u;
    this.selectedId = u.id;
    this.userName = u.userName;
    this.editRequest = {
      id: u.id,
      firstName: (u as any).firsName,
      lastName: u.lastName,
      username: u.userName,
      email: u.email,
      phoneNumber: u.phoneNumber || ''
      // rôle non modifiable
    };
    this.editDialog = true;
    this.submitted = false;
  }

  updateAccount() {
    this.submitted = true;
    const r = this.editRequest;
    if (r.id && r.firstName && r.lastName && r.username && r.email && r.phoneNumber) {
      const payload: any = {
        id: r.id,
        firstName: r.firstName,
        lastName: r.lastName,
        email: r.email,
        phoneNumber: this.digits(r.phoneNumber)
      };
      this.accountService.editProfile(payload).subscribe({
        next: () => {
          this.editDialog = false;
          this.submitted = false;
          this.editRequest = {};
          this.getListAccounts();
          this.notify('success','Membre mis à jour');
        },
        error: (e) => {
          this.submitted = false;
          this.notify('error', e?.error?.message || 'Erreur lors de la mise à jour');
        }
      });
    } else {
      this.notify('error', 'Veuillez remplir tous les champs obligatoires');
    }
  }

  // ---------- status ----------
  banUser(u: UserDTO) {
    this.selectedUser = u;
    this.userName = u.userName;
    this.displayBanAccount = true;
  }
  confirmBanAccount() {
    if (!this.userName) { this.notify('error','Nom d’utilisateur manquant'); return; }
    this.accountService.banAccount(this.userName).subscribe({
      next: () => { this.displayBanAccount=false; this.getListAccounts(); this.notify('success',`Compte "${this.userName}" désactivé`); this.userName=''; },
      error: (e) => { this.displayBanAccount=false; this.notify('error', e?.error?.message || 'Erreur désactivation'); this.userName=''; }
    });
  }

  enableUser(u: UserDTO) {
    this.selectedUser = u;
    this.userName = u.userName;
    this.displayEnableAccount = true;
  }
  confirmEnableAccount() {
    if (!this.userName) { this.notify('error','Nom d’utilisateur manquant'); return; }
    this.accountService.enableAccount(this.userName).subscribe({
      next: () => { this.displayEnableAccount=false; this.getListAccounts(); this.notify('success',`Compte "${this.userName}" activé`); this.userName=''; },
      error: (e) => { this.displayEnableAccount=false; this.notify('error', e?.error?.message || 'Erreur activation'); this.userName=''; }
    });
  }
}
