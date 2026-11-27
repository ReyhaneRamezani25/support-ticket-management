import {HttpInterceptorFn,HttpErrorResponse} from '@angular/common/http';

import { catchError, throwError } from 'rxjs';


export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = sessionStorage.getItem('access_token');
  const isLoginRequest = req.url.includes('/api/auth/login');

  let authReq = req;
  if(token && !isLoginRequest){
      authReq = req.clone({
      setHeaders:{
        Authorization: `Bearer ${token}`
      }
    });
  }
   return next(authReq).pipe(
    catchError((err : HttpErrorResponse)=>{
      if(err.status===401 && !isLoginRequest){
        sessionStorage.removeItem('access_token');
        sessionStorage.removeItem('user');

         alert(
          err.error?.detail ||
          'جلسه شما منقضی شده است. لطفاً دوباره وارد شوید.'
        );
      }
       return throwError(() => err);
    })
   )
};
