import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthState } from '../auth.guard';
import { CommerceApiService } from '../services/commerce-api.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  username = '';
  password = '';
  rememberMe = false;
  passwordVisible = false;
  message = '';
  submitting = false;
  forgotPassword = false;
  resetToken: string | null;

  constructor(
    private readonly router: Router,
    private readonly route: ActivatedRoute,
    private readonly authState: AuthState,
    private readonly api: CommerceApiService,
  ) {
    this.resetToken = this.route.snapshot.queryParamMap.get('token');
  }

  get isResetMode(): boolean {
    return this.resetToken !== null;
  }

  submitLogin(event: SubmitEvent): void {
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    this.submitting = true;
    this.message = '';
    this.api.login(this.username.trim(), this.password, this.rememberMe).subscribe({
      next: ({ user }) => {
        this.authState.login(user);
        this.submitting = false;
        void this.router.navigate(['/dashboard']);
      },
      error: (error: unknown) => {
        this.message = this.errorMessage(error, 'Unable to sign in. Please try again.');
        this.submitting = false;
      },
    });
  }

  sendPasswordReset(event: SubmitEvent): void {
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    this.submitting = true;
    this.message = '';
    this.api.forgotPassword(this.username.trim()).subscribe({
      next: () => {
        this.message = 'If an account exists for this email, a password reset link has been sent.';
        this.submitting = false;
      },
      error: (error: unknown) => {
        this.message = this.errorMessage(error, 'Unable to request a password reset.');
        this.submitting = false;
      },
    });
  }

  submitPasswordReset(event: SubmitEvent): void {
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    if (!this.resetToken) return;
    this.submitting = true;
    this.message = '';
    this.api.resetPassword(this.resetToken, this.password).subscribe({
      next: () => {
        this.password = '';
        this.resetToken = null;
        this.forgotPassword = false;
        this.message = 'Password updated. Sign in with your new password.';
        this.submitting = false;
      },
      error: (error: unknown) => {
        this.message = this.errorMessage(error, 'Unable to reset the password.');
        this.submitting = false;
      },
    });
  }

  private errorMessage(error: unknown, fallback: string): string {
    if (error instanceof HttpErrorResponse) {
      const body = error.error as { error?: { message?: string }; message?: string } | null;
      if (body?.error?.message) return body.error.message;
      if (body?.message) return body.message;
      if (error.status === 0) return 'Cannot connect to the API at localhost:3000.';
    }
    return fallback;
  }
}
