import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, forkJoin, from, map, mergeMap, of, switchMap, takeUntil } from 'rxjs';
import { CommerceApiService } from '../services/commerce-api.service';
import * as ActionsStore from './commerce.actions';

const money = (amount: number) => Math.round(amount * 100) / 100;
const message = (error: unknown) =>
  error instanceof Error ? error.message : 'Unable to load data from DummyJSON.';

export const loadVendorsEffect = createEffect(
  (actions$ = inject(Actions), api = inject(CommerceApiService)) =>
    actions$.pipe(
      ofType(ActionsStore.loadVendors),
      switchMap(() =>
        forkJoin({ users: api.getUsers(), carts: api.getCarts() }).pipe(
          map(({ users, carts }) => {
            const totals = new Map<number, number>();
            for (const cart of carts.carts ?? [])
              totals.set(cart.userId, (totals.get(cart.userId) ?? 0) + cart.discountedTotal);
            const vendors = (users.users ?? []).map((user) => ({
              id: `USR-${user.id}`,
              name: user.company?.name || `${user.firstName} ${user.lastName}`,
              contact: `${user.firstName} ${user.lastName}`,
              category: user.company?.department || 'General merchandise',
              region: user.address?.country || user.address?.state || 'Unknown',
              gmv: money(totals.get(user.id) ?? 0),
              verification: 'Verified' as const,
              status: 'Active' as const,
            }));
            return ActionsStore.loadVendorsSuccess({ vendors });
          }),
          catchError((error: unknown) =>
            of(ActionsStore.loadVendorsFailure({ error: message(error) })),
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
        api.getProducts().pipe(
          map((response) =>
            ActionsStore.loadProductsSuccess({
              products: (response.products ?? []).map((product) => ({
                id: product.id,
                sku: product.sku,
                product: product.title,
                category: product.category,
                brand: product.brand || 'Unbranded',
                inventory: product.stock,
                price: product.price,
                status: (product.stock === 0 ? 'Out of stock' : 'Approved') as
                  'Out of stock' | 'Approved',
              })),
            }),
          ),
          catchError((error: unknown) =>
            of(ActionsStore.loadProductsFailure({ error: message(error) })),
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
        forkJoin({ users: api.getUsers(), carts: api.getCarts() }).pipe(
          map(({ users, carts }) =>
            ActionsStore.loadOrdersSuccess({
              orders: (carts.carts ?? []).map((cart) => {
                const customer = (users.users ?? []).find((user) => user.id === cart.userId);
                return {
                  orderId: `CART-${cart.id}`,
                  customer: customer
                    ? `${customer.firstName} ${customer.lastName}`
                    : `Customer ${cart.userId}`,
                  items: cart.totalQuantity,
                  productCount: cart.totalProducts,
                  placed: 'Live cart data',
                  total: cart.discountedTotal,
                  fulfillment: 'Digital API record',
                  status: 'Confirmed' as const,
                };
              }),
            }),
          ),
          catchError((error: unknown) =>
            of(ActionsStore.loadOrdersFailure({ error: message(error) })),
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
        api.getCarts().pipe(
          map((response) =>
            ActionsStore.loadSettlementsSuccess({
              settlements: (response.carts ?? []).map((cart) => {
                const grossSales = money(cart.discountedTotal);
                const commission = money(grossSales * 0.08);
                return {
                  settlementId: `SET-${cart.id}`,
                  period: `Cart ${cart.id}`,
                  grossSales,
                  commissionRate: 8,
                  commission,
                  payout: money(grossSales - commission),
                  status: 'Paid' as const,
                };
              }),
            }),
          ),
          catchError((error: unknown) =>
            of(ActionsStore.loadSettlementsFailure({ error: message(error) })),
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
        forkJoin({
          users: api.getUsers(),
          products: api.getProducts(),
          carts: api.getCarts(),
        }).pipe(
          map(({ users, products, carts }) => {
            const allUsers = users.users ?? [];
            const allCarts = carts.carts ?? [];
            const totals = new Map<number, number>();
            for (const cart of allCarts)
              totals.set(cart.userId, (totals.get(cart.userId) ?? 0) + cart.discountedTotal);
            const vendors = allUsers.map((user) => ({
              id: `USR-${user.id}`,
              name: user.company?.name || `${user.firstName} ${user.lastName}`,
              contact: `${user.firstName} ${user.lastName}`,
              category: user.company?.department || 'General merchandise',
              region: user.address?.country || user.address?.state || 'Unknown',
              gmv: money(totals.get(user.id) ?? 0),
              verification: 'Verified' as const,
              status: 'Active' as const,
            }));
            const catalog = (products.products ?? []).map((product) => ({
              id: product.id,
              sku: product.sku,
              product: product.title,
              category: product.category,
              brand: product.brand || 'Unbranded',
              inventory: product.stock,
              price: product.price,
              status: (product.stock === 0 ? 'Out of stock' : 'Approved') as
                'Out of stock' | 'Approved',
            }));
            const orders = allCarts.map((cart) => {
              const customer = allUsers.find((user) => user.id === cart.userId);
              return {
                orderId: `CART-${cart.id}`,
                customer: customer
                  ? `${customer.firstName} ${customer.lastName}`
                  : `Customer ${cart.userId}`,
                items: cart.totalQuantity,
                productCount: cart.totalProducts,
                placed: 'Live cart data',
                total: cart.discountedTotal,
                fulfillment: 'Digital API record',
                status: 'Confirmed' as const,
              };
            });
            const settlements = allCarts.map((cart) => {
              const grossSales = money(cart.discountedTotal);
              const commission = money(grossSales * 0.08);
              return {
                settlementId: `SET-${cart.id}`,
                period: `Cart ${cart.id}`,
                grossSales,
                commissionRate: 8,
                commission,
                payout: money(grossSales - commission),
                status: 'Paid' as const,
              };
            });
            return [
              ActionsStore.loadVendorsSuccess({ vendors }),
              ActionsStore.loadProductsSuccess({ products: catalog }),
              ActionsStore.loadOrdersSuccess({ orders }),
              ActionsStore.loadSettlementsSuccess({ settlements }),
            ];
          }),
          mergeMap((successActions) => from(successActions)),
          catchError((error: unknown) =>
            from([
              ActionsStore.loadVendorsFailure({ error: message(error) }),
              ActionsStore.loadProductsFailure({ error: message(error) }),
              ActionsStore.loadOrdersFailure({ error: message(error) }),
              ActionsStore.loadSettlementsFailure({ error: message(error) }),
            ]),
          ),
          takeUntil(actions$.pipe(ofType(ActionsStore.resetCommerceState))),
        ),
      ),
    ),
  { functional: true },
);
