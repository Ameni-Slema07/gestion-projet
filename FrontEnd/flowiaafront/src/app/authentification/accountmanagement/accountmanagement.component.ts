// src/app/pages/accountmanagement/accountmanagement.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AccountService } from '../../services/auth/account.service';
import { UserDTO } from '../../models/auth/userDTO';
import { SignupRequest } from '../../models/auth/signupRequest';

type Msg = { type: 'success'|'error'|'info'; text: string };
type RoleCode = 'Admin'|'Manager'|'Membre';

@Component({
  selector: 'app-accountmanagement',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './accountmanagement.component.html',
  styleUrls: ['./accountmanagement.component.css']
})
export class AccountmanagementComponent implements OnInit {
  accountsList: UserDTO[] = [];
  accountsFiltered: UserDTO[] = [];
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
  signupRequest: SignupRequest & { role?: RoleCode } = {};
  editRequest: Partial<SignupRequest & { id?: number | string; role?: RoleCode }> = {};

  // rôles
  option: RoleCode[] = ['Admin','Manager','Membre'];
  private readonly allowedRoles: RoleCode[] = ['Admin','Manager','Membre'];

  // messages
  alert?: Msg;

  constructor(private accountService: AccountService) {}
  ngOnInit(): void { this.getListAccounts(); }

  private mapRole(ui?: string): RoleCode | undefined {
    if (!ui) return undefined;
    const hit = this.allowedRoles.find(r => r === ui.trim() as RoleCode);
    return hit;
  }
  private digits(v?: string) { return v ? v.replace(/\D+/g, '') : v; }
  private notify(type: Msg['type'], text: string, ms = 2500) {
    this.alert = { type, text };
    setTimeout(() => { if (this.alert?.text === text) this.alert = undefined; }, ms);
  }
  isActive(u: UserDTO): boolean { return !u.status; }

  // data
  getListAccounts() {
    this.accountService.listAccounts().subscribe({
      next: (d: UserDTO[]) => { this.accountsList = (d || []).slice().reverse(); this.applyFilter(); },
      error: () => this.notify('error','Erreur chargement des comptes')
    });
  }

  // create
  openCreate() { this.signupRequest = {}; this.signupDialog = true; this.submitted = false; }

  createAccount() {
    this.submitted = true;
    const r = this.signupRequest;
    const role = this.mapRole(r.role as string);

    if (r.username && r.email && r.password && r.firstName && r.lastName && role && r.phoneNumber) {
      const payload = {
        username: r.username,
        firstName: r.firstName,
        lastName: r.lastName,
        phoneNumber: this.digits(r.phoneNumber),
        email: r.email,
        password: r.password,
        role
      };
      console.log('[CREATE] payload =>', payload);

      this.accountService.createAccount(payload as any).subscribe({
        next: () => {
          this.signupDialog = false;
          this.submitted = false;
          this.signupRequest = {};
          this.getListAccounts();
          this.notify('success','Compte créé avec succès');
        },
        error: (e) => { this.submitted = false; this.notify('error', e?.error?.message || 'Erreur lors de la création du compte'); }
      });
    } else {
      this.notify('error','Champs obligatoires manquants ou rôle invalide');
      this.submitted = false;
    }
  }

  // edit
  openEdit(u: UserDTO) {
    this.selectedUser = u;
    this.selectedId = u.id;
    this.userName = u.userName;

    this.editRequest = {
      id: u.id,
      firstName: u.firsName,
      lastName: u.lastName,
      username: u.userName,
      email: u.email,
      role: this.mapRole(u.role) ?? (u.role as RoleCode),
      phoneNumber: u.phoneNumber || ''
    };
    this.editDialog = true;
    this.submitted = false;
  }

  updateAccount() {
    this.submitted = true;
    const r = this.editRequest;
    const email = (r.email || '').trim();

    if (!r.username || !r.firstName || !r.lastName || !email || !r.phoneNumber) {
      this.notify('error','Champs obligatoires manquants');
      this.submitted = false;
      return;
    }

    // Rôle non modifiable: ne pas l’envoyer, ne pas le changer ici
    const payload: any = {
      firstName: r.firstName?.trim(),
      lastName:  r.lastName?.trim(),
      phoneNumber: (r.phoneNumber || '').replace(/\D+/g, ''),
      email,
      emailAddress: email
    };

    console.log('[UPDATE] username =', r.username, 'payload =>', payload);

    this.accountService.editProfileOf(r.username!, payload).subscribe({
      next: () => {
        this.editDialog = false;
        this.submitted = false;
        this.editRequest = {};
        this.getListAccounts();
        this.notify('success','Compte mis à jour avec succès');
      },
      error: (e) => { this.submitted = false; this.notify('error', e?.error?.message || 'Erreur lors de la mise à jour'); }
    });
  }

  // status
  banUser(u: UserDTO) { this.selectedUser = u; this.userName = u.userName; this.displayBanAccount = true; }
  confirmBanAccount() {
    if (!this.userName) { this.notify('error','Nom d’utilisateur manquant'); return; }
    this.accountService.banAccount(this.userName).subscribe({
      next: () => { this.displayBanAccount = false; this.getListAccounts(); this.notify('success', `Compte "${this.userName}" désactivé`); this.userName = ''; },
      error: (e) => { this.displayBanAccount = false; this.notify('error', e?.error?.message || 'Erreur lors de la désactivation'); this.userName = ''; }
    });
  }
  enableUser(u: UserDTO) { this.selectedUser = u; this.userName = u.userName; this.displayEnableAccount = true; }
  confirmEnableAccount() {
    if (!this.userName) { this.notify('error','Nom d’utilisateur manquant'); return; }
    this.accountService.enableAccount(this.userName).subscribe({
      next: () => { this.displayEnableAccount = false; this.getListAccounts(); this.notify('success', `Compte "${this.userName}" activé`); this.userName = ''; },
      error: (e) => { this.displayEnableAccount = false; this.notify('error', e?.error?.message || 'Erreur lors de l’activation'); this.userName = ''; }
    });
  }

  // recherche
  onSearch(event: Event) { this.search = (event.target as HTMLInputElement).value || ''; this.applyFilter(); }
  private applyFilter() {
    const q = this.search.trim().toLowerCase();
    if (!q) { this.accountsFiltered = this.accountsList.slice(); return; }
    const norm = (v: any) => (v ?? '').toString().toLowerCase();
    this.accountsFiltered = this.accountsList.filter(u =>
      norm(u.userName).includes(q) ||
      norm((u as any).firstName ?? (u as any).firsName).includes(q) ||
      norm(u.lastName).includes(q) ||
      norm(u.email).includes(q) ||
      norm(u.role).includes(q) ||
      norm(u.phoneNumber).includes(q)
    );
  }
}
