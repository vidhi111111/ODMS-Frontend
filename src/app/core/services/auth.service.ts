import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { toObservable } from '@angular/core/rxjs-interop';
import { ApiService } from './api.service';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface UserCompanyContext {
  id: string;
  name: string;
  code: string;
  address?: string;
  is_active: boolean;
}

export interface UserRoleContext {
  id: string | null;
  name: string;
  scope: 'GLOBAL' | 'COMPANY' | 'OUTLET' | string;
  is_system: boolean;
}

export interface UserContext {
  id: string;
  name: string;
  email: string;
  mobile_number?: string;
  active?: boolean;
  company_id?: string | null;
  company: UserCompanyContext | null;
  role: UserRoleContext | null;
  permissions: string[];
  outlet_ids: string[];
}

export interface LoginResponse {
  success: boolean;
  id: string;
  authentication_token: string;
  token?: string;
  user: UserContext;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly api = inject(ApiService);

  public readonly currentUserSignal = signal<UserContext | null>(this.readStoredUser());
  public readonly user$ = toObservable(this.currentUserSignal);

  public readonly isSuperAdminSignal = computed(() => {
    const user = this.currentUserSignal();
    if (!user) return false;
    return user.role?.name === 'super_admin' || user.role?.scope === 'GLOBAL';
  });

  public readonly isCompanyAdminSignal = computed(() => {
    const user = this.currentUserSignal();
    if (!user) return false;
    return user.role?.name === 'company_admin';
  });

  login(payload: LoginRequest): Observable<LoginResponse> {
    return this.api.post<LoginResponse>('/login', payload).pipe(
      tap(res => {
        const token = res.authentication_token || res.token;
        if (token) {
          localStorage.setItem('access_token', token);
        }
        if (res.user) {
          this.setUser(res.user);
        }
      })
    );
  }

  fetchMe(): Observable<{ success: boolean; data: UserContext }> {
    return this.api.get<{ success: boolean; data: UserContext }>('/me').pipe(
      tap(res => {
        if (res?.data?.id) {
          this.setUser(res.data);
        }
      })
    );
  }

  setUser(user: UserContext): void {
    localStorage.setItem('current_user', JSON.stringify(user));
    this.currentUserSignal.set(user);
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('access_token');
  }

  getUser(): UserContext | null {
    return this.currentUserSignal() || this.readStoredUser();
  }

  isSuperAdmin(): boolean {
    return this.isSuperAdminSignal();
  }

  isCompanyAdmin(): boolean {
    return this.isCompanyAdminSignal();
  }

  hasPermission(permission: string): boolean {
    const user = this.getUser();
    if (!user) return false;
    if (Array.isArray(user.permissions) && user.permissions.length > 0) {
      return user.permissions.includes(permission);
    }
    if (this.isSuperAdmin()) {
      return ['view_dashboard', 'view_company', 'add_company', 'change_company', 'change_company_status', 'view_role', 'view_log'].includes(permission);
    }
    if (this.isCompanyAdmin()) {
      return !permission.endsWith('_company');
    }
    return false;
  }

  getDefaultRoute(): string {
    const user = this.getUser();
    if (!user) return '/login';
    if (this.isSuperAdmin()) {
      return '/super-admin/dashboard';
    }
    return '/company/dashboard';
  }

  logout(): void {
    localStorage.removeItem('access_token');
    localStorage.removeItem('current_user');
    this.currentUserSignal.set(null);
  }

  private readStoredUser(): UserContext | null {
    try {
      const raw = localStorage.getItem('current_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
}
