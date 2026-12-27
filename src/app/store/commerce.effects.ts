import { HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap, takeUntil } from 'rxjs';
import { ApiError, ProductRecord, VendorRecord } from '../models/api.models';
import { CommerceApiService } from '../services/commerce-api.service';
import * as ActionsStore from './commerce.actions';

const errorMessage = (error: unknown): string => {
  if (error instanceof HttpErrorResponse) {
    const body = error.error as ApiError | null;
    if (body?.error?.message) return body.error.message;
    if (error.status === 0) return 'Cannot connect to the API at localhost:3000.';
    return error.message;
  }
  return error instanceof Error ? error.message : 'The API request failed.';
};

const vendorFromApi = (vendor: VendorRecord) => ({
  id: vendor.id,
  name: vendor.name ?? vendor.businessName ?? vendor.id,
  contact: vendor.contact ?? vendor.contactName ?? vendor.email ?? '',
  category: vendor.category,
  region: vendor.region ?? vendor.address?.region ?? vendor.address?.country ?? 'Unknown',
  gmv: vendor.gmv,
  verification: vendor.verification ?? vendor.verificationStatus ?? 'Pending',
  status: vendor.status,
});

const productFromApi = (product: ProductRecord) => ({
  id: product.id,
  sku: product.sku,
  product: product.product ?? product.title ?? product.sku,
  category: product.category,
  brand: product.brand,
  inventory: product.inventory,
  price: product.price,
  status: product.inventory === 0 ? 'Out of stock' : product.status,
});

export const loadVendorsEffect = createEffect(
  (actions$ = inject(Actions), api = inject(CommerceApiService)) =>
    actions$.pipe(
      ofType(ActionsStore.loadVendors),
      switchMap(() =>
        api.getVendors({ page: 1, pageSize: 100 }).pipe(
          map(({ data }) => ActionsStore.loadVendorsSuccess({ vendors: data.map(vendorFromApi) })),
          catchError((error: unknown) =>
            of(ActionsStore.loadVendorsFailure({ error: errorMessage(error) })),
          ),
          takeUntil(actions$.pipe(ofType(ActionsStore.resetCommerceState))),
        ),
      ),
    ),
  { functional: true },
);

export const loadProductsEffect = createEffect(
  (actions$ = inject(Actions), api = inject(CommerceApiService)) =>
    actions$.pipe(
      ofType(ActionsStore.loadProducts),
      switchMap(() =>
        api.getProducts({ page: 1, pageSize: 100 }).pipe(
          map(({ data }) =>
            ActionsStore.loadProductsSuccess({ products: data.map(productFromApi) }),
          ),
          catchError((error: unknown) =>
            of(ActionsStore.loadProductsFailure({ error: errorMessage(error) })),
          ),
          takeUntil(actions$.pipe(ofType(ActionsStore.resetCommerceState))),
        ),
      ),
    ),
  { functional: true },
);

export const loadOrdersEffect = createEffect(
  (actions$ = inject(Actions), api = inject(CommerceApiService)) =>
    actions$.pipe(
      ofType(ActionsStore.loadOrders),
      switchMap(() =>
        api.getOrders({ page: 1, pageSize: 100 }).pipe(
          map(({ data }) => ActionsStore.loadOrdersSuccess({ orders: data })),
          catchError((error: unknown) =>
            of(ActionsStore.loadOrdersFailure({ error: errorMessage(error) })),
          ),
          takeUntil(actions$.pipe(ofType(ActionsStore.resetCommerceState))),
        ),
      ),
    ),
  { functional: true },
);

export const loadSettlementsEffect = createEffect(
  (actions$ = inject(Actions), api = inject(CommerceApiService)) =>
    actions$.pipe(
      ofType(ActionsStore.loadSettlements),
      switchMap(() =>
        api.getSettlements({ page: 1, pageSize: 100 }).pipe(
          map(({ data }) => ActionsStore.loadSettlementsSuccess({ settlements: data })),
          catchError((error: unknown) =>
            of(ActionsStore.loadSettlementsFailure({ error: errorMessage(error) })),
          ),
          takeUntil(actions$.pipe(ofType(ActionsStore.resetCommerceState))),
        ),
      ),
    ),
  { functional: true },
);

export const loadDashboardDataEffect = createEffect(
  (actions$ = inject(Actions), api = inject(CommerceApiService)) =>
    actions$.pipe(
      ofType(ActionsStore.loadDashboardData),
      switchMap(() =>
        api.getDashboardSummary().pipe(
          map((summary) => ActionsStore.loadDashboardDataSuccess({ summary })),
          catchError((error: unknown) =>
            of(ActionsStore.loadDashboardDataFailure({ error: errorMessage(error) })),
          ),
          takeUntil(actions$.pipe(ofType(ActionsStore.resetCommerceState))),
        ),
      ),
    ),
  { functional: true },
);
