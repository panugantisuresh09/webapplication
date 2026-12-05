import { Component, inject, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import {
  selectVendors,
  selectVendorsLoading,
  selectVendorsError,
} from '../store/commerce.selectors';
import { DataLoader } from '../shared/data-loader';
import { loadVendors } from '../store/commerce.actions';

@Component({
  selector: 'app-vendors',
  imports: [DataLoader],
  templateUrl: './vendors.html',
  styleUrl: '../admin-data.css',
})
export class VendorsPage implements OnInit {
  private readonly store = inject(Store);
  readonly vendors = this.store.selectSignal(selectVendors);
  readonly loading = this.store.selectSignal(selectVendorsLoading);
  readonly error = this.store.selectSignal(selectVendorsError);
  ngOnInit(): void {
    this.store.dispatch(loadVendors());
  }
  money(value: number): string {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
  }
}
