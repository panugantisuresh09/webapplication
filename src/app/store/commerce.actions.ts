import { createAction, props } from '@ngrx/store';
import { CatalogProduct, CommerceOrder, Settlement, Vendor } from '../models/commerce.models';
import { DashboardSummary } from '../models/api.models';

export const resetCommerceState = createAction('[Commerce] Reset state');
export const loadDashboardData = createAction('[Dashboard Page] Load dashboard data');
export const loadDashboardDataSuccess = createAction(
  '[Dashboard API] Load dashboard data success',
  props<{ summary: DashboardSummary }>(),
);
export const loadDashboardDataFailure = createAction(
  '[Dashboard API] Load dashboard data failure',
  props<{ error: string }>(),
);

export const loadVendors = createAction('[Vendors Page] Load vendors');
export const loadVendorsSuccess = createAction(
  '[Vendors API] Load vendors success',
  props<{ vendors: Vendor[] }>(),
);
export const loadVendorsFailure = createAction(
  '[Vendors API] Load vendors failure',
  props<{ error: string }>(),
);

export const loadProducts = createAction('[Catalog Page] Load products');
export const loadProductsSuccess = createAction(
  '[Catalog API] Load products success',
  props<{ products: CatalogProduct[] }>(),
);
export const loadProductsFailure = createAction(
  '[Catalog API] Load products failure',
  props<{ error: string }>(),
);

export const loadOrders = createAction('[Orders Page] Load orders');
export const loadOrdersSuccess = createAction(
  '[Orders API] Load orders success',
  props<{ orders: CommerceOrder[] }>(),
);
export const loadOrdersFailure = createAction(
  '[Orders API] Load orders failure',
  props<{ error: string }>(),
);

export const loadSettlements = createAction('[Finance Page] Load settlements');
export const loadSettlementsSuccess = createAction(
  '[Finance API] Load settlements success',
  props<{ settlements: Settlement[] }>(),
);
export const loadSettlementsFailure = createAction(
  '[Finance API] Load settlements failure',
  props<{ error: string }>(),
);
