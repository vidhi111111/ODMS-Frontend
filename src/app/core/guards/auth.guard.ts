import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateChildFn, CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';
import { PermissionService } from '../services/permission.service';

function checkRouteAccess(route: ActivatedRouteSnapshot) {
  const authService = inject(AuthService);
  const permissionService = inject(PermissionService);
  const router = inject(Router);

  if (!authService.isLoggedIn()) {
    return router.createUrlTree(['/login']);
  }

  return authService.ensureUserLoaded().pipe(
    map(user => {
      if (!user || user.active === false) {
        authService.clearSession();
        return router.createUrlTree(['/login']);
      }

      const requiredScope = route.data?.['scope'] as string | undefined;
      if (requiredScope && !permissionService.canAccessScope(requiredScope)) {
        return router.createUrlTree([authService.getDefaultRoute()]);
      }

      const requiredPerm = route.data?.['permission'] as string | undefined;
      if (requiredPerm && !permissionService.has(requiredPerm)) {
        return router.createUrlTree([authService.getDefaultRoute()]);
      }

      return true;
    })
  );
}

export const authGuard: CanActivateFn = (route) => checkRouteAccess(route);

export const authChildGuard: CanActivateChildFn = (childRoute) => checkRouteAccess(childRoute);

export const guestGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isLoggedIn() && authService.getUser()) {
    return router.createUrlTree([authService.getDefaultRoute()]);
  }
  return true;
};
