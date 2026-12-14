import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { SignUp } from '../interface/sign-up';
import { Login } from '../interface/login';
import { environment } from '../environment/environment';
import { jwtDecode } from 'jwt-decode';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor(private _HttpClient:HttpClient) { }
  decodeduser:any

  /**
   * The stored token, only while it is still valid.
   * A session left over from an old visit is dropped here, before any request goes out,
   * so a returning visitor is a guest instead of hitting "Expired Token".
   */
  private readValidToken(): string | null {
    if (typeof window === 'undefined') return null;

    let token: string | null = null;
    try {
      token = localStorage.getItem('token');
    } catch {
      return null;
    }
    if (!token) return null;

    try {
      const exp = jwtDecode<any>(token)?.exp;
      if (typeof exp === 'number' && exp * 1000 <= Date.now()) {
        this.clearSession();
        return null;
      }
    } catch {
      // Not a readable token: treat it as stale.
      this.clearSession();
      return null;
    }
    return token;
  }

  registeruser(userdata:SignUp):Observable<any>{
    return this._HttpClient.post(`${environment.baseUrl}/api/v1/auth/signup` , userdata)
  }

  loginuser(Data:Login):Observable<any>{
    return this._HttpClient.post(`${environment.baseUrl}/api/v1/auth/signin` ,Data)
  }

  get isLoggedIn(): boolean {
    return this.readValidToken() !== null;
  }

  /** Drops the stored session quietly. The visitor continues as a guest. */
  clearSession(): void {
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem('token');
        localStorage.removeItem('auth-user');
        sessionStorage.removeItem('token');
      } catch {
        /* storage unavailable */
      }
    }
    this.decodeduser = null;
  }

  logout(): void {
    this.clearSession();
  }

  saveduser():void{
    const token = this.readValidToken();
    if (!token) {
      this.decodeduser = null;
      return;
    }
    try {
      this.decodeduser = jwtDecode<any>(token);
    } catch {
      this.decodeduser = null;
    }
  }
}
