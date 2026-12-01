import { computed, inject, Injectable, signal } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { AuthResponse } from '../../../core/models/authResponse';
import { CurrentUser } from '../../../core/models/currentUser';
import { SignupRequest } from '../../../core/models/signupRequest';
import { Observable, tap } from 'rxjs';
import { LoginRequest } from '../../../core/models/loginRequest';

@Injectable({
  providedIn: 'root',
})
export class AuthService {

   private readonly baseUrl= `${environment.apiUrl}/auth`;
   private readonly http= inject(HttpClient);

   private readonly _session = signal<AuthResponse | null>(null);
   private readonly _user = signal<CurrentUser | null> (null);

   readonly session= this._session.asReadonly();
   readonly user = this._user.asReadonly();
   readonly isAuthenticated= computed(()=> this._session() !=null);

   signup(request: SignupRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.baseUrl}/signup`, request)
    .pipe(tap((res) =>this._session.set(res)));
   }

 login(request: LoginRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.baseUrl}/login`, request)
      .pipe(tap((res) => this._session.set(res)));
  }

  // Route protégée necessite l'entête Authorization

  loadCurrentUser(): Observable<CurrentUser>{

    return this.http.get<CurrentUser>(`${this.baseUrl}/me`).pipe(tap((user) => this._user.set(user)));
  }

  setSession(response: AuthResponse): void {
    this._session.set(response);
  }

logout(): void {
  this._session.set(null);
  this._user.set(null);
}

}
