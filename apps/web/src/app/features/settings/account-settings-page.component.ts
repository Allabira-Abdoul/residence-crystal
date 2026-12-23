import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { AuthApiService } from '../../core/auth/services/auth-api.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { getApiErrorMessage } from '../../core/services/api-error.util';

@Component({
  selector: 'app-account-settings-page',
  imports: [ReactiveFormsModule],
  template: `
    <div class="page">
      <header>
        <h1>{{ isFr() ? 'Paramètres du compte' : 'Account Settings' }}</h1>
        <p>{{ auth.user()?.email }} · <strong>{{ auth.user()?.role }}</strong></p>
      </header>

      <section class="card">
        <h2>{{ isFr() ? 'Changer le mot de passe' : 'Change password' }}</h2>
        <p class="hint">
          {{
            isFr()
              ? 'Toutes vos sessions actives seront invalidées après modification.'
              : 'All active sessions will be invalidated after changing your password.'
          }}
        </p>

        @if (message(); as msg) {
          <div class="banner success">{{ msg }}</div>
        }
        @if (error(); as err) {
          <div class="banner error" role="alert">{{ err }}</div>
        }

        <form [formGroup]="form" (ngSubmit)="submit()" novalidate class="form">
          <label>
            {{ isFr() ? 'Mot de passe actuel' : 'Current password' }}
            <input formControlName="currentPassword" type="password" autocomplete="current-password" />
          </label>
          <label>
            {{ isFr() ? 'Nouveau mot de passe' : 'New password' }}
            <input formControlName="newPassword" type="password" autocomplete="new-password" />
          </label>
          <button type="submit" class="btn-primary" [disabled]="submitting()">
            {{ submitting() ? '...' : isFr() ? 'Mettre à jour' : 'Update password' }}
          </button>
        </form>
      </section>
    </div>
  `,
  styles: `
    .page { display: grid; gap: 1.25rem; max-width: 560px; }
    h1 { margin: 0; font-size: 1.5rem; }
    header p { margin: 0.25rem 0 0; color: var(--rc-text-muted); font-size: 0.9rem; }
    .card { background: var(--rc-surface); border: 1px solid var(--rc-border); border-radius: var(--rc-radius); padding: 1.25rem; }
    h2 { margin: 0; font-size: 1.1rem; }
    .hint { margin: 0.3rem 0 1rem; color: var(--rc-text-muted); font-size: 0.85rem; }
    .form { display: grid; gap: 0.9rem; }
    label { display: grid; gap: 0.35rem; font-size: 0.85rem; font-weight: 600; }
    input { padding: 0.6rem 0.75rem; border: 1px solid var(--rc-border); border-radius: var(--rc-radius-sm); }
    .btn-primary { justify-self: start; background: var(--rc-primary); color: #fff; border: none; border-radius: var(--rc-radius-sm); padding: 0.65rem 1.1rem; font-weight: 600; cursor: pointer; }
    .banner { padding: 0.7rem 0.9rem; border-radius: var(--rc-radius-sm); font-size: 0.86rem; margin-bottom: 0.9rem; }
    .banner.success { background: #dcfce7; color: #166534; }
    .banner.error { background: #fef2f2; color: #991b1b; }
  `,
})
export class AccountSettingsPageComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authApi = inject(AuthApiService);
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly i18n = inject(I18nService);

  protected readonly isFr = computed(() => this.i18n.language() === 'fr');
  protected readonly submitting = signal(false);
  protected readonly message = signal<string | null>(null);
  protected readonly error = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    currentPassword: ['', [Validators.required]],
    newPassword: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(128)]],
  });

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitting.set(true);
    this.error.set(null);
    this.message.set(null);

    this.authApi.changePassword(this.form.getRawValue()).subscribe({
      next: () => {
        this.submitting.set(false);
        this.auth.clearSession();
        this.router.navigate(['/auth/login']);
      },
      error: (err) => {
        this.submitting.set(false);
        this.error.set(getApiErrorMessage(err, this.isFr()));
      },
    });
  }
}
