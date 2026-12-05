import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { provideClientHydration } from '@angular/platform-browser';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideStore } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { commerceReducer } from './store/commerce.reducer';
import {
  loadVendorsEffect,
  loadProductsEffect,
  loadOrdersEffect,
  loadSettlementsEffect,
  loadDashboardDataEffect,
} from './store/commerce.effects';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideClientHydration(),
    provideHttpClient(withFetch()),
    provideStore({ commerce: commerceReducer }),
    provideEffects({
      loadVendorsEffect,
      loadProductsEffect,
      loadOrdersEffect,
      loadSettlementsEffect,
      loadDashboardDataEffect,
    }),
  ],
};
