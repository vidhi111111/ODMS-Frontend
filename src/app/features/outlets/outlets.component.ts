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
  templateUrl: './outlets.component.html',
  styleUrls: ['./outlets.component.css']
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
