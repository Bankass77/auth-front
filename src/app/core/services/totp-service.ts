import { TotpSetupResponse } from './../../../core/models/totp-setup-response';
import { TotpVerifyRequest } from './../../../core/models/totp-verify-request';
import { computed, inject, Injectable, signal } from '@angular/core';
import { AuthService } from './authService';
import { Observable, tap } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthResponse } from '../../../core/models/authResponse';
import { CurrentUser } from '../../../core/models/currentUser';
import { environment } from '../../../environments/environment';


@Injectable({
  providedIn: 'root',
})
export class TotpService {

  private readonly authService = inject(AuthService);
  private readonly httpClient = inject(HttpClient);
  readonly loading = signal(false);
  private readonly baseUrl = `${environment.apiUrl}/auth/totp`;

   private readonly _session = signal<AuthResponse | null>(null);
   private readonly _user = signal<CurrentUser | null> (null);

  readonly session= this._session.asReadonly();
  readonly user = this._user.asReadonly();
  readonly isAuthenticated= computed(()=> this._session() !=null);


  private get authHeaders(): HttpHeaders {
    const token = this.authService.session()?.token;
    return new HttpHeaders({
      Authorization: `Bearer ${token || ''}`
    });
  }

  setupTotp(userId: string ): Observable<TotpSetupResponse>{
    // Le backend récupère userId depuis le JWT, body vide
    return this.httpClient.post<TotpSetupResponse>(`${this.baseUrl}/setup`, {}, { headers: this.authHeaders });
  }

  activateTotp(totpVerifyRequest: TotpVerifyRequest): Observable<void>{

    return this.httpClient.post<void>(`${this.baseUrl}/activate`, totpVerifyRequest, { headers: this.authHeaders });
  }

  loginTotp (totpVerifyRequest: TotpVerifyRequest): Observable<AuthResponse>{

    // Pour le login MFA, le token temporaire est passé dans le header Authorization
    const tempToken = this.authService.session()?.token;
    const headers = new HttpHeaders({
      Authorization: `Bearer ${tempToken || ''}`
    });

    return this.httpClient.post<AuthResponse>(`${this.baseUrl}/login`, totpVerifyRequest, { headers })
    .pipe(tap((res)=> this._session.set(res)));
  }

}
