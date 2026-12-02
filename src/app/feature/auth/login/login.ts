import { Component, inject, signal } from '@angular/core';
import { AuthService } from '../../../core/services/authService';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';



@Component({
  selector: 'app-login',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    InputTextModule,
    PasswordModule,
    ButtonModule,
    MessageModule,
  ],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly authService= inject(AuthService);
  private readonly router = inject(Router);
  private readonly fb= inject(FormBuilder);

  readonly loading= signal(false);
  readonly errorMessage= signal<String |null>(null);
  readonly mfaRequired= signal(false);

  readonly form= this.fb.nonNullable.group({
    email:['',[Validators.required, Validators.email]],
    password: ['',[Validators.required, Validators.minLength(8)]],
  });

  onSubmit(): void {

  if (this.form.invalid){
     return;

  }

    this.loading.set(true);
    this.errorMessage.set(null);
    this.mfaRequired.set(false);

    this.authService.login(this.form.getRawValue()).subscribe({
      next: (response) => {
        // Le mot de passe est bon, mais le MFA est requis
        if (response.mfRequired) {
          this.mfaRequired.set(true);
          this.loading.set(false);

        }else{
          // Connexion directe réussie
           this.router.navigate(['/dashboard'])
        }

      },
      error: () => {
        this.errorMessage.set('Identifiant invalides');
        this.loading.set(false);
      }
    })
  }

}
