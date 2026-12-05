import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { BreadcrumbComponent } from '../../shared/breadcrumb/breadcrumb.component';
import { ToastStackComponent } from '../../shared/toast/toast.component';
import { HeaderComponent } from '../header/header.component';
import { NavMenuItem, SidebarComponent } from '../sidebar/sidebar.component';

@Component({
  selector: 'app-super-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, HeaderComponent, SidebarComponent, BreadcrumbComponent, ToastStackComponent],
  template: `
    <div class="layout-shell">
      <app-header [collapsed]="collapsed" (menuToggle)="toggleSidebar()"></app-header>
      <app-toast-stack></app-toast-stack>
      <div class="body-container">
        <app-sidebar
          heading="SUPER ADMIN"
          [items]="menuItems"
          [collapsed]="collapsed"
          [mobileOpen]="mobileOpen"
          footerTitle="GLOBAL SCOPE"
          footerText="Platform Governance Console"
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
export class SuperAdminLayoutComponent implements OnInit {
  private readonly authService = inject(AuthService);

  collapsed = localStorage.getItem('sidebar_collapsed') === 'true';
  mobileOpen = false;

  readonly menuItems: NavMenuItem[] = [
    { label: 'Dashboard', route: '/super-admin/dashboard', icon: 'dashboard' },
    { label: 'Companies', route: '/super-admin/companies', icon: 'company' },
    { label: 'Roles & Catalogs', route: '/super-admin/roles', icon: 'shield' },
    { label: 'Audit', route: '/super-admin/audit', icon: 'audit' }
  ];

  ngOnInit(): void {
    if (this.authService.isLoggedIn()) {
      this.authService.fetchMe().subscribe({ error: () => {} });
    }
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
