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
  templateUrl: './roles.component.html',
  styleUrls: ['./roles.component.css']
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
