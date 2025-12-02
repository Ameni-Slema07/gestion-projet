// src/app/pages/auth/register/register.component.ts
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth/auth.service';

type RoleCode = 'Admin' | 'Manager' | 'Membre';
type RoleOption = { label: string; value: RoleCode };

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent implements OnInit {
  registerForm!: FormGroup;
  loading = false;
  successMessage = '';
  errorMessage = '';

  // Valeurs EXACTES attendues par le back
  roles: RoleOption[] = [
    { label: 'Membre',  value: 'Membre'  },
    { label: 'Manager', value: 'Manager' },
    { label: 'Admin',   value: 'Admin'   }
  ];

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.registerForm = this.fb.group({
      username: ['', Validators.required],
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      phoneNumber: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required],
      // valeur vide par défaut pour forcer le choix
      role: ['', Validators.required]
    });
  }

  onRoleChange(e: Event): void {
    const val = (e.target as HTMLSelectElement).value as RoleCode;
    this.registerForm.patchValue({ role: val });
    console.log('role changed ->', val);
  }

  private digits(v: string): string {
    return (v || '').replace(/\D+/g, '');
  }

  onSubmit(): void {
    if (this.registerForm.invalid) return;

    const v = this.registerForm.value;
    if (v.password !== v.confirmPassword) {
      this.errorMessage = 'Les mots de passe ne correspondent pas.';
      return;
    }

    const payload = {
      username: v.username,
      firstName: v.firstName,
      lastName: v.lastName,
      phoneNumber: this.digits(v.phoneNumber),
      email: v.email,
      password: v.password,
      role: v.role as RoleCode   // Admin | Manager | Membre
    };

    console.log('register raw form =', v);
    console.log('payload envoyé =', payload);

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.auth.createAccount(payload).subscribe({
      next: () => {
        this.successMessage = 'Compte créé avec succès.';
        this.loading = false;
        setTimeout(() => this.router.navigate(['/login']), 1200);
      },
      error: (err) => {
        this.errorMessage = err?.error?.message || 'Erreur lors de la création du compte.';
        this.loading = false;
      }
    });
  }
}
