import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  DummyJsonCart,
  DummyJsonList,
  DummyJsonProduct,
  DummyJsonUser,
} from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class CommerceApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'https://dummyjson.com';

  getUsers(): Observable<DummyJsonList<DummyJsonUser>> {
    return this.http.get<DummyJsonList<DummyJsonUser>>(`${this.baseUrl}/users?limit=30`, {
      cache: 'no-store',
    });
  }

  getProducts(): Observable<DummyJsonList<DummyJsonProduct>> {
    return this.http.get<DummyJsonList<DummyJsonProduct>>(`${this.baseUrl}/products?limit=30`, {
      cache: 'no-store',
    });
  }

  getCarts(): Observable<DummyJsonList<DummyJsonCart>> {
    return this.http.get<DummyJsonList<DummyJsonCart>>(`${this.baseUrl}/carts?limit=30`, {
      cache: 'no-store',
    });
  }
}
