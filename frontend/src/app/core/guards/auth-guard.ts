import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from '../../features/auth/services/auth';
import { map, catchError, of } from 'rxjs';

export const authGuard: CanActivateFn = (route, state) => {
  const auth = inject(Auth);
  const router = inject(Router);

  if(!auth.getToken()){
    return router.createUrlTree(['/login']);
  }

  return auth.getMe().pipe(
    map(()=>true),
    catchError(()=>{
      return of(router.createUrlTree(['/login']));
    })
  )
};
