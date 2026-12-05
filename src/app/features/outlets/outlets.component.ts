import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { PageHeaderComponent } from '../../shared/page-header/page-header.component';
import { StatusBadgeComponent } from '../../shared/status-badge/status-badge.component';

@Component({
  selector: 'app-outlets',
  standalone: true,
  imports: [CommonModule, PageHeaderComponent, StatusBadgeComponent],
  template: `
    <div class="feature-page">
      <app-page-header
        badgeText="Company & Outlet Scope"
        title="Outlets & Outlet Manager Mapping"
        subtitle="Manage company outlets and user_outlet manager mappings">
      </app-page-header>

      <section class="table-card">
        <table class="jeebly-table">
          <thead>
            <tr>
              <th>OUTLET NAME</th>
              <th>CODE / IDENTITY</th>
              <th>CITY</th>
              <th>STATUS</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let o of outlets">
              <td><strong>{{ o.name }}</strong></td>
              <td>{{ o.code || o.identity || '—' }}</td>
              <td>{{ o.city || '—' }}</td>
              <td>
                <app-status-badge [status]="o.status || 'ACTIVE'"></app-status-badge>
              </td>
            </tr>
            <tr *ngIf="outlets.length === 0">
              <td colspan="4" class="empty-cell">No outlets registered in this scope yet.</td>
            </tr>
          </tbody>
        </table>
      </section>
    </div>
  `,
  styles: [`
    .feature-page { padding: 24px 30px; font-family: var(--font-body, 'Poppins', sans-serif); }
    .table-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 14px;
      overflow: hidden;
      box-shadow: 0 2px 12px rgba(22, 55, 88, 0.05);
    }
    .jeebly-table { width: 100%; border-collapse: collapse; text-align: left; }
    .jeebly-table thead { background: #163758; }
    .jeebly-table th {
      padding: 14px 18px;
      color: #ffffff;
      font-size: 12px;
      font-weight: 700;
      font-family: var(--font-header, 'Montserrat', sans-serif);
      border-bottom: 3px solid #DC1D47;
    }
    .jeebly-table td { padding: 15px 18px; border-bottom: 1px solid #eef2f6; font-size: 13px; color: #163758; }
    .empty-cell { padding: 30px; text-align: center; color: #64748b; }
  `]
})
export class OutletsComponent implements OnInit {
  private readonly http = inject(HttpClient);
  outlets: any[] = [];

  ngOnInit(): void {
    this.http.get<any>(`${environment.apiUrl}/outlets`).subscribe({
      next: res => { this.outlets = res?.data || []; },
      error: () => { this.outlets = []; }
    });
  }
}
