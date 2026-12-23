import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, map, of, tap } from 'rxjs';
import {
  ApiItemResponse,
  AuthenticatedUser,
  LoginResponseDTO,
} from '../../shared/models/api.models';
import { AuthApiService } from './services/auth-api.service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly authApi = inject(AuthApiService);

  private readonly currentUserSignal = signal<AuthenticatedUser | null>(null);
  private readonly initializedSignal = signal(false);

  readonly user = this.currentUserSignal.asReadonly();
  readonly isAuthenticated = computed(() => this.currentUserSignal() !== null);
  readonly isInitialized = this.initializedSignal.asReadonly();
  readonly role = computed(() => this.currentUserSignal()?.role ?? null);

  restoreSession(): Observable<AuthenticatedUser | null> {
    return this.authApi.getCurrentUser().pipe(
      map((res) => (res as ApiItemResponse<AuthenticatedUser>).data ?? null),
      tap((user) => {
        this.currentUserSignal.set(user);
        this.initializedSignal.set(true);
      }),
      catchError(() => {
        this.currentUserSignal.set(null);
        this.initializedSignal.set(true);
        return of(null);
      }),
    );
  }

  login(credentials: { email: string; password: string }): Observable<AuthenticatedUser> {
    return this.authApi.login(credentials).pipe(
      map((res) => (res as ApiItemResponse<LoginResponseDTO>).data.user),
      tap((user) => this.currentUserSignal.set(user)),
    );
  }

  logout(): Observable<void> {
    return this.authApi.logout().pipe(
      map(() => undefined),
      tap(() => this.currentUserSignal.set(null)),
      catchError(() => {
        this.currentUserSignal.set(null);
        return of(undefined);
      }),
    );
  }

  clearSession(): void {
    this.currentUserSignal.set(null);
  }
}
