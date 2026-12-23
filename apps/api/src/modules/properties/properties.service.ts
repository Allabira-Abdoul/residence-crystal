import { prisma } from '../../config/database.js';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../../shared/errors/app-error.js';
import {
  canAssignRoleToProperty,
  canCreateRole,
} from '../../shared/policies/access-policy.js';
import type {
  AuthenticatedUser,
  MembershipStatus,
  PropertyStatus,
  Role,
} from '../../shared/types/auth.types.js';
import { generateOpaqueToken, hashToken, normalizeEmail } from '../../shared/utils/crypto.js';
import {
  toPropertyAssignmentDTO,
  toPropertySummaryDTO,
} from '../../shared/utils/dto.js';
import { buildPaginatedResponse, toPagination } from '../../shared/utils/pagination.js';
import { hashPassword } from '../../shared/utils/password.js';
import { recordAuditLog } from '../audit-logs/audit-logs.service.js';

const INVITATION_TTL_HOURS = 48;

export async function createProperty(
  actor: AuthenticatedUser,
  input: {
    name: string;
    address?: string | null;
    city?: string | null;
    country: string;
    timezone: string;
    currency: string;
  },
) {
  if (actor.role !== 'ADMIN') {
    throw new ForbiddenError('Only administrators can create properties');
  }

  const property = await prisma.$transaction(async (tx) => {
    const created = await tx.property.create({
      data: {
        name: input.name,
        address: input.address ?? null,
        city: input.city ?? null,
        country: input.country.toUpperCase(),
        timezone: input.timezone,
        currency: input.currency.toUpperCase(),
        status: 'ACTIVE',
      },
    });

    await recordAuditLog(
      {
        actorUserId: actor.id,
        action: 'PROPERTY_CREATED',
        targetEntity: 'Property',
        targetEntityId: created.id,
        propertyId: created.id,
        outcome: 'SUCCESS',
      },
      tx,
    );

    return created;
  });

  return toPropertySummaryDTO(property);
}

export async function listProperties(
  actor: AuthenticatedUser,
  query: { page: number; limit: number; search?: string; status?: PropertyStatus },
) {
  const pagination = toPagination(query);
  const where = {
    deletedAt: null,
    ...(query.status ? { status: query.status } : {}),
    ...(query.search ? { name: { contains: query.search, mode: 'insensitive' as const } } : {}),
    ...(actor.role === 'ADMIN'
      ? {}
      : {
          memberships: {
            some: {
              userId: actor.id,
              status: 'ACTIVE' as const,
              deletedAt: null,
            },
          },
        }),
  };

  const [rows, total] = await Promise.all([
    prisma.property.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: pagination.skip,
      take: pagination.limit,
    }),
    prisma.property.count({ where }),
  ]);

  return buildPaginatedResponse(rows.map(toPropertySummaryDTO), total, pagination);
}

