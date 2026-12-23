import { prisma } from '../../config/database.js';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../../shared/errors/app-error.js';
import {
  canCreateRole,
  canPerformDirectGlobalAction,
} from '../../shared/policies/access-policy.js';
import type { AccountStatus, AuthenticatedUser, Role } from '../../shared/types/auth.types.js';
import { generateOpaqueToken, hashToken, normalizeEmail } from '../../shared/utils/crypto.js';
import { toUserDTO } from '../../shared/utils/dto.js';
import { buildPaginatedResponse, toPagination } from '../../shared/utils/pagination.js';
import { hashPassword } from '../../shared/utils/password.js';
import { invalidateUserSessions } from '../../shared/utils/session-store.js';
import { recordAuditLog } from '../audit-logs/audit-logs.service.js';

const INVITATION_TTL_HOURS = 48;

export async function createUserAccount(
  actor: AuthenticatedUser,
  input: {
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber?: string | null;
    role: Role;
    password?: string;
  },
) {
  if (!canCreateRole(actor.role, input.role)) {
    throw new ForbiddenError('You are not authorized to create a user with this role');
  }

  const email = normalizeEmail(input.email);
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new ConflictError('A user with this email already exists');
  }

  // If no password is supplied, generate a random placeholder hash and create an expiring invitation token
  const rawPassword = input.password ?? generateOpaqueToken(32);
  const passwordHash = await hashPassword(rawPassword);

  let invitationToken: string | undefined;
  const user = await prisma.$transaction(async (tx) => {
    const created = await tx.user.create({
      data: {
        firstName: input.firstName,
        lastName: input.lastName,
        email,
        phoneNumber: input.phoneNumber ?? null,
        passwordHash,
        role: input.role,
        status: 'ACTIVE',
      },
    });

    if (!input.password) {
      invitationToken = generateOpaqueToken(32);
      const tokenHash = hashToken(invitationToken);
      const expiresAt = new Date(Date.now() + INVITATION_TTL_HOURS * 60 * 60 * 1000);
      await tx.invitationToken.create({
        data: {
          userId: created.id,
          tokenHash,
          expiresAt,
        },
      });
    }

    await recordAuditLog(
      {
        actorUserId: actor.id,
        action: 'USER_CREATED',
        targetEntity: 'User',
        targetEntityId: created.id,
        outcome: 'SUCCESS',
        metadata: { role: created.role, invited: !input.password },
      },
      tx,
    );

    return created;
  });

  // Never expose invitation tokens in production responses
  const exposeInvitation = process.env.NODE_ENV !== 'production' && invitationToken !== undefined;
  return {
    user: toUserDTO(user),
    ...(exposeInvitation ? { invitationToken } : {}),
  };
}

export async function listUsers(query: {
  page: number;
  limit: number;
  search?: string;
  role?: Role;
  status?: AccountStatus;
  includeDeleted?: boolean;
}) {
  const pagination = toPagination(query);
  const where = {
    ...(query.includeDeleted ? {} : { deletedAt: null }),
    ...(query.role ? { role: query.role } : {}),
    ...(query.status ? { status: query.status } : {}),
    ...(query.search
      ? {
          OR: [
            { firstName: { contains: query.search, mode: 'insensitive' as const } },
            { lastName: { contains: query.search, mode: 'insensitive' as const } },
            { email: { contains: query.search, mode: 'insensitive' as const } },
          ],
        }
      : {}),
  };

  const [rows, total] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: pagination.skip,
      take: pagination.limit,
    }),
    prisma.user.count({ where }),
  ]);

  return buildPaginatedResponse(rows.map(toUserDTO), total, pagination);
}

export async function getUserById(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });
  if (!user || user.deletedAt !== null) {
    throw new NotFoundError('User not found');
  }
  return toUserDTO(user);
}

