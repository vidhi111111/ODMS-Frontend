import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import {
  AuditLogRecord,
  CompanyRecord,
  CompanyService,
  CompanyStatsData,
  CompanyUserRecord,
  RoleRecord
} from '../../core/services/company.service';
import { KpiCardComponent } from '../../shared/kpi-card/kpi-card.component';
import { PageHeaderComponent } from '../../shared/page-header/page-header.component';
import { StatusBadgeComponent } from '../../shared/status-badge/status-badge.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, PageHeaderComponent, KpiCardComponent, StatusBadgeComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  public readonly authService = inject(AuthService);
  private readonly companyService = inject(CompanyService);

  isLoading = false;
  selectedYear = new Date().getFullYear();

  stats: CompanyStatsData = {
    total: 0,
    active: 0,
    inactive: 0,
    current_month: { label: 'This Month', month: 1, year: new Date().getFullYear(), count: 0 },
    selected_year: new Date().getFullYear(),
    available_years: [new Date().getFullYear()],
    monthly_trend: []
  };

  recentCompanies: CompanyRecord[] = [];
  recentLogs: AuditLogRecord[] = [];
  companyUsers: CompanyUserRecord[] = [];
  companyRoles: RoleRecord[] = [];

  ngOnInit(): void {
    if (this.authService.isSuperAdmin()) {
      this.loadSuperAdminData();
    } else {
      this.loadCompanyData();
    }
  }

  get activeUsersCount(): number {
    return this.companyUsers.filter(u => u.active).length;
  }

  get maxMonthlyCount(): number {
    const counts = this.stats.monthly_trend.map(m => m.count);
    return Math.max(1, ...counts);
  }

  getBarHeight(count: number): number {
    return Math.max(6, Math.round((count / this.maxMonthlyCount) * 100));
  }

  onYearChange(yearStr: string): void {
    this.selectedYear = Number(yearStr) || new Date().getFullYear();
    this.loadStats(this.selectedYear);
  }

  private loadStats(year?: number): void {
    this.companyService.getCompanyStats(year).subscribe({
      next: res => {
        if (res?.data) {
          this.stats = res.data;
          this.selectedYear = res.data.selected_year;
        }
      }
    });
  }

  private loadSuperAdminData(): void {
    this.isLoading = true;
    this.loadStats(this.selectedYear);

    this.companyService.getCompanies({ page: 1, limit: 5 }).subscribe({
      next: res => {
        this.recentCompanies = res?.data || [];
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });

    this.companyService.getAuditLogs(1, 6).subscribe({
      next: res => {
        this.recentLogs = res?.data || [];
      }
    });
  }

  private loadCompanyData(): void {
    this.isLoading = true;

    this.companyService.getCompanyUsers(1, 20).subscribe({
      next: res => {
        this.companyUsers = res?.data || [];
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });

    this.companyService.getRoles().subscribe({
      next: res => {
        this.companyRoles = res?.data || [];
      }
    });

    this.companyService.getAuditLogs(1, 6).subscribe({
      next: res => {
        this.recentLogs = res?.data || [];
      }
    });
  }
}
