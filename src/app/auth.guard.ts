import { inject, Injectable } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, map, of, switchMap, throwError } from 'rxjs';
import { AuthUser } from './models/api.models';
import { CommerceApiService } from './services/commerce-api.service';

@Injectable({ providedIn: 'root' })
export class AuthState {
  private readonly api = inject(CommerceApiService);
  private authenticated = false;
  user: AuthUser | null = null;

  login(user: AuthUser): void {
    this.user = user;
    this.authenticated = true;
  }

  logout(): void {
    this.user = null;
    this.authenticated = false;
  }

  ensureAuthenticated(): Observable<boolean> {
    if (this.authenticated) return of(true);
    return this.api.getCurrentUser().pipe(
      catchError((error: unknown) => {
        if (error instanceof HttpErrorResponse && error.status === 401) {
          return this.api.refreshSession().pipe(switchMap(() => this.api.getCurrentUser()));
        }
        return throwError(() => error);
      }),
      map(({ user }) => {
        this.login(user);
        return true;
      }),
      catchError((error: unknown) => {
        if (error instanceof HttpErrorResponse && error.status === 401) {
          this.logout();
          return of(false);
        }
        return throwError(() => error);
      }),
    );
  }
}

export const authGuard: CanActivateFn = (): Observable<
  boolean | ReturnType<Router['createUrlTree']>
> => {
  const authState = inject(AuthState);
  const router = inject(Router);
  return authState
    .ensureAuthenticated()
    .pipe(map((authenticated) => authenticated || router.createUrlTree(['/login'])));
};
