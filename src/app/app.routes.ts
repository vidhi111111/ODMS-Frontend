import { Routes } from '@angular/router';
import { authChildGuard, authGuard, guestGuard } from './core/guards/auth.guard';
import { permissionGuard } from './core/guards/permission.guard';
import { SuperAdminLayoutComponent } from './layout/super-admin-layout/super-admin-layout.component';
import { CompanyAdminLayoutComponent } from './layout/company-admin-layout/company-admin-layout.component';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/auth/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'super-admin',
    component: SuperAdminLayoutComponent,
    canActivate: [authGuard],
    canActivateChild: [authChildGuard],
    data: { scope: 'GLOBAL' },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        data: { scope: 'GLOBAL', permission: 'view_dashboard' },
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'companies',
        canActivate: [permissionGuard('view_company')],
        data: { scope: 'GLOBAL', permission: 'view_company' },
        loadComponent: () =>
          import('./features/companies/companies.component').then(m => m.CompaniesComponent)
      },
      {
        path: 'roles',
        canActivate: [permissionGuard('view_role')],
        data: { scope: 'GLOBAL', permission: 'view_role' },
        loadComponent: () =>
          import('./features/roles/roles.component').then(m => m.RolesComponent)
      }
    ]
  },
  {
    path: 'company',
    component: CompanyAdminLayoutComponent,
    canActivate: [authGuard],
    canActivateChild: [authChildGuard],
    data: { scope: 'COMPANY' },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        data: { scope: 'COMPANY', permission: 'view_dashboard' },
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'roles',
        canActivate: [permissionGuard('view_role')],
        data: { scope: 'COMPANY', permission: 'view_role' },
        loadComponent: () =>
          import('./features/roles/roles.component').then(m => m.RolesComponent)
      },
      {
        path: 'users',
        canActivate: [permissionGuard('view_user')],
        data: { scope: 'COMPANY', permission: 'view_user' },
        loadComponent: () =>
          import('./features/users/users.component').then(m => m.UsersComponent)
      },
      {
        path: 'outlets',
        canActivate: [permissionGuard('view_outlet')],
        data: { scope: 'COMPANY', permission: 'view_outlet' },
        loadComponent: () =>
          import('./features/outlets/outlets.component').then(m => m.OutletsComponent)
      },
      {
        path: 'riders',
        canActivate: [permissionGuard('view_rider')],
        data: { scope: 'COMPANY', permission: 'view_rider' },
        loadComponent: () =>
          import('./features/riders/riders.component').then(m => m.RidersComponent)
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'login'
  }
];
