import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../environment/environment';
import { CartResponse } from '../models/api';
import { AuthService } from './auth.service';

/**
 * The cart endpoints (v2). This version answers with the product filled in, so the
 * cart page has titles, pictures and prices without asking for each product again.
 */
@Injectable({ providedIn: 'root' })
export class CartService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private base = `${environment.baseUrl}/api/v2/cart`;

  /** Number of items in the cart, shared by the header badge and the cart page. */
  private countSignal = signal(0);
  readonly count = computed(() => this.countSignal());

  getCart(): Observable<CartResponse> {
    return this.http.get<CartResponse>(this.base).pipe(tap((res) => this.countSignal.set(res?.numOfCartItems ?? 0)));
  }

  add(productId: string): Observable<CartResponse> {
    return this.http.post<CartResponse>(this.base, { productId }).pipe(tap((res) => this.countSignal.set(res?.numOfCartItems ?? 0)));
  }

  updateCount(productId: string, count: number): Observable<CartResponse> {
    return this.http.put<CartResponse>(`${this.base}/${productId}`, { count }).pipe(tap((res) => this.countSignal.set(res?.numOfCartItems ?? 0)));
  }

  remove(productId: string): Observable<CartResponse> {
    return this.http.delete<CartResponse>(`${this.base}/${productId}`).pipe(tap((res) => this.countSignal.set(res?.numOfCartItems ?? 0)));
  }

  clear(): Observable<CartResponse | { message: string }> {
    return this.http.delete<CartResponse>(this.base).pipe(tap(() => this.countSignal.set(0)));
  }

  applyCoupon(couponName: string): Observable<CartResponse> {
    return this.http.put<CartResponse>(`${this.base}/applyCoupon`, { couponName }).pipe(
      tap((res) => this.countSignal.set(res?.numOfCartItems ?? 0)),
    );
  }

  /** Reads the cart after a sign-in, or resets the badge for a guest. */
  refresh(): void {
    if (!this.auth.isLoggedIn) {
      this.countSignal.set(0);
      return;
    }
    this.getCart().subscribe({ error: () => this.countSignal.set(0) });
  }
}
