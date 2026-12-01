import { TotpService } from '../../../core/services/totp-service';
import { AuthService } from './../../../core/services/authService';
import { Component, inject } from '@angular/core';

@Component({
  selector: 'app-signup',
  imports: [],
  templateUrl: './signup.html',
  styleUrl: './signup.css',
})
export class Signup {

  private readonly authService= inject(AuthService);
  private readonly totpService = inject(TotpService);

}
