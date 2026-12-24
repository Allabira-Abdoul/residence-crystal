import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../../../core/config/api-url.token';
import {
  ApiItemResponse,
  AuthenticatedUser,
  LoginResponseDTO,
} from '../../../shared/models/api.models';

@Injectable({
  providedIn: 'root',
})
export class AuthApiService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${inject(API_BASE_URL)}/v1/auth`;

  login(credentials: { email: string; password: string }): Observable<ApiItemResponse<LoginResponseDTO>> {
    return this.http.post<ApiItemResponse<LoginResponseDTO>>(
      `${this.apiUrl}/login`,
      credentials,
    );
  }

  logout(): Observable<ApiItemResponse<{ message: string }>> {
    return this.http.post<ApiItemResponse<{ message: string }>>(
      `${this.apiUrl}/logout`,
      {},
    );
  }

  getCurrentUser(): Observable<ApiItemResponse<AuthenticatedUser>> {
    return this.http.get<ApiItemResponse<AuthenticatedUser>>(`${this.apiUrl}/me`);
  }

  acceptInvitation(payload: {
    token: string;
    password: string;
  }): Observable<ApiItemResponse<AuthenticatedUser>> {
    return this.http.post<ApiItemResponse<AuthenticatedUser>>(
      `${this.apiUrl}/accept-invitation`,
      payload,
    );
  }

  changePassword(payload: {
    currentPassword: string;
    newPassword: string;
  }): Observable<ApiItemResponse<{ message: string }>> {
    return this.http.post<ApiItemResponse<{ message: string }>>(
      `${this.apiUrl}/change-password`,
      payload,
    );
  }
}
