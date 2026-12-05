import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthState } from '../auth.guard';
import { Store } from '@ngrx/store';
import { resetCommerceState } from '../store/commerce.actions';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  private readonly store = inject(Store);
  constructor(
    private readonly authState: AuthState,
    private readonly router: Router,
  ) {}

  logout(): void {
    this.authState.logout();
    this.store.dispatch(resetCommerceState());
    void this.router.navigate(['/login']);
  }
}
