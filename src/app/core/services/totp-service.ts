import { TotpSetupResponse } from './../../../core/models/totp-setup-response';
import { TotpVerifyRequest } from './../../../core/models/totp-verify-request';
import { computed, inject, Injectable, signal } from '@angular/core';
import { AuthService } from './authService';
import { Observable, tap } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { AuthResponse } from '../../../core/models/authResponse';
import { CurrentUser } from '../../../core/models/currentUser';
import { environment } from '../../../environments/environment';


@Injectable({
  providedIn: 'root',
})
export class TotpService {

  private readonly authService= inject(AuthService);
  private readonly httpClient= inject(HttpClient);
  readonly loading = signal(false);
  private readonly baseUrl=`${environment.apiUrl}/auth/totp`

   private readonly _session = signal<AuthResponse | null>(null);
   private readonly _user = signal<CurrentUser | null> (null);

   readonly session= this._session.asReadonly();
   readonly user = this._user.asReadonly();
   readonly isAuthenticated= computed(()=> this._session() !=null);


  setupTotp(userId: string ): Observable<TotpSetupResponse>{
    return this.httpClient.post<TotpSetupResponse>(`${this.baseUrl}/setup`,{userId});
}

activateTotp(totpVerifyRequest: TotpVerifyRequest): Observable<void>{

  return this.httpClient.post<void>(`${this.baseUrl}/activates`, {totpVerifyRequest})
}

loginTotp (totpVerifyRequest: TotpVerifyRequest): Observable<AuthResponse>{

  return this.httpClient.post<AuthResponse>(`${this.baseUrl}/login`, {totpVerifyRequest})
  .pipe(tap((res)=> this._session.set(res)));
}

}
