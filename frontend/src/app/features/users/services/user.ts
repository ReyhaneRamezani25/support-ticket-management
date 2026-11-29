import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClientBase } from '../../../core/services/http-client-base';
import { IUser, ICreateUserRequest } from '../../../shared/models/user.model';

@Injectable({
  providedIn: 'root',
})
export class User {
  private _http = inject(HttpClientBase);

  createUser(data:ICreateUserRequest):Observable<IUser>{
    return this._http.post<IUser,ICreateUserRequest>('api/users', data);
  }
  
}
