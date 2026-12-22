import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { jwtDecode } from 'jwt-decode';
import { environment } from '../environment/environment';
import { AppUser, AuthResponse, ShippingAddress, TokenPayload } from '../models/api';

const TOKEN_KEY = 'token';

/**
 * Everything about the signed-in session: the token, the user behind it and the
 * account calls that belong to it. Storage is only touched in the browser so the
 * server render never sees it.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);

  private userSubject = new BehaviorSubject<AppUser | null>(null);
  readonly user$ = this.userSubject.asObservable();

  /** Fires with the user id whenever a session opens or closes. */
  private sessionSubject = new BehaviorSubject<string | null>(null);
  readonly session$ = this.sessionSubject.asObservable();

  constructor() {
    this.restoreSession();
  }

  // ------------------------------------------------------------------ session

  private get storage(): Storage | null {
    if (typeof window === 'undefined') return null;
    try {
      return window.localStorage;
    } catch {
      return null;
    }
  }

  /** The stored token, only while it has not expired. A dead token is dropped here. */
  get token(): string | null {
    const store = this.storage;
    if (!store) return null;

    let token: string | null = null;
    try {
      token = store.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
    if (!token) return null;

    try {
      const exp = jwtDecode<TokenPayload>(token)?.exp;
      if (typeof exp === 'number' && exp * 1000 <= Date.now()) {
        this.clearSession();
        return null;
      }
    } catch {
      this.clearSession();
      return null;
    }
    return token;
  }

  get isLoggedIn(): boolean {
    return this.token !== null;
  }

  get user(): AppUser | null {
    return this.userSubject.value;
  }

  get userId(): string | null {
    const payload = this.tokenPayload();
    return payload?.id ?? this.userSubject.value?._id ?? null;
  }

  private tokenPayload(): TokenPayload | null {
    const token = this.token;
    if (!token) return null;
    try {
      return jwtDecode<TokenPayload>(token);
    } catch {
      return null;
    }
  }

  private storeToken(token: string): void {
    try {
      this.storage?.setItem(TOKEN_KEY, token);
    } catch {
      /* storage blocked: the session stays in memory for this page only */
    }
  }

  private restoreSession(): void {
    const payload = this.tokenPayload();
    if (!payload) {
      this.userSubject.next(null);
      this.sessionSubject.next(null);
      return;
    }
    this.userSubject.next({ _id: payload.id, id: payload.id, name: payload.name ?? '', email: '', role: payload.role });
    this.sessionSubject.next(payload.id);
  }

  /** Confirms the stored token with the API and refreshes the user behind it. */
  verifyToken(): void {
    if (!this.isLoggedIn) return;
    this.http.get<{ message: string; decoded: TokenPayload }>(`${environment.baseUrl}/api/v1/auth/verifyToken`).subscribe({
      next: (res) => {
        const decoded = res?.decoded;
        if (!decoded) return;
        this.userSubject.next({
          ...(this.userSubject.value ?? { name: '', email: '' }),
          _id: decoded.id,
          id: decoded.id,
          name: decoded.name ?? this.userSubject.value?.name ?? '',
          role: decoded.role,
        });
      },
      error: () => this.clearSession(),
    });
  }

  /** Drops the session quietly. The visitor carries on as a guest. */
  clearSession(): void {
    try {
      this.storage?.removeItem(TOKEN_KEY);
      if (typeof window !== 'undefined') window.sessionStorage?.removeItem(TOKEN_KEY);
    } catch {
      /* storage unavailable */
    }
    this.userSubject.next(null);
    this.sessionSubject.next(null);
  }

  logout(): void {
    this.clearSession();
  }

  // --------------------------------------------------------------------- auth

  signUp(data: { name: string; email: string; password: string; rePassword: string; phone: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${environment.baseUrl}/api/v1/auth/signup`, data);
  }

  signIn(data: { email: string; password: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${environment.baseUrl}/api/v1/auth/signin`, data).pipe(
      tap((res) => {
        if (!res?.token) return;
        this.storeToken(res.token);
        const payload = this.tokenPayload();
        const user: AppUser = { ...res.user, _id: res.user?._id ?? payload?.id, id: payload?.id };
        this.userSubject.next(user);
        this.sessionSubject.next(user._id ?? null);
      }),
    );
  }

  forgotPassword(email: string): Observable<{ statusMsg?: string; message: string }> {
    return this.http.post<{ statusMsg?: string; message: string }>(`${environment.baseUrl}/api/v1/auth/forgotPasswords`, { email });
  }

  verifyResetCode(resetCode: string): Observable<{ status: string }> {
    return this.http.post<{ status: string }>(`${environment.baseUrl}/api/v1/auth/verifyResetCode`, { resetCode });
  }

  resetPassword(email: string, newPassword: string): Observable<{ token?: string; message?: string }> {
    return this.http.put<{ token?: string; message?: string }>(`${environment.baseUrl}/api/v1/auth/resetPassword`, { email, newPassword });
  }

  // ------------------------------------------------------------------ account

  updateMe(data: { name?: string; email?: string; phone?: string }): Observable<{ message: string; user: AppUser }> {
    return this.http.put<{ message: string; user: AppUser }>(`${environment.baseUrl}/api/v1/users/updateMe/`, data).pipe(
      tap((res) => {
        if (!res?.user) return;
        const current = this.userSubject.value;
        this.userSubject.next({ ...(current ?? { name: '', email: '' }), ...res.user, _id: current?._id ?? res.user._id });
      }),
    );
  }

  changePassword(data: { currentPassword: string; password: string; rePassword: string }): Observable<{ message: string; token?: string }> {
    return this.http.put<{ message: string; token?: string }>(`${environment.baseUrl}/api/v1/users/changeMyPassword`, data).pipe(
      tap((res) => {
        if (res?.token) this.storeToken(res.token);
      }),
    );
  }

  /** Kept for the checkout page: the saved addresses are read from AddressService. */
  emptyAddress(): ShippingAddress {
    return { details: '', phone: '', city: '', postalCode: '' };
  }
}
