import { inject } from '@angular/core';
import {
  HttpErrorResponse,
  HttpInterceptorFn
} from '@angular/common/http';
import { Router } from '@angular/router';
import { throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

let isRedirecting = false;

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const router = inject(Router);
  const token = localStorage.getItem('access_token');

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
      const isAuthEndpoint = url.includes('/login');

      if (
        error.status === 401 &&
        !isAuthEndpoint &&
        !isRedirecting
      ) {
        isRedirecting = true;

        localStorage.removeItem('access_token');
        localStorage.removeItem('current_user');

        router.navigateByUrl('/login').finally(() => {
          isRedirecting = false;
        });
      }

      return throwError(() => error);
    })
  );
};