export async function getPropertyById(actor: AuthenticatedUser, propertyId: string) {
  const property = await prisma.property.findUnique({
    where: { id: propertyId },
    include: {
      memberships: {
        where: { deletedAt: null },
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              phoneNumber: true,
              role: true,
              status: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!property || property.deletedAt !== null) {
    throw new NotFoundError('Property not found');
  }

  // Non-admin users must hold an active membership on an active property
  if (actor.role !== 'ADMIN') {
    const activeMembership = property.memberships.find(
      (m) => m.userId === actor.id && m.status === 'ACTIVE' && m.deletedAt === null,
    );
    if (property.status !== 'ACTIVE' || !activeMembership) {
      throw new ForbiddenError('Active membership required to access this property');
    }
  }

  // Restricted property-information policy for ADMIN: summary + assigned users only
  return {
    ...toPropertySummaryDTO(property),
    assignments: property.memberships.map(toPropertyAssignmentDTO),
  };
}

export async function blockProperty(actor: AuthenticatedUser, propertyId: string) {
  if (actor.role !== 'ADMIN') {
    throw new ForbiddenError('Only administrators can block properties');
  }
  const property = await prisma.property.findUnique({ where: { id: propertyId } });
  if (!property || property.deletedAt !== null) {
    throw new NotFoundError('Property not found');
  }

  const updated = await prisma.$transaction(async (tx) => {
    const row = await tx.property.update({
      where: { id: property.id },
      data: { status: 'BLOCKED' },
    });

    await recordAuditLog(
      {
        actorUserId: actor.id,
        action: 'PROPERTY_BLOCKED',
        targetEntity: 'Property',
        targetEntityId: row.id,
        propertyId: row.id,
        outcome: 'SUCCESS',
      },
      tx,
    );

    return row;
  });

  return toPropertySummaryDTO(updated);
}

export async function unblockProperty(actor: AuthenticatedUser, propertyId: string) {
  if (actor.role !== 'ADMIN') {
    throw new ForbiddenError('Only administrators can unblock properties');
  }
  const property = await prisma.property.findUnique({ where: { id: propertyId } });
  if (!property || property.deletedAt !== null) {
    throw new NotFoundError('Property not found');
  }

  const updated = await prisma.$transaction(async (tx) => {
    const row = await tx.property.update({
      where: { id: property.id },
      data: { status: 'ACTIVE' },
    });

    await recordAuditLog(
      {
        actorUserId: actor.id,
        action: 'PROPERTY_UNBLOCKED',
        targetEntity: 'Property',
        targetEntityId: row.id,
        propertyId: row.id,
        outcome: 'SUCCESS',
      },
      tx,
    );

    return row;
  });

  return toPropertySummaryDTO(updated);
}

export async function softDeleteProperty(actor: AuthenticatedUser, propertyId: string) {
  if (actor.role !== 'ADMIN') {
    throw new ForbiddenError('Only administrators can soft-delete properties');
  }
  const property = await prisma.property.findUnique({ where: { id: propertyId } });
  if (!property || property.deletedAt !== null) {
    throw new NotFoundError('Property not found');
  }

  const now = new Date();
  const updated = await prisma.$transaction(async (tx) => {
    const row = await tx.property.update({
      where: { id: property.id },
      data: { status: 'BLOCKED', deletedAt: now },
    });

    await recordAuditLog(
      {
        actorUserId: actor.id,
        action: 'PROPERTY_SOFT_DELETED',
        targetEntity: 'Property',
        targetEntityId: row.id,
        propertyId: row.id,
        outcome: 'SUCCESS',
      },
      tx,
    );

    return row;
  });

  return toPropertySummaryDTO(updated);
}

export async function assignUserToProperty(
  actor: AuthenticatedUser,
  propertyId: string,
  targetUserId: string,
) {
  const [property, targetUser] = await Promise.all([
    prisma.property.findUnique({ where: { id: propertyId } }),
    prisma.user.findUnique({ where: { id: targetUserId } }),
  ]);

  if (!property || property.deletedAt !== null) {
    throw new NotFoundError('Property not found');
  }
  if (!targetUser || targetUser.deletedAt !== null) {
    throw new NotFoundError('User not found');
  }
  if (!canAssignRoleToProperty(actor.role, targetUser.role)) {
    throw new ForbiddenError('You are not authorized to assign a user with this role');
  }

  const existing = await prisma.propertyMembership.findUnique({
    where: {
      userId_propertyId: {
        userId: targetUser.id,
        propertyId: property.id,
      },
    },
  });

  if (existing && existing.deletedAt === null) {
    throw new ConflictError('User is already assigned to this property');
  }

  const membership = await prisma.$transaction(async (tx) => {
    const row = existing
      ? await tx.propertyMembership.update({
          where: { id: existing.id },
          data: { status: 'ACTIVE', deletedAt: null },
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                phoneNumber: true,
                role: true,
                status: true,
              },
            },
          },
        })
      : await tx.propertyMembership.create({
          data: {
            userId: targetUser.id,
            propertyId: property.id,
            status: 'ACTIVE',
          },
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                phoneNumber: true,
                role: true,
                status: true,
              },
            },
          },
        });

    await recordAuditLog(
      {
        actorUserId: actor.id,
        action: 'PROPERTY_USER_ASSIGNED',
        targetEntity: 'PropertyMembership',
        targetEntityId: row.id,
        propertyId: property.id,
        outcome: 'SUCCESS',
        metadata: { assignedUserId: targetUser.id, assignedUserRole: targetUser.role },
      },
      tx,
    );

    return row;
  });

  return toPropertyAssignmentDTO(membership);
}