export async function updateUser(
  actor: AuthenticatedUser,
  userId: string,
  input: {
    firstName?: string;
    lastName?: string;
    phoneNumber?: string | null;
    role?: Role;
  },
) {
  const target = await prisma.user.findUnique({ where: { id: userId } });
  if (!target || target.deletedAt !== null) {
    throw new NotFoundError('User not found');
  }

  if (input.role && input.role !== target.role) {
    if (actor.id === target.id) {
      throw new ForbiddenError('Users cannot change their own role');
    }
    if (target.role === 'ADMIN') {
      const activeAdmins = await prisma.user.count({
        where: { role: 'ADMIN', status: 'ACTIVE', deletedAt: null },
      });
      if (activeAdmins <= 1) {
        throw new ConflictError('Platform must retain at least one active administrator');
      }
    }
  }

  const updated = await prisma.$transaction(async (tx) => {
    const row = await tx.user.update({
      where: { id: target.id },
      data: {
        ...(input.firstName !== undefined ? { firstName: input.firstName } : {}),
        ...(input.lastName !== undefined ? { lastName: input.lastName } : {}),
        ...(input.phoneNumber !== undefined ? { phoneNumber: input.phoneNumber } : {}),
        ...(input.role !== undefined ? { role: input.role } : {}),
      },
    });

    await recordAuditLog(
      {
        actorUserId: actor.id,
        action: input.role && input.role !== target.role ? 'USER_ROLE_CHANGED' : 'USER_UPDATED',
        targetEntity: 'User',
        targetEntityId: row.id,
        outcome: 'SUCCESS',
        metadata:
          input.role && input.role !== target.role
            ? { previousRole: target.role, newRole: input.role }
            : undefined,
      },
      tx,
    );

    return row;
  });

  return toUserDTO(updated);
}

export async function blockUserGlobally(actor: AuthenticatedUser, userId: string) {
  const target = await prisma.user.findUnique({ where: { id: userId } });
  if (!target || target.deletedAt !== null) {
    throw new NotFoundError('User not found');
  }

  const check = canPerformDirectGlobalAction(
    { ...actor, deletedAt: null },
    { id: target.id, role: target.role, status: target.status, deletedAt: target.deletedAt },
  );
  if (!check.allowed) {
    if (check.requiresApproval) {
      throw new ConflictError(check.reason ?? 'Approval request required');
    }
    throw new ForbiddenError(check.reason ?? 'Action denied');
  }

  if (target.status === 'BLOCKED') {
    throw new BadRequestError('User account is already blocked');
  }

  const updated = await prisma.$transaction(async (tx) => {
    const row = await tx.user.update({
      where: { id: target.id },
      data: { status: 'BLOCKED' },
    });

    await recordAuditLog(
      {
        actorUserId: actor.id,
        action: 'USER_BLOCKED',
        targetEntity: 'User',
        targetEntityId: row.id,
        outcome: 'SUCCESS',
      },
      tx,
    );

    return row;
  });

  await invalidateUserSessions(target.id);
  return toUserDTO(updated);
}

export async function unblockUserGlobally(actor: AuthenticatedUser, userId: string) {
  const target = await prisma.user.findUnique({ where: { id: userId } });
  if (!target || target.deletedAt !== null) {
    throw new NotFoundError('User not found');
  }

  if (actor.role !== 'ADMIN') {
    throw new ForbiddenError('Only administrators can unblock global accounts');
  }

  const updated = await prisma.$transaction(async (tx) => {
    const row = await tx.user.update({
      where: { id: target.id },
      data: { status: 'ACTIVE' },
    });

    await recordAuditLog(
      {
        actorUserId: actor.id,
        action: 'USER_UNBLOCKED',
        targetEntity: 'User',
        targetEntityId: row.id,
        outcome: 'SUCCESS',
      },
      tx,
    );

    return row;
  });

  return toUserDTO(updated);
}

export async function softDeleteUserGlobally(actor: AuthenticatedUser, userId: string) {
  const target = await prisma.user.findUnique({ where: { id: userId } });
  if (!target || target.deletedAt !== null) {
    throw new NotFoundError('User not found');
  }

  const check = canPerformDirectGlobalAction(
    { ...actor, deletedAt: null },
    { id: target.id, role: target.role, status: target.status, deletedAt: target.deletedAt },
  );
  if (!check.allowed) {
    if (check.requiresApproval) {
      throw new ConflictError(check.reason ?? 'Approval request required');
    }
    throw new ForbiddenError(check.reason ?? 'Action denied');
  }

  const now = new Date();
  const updated = await prisma.$transaction(async (tx) => {
    const row = await tx.user.update({
      where: { id: target.id },
      data: { status: 'BLOCKED', deletedAt: now },
    });

    await recordAuditLog(
      {
        actorUserId: actor.id,
        action: 'USER_SOFT_DELETED',
        targetEntity: 'User',
        targetEntityId: row.id,
        outcome: 'SUCCESS',
      },
      tx,
    );

    return row;
  });

  await invalidateUserSessions(target.id);
  return toUserDTO(updated);
}
