import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class PermissionService {
  private readonly authService = inject(AuthService);

  readonly permissions$: Observable<string[]> = this.authService.currentUser$.pipe(
    map(user => user?.permissions ?? [])
  );

  has(permission: string): boolean {
    if (!permission) return true;
    return this.authService.hasPermission(permission);
  }

  hasAny(permissions: string[]): boolean {
    if (!permissions || permissions.length === 0) return true;
    return permissions.some(p => this.has(p));
  }

  canAccessScope(scope?: string): boolean {
    if (!scope) return true;
    if (scope === 'GLOBAL') return this.authService.isSuperAdmin();
    if (scope === 'COMPANY') return !this.authService.isSuperAdmin();
    return true;
  }
}
