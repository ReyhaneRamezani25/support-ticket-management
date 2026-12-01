import { inject, Injectable } from '@angular/core';
import { Observable,tap,catchError, throwError } from 'rxjs';
import { HttpClientBase } from '../../../core/services/http-client-base';
import { ILoginRequest, IAuthResponse, IChangePasswordRequest, IChangePasswordResponse } from '../../../shared/models/auth.models';
import { IUser } from '../../../shared/models/user.model';
import { DashboardFilter } from '../../dashboard/services/dashboard-filter';

@Injectable({
  providedIn: 'root',
})
export class Auth {
  private _api = inject(HttpClientBase);
  private _dashboardFilter = inject(DashboardFilter);
  currentUser: IUser | null = this.getStoredUser();

  login(data:ILoginRequest):Observable<IAuthResponse>{
    return this._api.post<IAuthResponse,ILoginRequest>('api/auth/login',data).pipe(
      tap(response=>{
        sessionStorage.setItem('access_token',response.access_token);
        sessionStorage.setItem('user',JSON.stringify(response.user));
        this.currentUser = response.user;
      })
    );
  }

  getToken():string|null{
    return sessionStorage.getItem('access_token');
  }

  isAuthenticate(): boolean{
    return !!this.getToken();
  }

  getCurrentUser():IUser | null{
    return this.currentUser;
  }

  private getStoredUser(): IUser | null {

    const user = sessionStorage.getItem('user');

    if (!user) {
      return null;
    }

    return JSON.parse(user) as IUser;
  }

  getMe(): Observable<IUser> {

    return this._api.get<IUser>('api/auth/me').pipe(

      tap(user => {

        this.currentUser = user;

        sessionStorage.setItem(
          'user',
          JSON.stringify(user)
        );

      }),

      catchError(error => {

         if (error.status === 401 || error.status === 403) {
            this.logout();
          }

          return throwError(() => error);

      })

      );

    }
  changePassword(data: IChangePasswordRequest):Observable<IChangePasswordResponse>{
    return this._api.post<IChangePasswordResponse, IChangePasswordRequest>('api/auth/change-password',data);
  }

  logout():void{
    sessionStorage.removeItem('access_token');
    sessionStorage.removeItem('user');
    this.currentUser = null;
    this._dashboardFilter.resetFilters();
  }
}
