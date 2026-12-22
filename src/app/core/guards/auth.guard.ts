import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route) => {
  const router = inject(Router);
  const auth = inject(AuthService);
  const platformId = inject(PLATFORM_ID);

  // The server render has no session, so it never blocks a page that the browser then shows.
  if (!isPlatformBrowser(platformId)) return true;

  if (auth.isLoggedIn) return true;

  // A route can send a guest somewhere other than login (opening a product sends them to sign up).
  const redirectTo = (route.data?.['redirectTo'] as string) || '/login';
  return router.createUrlTree([redirectTo]);
};
