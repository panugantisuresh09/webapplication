import { Component, inject, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Store } from '@ngrx/store';
import { selectOrders, selectOrdersLoading, selectOrdersError } from '../store/commerce.selectors';
import { DataLoader } from '../shared/data-loader';
import { loadOrders } from '../store/commerce.actions';
import { CommerceApiService } from '../services/commerce-api.service';

@Component({
  selector: 'app-orders',
  imports: [DataLoader],
  templateUrl: './orders.html',
  styleUrl: '../admin-data.css',
})
export class OrdersPage implements OnInit {
  private readonly store = inject(Store);
  private readonly api = inject(CommerceApiService);
  readonly orders = this.store.selectSignal(selectOrders);
  readonly loading = this.store.selectSignal(selectOrdersLoading);
  readonly error = this.store.selectSignal(selectOrdersError);
  actionMessage = '';

  ngOnInit(): void {
    this.store.dispatch(loadOrders());
  }

  updateStatus(orderId: string, event: Event): void {
    const status = (event.target as HTMLSelectElement).value;
    this.api.updateOrderStatus(orderId, status).subscribe({
      next: () => this.store.dispatch(loadOrders()),
      error: (error: unknown) => (this.actionMessage = this.apiError(error)),
    });
  }

  exportOrders(): void {
    this.actionMessage = '';
    this.api.exportOrders().subscribe({
      next: (file) => this.download(file, 'orders.csv'),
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
