import type {
  AccountStatus,
  MembershipStatus,
  PropertyStatus,
  Role,
} from '../types/auth.types.js';

export interface PolicyActor {
  id: string;
  role: Role;
  status: AccountStatus;
  deletedAt: Date | null;
}

export interface PolicyProperty {
  id: string;
  status: PropertyStatus;
  deletedAt: Date | null;
}

export interface PolicyMembership {
  id: string;
  userId: string;
  propertyId: string;
  status: MembershipStatus;
  deletedAt: Date | null;
}

export function isAccountActive(actor: Pick<PolicyActor, 'status' | 'deletedAt'>): boolean {
  return actor.status === 'ACTIVE' && actor.deletedAt === null;
}

export function isPropertyAccessible(property: PolicyProperty | null | undefined): boolean {
  return Boolean(property && property.status === 'ACTIVE' && property.deletedAt === null);
}

export function isMembershipActive(membership: PolicyMembership | null | undefined): boolean {
  return Boolean(membership && membership.status === 'ACTIVE' && membership.deletedAt === null);
}

export function canAccessPropertyMembership(
  actor: PolicyActor,
  property: PolicyProperty | null | undefined,
  membership: PolicyMembership | null | undefined,
): boolean {
  if (!isAccountActive(actor)) return false;
  if (!isPropertyAccessible(property)) return false;
  return isMembershipActive(membership) && membership!.userId === actor.id && membership!.propertyId === property!.id;
}

export function canManagePropertyUsers(
  actor: PolicyActor,
  property: PolicyProperty | null | undefined,
  membership: PolicyMembership | null | undefined,
): boolean {
  if (!isAccountActive(actor)) return false;
  if (actor.role === 'ADMIN') return true;
  if (actor.role !== 'OWNER') return false;
  return canAccessPropertyMembership(actor, property, membership);
}

export function canCreateRole(actorRole: Role, targetRole: Role): boolean {
  if (actorRole === 'ADMIN') return true;
  if (actorRole === 'OWNER') {
    return targetRole === 'CLERK' || targetRole === 'ACCOUNTANT';
  }
  return false;
}

export function canAssignRoleToProperty(actorRole: Role, targetRole: Role): boolean {
  if (actorRole === 'ADMIN') return true;
  if (actorRole === 'OWNER') {
    return targetRole === 'CLERK' || targetRole === 'ACCOUNTANT';
  }
  return false;
}

export function canPerformDirectGlobalAction(
  actor: PolicyActor,
  target: PolicyActor,
): { allowed: boolean; reason?: string; requiresApproval?: boolean } {
  if (!isAccountActive(actor) || actor.role !== 'ADMIN') {
    return { allowed: false, reason: 'Only active administrators can perform global account actions.' };
  }
  if (actor.id === target.id) {
    return { allowed: false, reason: 'Administrators cannot block or delete their own account.' };
  }
  if (target.role === 'ADMIN') {
    return {
      allowed: false,
      requiresApproval: true,
      reason: 'Blocking or soft-deleting another administrator requires their explicit approval.',
    };
  }
  return { allowed: true };
}

export function canDecideAdminActionRequest(
  actor: PolicyActor,
  request: { targetUserId: string; status: 'PENDING' | 'APPROVED' | 'REJECTED' },
): boolean {
  return (
    isAccountActive(actor) &&
    actor.role === 'ADMIN' &&
    request.status === 'PENDING' &&
    request.targetUserId === actor.id
  );
}

export function canAccessPropertyOperations(
  actor: PolicyActor,
  property: PolicyProperty | null | undefined,
  membership: PolicyMembership | null | undefined,
): boolean {
  // ADMIN does NOT have unrestricted operational access; ACCOUNTANT is read-only.
  if (actor.role !== 'OWNER' && actor.role !== 'CLERK') return false;
  return canAccessPropertyMembership(actor, property, membership);
}

export function canReadPropertyAccounting(
  actor: PolicyActor,
  property: PolicyProperty | null | undefined,
  membership: PolicyMembership | null | undefined,
): boolean {
  // ADMIN does NOT have unrestricted financial access by default.
  if (actor.role !== 'OWNER' && actor.role !== 'ACCOUNTANT') return false;
  return canAccessPropertyMembership(actor, property, membership);
}

export function canModifyPropertyAccounting(
  actor: PolicyActor,
  property: PolicyProperty | null | undefined,
  membership: PolicyMembership | null | undefined,
): boolean {
  // Accountant is strictly read-only.
  if (actor.role !== 'OWNER') return false;
  return canAccessPropertyMembership(actor, property, membership);
}
