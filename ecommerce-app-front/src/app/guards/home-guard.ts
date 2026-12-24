import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '../services/auth';

export const homeGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isLoggedIn()) {
    return true;
  }
  const payload = authService.getPayloadFromToken();
  if (payload?.role === 'admin') {
    return router.createUrlTree(['/admin/dashboard']);
  }
  return router.createUrlTree(['/home']);
};
