import { inject } from '@angular/core';
import {
  HttpErrorResponse,
  HttpInterceptorFn
} from '@angular/common/http';
import { Router } from '@angular/router';
import { throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';

let isRedirecting = false;

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const router = inject(Router);
  const authService = inject(AuthService);
  const token = authService.getToken();

  const authRequest = token
    ? request.clone({
        setHeaders: {
          Authorization: token
        }
      })
    : request;

  return next(authRequest).pipe(
    catchError((error: HttpErrorResponse) => {
      const url = request.url.toLowerCase();
      const isAuthEndpoint = url.includes('/login') || url.includes('/logout');

      if (
        error.status === 401 &&
        !isAuthEndpoint &&
        !isRedirecting
      ) {
        isRedirecting = true;
        authService.clearSession();

        router.navigateByUrl('/login').finally(() => {
          isRedirecting = false;
        });
      }

      return throwError(() => error);
    })
  );
};
