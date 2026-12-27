import { createReducer, on } from '@ngrx/store';
import { CatalogProduct, CommerceOrder, Settlement, Vendor } from '../models/commerce.models';
import { DashboardSummary } from '../models/api.models';
import * as Actions from './commerce.actions';

export interface CommerceState {
  dashboard: DashboardSummary | null;
  vendors: Vendor[];
  products: CatalogProduct[];
  orders: CommerceOrder[];
  settlements: Settlement[];
  loading: {
    dashboard: boolean;
    vendors: boolean;
    products: boolean;
    orders: boolean;
    settlements: boolean;
  };
  errors: {
    dashboard: string | null;
    vendors: string | null;
    products: string | null;
    orders: string | null;
    settlements: string | null;
  };
}

export const initialCommerceState: CommerceState = {
  dashboard: null,
  vendors: [],
  products: [],
  orders: [],
  settlements: [],
  loading: { dashboard: false, vendors: false, products: false, orders: false, settlements: false },
  errors: { dashboard: null, vendors: null, products: null, orders: null, settlements: null },
};

export const commerceReducer = createReducer(
  initialCommerceState,
  on(Actions.resetCommerceState, () => initialCommerceState),
  on(Actions.loadDashboardData, (state) => ({
    ...state,
    loading: { ...state.loading, dashboard: true },
    errors: { ...state.errors, dashboard: null },
  })),
  on(Actions.loadDashboardDataSuccess, (state, { summary }) => ({
    ...state,
    dashboard: summary,
    loading: { ...state.loading, dashboard: false },
  })),
  on(Actions.loadDashboardDataFailure, (state, { error }) => ({
    ...state,
    loading: { ...state.loading, dashboard: false },
    errors: { ...state.errors, dashboard: error },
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
