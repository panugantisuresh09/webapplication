import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  ApiList,
  AuthResponse,
  AuthUser,
  CommissionRule,
  DashboardSummary,
  OrderRecord,
  ProductInput,
  ProductRecord,
  SettlementRecord,
  VendorInput,
  VendorRecord,
} from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class CommerceApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = isPlatformBrowser(inject(PLATFORM_ID))
    ? '/api/v1'
    : 'http://localhost:3000/api/v1';
  private readonly requestOptions = { withCredentials: true };

  login(email: string, password: string, rememberMe: boolean): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(
      `${this.baseUrl}/auth/login`,
      { email, password, rememberMe },
      this.requestOptions,
    );
  }

  refreshSession(): Observable<{ expiresAt: string }> {
    return this.http.post<{ expiresAt: string }>(
      `${this.baseUrl}/auth/refresh`,
      {},
      this.requestOptions,
    );
  }

  logout(): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/auth/logout`, {}, this.requestOptions);
  }

  getCurrentUser(): Observable<{ user: AuthUser }> {
    return this.http.get<{ user: AuthUser }>(`${this.baseUrl}/auth/me`, this.requestOptions);
  }

  forgotPassword(email: string): Observable<void> {
    return this.http.post<void>(
      `${this.baseUrl}/auth/forgot-password`,
      { email },
      this.requestOptions,
    );
  }

  resetPassword(token: string, newPassword: string): Observable<void> {
    return this.http.post<void>(
      `${this.baseUrl}/auth/reset-password`,
      { token, newPassword },
      this.requestOptions,
    );
  }

  getDashboardSummary(from?: string, to?: string): Observable<DashboardSummary> {
    let params = new HttpParams();
    if (from) params = params.set('from', from);
    if (to) params = params.set('to', to);
    return this.http.get<DashboardSummary>(`${this.baseUrl}/dashboard/summary`, {
      ...this.requestOptions,
      params,
    });
  }

  getVendors(
    filters: Record<string, string | number | undefined> = {},
  ): Observable<ApiList<VendorRecord>> {
    return this.http.get<ApiList<VendorRecord>>(`${this.baseUrl}/vendors`, {
      ...this.requestOptions,
      params: this.toParams(filters),
    });
  }

  createVendor(input: VendorInput): Observable<VendorRecord> {
    return this.http.post<VendorRecord>(`${this.baseUrl}/vendors`, input, this.requestOptions);
  }

  getVendor(vendorId: string): Observable<VendorRecord> {
    return this.http.get<VendorRecord>(
      `${this.baseUrl}/vendors/${encodeURIComponent(vendorId)}`,
      this.requestOptions,
    );
  }

  updateVendor(vendorId: string, changes: Partial<VendorInput>): Observable<VendorRecord> {
    return this.http.patch<VendorRecord>(
      `${this.baseUrl}/vendors/${encodeURIComponent(vendorId)}`,
      changes,
      this.requestOptions,
    );
  }

  updateVendorVerification(
    vendorId: string,
    status: 'pending' | 'verified' | 'rejected',
    reason?: string,
  ): Observable<VendorRecord> {
    return this.http.patch<VendorRecord>(
      `${this.baseUrl}/vendors/${encodeURIComponent(vendorId)}/verification`,
      { status, reason },
      this.requestOptions,
    );
  }

  updateVendorStatus(
    vendorId: string,
    status: 'active' | 'suspended' | 'inactive',
  ): Observable<VendorRecord> {
    return this.http.patch<VendorRecord>(
      `${this.baseUrl}/vendors/${encodeURIComponent(vendorId)}/status`,
      { status },
      this.requestOptions,
    );
  }

  getProducts(
    filters: Record<string, string | number | undefined> = {},
  ): Observable<ApiList<ProductRecord>> {
    return this.http.get<ApiList<ProductRecord>>(`${this.baseUrl}/products`, {
      ...this.requestOptions,
      params: this.toParams(filters),
    });
  }

  createProduct(input: ProductInput): Observable<ProductRecord> {
    return this.http.post<ProductRecord>(`${this.baseUrl}/products`, input, this.requestOptions);
  }

  getProduct(productId: string): Observable<ProductRecord> {
    return this.http.get<ProductRecord>(
      `${this.baseUrl}/products/${encodeURIComponent(productId)}`,
      this.requestOptions,
    );
  }

  updateProduct(
    productId: string,
    changes: Partial<ProductInput> & { status?: string },
  ): Observable<ProductRecord> {
    return this.http.patch<ProductRecord>(
      `${this.baseUrl}/products/${encodeURIComponent(productId)}`,
      changes,
      this.requestOptions,
    );
  }

  deleteProduct(productId: string): Observable<void> {
    return this.http.delete<void>(
      `${this.baseUrl}/products/${encodeURIComponent(productId)}`,
      this.requestOptions,
    );
  }

  adjustInventory(
    productId: string,
    adjustment: number,
    reason: string,
    reference?: string,
  ): Observable<ProductRecord> {
    return this.http.patch<ProductRecord>(
      `${this.baseUrl}/products/${encodeURIComponent(productId)}/inventory`,
      { adjustment, reason, reference },
      this.requestOptions,
    );
  }

  getOrders(
    filters: Record<string, string | number | undefined> = {},
  ): Observable<ApiList<OrderRecord>> {
    return this.http.get<ApiList<OrderRecord>>(`${this.baseUrl}/orders`, {
      ...this.requestOptions,
      params: this.toParams(filters),
    });
  }

  getOrder(orderId: string): Observable<OrderRecord> {
    return this.http.get<OrderRecord>(
      `${this.baseUrl}/orders/${encodeURIComponent(orderId)}`,
      this.requestOptions,
    );
  }

  updateOrderStatus(orderId: string, status: string, reason?: string): Observable<OrderRecord> {
    return this.http.patch<OrderRecord>(
      `${this.baseUrl}/orders/${encodeURIComponent(orderId)}/status`,
      { status, reason },
      this.requestOptions,
    );
  }

  addShipment(
    orderId: string,
    shipment: { carrier: string; trackingNumber: string; shippedAt?: string },
  ): Observable<unknown> {
    return this.http.post(
      `${this.baseUrl}/orders/${encodeURIComponent(orderId)}/shipments`,
      shipment,
      this.requestOptions,
    );
  }

  cancelOrder(orderId: string, reason?: string): Observable<OrderRecord> {
    return this.http.post<OrderRecord>(
      `${this.baseUrl}/orders/${encodeURIComponent(orderId)}/cancel`,
      { reason },
      this.requestOptions,
    );
  }

  createReturn(orderId: string, reason: string): Observable<unknown> {
    return this.http.post(
      `${this.baseUrl}/orders/${encodeURIComponent(orderId)}/returns`,
      { reason },
      this.requestOptions,
    );
  }

  exportOrders(filters: Record<string, string | number | undefined> = {}): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/orders/export`, {
      ...this.requestOptions,
      params: this.toParams(filters),
      responseType: 'blob',
    });
  }

  getSettlements(
    filters: Record<string, string | number | undefined> = {},
  ): Observable<ApiList<SettlementRecord>> {
    return this.http.get<ApiList<SettlementRecord>>(`${this.baseUrl}/settlements`, {
      ...this.requestOptions,
      params: this.toParams(filters),
    });
  }

  getSettlement(settlementId: string): Observable<SettlementRecord> {
    return this.http.get<SettlementRecord>(
      `${this.baseUrl}/settlements/${encodeURIComponent(settlementId)}`,
      this.requestOptions,
    );
  }

  createSettlement(input: {
    vendorId: string;
    periodStart: string;
    periodEnd: string;
  }): Observable<SettlementRecord> {
    return this.http.post<SettlementRecord>(
      `${this.baseUrl}/settlements`,
      input,
      this.requestOptions,
    );
  }

  initiatePayout(settlementId: string, idempotencyKey: string): Observable<SettlementRecord> {
    return this.http.post<SettlementRecord>(
      `${this.baseUrl}/settlements/${encodeURIComponent(settlementId)}/payout`,
      { idempotencyKey },
      this.requestOptions,
    );
  }

  exportSettlements(filters: Record<string, string | number | undefined> = {}): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/settlements/export`, {
      ...this.requestOptions,
      params: this.toParams(filters),
      responseType: 'blob',
    });
  }

  getCommissionRules(): Observable<CommissionRule[]> {
    return this.http.get<CommissionRule[]>(`${this.baseUrl}/commission-rules`, this.requestOptions);
  }

  updateCommissionRule(
    ruleId: string,
    changes: Pick<CommissionRule, 'rate' | 'effectiveFrom'> & { vendorId?: string },
  ): Observable<CommissionRule> {
    return this.http.patch<CommissionRule>(
      `${this.baseUrl}/commission-rules/${encodeURIComponent(ruleId)}`,
      changes,
      this.requestOptions,
    );
  }

  private toParams(filters: Record<string, string | number | boolean | undefined>): HttpParams {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(filters)) {
      if (value !== undefined && value !== '') params = params.set(key, String(value));
    }
    return params;
  }
}
