export interface DummyJsonList<T> {
  products?: T[];
  users?: DummyJsonUser[];
  carts?: DummyJsonCart[];
  total: number;
  skip: number;
  limit: number;
}

export interface DummyJsonProduct {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  stock: number;
  brand?: string;
  sku: string;
  rating: number;
  thumbnail: string;
}

export interface DummyJsonUser {
  id: number;
  firstName: string;
  lastName: string;
  maidenName?: string;
  email: string;
  phone: string;
  company?: { name: string; department?: string; title?: string };
  address?: { city: string; state: string; country: string };
}

export interface DummyJsonCartProduct {
  id: number;
  title: string;
  price: number;
  quantity: number;
  total: number;
  discountPercentage: number;
  discountedTotal: number;
  thumbnail: string;
}

export interface DummyJsonCart {
  id: number;
  products: DummyJsonCartProduct[];
  total: number;
  discountedTotal: number;
  userId: number;
  totalProducts: number;
  totalQuantity: number;
}
