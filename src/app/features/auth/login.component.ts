import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { StatusBadgeComponent } from '../../shared/status-badge/status-badge.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, StatusBadgeComponent],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  selectedRoleKey = 'super_admin';
  loginError = '';
  isLoading = false;

  readonly quickRoles = [
    {
      key: 'super_admin',
      title: 'Super Admin',
      sub: 'Platform Console • Global Governance',
      email: 'superadmin@jeebly.com',
      password: 'Password@123',
      badge: 'GLOBAL'
    },
    {
      key: 'company_admin',
      title: 'Company Admin',
      sub: 'Priya Sharma • Al Noor Fresh Mart',
      email: 'priya@alnoormart.ae',
      password: 'Password@123',
      badge: 'COMPANY'
    }
  ];

  loginForm: FormGroup = this.fb.group({
    email: ['superadmin@jeebly.com', [Validators.required, Validators.email]],
    password: ['Password@123', [Validators.required]]
  });

  selectRole(role: typeof this.quickRoles[number]): void {
    this.selectedRoleKey = role.key;
    this.loginError = '';
    this.loginForm.patchValue({
      email: role.email,
      password: role.password
    });
  }

  isInvalid(controlName: string): boolean {
    const ctrl = this.loginForm.get(controlName);
    return !!(ctrl && ctrl.invalid && (ctrl.dirty || ctrl.touched));
  }

  submit(): void {
    this.loginError = '';
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    if (this.isLoading) return;

    const { email, password } = this.loginForm.getRawValue();
    this.isLoading = true;

    this.authService.login({ email: email.trim(), password }).subscribe({
      next: () => {
        this.authService.fetchMe().subscribe({
          next: () => {
            this.isLoading = false;
            this.router.navigate([this.authService.getDefaultRoute()]);
          },
          error: () => {
            this.isLoading = false;
            this.router.navigate([this.authService.getDefaultRoute()]);
          }
        });
      },
      error: err => {
        this.isLoading = false;
        this.loginError = err?.error?.message || 'Invalid email or password.';
      }
    });
  }
}
