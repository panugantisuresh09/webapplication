import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Store } from '@ngrx/store';
import {
  selectProducts,
  selectProductsLoading,
  selectProductsError,
} from '../store/commerce.selectors';
import { DataLoader } from '../shared/data-loader';
import { loadProducts } from '../store/commerce.actions';
import { CommerceApiService } from '../services/commerce-api.service';

@Component({
  selector: 'app-catalog',
  imports: [DataLoader, FormsModule],
  templateUrl: './catalog.html',
  styleUrl: '../admin-data.css',
})
export class CatalogPage implements OnInit {
  private readonly store = inject(Store);
  private readonly api = inject(CommerceApiService);
  readonly products = this.store.selectSignal(selectProducts);
  readonly loading = this.store.selectSignal(selectProductsLoading);
  readonly error = this.store.selectSignal(selectProductsError);
  showCreateForm = false;
  submitting = false;
  actionMessage = '';
  productForm = {
    vendorId: '',
    sku: '',
    title: '',
    description: '',
    categoryId: '',
    brand: '',
    price: 0,
    inventory: 0,
  };

  ngOnInit(): void {
    this.store.dispatch(loadProducts());
  }

  createProduct(event: SubmitEvent): void {
    event.preventDefault();
    this.submitting = true;
    this.actionMessage = '';
    this.api.createProduct({ ...this.productForm, currency: 'USD' }).subscribe({
      next: () => {
        this.submitting = false;
        this.showCreateForm = false;
        this.productForm = {
          vendorId: '',
          sku: '',
          title: '',
          description: '',
          categoryId: '',
          brand: '',
          price: 0,
          inventory: 0,
        };
        this.actionMessage = 'Product created.';
        this.store.dispatch(loadProducts());
      },
      error: (error: unknown) => {
        this.submitting = false;
        this.actionMessage = this.apiError(error);
      },
    });
  }

  updateProductStatus(productId: string, event: Event): void {
    const status = (event.target as HTMLSelectElement).value;
    this.api.updateProduct(productId, { status }).subscribe({
      next: () => this.store.dispatch(loadProducts()),
      error: (error: unknown) => (this.actionMessage = this.apiError(error)),
    });
  }

  productStatusValue(status: string): string {
    return status.toLowerCase();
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
