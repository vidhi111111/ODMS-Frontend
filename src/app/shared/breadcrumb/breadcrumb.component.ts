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
  templateUrl: './breadcrumb.component.html',
  styleUrls: ['./breadcrumb.component.css']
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