export async function createUserWithinProperty(
  actor: AuthenticatedUser,
  propertyId: string,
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

  const property = await prisma.property.findUnique({ where: { id: propertyId } });
  if (!property || property.deletedAt !== null) {
    throw new NotFoundError('Property not found');
  }

  const email = normalizeEmail(input.email);
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    // Generic message to avoid leaking whether the email belongs to another account
    throw new ConflictError('Unable to create user with the provided details');
  }

  const rawPassword = input.password ?? generateOpaqueToken(32);
  const passwordHash = await hashPassword(rawPassword);

  let invitationToken: string | undefined;
  const membership = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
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
      await tx.invitationToken.create({
        data: {
          userId: user.id,
          tokenHash: hashToken(invitationToken),
          expiresAt: new Date(Date.now() + INVITATION_TTL_HOURS * 60 * 60 * 1000),
        },
      });
    }

    const createdMembership = await tx.propertyMembership.create({
      data: {
        userId: user.id,
        propertyId: property.id,
        status: 'ACTIVE',
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phoneNumber: true,
            role: true,
            status: true,
          },
        },
      },
    });

    await recordAuditLog(
      {
        actorUserId: actor.id,
        action: 'PROPERTY_USER_CREATED',
        targetEntity: 'PropertyMembership',
        targetEntityId: createdMembership.id,
        propertyId: property.id,
        outcome: 'SUCCESS',
        metadata: { userId: user.id, role: user.role, invited: !input.password },
      },
      tx,
    );

    return createdMembership;
  });

  const exposeInvitation = process.env.NODE_ENV !== 'production' && invitationToken !== undefined;
  return {
    assignment: toPropertyAssignmentDTO(membership),
    ...(exposeInvitation ? { invitationToken } : {}),
  };
}

export async function listPropertyUsers(
  propertyId: string,
  query: { page: number; limit: number; role?: Role; status?: MembershipStatus },
) {
  const pagination = toPagination(query);
  const where = {
    propertyId,
    deletedAt: null,
    ...(query.status ? { status: query.status } : {}),
    user: {
      deletedAt: null,
      ...(query.role ? { role: query.role } : {}),
    },
  };

  const [rows, total] = await Promise.all([
    prisma.propertyMembership.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phoneNumber: true,
            role: true,
            status: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip: pagination.skip,
      take: pagination.limit,
    }),
    prisma.propertyMembership.count({ where }),
  ]);

  return buildPaginatedResponse(rows.map(toPropertyAssignmentDTO), total, pagination);
}

export async function getPropertyUser(propertyId: string, userId: string) {
  const membership = await prisma.propertyMembership.findUnique({
    where: { userId_propertyId: { userId, propertyId } },
    include: {
      user: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phoneNumber: true,
          role: true,
          status: true,
          deletedAt: true,
        },
      },
    },
  });

  if (!membership || membership.deletedAt !== null || membership.user.deletedAt !== null) {
    throw new NotFoundError('User assignment not found for this property');
  }

  return toPropertyAssignmentDTO(membership);
}

