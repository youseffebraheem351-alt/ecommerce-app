import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../environment/environment';
import { Address, AddressResponse, ShippingAddress } from '../models/api';

@Injectable({ providedIn: 'root' })
export class AddressService {
  private http = inject(HttpClient);
  private base = `${environment.baseUrl}/api/v1/addresses`;

  list(): Observable<AddressResponse> {
    return this.http.get<AddressResponse>(this.base);
  }

  get(id: string): Observable<{ status: string; data: Address }> {
    return this.http.get<{ status: string; data: Address }>(`${this.base}/${id}`);
  }

  add(address: ShippingAddress & { name: string }): Observable<AddressResponse> {
    return this.http.post<AddressResponse>(this.base, address);
  }

  remove(id: string): Observable<AddressResponse> {
    return this.http.delete<AddressResponse>(`${this.base}/${id}`);
  }
}
