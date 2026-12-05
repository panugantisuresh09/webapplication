import { Component, inject, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import {
  selectProducts,
  selectProductsLoading,
  selectProductsError,
} from '../store/commerce.selectors';
import { DataLoader } from '../shared/data-loader';
import { loadProducts } from '../store/commerce.actions';

@Component({
  selector: 'app-catalog',
  imports: [DataLoader],
  templateUrl: './catalog.html',
  styleUrl: '../admin-data.css',
})
export class CatalogPage implements OnInit {
  private readonly store = inject(Store);
  readonly products = this.store.selectSignal(selectProducts);
  readonly loading = this.store.selectSignal(selectProductsLoading);
  readonly error = this.store.selectSignal(selectProductsError);
  ngOnInit(): void {
    this.store.dispatch(loadProducts());
  }
  money(value: number): string {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
  }
}
