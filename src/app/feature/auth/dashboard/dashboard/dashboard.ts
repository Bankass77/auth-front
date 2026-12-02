import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../../core/services/authService';

import { CardModule } from 'primeng/card';
import { PanelModule } from 'primeng/panel';
import { ButtonModule } from 'primeng/button';
import { AvatarModule } from 'primeng/avatar';
import { BadgeModule } from 'primeng/badge';
import { DividerModule } from 'primeng/divider';
import { TagModule } from 'primeng/tag';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CardModule,
    PanelModule,
    ButtonModule,
    AvatarModule,
    BadgeModule,
    DividerModule,
    TagModule,
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly session = this.authService.session;
  readonly isAuthenticated = this.authService.isAuthenticated;
  readonly user = this.authService.user;

  readonly loading = signal(false);

  getUserInitial(): string {
    const email = this.session()?.email;
    return email ? email.charAt(0).toUpperCase() : 'U';
  }

  navigateTo(path: string[]): void {
    this.router.navigate(path);
  }

  logout(): void {
    this.loading.set(true);
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
