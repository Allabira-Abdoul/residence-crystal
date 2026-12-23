import { describe, expect, it } from 'vitest';
import {
  canAccessPropertyMembership,
  canAccessPropertyOperations,
  canAssignRoleToProperty,
  canCreateRole,
  canDecideAdminActionRequest,
  canManagePropertyUsers,
  canModifyPropertyAccounting,
  canPerformDirectGlobalAction,
  canReadPropertyAccounting,
  type PolicyActor,
  type PolicyMembership,
  type PolicyProperty,
} from '../../src/shared/policies/access-policy.js';

const admin: PolicyActor = { id: 'admin-1', role: 'ADMIN', status: 'ACTIVE', deletedAt: null };
const admin2: PolicyActor = { id: 'admin-2', role: 'ADMIN', status: 'ACTIVE', deletedAt: null };
const owner: PolicyActor = { id: 'owner-1', role: 'OWNER', status: 'ACTIVE', deletedAt: null };
const clerk: PolicyActor = { id: 'clerk-1', role: 'CLERK', status: 'ACTIVE', deletedAt: null };
const accountant: PolicyActor = {
  id: 'acc-1',
  role: 'ACCOUNTANT',
  status: 'ACTIVE',
  deletedAt: null,
};

const activeProperty: PolicyProperty = { id: 'prop-1', status: 'ACTIVE', deletedAt: null };
const blockedProperty: PolicyProperty = { id: 'prop-1', status: 'BLOCKED', deletedAt: null };
const deletedProperty: PolicyProperty = { id: 'prop-1', status: 'ACTIVE', deletedAt: new Date() };

function membershipFor(userId: string, override?: Partial<PolicyMembership>): PolicyMembership {
  return {
    id: `mem-${userId}`,
    userId,
    propertyId: 'prop-1',
    status: 'ACTIVE',
    deletedAt: null,
    ...override,
  };
}

describe('Role creation & assignment policies', () => {
  it('allows ADMIN to create and assign any role', () => {
    for (const role of ['ADMIN', 'OWNER', 'CLERK', 'ACCOUNTANT'] as const) {
      expect(canCreateRole('ADMIN', role)).toBe(true);
      expect(canAssignRoleToProperty('ADMIN', role)).toBe(true);
    }
  });

  it('allows OWNER to create and assign only CLERK and ACCOUNTANT', () => {
    expect(canCreateRole('OWNER', 'CLERK')).toBe(true);
    expect(canCreateRole('OWNER', 'ACCOUNTANT')).toBe(true);
    expect(canCreateRole('OWNER', 'OWNER')).toBe(false);
    expect(canCreateRole('OWNER', 'ADMIN')).toBe(false);

    expect(canAssignRoleToProperty('OWNER', 'CLERK')).toBe(true);
    expect(canAssignRoleToProperty('OWNER', 'ACCOUNTANT')).toBe(true);
    expect(canAssignRoleToProperty('OWNER', 'OWNER')).toBe(false);
    expect(canAssignRoleToProperty('OWNER', 'ADMIN')).toBe(false);
  });

  it('denies CLERK and ACCOUNTANT from creating or assigning users', () => {
    for (const actorRole of ['CLERK', 'ACCOUNTANT'] as const) {
      for (const targetRole of ['ADMIN', 'OWNER', 'CLERK', 'ACCOUNTANT'] as const) {
        expect(canCreateRole(actorRole, targetRole)).toBe(false);
        expect(canAssignRoleToProperty(actorRole, targetRole)).toBe(false);
      }
    }
  });
});

describe('Property membership authorization', () => {
  it('allows access only when user, property, and membership are all active', () => {
    expect(canAccessPropertyMembership(clerk, activeProperty, membershipFor(clerk.id))).toBe(true);
    expect(canAccessPropertyMembership(clerk, blockedProperty, membershipFor(clerk.id))).toBe(false);
    expect(canAccessPropertyMembership(clerk, deletedProperty, membershipFor(clerk.id))).toBe(false);
    expect(
      canAccessPropertyMembership(
        clerk,
        activeProperty,
        membershipFor(clerk.id, { status: 'BLOCKED' }),
      ),
    ).toBe(false);
    expect(
      canAccessPropertyMembership(
        clerk,
        activeProperty,
        membershipFor(clerk.id, { deletedAt: new Date() }),
      ),
    ).toBe(false);
  });

  it('prevents OWNER from managing users on another property', () => {
    const otherMembership = membershipFor(owner.id, { propertyId: 'prop-2' });
    expect(canManagePropertyUsers(owner, activeProperty, otherMembership)).toBe(false);
    expect(canManagePropertyUsers(owner, activeProperty, membershipFor(owner.id))).toBe(true);
  });
});

describe('Operational and accounting access policies', () => {
  it('grants operational access only to assigned OWNER and CLERK, not ADMIN or ACCOUNTANT', () => {
    expect(canAccessPropertyOperations(owner, activeProperty, membershipFor(owner.id))).toBe(true);
    expect(canAccessPropertyOperations(clerk, activeProperty, membershipFor(clerk.id))).toBe(true);
    expect(canAccessPropertyOperations(admin, activeProperty, membershipFor(admin.id))).toBe(false);
    expect(
      canAccessPropertyOperations(accountant, activeProperty, membershipFor(accountant.id)),
    ).toBe(false);
  });

  it('gives ACCOUNTANT strictly read-only accounting access on assigned properties', () => {
    expect(canReadPropertyAccounting(accountant, activeProperty, membershipFor(accountant.id))).toBe(
      true,
    );
    expect(
      canModifyPropertyAccounting(accountant, activeProperty, membershipFor(accountant.id)),
    ).toBe(false);
    expect(canReadPropertyAccounting(owner, activeProperty, membershipFor(owner.id))).toBe(true);
    expect(canModifyPropertyAccounting(owner, activeProperty, membershipFor(owner.id))).toBe(true);
    expect(canReadPropertyAccounting(admin, activeProperty, membershipFor(admin.id))).toBe(false);
    expect(canReadPropertyAccounting(clerk, activeProperty, membershipFor(clerk.id))).toBe(false);
  });
});

describe('Administrator protection & approval workflow', () => {
  it('prevents an ADMIN from blocking or deleting themselves', () => {
    const result = canPerformDirectGlobalAction(admin, admin);
    expect(result.allowed).toBe(false);
    expect(result.requiresApproval).toBeUndefined();
  });

  it('requires approval when an ADMIN targets another ADMIN', () => {
    const result = canPerformDirectGlobalAction(admin, admin2);
    expect(result.allowed).toBe(false);
    expect(result.requiresApproval).toBe(true);
  });

  it('allows an ADMIN to directly block or delete non-ADMIN accounts', () => {
    expect(canPerformDirectGlobalAction(admin, owner).allowed).toBe(true);
    expect(canPerformDirectGlobalAction(admin, clerk).allowed).toBe(true);
    expect(canPerformDirectGlobalAction(admin, accountant).allowed).toBe(true);
  });

  it('allows only the target ADMIN to decide a pending request', () => {
    const pendingReq = { targetUserId: admin2.id, status: 'PENDING' as const };
    expect(canDecideAdminActionRequest(admin2, pendingReq)).toBe(true);
    expect(canDecideAdminActionRequest(admin, pendingReq)).toBe(false);
    expect(
      canDecideAdminActionRequest(admin2, { targetUserId: admin2.id, status: 'APPROVED' }),
    ).toBe(false);
  });
});
