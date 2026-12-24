import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../../../core/config/api-url.token';
import {
  AdminActionRequestDTO,
  AdminActionStatus,
  AdminActionType,
  ApiItemResponse,
  PaginatedResponse,
} from '../../../shared/models/api.models';

@Injectable({
  providedIn: 'root',
})
export class AdminActionRequestsService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${inject(API_BASE_URL)}/v1/admin-action-requests`;

  listRequests(query?: {
    page?: number;
    limit?: number;
    status?: AdminActionStatus | '';
  }): Observable<PaginatedResponse<AdminActionRequestDTO>> {
    let params = new HttpParams();
    if (query?.page) params = params.set('page', query.page);
    if (query?.limit) params = params.set('limit', query.limit);
    if (query?.status) params = params.set('status', query.status);
    return this.http.get<PaginatedResponse<AdminActionRequestDTO>>(this.baseUrl, { params });
  }

  createRequest(payload: {
    targetUserId: string;
    action: AdminActionType;
    reason?: string;
  }): Observable<ApiItemResponse<AdminActionRequestDTO>> {
    return this.http.post<ApiItemResponse<AdminActionRequestDTO>>(this.baseUrl, payload);
  }

  approveRequest(requestId: string): Observable<ApiItemResponse<AdminActionRequestDTO>> {
    return this.http.patch<ApiItemResponse<AdminActionRequestDTO>>(
      `${this.baseUrl}/${requestId}/approve`,
      {},
    );
  }

  rejectRequest(requestId: string): Observable<ApiItemResponse<AdminActionRequestDTO>> {
    return this.http.patch<ApiItemResponse<AdminActionRequestDTO>>(
      `${this.baseUrl}/${requestId}/reject`,
      {},
    );
  }
}
