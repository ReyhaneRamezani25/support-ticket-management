import { CanActivateFn } from '@angular/router';
import { Auth } from '../../features/auth/services/auth';
import { Router } from '@angular/router';
import { inject } from '@angular/core';
export const employeeGuard: CanActivateFn = (route, state) => {
  const auth = inject(Auth);
  const router = inject(Router);
  if(auth.getCurrentUser()?.role==='employee'){
    return true;
  }

  return router.createUrlTree(['/dashboard']);
};
