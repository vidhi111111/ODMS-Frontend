import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isLoggedIn()) {
    return router.createUrlTree(['/login']);
  }

  return authService.ensureUserLoaded().pipe(
    map(user => {
      if (!user) {
        return router.createUrlTree(['/login']);
      }

      const requiredScope = route.data?.['scope'] as string | undefined;
      if (requiredScope === 'GLOBAL' && !authService.isSuperAdmin()) {
        return router.createUrlTree(['/company/dashboard']);
      }
      if (requiredScope === 'COMPANY' && authService.isSuperAdmin()) {
        return router.createUrlTree(['/super-admin/dashboard']);
      }

      const requiredPerm = route.data?.['permission'] as string | undefined;
      if (requiredPerm && !authService.hasPermission(requiredPerm)) {
        return router.createUrlTree([authService.getDefaultRoute()]);
      }

      return true;
    })
  );
};

export const guestGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isLoggedIn() && authService.getUser()) {
    return router.createUrlTree([authService.getDefaultRoute()]);
  }
  return true;
};
