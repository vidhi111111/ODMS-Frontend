import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CompanyService, CompanyStatsData } from '../../core/services/company.service';
import { KpiCardComponent } from '../../shared/kpi-card/kpi-card.component';
import { PageHeaderComponent } from '../../shared/page-header/page-header.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, PageHeaderComponent, KpiCardComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  public readonly authService = inject(AuthService);
  private readonly companyService = inject(CompanyService);

  stats: CompanyStatsData = {
    total: 0,
    active: 0,
    inactive: 0,
    current_month: { label: '', month: 1, year: new Date().getFullYear(), count: 0 },
    selected_year: new Date().getFullYear(),
    available_years: [],
    monthly_trend: []
  };

  ngOnInit(): void {
    if (this.authService.isSuperAdmin()) {
      this.companyService.getCompanyStats().subscribe({
        next: res => {
          if (res?.data) {
            this.stats = res.data;
          }
        }
      });
    }
  }
}
