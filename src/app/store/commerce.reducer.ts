import { createReducer, on } from '@ngrx/store';
import { CatalogProduct, CommerceOrder, Settlement, Vendor } from '../models/commerce.models';
import * as Actions from './commerce.actions';

export interface CommerceState {
  vendors: Vendor[];
  products: CatalogProduct[];
  orders: CommerceOrder[];
  settlements: Settlement[];
  loading: { vendors: boolean; products: boolean; orders: boolean; settlements: boolean };
  errors: {
    vendors: string | null;
    products: string | null;
    orders: string | null;
    settlements: string | null;
  };
}

export const initialCommerceState: CommerceState = {
  vendors: [],
  products: [],
  orders: [],
  settlements: [],
  loading: { vendors: false, products: false, orders: false, settlements: false },
  errors: { vendors: null, products: null, orders: null, settlements: null },
};

export const commerceReducer = createReducer(
  initialCommerceState,
  on(Actions.resetCommerceState, () => initialCommerceState),
  on(Actions.loadDashboardData, (state) => ({
    ...state,
    loading: { vendors: true, products: true, orders: true, settlements: true },
    errors: { vendors: null, products: null, orders: null, settlements: null },
  })),
  on(Actions.loadVendors, (state) => ({
    ...state,
    loading: { ...state.loading, vendors: true },
    errors: { ...state.errors, vendors: null },
  })),
  on(Actions.loadVendorsSuccess, (state, { vendors }) => ({
    ...state,
    vendors,
    loading: { ...state.loading, vendors: false },
  })),
  on(Actions.loadVendorsFailure, (state, { error }) => ({
    ...state,
    loading: { ...state.loading, vendors: false },
    errors: { ...state.errors, vendors: error },
  })),
  on(Actions.loadProducts, (state) => ({
    ...state,
    loading: { ...state.loading, products: true },
    errors: { ...state.errors, products: null },
  })),
  on(Actions.loadProductsSuccess, (state, { products }) => ({
    ...state,
    products,
    loading: { ...state.loading, products: false },
  })),
  on(Actions.loadProductsFailure, (state, { error }) => ({
    ...state,
    loading: { ...state.loading, products: false },
    errors: { ...state.errors, products: error },
  })),
  on(Actions.loadOrders, (state) => ({
    ...state,
    loading: { ...state.loading, orders: true },
    errors: { ...state.errors, orders: null },
  })),
  on(Actions.loadOrdersSuccess, (state, { orders }) => ({
    ...state,
    orders,
    loading: { ...state.loading, orders: false },
  })),
  on(Actions.loadOrdersFailure, (state, { error }) => ({
    ...state,
    loading: { ...state.loading, orders: false },
    errors: { ...state.errors, orders: error },
  })),
  on(Actions.loadSettlements, (state) => ({
    ...state,
    loading: { ...state.loading, settlements: true },
    errors: { ...state.errors, settlements: null },
  })),
  on(Actions.loadSettlementsSuccess, (state, { settlements }) => ({
    ...state,
    settlements,
    loading: { ...state.loading, settlements: false },
  })),
  on(Actions.loadSettlementsFailure, (state, { error }) => ({
    ...state,
    loading: { ...state.loading, settlements: false },
    errors: { ...state.errors, settlements: error },
  })),
);
