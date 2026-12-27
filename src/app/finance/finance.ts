import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Store } from '@ngrx/store';
import {
  selectSettlements,
  selectSettlementsLoading,
  selectSettlementsError,
} from '../store/commerce.selectors';
import { DataLoader } from '../shared/data-loader';
import { loadSettlements } from '../store/commerce.actions';
import { CommerceApiService } from '../services/commerce-api.service';

@Component({
  selector: 'app-finance',
  imports: [DataLoader, FormsModule],
  templateUrl: './finance.html',
  styleUrl: '../admin-data.css',
})
export class FinancePage implements OnInit {
  private readonly store = inject(Store);
  private readonly api = inject(CommerceApiService);
  readonly settlements = this.store.selectSignal(selectSettlements);
  readonly loading = this.store.selectSignal(selectSettlementsLoading);
  readonly error = this.store.selectSignal(selectSettlementsError);
  actionMessage = '';
  showCreateForm = false;
  submitting = false;
  settlementForm = { vendorId: '', periodStart: '', periodEnd: '' };

  ngOnInit(): void {
    this.store.dispatch(loadSettlements());
  }

  createSettlement(event: SubmitEvent): void {
    event.preventDefault();
    this.submitting = true;
    this.actionMessage = '';
    this.api.createSettlement(this.settlementForm).subscribe({
      next: () => {
        this.submitting = false;
        this.showCreateForm = false;
        this.actionMessage = 'Settlement generated.';
        this.settlementForm = { vendorId: '', periodStart: '', periodEnd: '' };
        this.store.dispatch(loadSettlements());
      },
      error: (error: unknown) => {
        this.submitting = false;
        this.actionMessage = this.apiError(error);
      },
    });
  }

  initiatePayout(settlementId: string): void {
    if (!window.confirm(`Initiate payout for settlement ${settlementId}?`)) return;
    this.api.initiatePayout(settlementId, crypto.randomUUID()).subscribe({
      next: () => {
        this.actionMessage = 'Payout request submitted.';
        this.store.dispatch(loadSettlements());
      },
      error: (error: unknown) => (this.actionMessage = this.apiError(error)),
    });
  }

  exportSettlements(): void {
    this.actionMessage = '';
    this.api.exportSettlements().subscribe({
      next: (file) => this.download(file, 'settlements.csv'),
      error: (error: unknown) => (this.actionMessage = this.apiError(error)),
    });
  }

  private download(file: Blob, filename: string): void {
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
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
