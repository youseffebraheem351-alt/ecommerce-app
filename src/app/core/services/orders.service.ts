import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../environment/environment';
import { CheckoutSessionResponse, Order, OrderCreatedResponse, ShippingAddress } from '../models/api';

@Injectable({ providedIn: 'root' })
export class OrdersService {
  private http = inject(HttpClient);
  private base = `${environment.baseUrl}/api/v1`;

  /** Cash on delivery: the cart becomes an order straight away. */
  createCashOrder(cartId: string, shippingAddress: ShippingAddress): Observable<OrderCreatedResponse> {
    return this.http.post<OrderCreatedResponse>(`${environment.baseUrl}/api/v2/orders/${cartId}`, { shippingAddress });
  }

  /** Card payment: the API answers with a hosted checkout page to send the buyer to. */
  createCardSession(cartId: string, shippingAddress: ShippingAddress, returnUrl: string): Observable<CheckoutSessionResponse> {
    const url = encodeURIComponent(returnUrl);
    return this.http.post<CheckoutSessionResponse>(
      `${this.base}/orders/checkout-session/${cartId}?url=${url}`,
      { shippingAddress },
    );
  }

  getMyOrders(userId: string): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.base}/orders/user/${userId}`);
  }
}
