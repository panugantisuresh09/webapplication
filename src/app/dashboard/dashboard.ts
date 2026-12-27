import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthState } from '../auth.guard';
import { Store } from '@ngrx/store';
import { resetCommerceState } from '../store/commerce.actions';
import { CommerceApiService } from '../services/commerce-api.service';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  private readonly store = inject(Store);
  private readonly api = inject(CommerceApiService);
  logoutError = '';
  constructor(
    private readonly authState: AuthState,
    private readonly router: Router,
  ) {}

  get userName(): string {
    return this.authState.user?.name ?? 'Platform Owner';
  }

  get userRole(): string {
    return this.authState.user?.role ?? 'Administrator';
  }

  logout(): void {
    this.logoutError = '';
    this.api.logout().subscribe({
      next: () => this.finishLogout(),
      error: (error: unknown) => {
        this.logoutError =
          error instanceof HttpErrorResponse && error.status === 0
            ? 'Could not reach the API to sign out. Please try again.'
            : 'Could not sign out. Please try again.';
      },
    });
  }

  private finishLogout(): void {
    this.authState.logout();
    this.store.dispatch(resetCommerceState());
    void this.router.navigate(['/login']);
  }
}
