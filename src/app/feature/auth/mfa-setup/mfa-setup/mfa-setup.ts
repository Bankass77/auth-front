import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../../core/services/authService';
import { TotpService } from '../../../../core/services/totp-service';
import { TotpSetupResponse } from '../../../../../core/models/totp-setup-response';
import { TotpVerifyRequest } from '../../../../../core/models/totp-verify-request';
import { MessageService } from 'primeng/api';

import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ButtonModule } from 'primeng/button';
import { DividerModule } from 'primeng/divider';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-mfa-setup',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    CardModule,
    InputTextModule,
    PasswordModule,
    ButtonModule,
    DividerModule,
    ToastModule,
  ],
  templateUrl: './mfa-setup.html',
  styleUrl: './mfa-setup.css',
  providers: [MessageService],
})
export class MfaSetup implements OnInit, OnDestroy {
  private readonly authService = inject(AuthService);
  private readonly totpService = inject(TotpService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly messageService = inject(MessageService);

  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);
  readonly setupInfo = signal<TotpSetupResponse | null>(null);
  readonly countdown = signal(30); // 30 secondes

  private countdownInterval: any;

  readonly form = this.fb.nonNullable.group({
    code: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
  });

  ngOnInit(): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    const userId = this.authService.session()?.userId || this.authService.user()?.userId;

    if (!userId) {
      this.messageService.add({
        severity: 'error',
        summary: 'Erreur',
        detail: 'Utilisateur non identifié',
      });
      this.loading.set(false);
      return;
    }

    this.totpService.setupTotp(userId).subscribe({
      next: (response) => {
        this.setupInfo.set(response);
        this.loading.set(false);
        this.startCountdown();
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur',
          detail: 'Impossible de générer la configuration MFA',
        });
        this.loading.set(false);
      },
    });
  }

  ngOnDestroy(): void {
    this.stopCountdown();
  }

  private startCountdown(): void {
    this.countdown.set(30);
    this.countdownInterval = setInterval(() => {
      const remaining = this.countdown() - 1;
      if (remaining <= 0) {
        this.stopCountdown();
        this.messageService.add({
          severity: 'warn',
          summary: 'Code expiré',
          detail: 'Le code à 6 chiffres a expiré. Veuillez en générer un nouveau.',
        });
      } else {
        this.countdown.set(remaining);
      }
    }, 1000);
  }

  private stopCountdown(): void {
    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
      this.countdownInterval = null;
    }
  }

  goToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }

  onActivate(): void {
    if (this.form.invalid) {
      this.messageService.add({
        severity: 'error',
        summary: 'Code invalide',
        detail: 'Veuillez entrer un code à 6 chiffres.',
      });
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    const request: TotpVerifyRequest = { code: this.form.getRawValue().code };

    this.totpService.activateTotp(request).subscribe({
      next: () => {
        this.stopCountdown();
        this.loading.set(false);
        this.successMessage.set('MFA activé avec succès !');
        this.messageService.add({
          severity: 'success',
          summary: 'MFA activé',
          detail: 'Votre authentification à deux facteurs est maintenant active.',
        });
        this.router.navigate(['/dashboard']);
      },
      error: () => {
        this.stopCountdown();
        this.loading.set(false);
        this.messageService.add({
          severity: 'error',
          summary: 'Code invalide',
          detail: 'Le code saisi est incorrect ou a expiré. Veuillez réessayer.',
        });
      },
    });
  }

  get qrCodeImageUrl(): string {
    const info = this.setupInfo();
    if (!info?.qrCodeUrl) return '';
    if (info.qrCodeUrl.startsWith('data:')) return info.qrCodeUrl;
    return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(info.qrCodeUrl)}`;
  }

  copySecret(): void {
    const secret = this.setupInfo()?.secret;
    if (!secret) return;
    navigator.clipboard.writeText(secret).then(() => {
      this.messageService.add({
        severity: 'info',
        summary: 'Copié',
        detail: 'Clé secrète copiée dans le presse-papiers',
      });
    });
  }
}
