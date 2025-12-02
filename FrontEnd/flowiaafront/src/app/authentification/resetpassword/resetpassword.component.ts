import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { AuthService } from '../../services/auth/auth.service';

@Component({
  selector: 'app-resetpassword',
  standalone: true,
  templateUrl: './resetpassword.component.html',
  styleUrls: ['./resetpassword.component.css'],
  imports: [CommonModule, ReactiveFormsModule, ToastModule],
  providers: [MessageService]
})
export class ResetpasswordComponent implements OnInit {
  form!: FormGroup;
  message!: string;
  @ViewChild('verificationCode') verificationCodeElementRef!: ElementRef;

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private messageService: MessageService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.form = this.formBuilder.group({
      verificationCode: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  ngAfterViewInit() {
    this.verificationCodeElementRef.nativeElement.focus();
  }

  resetPassword(): void {
    if (this.form.invalid) return;

    const { verificationCode, newPassword } = this.form.value;
    this.authService.resetPassword(verificationCode, newPassword).subscribe({
      next: (data) => {
        this.messageService.add({ severity: 'success', summary: 'Successful', detail: data, life: 3000 });
        this.form.reset();
      },
      error: (err) => {
        const errObject = this.safeParse(err.error);
        const errorMsg = errObject?.message || 'Erreur lors de la réinitialisation du mot de passe.';
        this.messageService.add({ severity: 'error', summary: 'Error', detail: errorMsg, life: 3000 });
      }
    });
  }

  private safeParse(json: any): any {
    try {
      return JSON.parse(json);
    } catch {
      return {};
    }
  }
}
