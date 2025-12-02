import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { AuthService } from '../../services/auth/auth.service';

@Component({
  selector: 'app-forgotpassword',
  standalone: true,
  templateUrl: './forgotpassword.component.html',
  styleUrls: ['./forgotpassword.component.css'],
  imports: [CommonModule, ReactiveFormsModule, ToastModule],
  providers: [MessageService]
})
export class ForgotpasswordComponent implements OnInit {

  forgetPasswordForm!: FormGroup;
  submitted = false;
  successMessage = '';

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private messageService: MessageService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.forgetPasswordForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  get f() {
    return this.forgetPasswordForm.controls;
  }

  onSubmit(): void {
    this.submitted = true;
    if (this.forgetPasswordForm.invalid) return;

    const email = this.forgetPasswordForm.value.email;

    this.authService.forgotPassword(email).subscribe({
      next: (data) => {
        this.successMessage = 'Un lien de réinitialisation a été envoyé à votre adresse e-mail.';
        this.messageService.add({ severity: 'success', summary: 'Succès', detail: data, life: 3000 });
        this.forgetPasswordForm.reset();
        this.submitted = false;
      },
      error: (err) => {
        const message = err.error?.message || 'Erreur inattendue. Veuillez réessayer.';
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: message, life: 3000 });
      }
    });
  }
}
