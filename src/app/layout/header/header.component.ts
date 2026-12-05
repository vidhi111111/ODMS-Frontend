import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <header class="header">
      <div class="header-left">
        <button class="menu-toggle-btn" type="button" (click)="menuToggle.emit()" aria-label="Toggle sidebar">☰</button>
        <a [routerLink]="homeRoute">
          <img
            [src]="collapsed ? 'assets/images/favicon.png' : 'assets/images/jeebly-logo.png'"
            alt="Jeebly"
            class="brand-logo"
            [ngClass]="collapsed ? 'compact-logo' : 'full-logo'" />
        </a>
        <div class="tenant-badge">
          <span class="role-pill" [class.super]="isSuperAdmin">{{ roleLabel }}</span>
          <span>{{ scopeLabel }}</span>
        </div>
      </div>

      <div class="header-right">
        <div class="user-greeting">
          <span class="greeting-prefix">WELCOME</span>
          <strong class="greeting-name">{{ userName }}</strong>
        </div>

        <div class="profile-menu">
          <button class="profile-trigger" type="button" (click)="dropdownOpen = !dropdownOpen">
            <span class="profile-avatar">{{ userInitial }}</span>
            <span>▾</span>
          </button>
          <div class="profile-dropdown" *ngIf="dropdownOpen">
            <div class="profile-meta">
              <strong>{{ userName }}</strong>
              <div>{{ userEmail }}</div>
            </div>
            <div class="dropdown-divider"></div>
            <button class="dropdown-item" type="button" (click)="signOut()">
              <span class="dropdown-icon-box">⏻</span>
              <span class="signout-label">Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  `,
  styles: [`
    .header {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      height: 70px;
      background: #fff;
      border-bottom: 3px solid #DC1D47;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 28px;
      z-index: 1000;
      box-shadow: 0 2px 12px rgba(22, 55, 88, 0.07);
      gap: 14px;
    }
    .header-left, .header-right { display: flex; align-items: center; gap: 14px; min-width: 0; }
    .menu-toggle-btn {
      width: 40px;
      height: 40px;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      background: #f8fafc;
      color: #163758;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      font-size: 16px;
    }
    .menu-toggle-btn:hover { background: #163758; color: #fff; border-color: #163758; }
    .brand-logo.full-logo { height: 42px; width: auto; max-width: 130px; object-fit: contain; display: block; }
    .brand-logo.compact-logo { height: 36px; width: 36px; border-radius: 8px; object-fit: contain; display: block; }
    .tenant-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 5px 12px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 30px;
      font-size: 12.5px;
      font-weight: 600;
    }
    .role-pill {
      padding: 3px 9px;
      border-radius: 20px;
      background: #163758;
      color: #fff;
      font-size: 10px;
      font-weight: 700;
      font-family: var(--font-header);
      text-transform: uppercase;
    }
    .role-pill.super { background: #DC1D47; }
    .user-greeting { display: flex; flex-direction: column; text-align: right; line-height: 1.25; }
    .greeting-prefix { font-size: 10.5px; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; }
    .greeting-name { font-size: 13.5px; font-family: var(--font-header); font-weight: 700; color: #163758; }
    .profile-menu { position: relative; }
    .profile-trigger {
      display: flex;
      align-items: center;
      gap: 7px;
      padding: 3px 8px 3px 3px;
      border: 1px solid #e2e8f0;
      border-radius: 30px;
      background: #f8fafc;
      cursor: pointer;
    }
    .profile-trigger:hover { border-color: #DC1D47; background: #fde8ed; }
    .profile-avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: #fde8ed;
      color: #DC1D47;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-family: var(--font-header);
      font-size: 15px;
    }
    .profile-dropdown {
      position: absolute;
      top: calc(100% + 10px);
      right: 0;
      width: 260px;
      padding: 12px;
      border: 1px solid #e2e8f0;
      border-radius: 14px;
      background: #fff;
      box-shadow: 0 12px 35px rgba(22, 55, 88, 0.15);
      z-index: 1200;
    }
    .profile-meta { padding: 4px 6px; }
    .profile-meta div { font-size: 11.5px; color: #64748b; }
    .dropdown-divider { height: 1px; background: #f1f5f9; margin: 8px 0; }
    .dropdown-item {
      display: flex;
      align-items: center;
      gap: 10px;
      width: 100%;
      padding: 9px 10px;
      border: 1px solid #f1f5f9;
      border-radius: 10px;
      background: #fff;
      cursor: pointer;
    }
    .dropdown-item:hover { background: #f8fafc; border-color: #cbd5e1; }
    .dropdown-icon-box {
      width: 32px;
      height: 32px;
      border-radius: 8px;
      background: #fde8ed;
      color: #DC1D47;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
    }
    .signout-label { color: #DC1D47; font-weight: 700; font-family: var(--font-header); font-size: 13px; }
    @media (max-width: 1024px) { .tenant-badge { display: none; } }
    @media (max-width: 600px) { .user-greeting { display: none; } }
  `]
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
