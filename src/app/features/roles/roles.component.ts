import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { PageHeaderComponent } from '../../shared/page-header/page-header.component';
import { StatusBadgeComponent } from '../../shared/status-badge/status-badge.component';

@Component({
  selector: 'app-roles',
  standalone: true,
  imports: [CommonModule, PageHeaderComponent, StatusBadgeComponent],
  template: `
    <div class="feature-page">
      <app-page-header
        badgeText="Company Admin • Access Control"
        title="Roles & Fixed Permission Catalogue"
        subtitle="System roles and company-scoped custom roles backed by the fixed ODMS permission catalogue">
      </app-page-header>

      <div class="feature-grid">
        <section class="card-panel">
          <h3>Available Roles ({{ roles.length }})</h3>
          <div class="item-list">
            <div class="list-row" *ngFor="let r of roles">
              <div>
                <strong>{{ r.name }}</strong>
                <small>{{ r.description || 'Custom Company Role' }}</small>
              </div>
              <div class="badge-group">
                <app-status-badge [status]="r.scope || 'COMPANY'"></app-status-badge>
                <app-status-badge [status]="r.is_system ? 'SYSTEM' : 'CUSTOM'"></app-status-badge>
              </div>
            </div>
          </div>
        </section>

        <section class="card-panel">
          <h3>Fixed Permission Catalogue ({{ permissions.length }})</h3>
          <div class="perm-grid">
            <div class="perm-chip" *ngFor="let p of permissions">
              <strong>{{ p.name }}</strong>
              <small>{{ p.module || 'module' }} • {{ p.action || 'action' }}</small>
            </div>
          </div>
        </section>
      </div>
    </div>
  `,
  styles: [`
    .feature-page { padding: 24px 30px; font-family: var(--font-body, 'Poppins', sans-serif); }
    .feature-grid { display: grid; grid-template-columns: 1fr 1.4fr; gap: 24px; }
    .card-panel {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 14px;
      padding: 22px 24px;
      box-shadow: 0 2px 10px rgba(22, 55, 88, 0.04);
    }
    .card-panel h3 {
      margin: 0 0 16px;
      font-size: 18px;
      color: #163758;
      font-family: var(--font-header, 'Montserrat', sans-serif);
    }
    .item-list { display: flex; flex-direction: column; gap: 12px; }
    .list-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 14px 16px;
      border: 1px solid #eef2f6;
      border-radius: 10px;
      background: #f8fafc;
    }
    .list-row strong { display: block; color: #163758; font-size: 14px; }
    .list-row small { color: #64748b; font-size: 12px; }
    .badge-group { display: flex; gap: 8px; }
    .perm-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
    .perm-chip {
      padding: 10px 14px;
      border-radius: 8px;
      border: 1px solid #e2e8f0;
      background: #ffffff;
    }
    .perm-chip strong { display: block; color: #163758; font-size: 13px; }
    .perm-chip small { color: #DC1D47; font-size: 11px; font-weight: 600; text-transform: uppercase; }
    @media (max-width: 900px) { .feature-grid, .perm-grid { grid-template-columns: 1fr; } }
  `]
})
export class RolesComponent implements OnInit {
  private readonly http = inject(HttpClient);

  roles: any[] = [];
  permissions: any[] = [];

  ngOnInit(): void {
    this.http.get<any>(`${environment.apiUrl}/role`).subscribe({
      next: res => { this.roles = res?.data || []; },
      error: () => { this.roles = []; }
    });
    this.http.get<any>(`${environment.apiUrl}/permission`).subscribe({
      next: res => { this.permissions = res?.data || []; },
      error: () => { this.permissions = []; }
    });
  }
}