export async function blockPropertyMembership(
  actor: AuthenticatedUser,
  propertyId: string,
  userId: string,
) {
  const membership = await prisma.propertyMembership.findUnique({
    where: { userId_propertyId: { userId, propertyId } },
    include: {
      user: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phoneNumber: true,
          role: true,
          status: true,
        },
      },
    },
  });

  if (!membership || membership.deletedAt !== null) {
    throw new NotFoundError('User assignment not found for this property');
  }
  if (actor.role === 'OWNER' && !canAssignRoleToProperty(actor.role, membership.user.role)) {
    throw new ForbiddenError('Owners cannot block this user role');
  }
  if (membership.status === 'BLOCKED') {
    throw new BadRequestError('Property membership is already blocked');
  }

  const updated = await prisma.$transaction(async (tx) => {
    const row = await tx.propertyMembership.update({
      where: { id: membership.id },
      data: { status: 'BLOCKED' },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phoneNumber: true,
            role: true,
            status: true,
          },
        },
      },
    });

    await recordAuditLog(
      {
        actorUserId: actor.id,
        action: 'PROPERTY_MEMBERSHIP_BLOCKED',
        targetEntity: 'PropertyMembership',
        targetEntityId: row.id,
        propertyId,
        outcome: 'SUCCESS',
        metadata: { userId },
      },
      tx,
    );

    return row;
  });

  return toPropertyAssignmentDTO(updated);
}

export async function unblockPropertyMembership(
  actor: AuthenticatedUser,
  propertyId: string,
  userId: string,
) {
  const membership = await prisma.propertyMembership.findUnique({
    where: { userId_propertyId: { userId, propertyId } },
    include: {
      user: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phoneNumber: true,
          role: true,
          status: true,
        },
      },
    },
  });

  if (!membership || membership.deletedAt !== null) {
    throw new NotFoundError('User assignment not found for this property');
  }
  if (actor.role === 'OWNER' && !canAssignRoleToProperty(actor.role, membership.user.role)) {
    throw new ForbiddenError('Owners cannot unblock this user role');
  }

  const updated = await prisma.$transaction(async (tx) => {
    const row = await tx.propertyMembership.update({
      where: { id: membership.id },
      data: { status: 'ACTIVE' },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phoneNumber: true,
            role: true,
            status: true,
          },
        },
      },
    });

    await recordAuditLog(
      {
        actorUserId: actor.id,
        action: 'PROPERTY_MEMBERSHIP_UNBLOCKED',
        targetEntity: 'PropertyMembership',
        targetEntityId: row.id,
        propertyId,
        outcome: 'SUCCESS',
        metadata: { userId },
      },
      tx,
    );

    return row;
  });

  return toPropertyAssignmentDTO(updated);
}

export async function softDeletePropertyMembership(
  actor: AuthenticatedUser,
  propertyId: string,
  userId: string,
) {
  const membership = await prisma.propertyMembership.findUnique({
    where: { userId_propertyId: { userId, propertyId } },
    include: {
      user: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phoneNumber: true,
          role: true,
          status: true,
        },
      },
    },
  });

  if (!membership || membership.deletedAt !== null) {
    throw new NotFoundError('User assignment not found for this property');
  }
  if (actor.role === 'OWNER' && !canAssignRoleToProperty(actor.role, membership.user.role)) {
    throw new ForbiddenError('Owners cannot remove this user role');
  }

  const now = new Date();
  const updated = await prisma.$transaction(async (tx) => {
    const row = await tx.propertyMembership.update({
      where: { id: membership.id },
      data: { status: 'BLOCKED', deletedAt: now },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phoneNumber: true,
            role: true,
            status: true,
          },
        },
      },
    });

    await recordAuditLog(
      {
        actorUserId: actor.id,
        action: 'PROPERTY_MEMBERSHIP_SOFT_DELETED',
        targetEntity: 'PropertyMembership',
        targetEntityId: row.id,
        propertyId,
        outcome: 'SUCCESS',
        metadata: { userId },
      },
      tx,
    );

    return row;
  });

  return toPropertyAssignmentDTO(updated);
}
