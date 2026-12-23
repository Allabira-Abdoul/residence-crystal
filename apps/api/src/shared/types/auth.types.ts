export const ROLES = ['ADMIN', 'OWNER', 'CLERK', 'ACCOUNTANT'] as const;
export type Role = (typeof ROLES)[number];

export type AccountStatus = 'ACTIVE' | 'BLOCKED';
export type PropertyStatus = 'ACTIVE' | 'BLOCKED';
export type MembershipStatus = 'ACTIVE' | 'BLOCKED';
export type AdminActionType = 'BLOCK_USER' | 'SOFT_DELETE_USER';
export type AdminActionStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type AuditOutcome = 'SUCCESS' | 'FAILURE' | 'DENIED';

export interface AuthenticatedUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string | null;
  role: Role;
  status: AccountStatus;
}

export interface PaginationQuery {
  page: number;
  limit: number;
  skip: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

declare module 'express-session' {
  interface SessionData {
    userId?: string;
    csrfToken?: string;
  }
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
      propertyMembership?: {
        id: string;
        userId: string;
        propertyId: string;
        status: MembershipStatus;
      };
    }
  }
}
