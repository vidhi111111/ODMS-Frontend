import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { LayoutComponent } from './layout/layout.component';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login.component').then(
        m => m.LoginComponent
      )
  },
  {
    path: 'super-admin',
    component: LayoutComponent,
    canActivate: [authGuard],
    data: { scope: 'GLOBAL' },
    children: [
      {
        path: '',
        redirectTo: 'companies',
        pathMatch: 'full'
      },
      {
        path: 'companies',
        loadComponent: () =>
          import('./features/companies/companies.component').then(
            m => m.CompaniesComponent
          )
      }
    ]
  },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'companies',
        redirectTo: 'super-admin/companies',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        canActivate: [authGuard],
        data: { scope: 'COMPANY' },
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then(
            m => m.DashboardComponent
          )
      },
      {
        path: 'roles',
        canActivate: [authGuard],
        data: { scope: 'COMPANY', permission: 'view_role' },
        loadComponent: () =>
          import('./features/roles/roles.component').then(
            m => m.RolesComponent
          )
      },
      {
        path: 'users',
        canActivate: [authGuard],
        data: { scope: 'COMPANY', permission: 'view_user' },
        loadComponent: () =>
          import('./features/users/users.component').then(
            m => m.UsersComponent
          )
      },
      {
        path: 'outlets',
        canActivate: [authGuard],
        data: { scope: 'COMPANY', permission: 'view_outlet' },
        loadComponent: () =>
          import('./features/outlets/outlets.component').then(
            m => m.OutletsComponent
          )
      },
      {
        path: 'riders',
        canActivate: [authGuard],
        data: { scope: 'COMPANY', permission: 'view_rider' },
        loadComponent: () =>
          import('./features/riders/riders.component').then(
            m => m.RidersComponent
          )
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./features/profile/profile.component').then(
            m => m.ProfileComponent
          )
      },
      {
        path: 'change-password',
        loadComponent: () =>
          import('./features/change-password/change-password.component').then(
            m => m.ChangePasswordComponent
          )
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'login'
  }
];
