import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { BreadcrumbComponent } from '../../shared/breadcrumb/breadcrumb.component';
import { ToastStackComponent } from '../../shared/toast/toast.component';
import { HeaderComponent } from '../header/header.component';
import { NavMenuItem, SidebarComponent } from '../sidebar/sidebar.component';

@Component({
  selector: 'app-company-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, HeaderComponent, SidebarComponent, BreadcrumbComponent, ToastStackComponent],
  template: `
    <div class="layout-shell">
      <app-header [collapsed]="collapsed" (menuToggle)="toggleSidebar()"></app-header>
      <app-toast-stack></app-toast-stack>
      <div class="body-container">
        <app-sidebar
          [heading]="sidebarHeading"
          [items]="visibleMenuItems"
          [collapsed]="collapsed"
          [mobileOpen]="mobileOpen"
          [footerTitle]="scopeTitle"
          [footerText]="companyName"
          (closeMobile)="mobileOpen = false">
        </app-sidebar>
        <main class="content-area" [class.collapsed]="collapsed">
          <app-breadcrumb></app-breadcrumb>
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `
})
export class CompanyAdminLayoutComponent implements OnInit {
  private readonly authService = inject(AuthService);

  collapsed = localStorage.getItem('sidebar_collapsed') === 'true';
  mobileOpen = false;

  private readonly allItems: (NavMenuItem & { perm: string })[] = [
    { label: 'Dashboard', route: '/company/dashboard', icon: 'dashboard', perm: 'view_dashboard' },
    { label: 'Outlets', route: '/company/outlets', icon: 'outlet', perm: 'view_outlet' },
    { label: 'Users', route: '/company/users', icon: 'users', perm: 'view_user' },
    { label: 'Riders', route: '/company/riders', icon: 'rider', perm: 'view_rider' },
    { label: 'Roles & Catalogs', route: '/company/roles', icon: 'shield', perm: 'view_role' },
    { label: 'Audit', route: '/company/audit', icon: 'audit', perm: 'view_log' }
  ];

  ngOnInit(): void {
    if (this.authService.isLoggedIn()) {
      this.authService.fetchMe().subscribe({ error: () => {} });
    }
  }

  get visibleMenuItems(): NavMenuItem[] {
    return this.allItems.filter(item => this.authService.hasPermission(item.perm));
  }

  get sidebarHeading(): string {
    const r = this.authService.getUser()?.role?.name || '';
    return r === 'company_admin' ? 'COMPANY ADMIN' : 'COMPANY MENU';
  }

  get scopeTitle(): string {
    return `${this.authService.getUser()?.role?.scope || 'COMPANY'} SCOPE`;
  }

  get companyName(): string {
    return this.authService.getUser()?.company?.name || 'Tenant Workspace';
  }

  toggleSidebar(): void {
    if (window.innerWidth <= 900) {
      this.mobileOpen = !this.mobileOpen;
    } else {
      this.collapsed = !this.collapsed;
      localStorage.setItem('sidebar_collapsed', String(this.collapsed));
    }
  }
}
