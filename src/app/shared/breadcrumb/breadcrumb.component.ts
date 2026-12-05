import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-breadcrumb',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <nav class="breadcrumb-bar">
      <ng-container *ngFor="let crumb of breadcrumbs; let last = last">
        <a *ngIf="!last" [routerLink]="crumb.url">{{ crumb.label }}</a>
        <span *ngIf="last" class="current">{{ crumb.label }}</span>
        <span *ngIf="!last">/</span>
      </ng-container>
    </nav>
  `,
  styles: [`
    .breadcrumb-bar {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 18px 28px 0;
      font-size: 12.5px;
      color: #64748b;
    }
    .breadcrumb-bar a {
      color: #64748b;
      text-decoration: none;
      font-weight: 500;
    }
    .breadcrumb-bar a:hover {
      color: #DC1D47;
    }
    .breadcrumb-bar .current {
      color: #163758;
      font-weight: 700;
      font-family: var(--font-header);
    }
  `]
})
export class BreadcrumbComponent {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);

  breadcrumbs: { label: string; url: string }[] = [];

  private readonly routeLabels: Record<string, string> = {
    'super-admin': 'Super Admin',
    company: 'Company Workspace',
    dashboard: 'Dashboard',
    companies: 'Companies',
    roles: 'Roles & Catalogs',
    audit: 'Audit',
    outlets: 'Outlets',
    users: 'Users',
    riders: 'Riders',
    'access-denied': 'Access Denied'
  };

  constructor() {
    this.router.events
      .pipe(
        filter(event => event instanceof NavigationEnd),
        takeUntilDestroyed()
      )
      .subscribe(() => this.build());

    this.build();
  }

  private build(): void {
    const url = this.router.url.split('?')[0];
    const segments = url.split('/').filter(Boolean);
    const homeUrl = this.authService.getDefaultRoute();

    this.breadcrumbs = [{ label: 'Home', url: homeUrl }];
    let acc = '';
    for (const seg of segments) {
      acc += `/${seg}`;
      if (seg === 'super-admin' || seg === 'company') continue;
      this.breadcrumbs.push({
        label: this.routeLabels[seg] || seg,
        url: acc
      });
    }
  }
}
