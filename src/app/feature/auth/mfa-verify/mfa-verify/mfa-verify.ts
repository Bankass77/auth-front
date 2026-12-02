import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../../core/services/authService';
import { TotpService } from '../../../../core/services/totp-service';
import { TotpVerifyRequest } from '../../../../../core/models/totp-verify-request';

import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';

@Component({
  selector: 'app-mfa-verify',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    InputTextModule,
    ButtonModule,
    MessageModule,
  ],
  templateUrl: './mfa-verify.html',
  styleUrl: './mfa-verify.css',
})
export class MfaVerify {

  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly totpService = inject(TotpService);

  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly form = this.fb.nonNullable.group({
    code: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
  });

  onSubmit(): void {
    if (this.form.invalid) {
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    const request: TotpVerifyRequest = { code: this.form.getRawValue().code };

    this.totpService.loginTotp(request).subscribe({
      next: (response) => {
        this.authService.setSession(response);
        this.router.navigate(['/']);
      },
      error: () => {
        this.errorMessage.set('Code invalide ou expiré');
        this.loading.set(false);
      },
    });
  }
}
