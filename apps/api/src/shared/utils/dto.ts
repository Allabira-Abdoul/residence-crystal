import type {
  AccountStatus,
  AdminActionStatus,
  AdminActionType,
  MembershipStatus,
  PropertyStatus,
  Role,
} from '../types/auth.types.js';

export interface UserDTO {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string | null;
  role: Role;
  status: AccountStatus;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export interface PropertySummaryDTO {
  id: string;
  name: string;
  city: string | null;
  country: string;
  timezone: string;
  currency: string;
  status: PropertyStatus;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export interface PropertyAssignmentDTO {
  membershipId: string;
  propertyId: string;
  userId: string;
  status: MembershipStatus;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string | null;
    role: Role;
    status: AccountStatus;
  };
}

export interface AdminActionRequestDTO {
  id: string;
  requestedByUserId: string;
  targetUserId: string;
  action: AdminActionType;
  status: AdminActionStatus;
  reason: string | null;
  requestedAt: Date;
  decidedAt: Date | null;
  decidedByUserId: string | null;
  updatedAt: Date;
}

export function toUserDTO(user: {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string | null;
  role: Role;
  status: AccountStatus;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}): UserDTO {
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    phoneNumber: user.phoneNumber,
    role: user.role,
    status: user.status,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    deletedAt: user.deletedAt,
  };
}

export function toPropertySummaryDTO(property: {
  id: string;
  name: string;
  city: string | null;
  country: string;
  timezone: string;
  currency: string;
  status: PropertyStatus;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}): PropertySummaryDTO {
  return {
    id: property.id,
    name: property.name,
    city: property.city,
    country: property.country,
    timezone: property.timezone,
    currency: property.currency,
    status: property.status,
    createdAt: property.createdAt,
    updatedAt: property.updatedAt,
    deletedAt: property.deletedAt,
  };
}

export function toPropertyAssignmentDTO(membership: {
  id: string;
  propertyId: string;
  userId: string;
  status: MembershipStatus;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string | null;
    role: Role;
    status: AccountStatus;
  };
}): PropertyAssignmentDTO {
  return {
    membershipId: membership.id,
    propertyId: membership.propertyId,
    userId: membership.userId,
    status: membership.status,
    createdAt: membership.createdAt,
    updatedAt: membership.updatedAt,
    deletedAt: membership.deletedAt,
    user: {
      id: membership.user.id,
      firstName: membership.user.firstName,
      lastName: membership.user.lastName,
      email: membership.user.email,
      phoneNumber: membership.user.phoneNumber,
      role: membership.user.role,
      status: membership.user.status,
    },
  };
}

export function toAdminActionRequestDTO(req: {
  id: string;
  requestedByUserId: string;
  targetUserId: string;
  action: AdminActionType;
  status: AdminActionStatus;
  reason: string | null;
  requestedAt: Date;
  decidedAt: Date | null;
  decidedByUserId: string | null;
  updatedAt: Date;
}): AdminActionRequestDTO {
  return {
    id: req.id,
    requestedByUserId: req.requestedByUserId,
    targetUserId: req.targetUserId,
    action: req.action,
    status: req.status,
    reason: req.reason,
    requestedAt: req.requestedAt,
    decidedAt: req.decidedAt,
    decidedByUserId: req.decidedByUserId,
    updatedAt: req.updatedAt,
  };
}
