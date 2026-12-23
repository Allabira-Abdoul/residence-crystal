export type UserRole = 'ADMIN' | 'OWNER' | 'CLERK' | 'ACCOUNTANT';
export type AccountStatus = 'ACTIVE' | 'BLOCKED';
export type PropertyStatus = 'ACTIVE' | 'BLOCKED';
export type MembershipStatus = 'ACTIVE' | 'BLOCKED';
export type AdminActionType = 'BLOCK_USER' | 'SOFT_DELETE_USER';
export type AdminActionStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface AuthenticatedUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string | null;
  role: UserRole;
  status: AccountStatus;
}

export interface UserDTO extends AuthenticatedUser {
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface PropertySummaryDTO {
  id: string;
  name: string;
  city: string | null;
  country: string;
  timezone: string;
  currency: string;
  status: PropertyStatus;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface PropertyAssignmentDTO {
  membershipId: string;
  propertyId: string;
  userId: string;
  status: MembershipStatus;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string | null;
    role: UserRole;
    status: AccountStatus;
  };
}

export interface PropertyDetailDTO extends PropertySummaryDTO {
  assignments: PropertyAssignmentDTO[];
}

export interface AdminActionRequestDTO {
  id: string;
  requestedByUserId: string;
  targetUserId: string;
  action: AdminActionType;
  status: AdminActionStatus;
  reason: string | null;
  requestedAt: string;
  decidedAt: string | null;
  decidedByUserId: string | null;
  updatedAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationMeta;
}

export interface ApiItemResponse<T> {
  data: T;
}

export interface LoginResponseDTO {
  user: AuthenticatedUser;
  csrfToken: string;
}

export interface CreateUserResponseDTO {
  user: UserDTO;
  invitationToken?: string;
}

export interface CreatePropertyUserResponseDTO {
  assignment: PropertyAssignmentDTO;
  invitationToken?: string;
}
