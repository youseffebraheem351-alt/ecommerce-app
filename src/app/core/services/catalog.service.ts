import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, forkJoin, map } from 'rxjs';
import { environment } from '../environment/environment';
import { ApiItem, ApiList, Brand, Category, Product, Subcategory } from '../models/api';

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

  /**
   * The brands that actually carry products, with a count each. The API lists
   * every brand it knows, empty ones included, and an empty brand is a card that
   * opens nothing, so the empty ones are dropped here once for every screen.
   */
  getBrandsWithProducts(): Observable<{ brands: Brand[]; counts: Record<string, number> }> {
    return forkJoin([
      this.getBrands({ limit: 60 }),
      this.http.get<ApiList<Product>>(`${this.base}/products`, { params: toParams({ limit: 50, page: 1 }) }),
      this.http.get<ApiList<Product>>(`${this.base}/products`, { params: toParams({ limit: 50, page: 2 }) }),
    ]).pipe(
      map(([brandList, first, second]) => {
        const counts: Record<string, number> = {};
        for (const product of [...(first.data ?? []), ...(second.data ?? [])]) {
          const id = product.brand?._id;
          if (id) counts[id] = (counts[id] ?? 0) + 1;
        }
        const brands = (brandList.data ?? []).filter((brand) => (counts[brand._id] ?? 0) > 0);
        return { brands, counts };
      }),
    );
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
