import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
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
  company_id?: string | null;
  authentication_token: string;
  token?: string;
  user: UserContext;
}

const TOKEN_KEY = 'access_token';
const USER_KEY = 'current_user';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);
  private sessionVerified = false;

  private readonly currentUserSubject = new BehaviorSubject<UserContext | null>(this.readStoredUser());
  public readonly currentUser$: Observable<UserContext | null> = this.currentUserSubject.asObservable();
  public readonly user$: Observable<UserContext | null> = this.currentUser$;
  public readonly isAuthenticated$: Observable<boolean> = this.currentUser$.pipe(
    map(user => !!user && !!this.getToken())
  );

  public readonly currentUserSignal = signal<UserContext | null>(this.currentUserSubject.value);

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
          localStorage.setItem(TOKEN_KEY, token);
        }
        if (res.user) {
          this.sessionVerified = true;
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

  ensureUserLoaded(): Observable<UserContext | null> {
    if (!this.getToken()) {
      this.clearSession();
      return of(null);
    }
    const existing = this.currentUserSubject.value;
    if (existing && this.sessionVerified) {
      return of(existing);
    }
    return this.fetchMe().pipe(
      map(res => {
        if (res?.data?.id && res.data.active !== false) {
          this.sessionVerified = true;
          return res.data;
        }
        this.clearSession();
        return null;
      }),
      catchError(() => {
        this.clearSession();
        return of(null);
      })
    );
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  setUser(user: UserContext): void {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    this.currentUserSubject.next(user);
    this.currentUserSignal.set(user);
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  getUser(): UserContext | null {
    return this.currentUserSubject.value || this.readStoredUser();
  }

  isSuperAdmin(): boolean {
    const user = this.getUser();
    if (!user) return false;
    return user.role?.name === 'super_admin' || user.role?.scope === 'GLOBAL';
  }

  isCompanyAdmin(): boolean {
    const user = this.getUser();
    if (!user) return false;
    return user.role?.name === 'company_admin';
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

  clearSession(): void {
    this.sessionVerified = false;
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.currentUserSubject.next(null);
    this.currentUserSignal.set(null);
  }

  logout(): void {
    const hasToken = !!this.getToken();
    this.clearSession();
    if (hasToken) {
      this.api.post('/logout', {}).pipe(catchError(() => of(null))).subscribe();
    }
    this.router.navigateByUrl('/login');
  }

  private readStoredUser(): UserContext | null {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
}
