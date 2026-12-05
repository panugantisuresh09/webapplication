import { Component, inject, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { selectOrders, selectOrdersLoading, selectOrdersError } from '../store/commerce.selectors';
import { DataLoader } from '../shared/data-loader';
import { loadOrders } from '../store/commerce.actions';

@Component({
  selector: 'app-orders',
  imports: [DataLoader],
  templateUrl: './orders.html',
  styleUrl: '../admin-data.css',
})
export class OrdersPage implements OnInit {
  private readonly store = inject(Store);
  readonly orders = this.store.selectSignal(selectOrders);
  readonly loading = this.store.selectSignal(selectOrdersLoading);
  readonly error = this.store.selectSignal(selectOrdersError);
  ngOnInit(): void {
    this.store.dispatch(loadOrders());
  }
  money(value: number): string {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
  }
}
