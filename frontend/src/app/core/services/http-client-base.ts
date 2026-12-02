import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class HttpClientBase {
  private _http = inject(HttpClient);
  private baseUrl = 'http://127.0.0.1:8000';

  get<TResponse>(endPoint: string): Observable<TResponse> {
    return this._http.get<TResponse>(`${this.baseUrl}/${endPoint}`);
  }

  post<TResponse, TBody>(endpoint: string,body: TBody): Observable<TResponse> {
    return this._http.post<TResponse>(
      `${this.baseUrl}/${endpoint}`,
      body
    );
  }

  patch<TResponse, TBody>(endpoint: string , body: TBody):Observable<TResponse>{
    return this._http.patch<TResponse>(`${this.baseUrl}/${endpoint}`, body);
  }

  delete<TResponse>(endponit:string):Observable<TResponse>{
    return this._http.delete<TResponse>(`${this.baseUrl}/${endponit}`);
  }

}
