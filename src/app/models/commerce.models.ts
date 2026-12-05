export interface Vendor {
  id: string;
  name: string;
  contact: string;
  category: string;
  region: string;
  gmv: number;
  verification: 'Verified';
  status: 'Active';
}

export interface CatalogProduct {
  id: number;
  sku: string;
  product: string;
  category: string;
  brand: string;
  inventory: number;
  price: number;
  status: 'Approved' | 'Out of stock';
}

export interface CommerceOrder {
  orderId: string;
  customer: string;
  items: number;
  productCount: number;
  placed: string;
  total: number;
  fulfillment: string;
  status: 'Confirmed' | 'Pending';
}

export interface Settlement {
  settlementId: string;
  period: string;
  grossSales: number;
  commissionRate: number;
  commission: number;
  payout: number;
  status: 'Paid';
}
