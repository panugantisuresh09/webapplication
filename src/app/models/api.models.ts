export interface ApiList<T> {
  data: T[];
  page: number;
  pageSize: number;
  total: number;
}

export interface ApiError {
  error?: {
    code?: string;
    message?: string;
    details?: { field: string; message: string }[];
  };
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
  permissions: string[];
}

export interface AuthResponse {
  user: AuthUser;
  expiresAt: string;
}

export interface VendorRecord {
  id: string;
  name?: string;
  businessName?: string;
  contact?: string;
  contactName?: string;
  email?: string;
  category: string;
  region?: string;
  address?: { country?: string; region?: string; city?: string };
  gmv: number;
  currency?: string;
  verification?: string;
  verificationStatus?: string;
  status: string;
}

export interface ProductRecord {
  id: string;
  vendorId: string;
  sku: string;
  product?: string;
  title?: string;
  description?: string;
  categoryId: string;
  category: string;
  brand: string;
  inventory: number;
  price: number;
  currency?: string;
  status: string;
}

export interface OrderRecord {
  orderId: string;
  customer: string;
  items: number;
  productCount: number;
  placed: string;
  total: number;
  fulfillment: string;
  status: string;
}

export interface SettlementRecord {
  settlementId: string;
  period: string;
  grossSales: number;
  commissionRate: number;
  commission: number;
  payout: number;
  status: string;
}

export interface DashboardSummary {
  salesGmv: number;
  currency: string;
  commissionRevenue: number;
  activeVendors: number;
  catalogProducts: number;
  orders?: number;
  settlements?: number;
  recentOrders: {
    id: string;
    customerName: string;
    total: number;
    currency: string;
    status: string;
    createdAt: string;
  }[];
  recentSettlements: {
    id: string;
    vendorName: string;
    commission: number;
    currency: string;
    status: string;
    createdAt: string;
  }[];
}

export interface VendorInput {
  businessName: string;
  contactName: string;
  email: string;
  category: string;
  address: { country: string; region: string; city: string };
}

export interface ProductInput {
  vendorId: string;
  sku: string;
  title: string;
  description: string;
  categoryId: string;
  brand: string;
  price: number;
  currency: string;
  inventory: number;
}

export interface CommissionRule {
  id: string;
  rate: number;
  effectiveFrom: string;
  vendorId?: string;
}
