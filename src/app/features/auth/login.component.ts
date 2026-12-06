import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  loginError = '';
  isLoading = false;

  loginForm: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]]
  });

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
