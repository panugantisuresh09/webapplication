export interface Vendor {
  id: string;
  name: string;
  contact: string;
  category: string;
  region: string;
  gmv: number;
  verification: string;
  status: string;
}

export interface CatalogProduct {
  id: string;
  sku: string;
  product: string;
  category: string;
  brand: string;
  inventory: number;
  price: number;
  status: string;
}

export interface CommerceOrder {
  orderId: string;
  customer: string;
  items: number;
  productCount: number;
  placed: string;
  total: number;
  fulfillment: string;
  status: string;
}

export interface Settlement {
  settlementId: string;
  period: string;
  grossSales: number;
  commissionRate: number;
  commission: number;
  payout: number;
  status: string;
}
