import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent {
  @Input() collapsed = false;
  @Output() menuToggle = new EventEmitter<void>();

  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  dropdownOpen = false;

  get user() {
    return this.authService.getUser();
  }

  get isSuperAdmin(): boolean {
    return this.authService.isSuperAdmin();
  }

  get homeRoute(): string {
    return this.authService.getDefaultRoute();
  }

  get userName(): string {
    return this.user?.name || 'Admin';
  }

  get userEmail(): string {
    return this.user?.email || '';
  }

  get userInitial(): string {
    return this.userName.charAt(0).toUpperCase();
  }

  get roleLabel(): string {
    const r = this.user?.role?.name || '';
    if (r === 'super_admin') return 'Super Admin';
    if (r === 'company_admin') return 'Company Admin';
    return r.replace(/_/g, ' ') || 'User';
  }

  get scopeLabel(): string {
    if (this.isSuperAdmin) return 'Platform Console (GLOBAL)';
    const compName = this.user?.company?.name || 'Company Workspace';
    const scope = this.user?.role?.scope || 'COMPANY';
    return `${compName} (${scope})`;
  }

  signOut(): void {
    this.dropdownOpen = false;
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
