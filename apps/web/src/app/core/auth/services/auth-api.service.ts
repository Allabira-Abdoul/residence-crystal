import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { API_BASE_URL } from '../../../core/config/api-url.token';

@Injectable({
  providedIn: 'root'
})
export class AuthApiService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl = inject(API_BASE_URL);

  login(credentials: {
    email: string;
    password: string;
  }) {
    return this.http.post(
      `${this.apiUrl}/auth/login`,
      credentials
    );
  }

  logout() {
    return this.http.post(
      `${this.apiUrl}/auth/logout`,
      {}
    );
  }

  getCurrentUser() {
    return this.http.get(
      `${this.apiUrl}/auth/me`
    );
  }
}