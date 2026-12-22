import { HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { inject } from '@angular/core';
import { environment } from '../environment/environment';
import { ToastrService } from 'ngx-toastr';

// The API answers a stale stored token with "Expired Token, please login again".
// That is not something to show a visitor: the dead session is dropped silently and
// they carry on as a guest.
const EXPIRED_TOKEN = /(expired|invalid|not\s*valid)\s*(auth\s*)?token|token\s*(is\s*)?(expired|invalid|not\s*valid)/i;
const GUEST_RESET_FLAG = 'guest-reset-done';

function clearStoredSession(): boolean {
  if (typeof window === 'undefined') return false;
  let hadToken = false;
  try {
    hadToken = !!localStorage.getItem('token');
    localStorage.removeItem('token');
    localStorage.removeItem('auth-user');
    sessionStorage.removeItem('token');
  } catch {
    /* storage unavailable */
  }
  return hadToken;
}

export const resErrorInterceptor: HttpInterceptorFn = (req, next) => {
  const toastr = inject(ToastrService);

  return next(req).pipe(
    catchError((error) => {
      const message = error?.error?.message;

      if (typeof message === 'string' && EXPIRED_TOKEN.test(message)) {
        const hadToken = clearStoredSession();
        // A page that already rendered as signed-in needs one reload to show guest state.
        if (hadToken && typeof window !== 'undefined') {
          try {
            if (!sessionStorage.getItem(GUEST_RESET_FLAG)) {
              sessionStorage.setItem(GUEST_RESET_FLAG, '1');
              window.location.reload();
            }
          } catch {
            /* storage unavailable */
          }
        }
        return throwError(() => error);
      }

      const emptyCart = req.method === 'GET' && req.url === `${environment.baseUrl}/api/v2/cart` && error.status === 404;
      if (typeof window !== 'undefined' && !emptyCart && typeof message === 'string' && message) {
        toastr.error(message, 'FreshCart');
      }
      return throwError(() => error);
    }),
  );
};
