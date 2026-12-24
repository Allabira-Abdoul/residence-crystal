import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../../../core/config/api-url.token';
import {
  ApiItemResponse,
  CreatePropertyUserResponseDTO,
  MembershipStatus,
  PaginatedResponse,
  PropertyAssignmentDTO,
  PropertyDetailDTO,
  PropertyStatus,
  PropertySummaryDTO,
  UserRole,
} from '../../../shared/models/api.models';

@Injectable({
  providedIn: 'root',
})
export class PropertiesService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${inject(API_BASE_URL)}/v1/properties`;

  listProperties(query?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: PropertyStatus | '';
  }): Observable<PaginatedResponse<PropertySummaryDTO>> {
    let params = new HttpParams();
    if (query?.page) params = params.set('page', query.page);
    if (query?.limit) params = params.set('limit', query.limit);
    if (query?.search) params = params.set('search', query.search);
    if (query?.status) params = params.set('status', query.status);
    return this.http.get<PaginatedResponse<PropertySummaryDTO>>(this.baseUrl, { params });
  }

  getProperty(propertyId: string): Observable<ApiItemResponse<PropertyDetailDTO>> {
    return this.http.get<ApiItemResponse<PropertyDetailDTO>>(`${this.baseUrl}/${propertyId}`);
  }

  createProperty(payload: {
    name: string;
    address?: string | null;
    city?: string | null;
    country?: string;
    timezone?: string;
    currency?: string;
  }): Observable<ApiItemResponse<PropertySummaryDTO>> {
    return this.http.post<ApiItemResponse<PropertySummaryDTO>>(this.baseUrl, payload);
  }

  blockProperty(propertyId: string): Observable<ApiItemResponse<PropertySummaryDTO>> {
    return this.http.patch<ApiItemResponse<PropertySummaryDTO>>(
      `${this.baseUrl}/${propertyId}/block`,
      {},
    );
  }

  unblockProperty(propertyId: string): Observable<ApiItemResponse<PropertySummaryDTO>> {
    return this.http.patch<ApiItemResponse<PropertySummaryDTO>>(
      `${this.baseUrl}/${propertyId}/unblock`,
      {},
    );
  }

  softDeleteProperty(propertyId: string): Observable<ApiItemResponse<PropertySummaryDTO>> {
    return this.http.delete<ApiItemResponse<PropertySummaryDTO>>(`${this.baseUrl}/${propertyId}`);
  }

  listPropertyUsers(
    propertyId: string,
    query?: { page?: number; limit?: number; role?: UserRole | ''; status?: MembershipStatus | '' },
  ): Observable<PaginatedResponse<PropertyAssignmentDTO>> {
    let params = new HttpParams();
    if (query?.page) params = params.set('page', query.page);
    if (query?.limit) params = params.set('limit', query.limit);
    if (query?.role) params = params.set('role', query.role);
    if (query?.status) params = params.set('status', query.status);
    return this.http.get<PaginatedResponse<PropertyAssignmentDTO>>(
      `${this.baseUrl}/${propertyId}/users`,
      { params },
    );
  }

  createPropertyUser(
    propertyId: string,
    payload: {
      firstName: string;
      lastName: string;
      email: string;
      phoneNumber?: string | null;
      role: UserRole;
    },
  ): Observable<ApiItemResponse<CreatePropertyUserResponseDTO>> {
    return this.http.post<ApiItemResponse<CreatePropertyUserResponseDTO>>(
      `${this.baseUrl}/${propertyId}/users`,
      payload,
    );
  }

  assignUser(
    propertyId: string,
    userId: string,
  ): Observable<ApiItemResponse<PropertyAssignmentDTO>> {
    return this.http.post<ApiItemResponse<PropertyAssignmentDTO>>(
      `${this.baseUrl}/${propertyId}/assignments`,
      { userId },
    );
  }

  blockMembership(
    propertyId: string,
    userId: string,
  ): Observable<ApiItemResponse<PropertyAssignmentDTO>> {
    return this.http.patch<ApiItemResponse<PropertyAssignmentDTO>>(
      `${this.baseUrl}/${propertyId}/users/${userId}/block`,
      {},
    );
  }

  unblockMembership(
    propertyId: string,
    userId: string,
  ): Observable<ApiItemResponse<PropertyAssignmentDTO>> {
    return this.http.patch<ApiItemResponse<PropertyAssignmentDTO>>(
      `${this.baseUrl}/${propertyId}/users/${userId}/unblock`,
      {},
    );
  }

  removeMembership(
    propertyId: string,
    userId: string,
  ): Observable<ApiItemResponse<PropertyAssignmentDTO>> {
    return this.http.delete<ApiItemResponse<PropertyAssignmentDTO>>(
      `${this.baseUrl}/${propertyId}/assignments/${userId}`,
    );
  }
}
