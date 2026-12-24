import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../../../core/config/api-url.token';
import {
  AccountStatus,
  ApiItemResponse,
  CreateUserResponseDTO,
  PaginatedResponse,
  UserDTO,
  UserRole,
} from '../../../shared/models/api.models';

@Injectable({
  providedIn: 'root',
})
export class UsersService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${inject(API_BASE_URL)}/v1/users`;

  listUsers(query?: {
    page?: number;
    limit?: number;
    search?: string;
    role?: UserRole | '';
    status?: AccountStatus | '';
  }): Observable<PaginatedResponse<UserDTO>> {
    let params = new HttpParams();
    if (query?.page) params = params.set('page', query.page);
    if (query?.limit) params = params.set('limit', query.limit);
    if (query?.search) params = params.set('search', query.search);
    if (query?.role) params = params.set('role', query.role);
    if (query?.status) params = params.set('status', query.status);
    return this.http.get<PaginatedResponse<UserDTO>>(this.baseUrl, { params });
  }

  getUser(userId: string): Observable<ApiItemResponse<UserDTO>> {
    return this.http.get<ApiItemResponse<UserDTO>>(`${this.baseUrl}/${userId}`);
  }

  createUser(payload: {
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber?: string | null;
    role: UserRole;
  }): Observable<ApiItemResponse<CreateUserResponseDTO>> {
    return this.http.post<ApiItemResponse<CreateUserResponseDTO>>(this.baseUrl, payload);
  }

  updateUser(
    userId: string,
    payload: {
      firstName?: string;
      lastName?: string;
      phoneNumber?: string | null;
      role?: UserRole;
    },
  ): Observable<ApiItemResponse<UserDTO>> {
    return this.http.patch<ApiItemResponse<UserDTO>>(`${this.baseUrl}/${userId}`, payload);
  }

  blockUser(userId: string): Observable<ApiItemResponse<UserDTO>> {
    return this.http.patch<ApiItemResponse<UserDTO>>(`${this.baseUrl}/${userId}/block`, {});
  }

  unblockUser(userId: string): Observable<ApiItemResponse<UserDTO>> {
    return this.http.patch<ApiItemResponse<UserDTO>>(`${this.baseUrl}/${userId}/unblock`, {});
  }

  softDeleteUser(userId: string): Observable<ApiItemResponse<UserDTO>> {
    return this.http.delete<ApiItemResponse<UserDTO>>(`${this.baseUrl}/${userId}`);
  }
}
