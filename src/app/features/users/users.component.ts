import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { PageHeaderComponent } from '../../shared/page-header/page-header.component';
import { StatusBadgeComponent } from '../../shared/status-badge/status-badge.component';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, PageHeaderComponent, StatusBadgeComponent],
  template: `
    <div class="feature-page">
      <app-page-header
        badgeText="Company Scope • User Directory"
        title="Company User Management"
        subtitle="Manage tenant users, role assignments, and single-level reporting manager hierarchy">
      </app-page-header>

      <section class="table-card">
        <table class="jeebly-table">
          <thead>
            <tr>
              <th>NAME</th>
              <th>EMAIL</th>
              <th>MOBILE</th>
              <th>ROLE</th>
              <th>STATUS</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let u of users">
              <td><strong>{{ u.name }}</strong></td>
              <td>{{ u.email }}</td>
              <td>{{ u.mobile_number }}</td>
              <td>
                <span class="role-tag" *ngFor="let r of u.roles">{{ r.name }}</span>
              </td>
              <td>
                <app-status-badge [status]="u.active !== false"></app-status-badge>
              </td>
            </tr>
            <tr *ngIf="users.length === 0">
              <td colspan="5" class="empty-cell">No users found for this company.</td>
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
    .role-tag {
      display: inline-block;
      padding: 3px 10px;
      border-radius: 16px;
      background: #eef4fb;
      color: #163758;
      font-size: 11.5px;
      font-weight: 600;
    }
    .empty-cell { padding: 30px; text-align: center; color: #64748b; }
  `]
})
export class UsersComponent implements OnInit {
  private readonly http = inject(HttpClient);
  users: any[] = [];

  ngOnInit(): void {
    this.http.get<any>(`${environment.apiUrl}/user`).subscribe({
      next: res => { this.users = res?.data || []; },
      error: () => { this.users = []; }
    });
  }
}
