// project-create-managers.component.ts
import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, Validators, FormBuilder } from '@angular/forms';
import { Router } from '@angular/router';
import { ProjectService } from '../../../services/project.service';
import { AccountService } from '../../../services/auth/account.service';
import { UserDTO } from '../../../models/auth/userDTO';
import { Project } from '../../../models/project.model';

@Component({
  selector: 'app-project-create-managers',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './project-create-managers.component.html',
  styleUrls: ['./project-create-managers.component.css']
})
export class ProjectCreateManagersComponent implements OnInit {
  private fb = inject(FormBuilder);
  private projects = inject(ProjectService);
  private accounts = inject(AccountService);
  private router = inject(Router);

  managers = signal<UserDTO[]>([]);
  q = signal('');
  loading = signal(false);
  msg = signal<{ type: 'success' | 'error'; text: string } | null>(null);

  form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    description: [''],
    deadline: [''],
    managerId: ['', Validators.required]
  });

  ngOnInit(): void {
    this.accounts.listAccounts().subscribe({
      next: users => this.managers.set(users.filter(u => this.isManager(u.role))),
      error: () => this.msg.set({ type: 'error', text: 'Erreur chargement comptes' })
    });
  }

  private isManager(role?: string): boolean {
    return !!role && role.toUpperCase().includes('MANAGER');
  }

  filtered = computed(() => {
    const term = this.q().trim().toLowerCase();
    const list = this.managers();
    if (!term) return list;
    return list.filter(u =>
      (u.userName || '').toLowerCase().includes(term) ||
      (u.firsName || '').toLowerCase().includes(term) ||
      (u.lastName || '').toLowerCase().includes(term) ||
      (u.email || '').toLowerCase().includes(term)
    );
  });

  isInvalid(ctrl: string): boolean {
    const c = this.form.get(ctrl);
    return !!c && c.touched && c.invalid;
  }
  msgFor(ctrl: string): string | null {
    const c = this.form.get(ctrl);
    if (!c || !c.touched) return null;
    if (c.hasError('required')) return 'Obligatoire';
    const ml = c.getError('minlength');
    if (ml) return `Minimum ${ml.requiredLength} caractères`;
    return null;
  }

  cancel(): void {
    this.router.navigateByUrl('/Admin/projects');
  }

  submit(): void {
    this.msg.set(null);
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }

    const v = this.form.value;
    const body: Project = {
      name: v.name!.trim(),
      description: v.description?.trim(),
      deadline: v.deadline || undefined,
      managerId: v.managerId!
    };

    this.loading.set(true);
    this.projects.create(body).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigateByUrl('/Admin/projects');
      },
      error: () => {
        this.loading.set(false);
        this.msg.set({ type: 'error', text: 'Création échouée' });
      }
    });
  }
}