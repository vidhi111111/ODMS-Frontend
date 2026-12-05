import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { DashboardService, DashboardSummaryData } from '../../core/services/dashboard.service';
import { LanguageService } from '../../core/services/language.service';
import { PageHeaderComponent } from '../../shared/page-header/page-header.component';
import { StatusBadgeComponent } from '../../shared/status-badge/status-badge.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    PageHeaderComponent,
    StatusBadgeComponent
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  public readonly authService = inject(AuthService);
  public readonly langService = inject(LanguageService);
  private readonly dashboardService = inject(DashboardService);

  isLoading = false;
  errorMessage = '';

  summary: DashboardSummaryData = {
    dashboard: 'COMPANY_ADMIN',
    outlets: 0,
    outlets_active: 0,
    users: 0,
    users_active: 0,
    roles: 0,
    riders_open: 0,
    riders_linked: 0,
    riders_active: 0,
    riders_inactive: 0
  };

  ngOnInit(): void {
    this.loadDashboard();
  }

  get currentUser() {
    return this.authService.getUser();
  }

  get dashboardTitle(): string {
    const type = this.summary.dashboard;
    if (type === 'GLOBAL') return 'Super Admin Platform Console';
    if (type === 'OUTLET') return 'Outlet Operations Dashboard';
    if (type === 'COMPANY_USER') return 'Company User Workspace';
    return 'Company Admin Operational Dashboard';
  }

  get dashboardBadge(): string {
    const scope = this.currentUser?.role?.scope || 'COMPANY';
    const companyName = this.currentUser?.company?.name || 'Platform';
    return `${companyName} • ${scope} SCOPE`;
  }

  get totalRiders(): number {
    return (this.summary.riders_open || 0) + (this.summary.riders_linked || 0);
  }

  hasPerm(perm: string): boolean {
    return this.authService.hasPermission(perm);
  }

  loadDashboard(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.dashboardService.getSummary().subscribe({
      next: res => {
        if (res?.data) {
          this.summary = res.data;
        }
        this.isLoading = false;
      },
      error: err => {
        this.isLoading = false;
        this.errorMessage = err?.error?.message || 'Unable to load dashboard summary.';
      }
    });
  }
}
