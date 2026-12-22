import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../environment/environment';
import { ApiItem, ApiList, Brand, Category, Subcategory } from '../models/api';

/** Categories, subcategories and brands: the catalogue the shop is browsed through. */
@Injectable({ providedIn: 'root' })
export class CatalogService {
  private http = inject(HttpClient);
  private base = `${environment.baseUrl}/api/v1`;

  getCategories(params: { page?: number; limit?: number } = {}): Observable<ApiList<Category>> {
    return this.http.get<ApiList<Category>>(`${this.base}/categories`, { params: toParams(params) });
  }

  getCategory(id: string): Observable<ApiItem<Category>> {
    return this.http.get<ApiItem<Category>>(`${this.base}/categories/${id}`);
  }

  /** Every subcategory, or only the ones under one category. */
  getSubcategories(params: { page?: number; limit?: number; category?: string } = {}): Observable<ApiList<Subcategory>> {
    return this.http.get<ApiList<Subcategory>>(`${this.base}/subcategories`, { params: toParams(params) });
  }

  getSubcategory(id: string): Observable<ApiItem<Subcategory>> {
    return this.http.get<ApiItem<Subcategory>>(`${this.base}/subcategories/${id}`);
  }

  getBrands(params: { page?: number; limit?: number } = {}): Observable<ApiList<Brand>> {
    return this.http.get<ApiList<Brand>>(`${this.base}/brands`, { params: toParams(params) });
  }

  getBrand(id: string): Observable<ApiItem<Brand>> {
    return this.http.get<ApiItem<Brand>>(`${this.base}/brands/${id}`);
  }
}

export function toParams(params: Record<string, string | number | undefined | null>): HttpParams {
  let httpParams = new HttpParams();
  Object.keys(params).forEach((key) => {
    const value = params[key];
    if (value !== undefined && value !== null && value !== '') {
      httpParams = httpParams.set(key, String(value));
    }
  });
  return httpParams;
}
