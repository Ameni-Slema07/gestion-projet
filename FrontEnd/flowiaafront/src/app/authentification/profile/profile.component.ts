// src/app/pages/profile/profile.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserDTO } from '../../models/auth/userDTO';
import { EditProfileRequest } from '../../models/auth/editProfileRequest';
import { UpdatePasswordRequest } from '../../models/auth/updatePasswordRequest';
import { AccountService } from '../../services/auth/account.service';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { InputMaskModule } from 'primeng/inputmask';

type Banner = { type: 'success'|'error'|'info'; text: string };

@Component({
  selector: 'app-profile',
  standalone: true,
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css'],
  imports: [CommonModule, FormsModule, DialogModule, InputTextModule, ButtonModule, InputMaskModule]
})
export class ProfileComponent implements OnInit {
  principal!: UserDTO;

  editProfileDialog = false;
  updatePasswordDialog = false;
  submitted = false;

  editProfileRequest: EditProfileRequest = {};
  updatePasswordRequest: UpdatePasswordRequest = {};

  banner: Banner | null = null; // message inline

  constructor(private accountService: AccountService) { this.getPrincipal(); }
  ngOnInit(): void {}

  // -------- utils ----------
  private digits(v?: string) { return v ? v.replace(/\D+/g, '') : v; }

  private parseErr(err: any): string {
    try {
      const raw = typeof err?.error === 'string' ? JSON.parse(err.error) : (err?.error ?? err);
      const msg = raw?.message || raw?.error || raw?.details || raw?.title || err?.statusText;
      if (msg) return String(msg);
      if (String(err?.status) === '500') {
        return 'Erreur serveur. Vérifiez que l’email n’est pas vide et que les champs obligatoires sont remplis.';
      }
    } catch {}
    return 'Une erreur est survenue. Réessayez.';
  }

  private notify(type: Banner['type'], text: string, ms = 4000) {
    this.banner = { type, text };
    if (ms > 0) setTimeout(() => { if (this.banner?.text === text) this.banner = null; }, ms);
  }

  // -------- data ----------
  getPrincipal(): void {
    this.accountService.getPrincipal().subscribe({
      next: (data) => { this.principal = data; },
      error: (e) => this.notify('error', this.parseErr(e))
    });
  }

  // -------- dialogs ----------
  openEditProfile(): void {
    this.editProfileRequest = {
      firstName: this.principal.firsName,
      lastName: this.principal.lastName,
      phoneNumber: this.principal.phoneNumber,
      email: this.principal.email,
      emailAddress: this.principal.email
    } as any;
    this.editProfileDialog = true;
    this.submitted = false;
  }

  openUpdatePassword(): void {
    this.updatePasswordRequest = { newPassword: '', confirmation: '' };
    this.updatePasswordDialog = true;
    this.submitted = false;
  }

  closeEditProfile(): void {
    this.editProfileDialog = false;
    this.editProfileRequest = {};
    this.submitted = false;
  }

  closeUpdatePassword(): void {
    this.updatePasswordDialog = false;
    this.updatePasswordRequest = {};
    this.submitted = false;
  }

  // -------- actions ----------
  editProfile(): void {
    this.submitted = true;

    const email =
      (this.editProfileRequest as any).emailAddress?.trim() ||
      (this.editProfileRequest as any).email?.trim() || '';

    if (!this.editProfileRequest.firstName || !this.editProfileRequest.lastName || !email) {
      this.notify('error', 'Champs obligatoires manquants: prénom, nom, email.');
      this.submitted = false;
      return;
    }

    const payload: any = {
      firstName: this.editProfileRequest.firstName.trim(),
      lastName:  this.editProfileRequest.lastName.trim(),
      phoneNumber: this.digits(this.editProfileRequest.phoneNumber || ''),
      email,
      emailAddress: email
    };

    this.accountService.editProfile(payload).subscribe({
      next: (data: any) => {
        this.notify('success', typeof data === 'string' ? data : 'Profil mis à jour.');
        this.closeEditProfile();
        this.getPrincipal();
      },
      error: (err) => {
        this.notify('error', this.parseErr(err));
        this.submitted = false;
      }
    });
  }

  updatePassword(): void {
    this.submitted = true;
    if (!this.isUpdatePasswordFormValid()) { this.submitted = false; return; }

    this.accountService.updatePassword(this.updatePasswordRequest).subscribe({
      next: (data: any) => {
        this.notify('success', typeof data === 'string' ? data : 'Mot de passe mis à jour.');
        this.closeUpdatePassword();
      },
      error: (err) => {
        this.notify('error', this.parseErr(err));
        this.submitted = false;
      }
    });
  }

  // -------- validations ----------
  isEditProfileFormValid(): boolean {
    const email =
      (this.editProfileRequest as any).emailAddress ||
      (this.editProfileRequest as any).email || '';
    return !!(
      this.editProfileRequest.firstName &&
      this.editProfileRequest.lastName &&
      String(email).trim()
    );
  }

  isUpdatePasswordFormValid(): boolean {
    const pwd = this.updatePasswordRequest.newPassword || '';
    const confirm = this.updatePasswordRequest.confirmation || '';
    return pwd.length >= 8 && pwd === confirm;
  }

  get passwordMismatch(): boolean {
    const pwd = this.updatePasswordRequest.newPassword || '';
    const confirm = this.updatePasswordRequest.confirmation || '';
    return pwd !== confirm && confirm.length > 0;
  }
}
