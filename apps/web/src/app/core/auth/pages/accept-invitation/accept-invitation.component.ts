import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { I18nService } from '../../../i18n/i18n.service';
import { getApiErrorMessage } from '../../../services/api-error.util';
import { AuthApiService } from '../../services/auth-api.service';

@Component({
  selector: 'app-accept-invitation',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <h2>{{ isFr() ? 'Activer votre compte' : 'Activate your account' }}</h2>
      <p class="subtitle">
        {{
          isFr()
            ? 'Définissez votre mot de passe à l’aide de votre jeton d’invitation.'
            : 'Set your password using your invitation token.'
        }}
      </p>

      @if (success()) {
        <div class="banner success">
          {{
            isFr()
              ? 'Votre mot de passe a été configuré. Vous pouvez maintenant vous connecter.'
              : 'Your password has been set. You can now sign in.'
          }}
        </div>
        <a routerLink="/auth/login" class="btn-primary link-btn">
          {{ isFr() ? 'Aller à la connexion' : 'Go to sign in' }}
        </a>
      } @else {
        @if (error(); as err) {
          <div class="banner error" role="alert">{{ err }}</div>
        }

        <form [formGroup]="form" (ngSubmit)="submit()" novalidate class="form">
          <label>
            {{ isFr() ? 'Jeton d’invitation' : 'Invitation token' }}
            <input formControlName="token" type="text" autocomplete="off" />
          </label>

          <label>
            {{ isFr() ? 'Nouveau mot de passe' : 'New password' }}
            <input formControlName="password" type="password" autocomplete="new-password" />
            @if (form.controls.password.touched && form.controls.password.invalid) {
              <span class="field-error">
                {{ isFr() ? 'Au moins 8 caractères requis.' : 'At least 8 characters required.' }}
              </span>
            }
          </label>

          <button type="submit" class="btn-primary" [disabled]="submitting()">
            {{ submitting() ? '...' : isFr() ? 'Activer le compte' : 'Activate account' }}
          </button>

          <a routerLink="/auth/login" class="back-link">
            {{ isFr() ? 'Retour à la connexion' : 'Back to sign in' }}
          </a>
        </form>
      }
    </div>
  `,
  styles: `
    h2 { margin: 0; font-size: 1.45rem; }
    .subtitle { margin: 0.4rem 0 1.4rem; color: var(--rc-text-muted); font-size: 0.92rem; }
    .form { display: grid; gap: 1rem; }
    label { display: grid; gap: 0.35rem; font-size: 0.86rem; font-weight: 600; }
    input { padding: 0.7rem 0.85rem; border: 1px solid var(--rc-border); border-radius: var(--rc-radius-sm); }
    .field-error { color: var(--rc-danger); font-size: 0.78rem; }
    .banner { padding: 0.75rem 0.9rem; border-radius: var(--rc-radius-sm); font-size: 0.88rem; margin-bottom: 1rem; }
    .banner.success { background: #dcfce7; color: #166534; }
    .banner.error { background: #fef2f2; color: #991b1b; }
    .btn-primary { width: 100%; background: var(--rc-primary); color: #fff; border: none; border-radius: var(--rc-radius-sm); padding: 0.75rem; font-weight: 600; cursor: pointer; text-align: center; display: block; }
    .link-btn { margin-top: 0.5rem; }
    .back-link { text-align: center; font-size: 0.86rem; color: var(--rc-primary); font-weight: 600; }
  `,
})
export class AcceptInvitationComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly authApi = inject(AuthApiService);
  protected readonly i18n = inject(I18nService);

  protected readonly isFr = computed(() => this.i18n.language() === 'fr');
  protected readonly submitting = signal(false);
  protected readonly success = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    token: ['', [Validators.required, Validators.minLength(16)]],
    password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(128)]],
  });

  ngOnInit(): void {
    const token = this.route.snapshot.queryParamMap.get('token');
    if (token) {
      this.form.controls.token.setValue(token);
    }
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitting.set(true);
    this.error.set(null);
    this.authApi.acceptInvitation(this.form.getRawValue()).subscribe({
      next: () => {
        this.submitting.set(false);
        this.success.set(true);
      },
      error: (err) => {
        this.submitting.set(false);
        this.error.set(getApiErrorMessage(err, this.isFr()));
      },
    });
  }
}
