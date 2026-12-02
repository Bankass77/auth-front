import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { AuthService } from './core/services/authService';

// Guard fonctionnel: protège les routes qui nécessitent d'être connecté
export const authGuard= () =>{
  const authService= inject(AuthService);
  return authService.isAuthenticated();
}
export const routes: Routes = [

  {
    path: 'login', loadComponent: ()=> import('./feature/auth/login/login').then((m) => m.Login),
  },
  {
    path: 'signup', loadComponent: ()=> import('./feature/auth/signup/signup').then((m)=>m.Signup),
  },
  {
    path: '', pathMatch: 'full', redirectTo: 'login'
  },

  { path: 'mfa', loadComponent: () => import('./feature/auth/mfa-verify/mfa-verify/mfa-verify').then((m)=>m.MfaVerify)},
  {
    path: 'mfa-setup',
    loadComponent: () => import('./feature/auth/mfa-setup/mfa-setup/mfa-setup').then((m)=>m.MfaSetup),
    canActivate: [authGuard]
  },
  {
    path: 'dashboard', loadComponent: ()=> import('./feature/auth/dashboard/dashboard/dashboard').then((m)=>m.Dashboard)
  },
  {
    path: '**', redirectTo: 'login'
  },
];
