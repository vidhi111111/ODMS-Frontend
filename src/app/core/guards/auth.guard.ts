import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isLoggedIn()) {
    return router.createUrlTree(['/login']);
  }

  const requiredScope = route.data?.['scope'] as string | undefined;
  if (requiredScope === 'GLOBAL' && !authService.isSuperAdmin()) {
    return router.createUrlTree(['/access-denied']);
  }
  if (requiredScope === 'COMPANY' && authService.isSuperAdmin()) {
    return router.createUrlTree(['/super-admin/dashboard']);
  }

  const requiredPerm = route.data?.['permission'] as string | undefined;
  if (requiredPerm && !authService.hasPermission(requiredPerm)) {
    return router.createUrlTree(['/access-denied']);
  }

  return true;
};
