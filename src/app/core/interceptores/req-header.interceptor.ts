import { isPlatformBrowser } from '@angular/common';
import { HttpInterceptorFn } from '@angular/common/http';
import { inject, PLATFORM_ID } from '@angular/core';
import { AuthService } from '../services/auth.service';

// These answer without a session, so they never carry a token.
const PUBLIC_PATHS = ['/auth/signup', '/auth/signin', '/auth/forgotPasswords', '/auth/verifyResetCode', '/auth/resetPassword'];

/**
 * Sends the stored token with every call that can use one, so the cart, wishlist,
 * addresses, reviews, orders and account endpoints all authenticate the same way.
 */
export const reqHeaderInterceptor: HttpInterceptorFn = (req, next) => {
  const platformId = inject(PLATFORM_ID);
  const auth = inject(AuthService);

  if (!isPlatformBrowser(platformId)) return next(req);
  if (PUBLIC_PATHS.some((path) => req.url.includes(path))) return next(req);

  const token = auth.token;
  if (!token) return next(req);

  return next(req.clone({ setHeaders: { token } }));
};
