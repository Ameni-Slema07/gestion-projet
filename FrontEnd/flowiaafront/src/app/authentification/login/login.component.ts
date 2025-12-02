import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth/auth.service';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {

  loginForm!: FormGroup;
  loading = false;
  errorMessage = '';

  constructor(
    private router: Router,
    private authService: AuthService,
    private fb: FormBuilder
  ) {}

  ngOnInit() {
    this.loginForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required]
    });
  }

async onSubmit() {
  if (this.loginForm.invalid) return;
  this.loading = true;
  const { username, password } = this.loginForm.value;

  try {
    const deviceId = await this.authService.getDeviceId();
    this.authService.login(username, password, deviceId).subscribe({
      next: (res) => {
        if (res?.accessToken) {
          this.authService.setToLocalStorage('accessToken', res.accessToken);
          const role = this.authService.getUserRole();
          this.authService.setToLocalStorage('role', role || '');

          if (role === 'Admin') this.router.navigate(['/Admin/dashboard']);
          else if (role === 'Manager') this.router.navigate(['/Manager/dashboard']);
          else if (role === 'Membre') this.router.navigate(['/Member/mes-taches']);
          else this.router.navigate(['/']);
        } else {
          // ✅ Réponse sans token = identifiants incorrects
          this.errorMessage = 'Nom d’utilisateur ou mot de passe incorrect.';
        }
        this.loading = false;
      },
      error: (err) => {
        // ✅ Gestion d’erreur serveur
        if (err.status === 401 || err.status === 403) {
          this.errorMessage = 'Nom d’utilisateur ou mot de passe incorrect.';
        } else {
          this.errorMessage = 'Erreur serveur, veuillez réessayer.';
        }
        this.loading = false;
      }
    });
  } catch {
    this.errorMessage = 'Erreur inattendue, veuillez réessayer.';
    this.loading = false;
  }
}

  // ✅ Redirections directes depuis les liens du template
  goToRegister() {
    this.router.navigate(['/register']);
  }

  goToForgotPassword() {
    this.router.navigate(['/forget-password']);
  }
}
