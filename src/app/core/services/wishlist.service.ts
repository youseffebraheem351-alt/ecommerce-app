import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../environment/environment';
import { Product, WishlistResponse } from '../models/api';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class WishlistService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private base = `${environment.baseUrl}/api/v1/wishlist`;

  /** Ids of the products on the list, so every heart on the page knows its state. */
  private idsSignal = signal<string[]>([]);
  readonly ids = this.idsSignal.asReadonly();

  has(productId: string): boolean {
    return this.idsSignal().includes(productId);
  }

  getWishlist(): Observable<{ status: string; count: number; data: Product[] }> {
    return this.http
      .get<{ status: string; count: number; data: Product[] }>(this.base)
      .pipe(tap((res) => this.idsSignal.set((res?.data ?? []).map((p) => p._id))));
  }

  add(productId: string): Observable<WishlistResponse> {
    return this.http.post<WishlistResponse>(this.base, { productId }).pipe(tap((res) => this.sync(res)));
  }

  remove(productId: string): Observable<WishlistResponse> {
    return this.http.delete<WishlistResponse>(`${this.base}/${productId}`).pipe(tap((res) => this.sync(res)));
  }

  refresh(): void {
    if (!this.auth.isLoggedIn) {
      this.idsSignal.set([]);
      return;
    }
    this.getWishlist().subscribe({ error: () => this.idsSignal.set([]) });
  }

  private sync(res: WishlistResponse): void {
    const ids = Array.isArray(res?.data) ? res.data : [];
    this.idsSignal.set(ids.map((item) => typeof item === 'string' ? item : item._id));
  }
}
