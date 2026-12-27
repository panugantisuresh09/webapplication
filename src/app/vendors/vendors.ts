import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Store } from '@ngrx/store';
import {
  selectVendors,
  selectVendorsLoading,
  selectVendorsError,
} from '../store/commerce.selectors';
import { DataLoader } from '../shared/data-loader';
import { loadVendors } from '../store/commerce.actions';
import { CommerceApiService } from '../services/commerce-api.service';

@Component({
  selector: 'app-vendors',
  imports: [DataLoader, FormsModule],
  templateUrl: './vendors.html',
  styleUrl: '../admin-data.css',
})
export class VendorsPage implements OnInit {
  private readonly store = inject(Store);
  private readonly api = inject(CommerceApiService);
  readonly vendors = this.store.selectSignal(selectVendors);
  readonly loading = this.store.selectSignal(selectVendorsLoading);
  readonly error = this.store.selectSignal(selectVendorsError);
  showOnboard = false;
  submitting = false;
  actionMessage = '';
  vendorForm = {
    businessName: '',
    contactName: '',
    email: '',
    category: '',
    country: 'US',
    region: '',
    city: '',
  };

  ngOnInit(): void {
    this.store.dispatch(loadVendors());
  }

  createVendor(event: SubmitEvent): void {
    event.preventDefault();
    this.submitting = true;
    this.actionMessage = '';
    this.api
      .createVendor({
        businessName: this.vendorForm.businessName,
        contactName: this.vendorForm.contactName,
        email: this.vendorForm.email,
        category: this.vendorForm.category,
        address: {
          country: this.vendorForm.country,
          region: this.vendorForm.region,
          city: this.vendorForm.city,
        },
      })
      .subscribe({
        next: () => {
          this.submitting = false;
          this.showOnboard = false;
          this.vendorForm = {
            businessName: '',
            contactName: '',
            email: '',
            category: '',
            country: 'US',
            region: '',
            city: '',
          };
          this.actionMessage = 'Vendor onboarding started.';
          this.store.dispatch(loadVendors());
        },
        error: (error: unknown) => {
          this.submitting = false;
          this.actionMessage = this.apiError(error);
        },
      });
  }

  updateVerification(vendorId: string, event: Event): void {
    const status = (event.target as HTMLSelectElement).value as 'pending' | 'verified' | 'rejected';
    this.api.updateVendorVerification(vendorId, status).subscribe({
      next: () => this.store.dispatch(loadVendors()),
      error: (error: unknown) => (this.actionMessage = this.apiError(error)),
    });
  }

  updateStatus(vendorId: string, event: Event): void {
    const status = (event.target as HTMLSelectElement).value as 'active' | 'suspended' | 'inactive';
    this.api.updateVendorStatus(vendorId, status).subscribe({
      next: () => this.store.dispatch(loadVendors()),
      error: (error: unknown) => (this.actionMessage = this.apiError(error)),
    });
  }

  verificationValue(value: string): string {
    const normalized = value.toLowerCase();
    if (normalized === 'verified') return 'verified';
    if (normalized === 'rejected') return 'rejected';
    return 'pending';
  }

  private apiError(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      const body = error.error as { error?: { message?: string }; message?: string } | null;
      return (
        body?.error?.message ??
        body?.message ??
        (error.status === 0 ? 'Cannot connect to the API at localhost:3000.' : error.message)
      );
    }
    return error instanceof Error ? error.message : 'The API request failed.';
  }

  money(value: number): string {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
  }
}
