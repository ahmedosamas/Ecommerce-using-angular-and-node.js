import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '../services/auth';

export const roleGuard: CanActivateFn = async (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const payload = authService.getPayloadFromToken();
  if (!payload) {
    return router.createUrlTree(['/auth/login']);
  }

  const routeRole = route.data?.['role'];
  if (payload?.role === routeRole) {
    return true;
  }

  try {
    const res = await authService.getProfile();
    if (res?.data?.role === routeRole) {
      return true;
    }
  } catch {
    return router.createUrlTree(['/auth/login']);
  }

  return router.createUrlTree(['/home']);
};
