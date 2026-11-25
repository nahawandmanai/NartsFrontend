import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly mode = signal<'login' | 'register'>('login');
  protected readonly submitting = signal(false);
  protected readonly error = signal<string | null>(null);

  protected name = '';
  protected email = '';
  protected phone = '';
  protected address = '';
  protected password = '';

  protected toggleMode(): void {
    this.mode.update((m) => (m === 'login' ? 'register' : 'login'));
    this.error.set(null);
  }

  protected submit(): void {
    this.submitting.set(true);
    this.error.set(null);

    const request =
      this.mode() === 'login'
        ? this.auth.login(this.email, this.password)
        : this.auth.register({
            name: this.name,
            email: this.email,
            phone: this.phone,
            address: this.address,
            password: this.password,
          });

    request.subscribe({
      next: () => this.router.navigateByUrl(this.returnUrl()),
      error: (err: HttpErrorResponse) => {
        this.error.set(this.messageFor(err));
        this.submitting.set(false);
      },
    });
  }

  /** Where to go after logging in, e.g. back to the cart. Only same-site paths are allowed. */
  private returnUrl(): string {
    const url = this.route.snapshot.queryParamMap.get('returnUrl');
    return url && url.startsWith('/') && !url.startsWith('//') ? url : '/';
  }

  private messageFor(err: HttpErrorResponse): string {
    switch (err.status) {
      case 0:
        return 'Impossible de joindre le serveur. Veuillez réessayer plus tard.';
      case 401:
        return 'E-mail ou mot de passe incorrect.';
      case 409:
        return 'Un compte existe déjà avec cet e-mail.';
      case 400:
        return 'Veuillez vérifier vos informations : e-mail et téléphone valides, mot de passe de 6 caractères minimum.';
      default:
        return 'Une erreur est survenue. Veuillez réessayer.';
    }
  }
}
