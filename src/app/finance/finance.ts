import { Component, inject, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import {
  selectSettlements,
  selectSettlementsLoading,
  selectSettlementsError,
} from '../store/commerce.selectors';
import { DataLoader } from '../shared/data-loader';
import { loadSettlements } from '../store/commerce.actions';

@Component({
  selector: 'app-finance',
  imports: [DataLoader],
  templateUrl: './finance.html',
  styleUrl: '../admin-data.css',
})
export class FinancePage implements OnInit {
  private readonly store = inject(Store);
  readonly settlements = this.store.selectSignal(selectSettlements);
  readonly loading = this.store.selectSignal(selectSettlementsLoading);
  readonly error = this.store.selectSignal(selectSettlementsError);
  ngOnInit(): void {
    this.store.dispatch(loadSettlements());
  }
  money(value: number): string {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
  }
}
