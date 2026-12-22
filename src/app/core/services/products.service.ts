import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../environment/environment';
import { ApiItem, ApiList, Product, ProductQuery, Review } from '../models/api';
import { toParams } from './catalog.service';

@Injectable({ providedIn: 'root' })
export class ProductsService {
  private http = inject(HttpClient);
  private base = `${environment.baseUrl}/api/v1`;

  /** One page of products, with the filters the API understands. */
  getProducts(query: ProductQuery = {}): Observable<ApiList<Product>> {
    return this.http.get<ApiList<Product>>(`${this.base}/products`, {
      params: toParams({
        page: query.page,
        limit: query.limit,
        sort: query.sort,
        category: query.category,
        subcategory: query.subcategory,
        brand: query.brand,
        'price[gte]': query.minPrice,
        'price[lte]': query.maxPrice,
        'ratingsAverage[gte]': query.minRating,
      }),
    });
  }

  getProduct(id: string): Observable<ApiItem<Product>> {
    return this.http.get<ApiItem<Product>>(`${this.base}/products/${id}`);
  }

  // ------------------------------------------------------------------ reviews

  getProductReviews(productId: string, params: { page?: number; limit?: number } = {}): Observable<ApiList<Review>> {
    return this.http.get<ApiList<Review>>(`${this.base}/products/${productId}/reviews`, { params: toParams(params) });
  }

  getAllReviews(params: { page?: number; limit?: number } = {}): Observable<ApiList<Review>> {
    return this.http.get<ApiList<Review>>(`${this.base}/reviews`, { params: toParams(params) });
  }

  getReview(id: string): Observable<ApiItem<Review>> {
    return this.http.get<ApiItem<Review>>(`${this.base}/reviews/${id}`);
  }

  addReview(productId: string, data: { review: string; rating: number }): Observable<ApiItem<Review>> {
    return this.http.post<ApiItem<Review>>(`${this.base}/products/${productId}/reviews`, data);
  }

  updateReview(id: string, data: { review: string; rating: number }): Observable<ApiItem<Review>> {
    return this.http.put<ApiItem<Review>>(`${this.base}/reviews/${id}`, data);
  }

  deleteReview(id: string): Observable<{ message?: string }> {
    return this.http.delete<{ message?: string }>(`${this.base}/reviews/${id}`);
  }
}
