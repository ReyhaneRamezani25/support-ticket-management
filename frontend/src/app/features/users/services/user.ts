import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClientBase } from '../../../core/services/http-client-base';
import { IUser, ICreateUserRequest,IDeleteUserResponse } from '../../../shared/models/user.model';

@Injectable({
  providedIn: 'root',
})
export class User {
  private _http = inject(HttpClientBase);

  createUser(data:ICreateUserRequest):Observable<IUser>{
    return this._http.post<IUser,ICreateUserRequest>('api/users', data);
  }

  getUsers():Observable<IUser[]>{
    return this._http.get<IUser[]>('api/users');
  }

  deleteUser(userId:number):Observable<IDeleteUserResponse>{
    return this._http.delete<IDeleteUserResponse>(`api/users/${userId}`);
  }
  
}
