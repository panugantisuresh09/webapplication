import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CommerceState } from './commerce.reducer';

export const selectCommerce = createFeatureSelector<CommerceState>('commerce');
export const selectVendors = createSelector(selectCommerce, (state) => state.vendors);
export const selectProducts = createSelector(selectCommerce, (state) => state.products);
export const selectOrders = createSelector(selectCommerce, (state) => state.orders);
export const selectSettlements = createSelector(selectCommerce, (state) => state.settlements);
export const selectVendorsLoading = createSelector(
  selectCommerce,
  (state) => state.loading.vendors,
);
export const selectVendorsError = createSelector(selectCommerce, (state) => state.errors.vendors);
export const selectProductsLoading = createSelector(
  selectCommerce,
  (state) => state.loading.products,
);
export const selectProductsError = createSelector(selectCommerce, (state) => state.errors.products);
export const selectOrdersLoading = createSelector(selectCommerce, (state) => state.loading.orders);
export const selectOrdersError = createSelector(selectCommerce, (state) => state.errors.orders);
export const selectSettlementsLoading = createSelector(
  selectCommerce,
  (state) => state.loading.settlements,
);
export const selectSettlementsError = createSelector(
  selectCommerce,
  (state) => state.errors.settlements,
);
