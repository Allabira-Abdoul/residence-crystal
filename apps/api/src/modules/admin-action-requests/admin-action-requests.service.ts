import { prisma } from '../../config/database.js';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../../shared/errors/app-error.js';
import { canDecideAdminActionRequest } from '../../shared/policies/access-policy.js';
import type { AdminActionType, AuthenticatedUser } from '../../shared/types/auth.types.js';
import { toAdminActionRequestDTO } from '../../shared/utils/dto.js';
import { buildPaginatedResponse, toPagination } from '../../shared/utils/pagination.js';
import { invalidateUserSessions } from '../../shared/utils/session-store.js';
import { recordAuditLog } from '../audit-logs/audit-logs.service.js';

export async function createAdminActionRequest(
  actor: AuthenticatedUser,
  input: { targetUserId: string; action: AdminActionType; reason?: string },
) {
  if (actor.role !== 'ADMIN') {
    throw new ForbiddenError('Only administrators can create administrative action requests');
  }
  if (actor.id === input.targetUserId) {
    throw new BadRequestError('Administrators cannot request to block or delete their own account');
  }

  const target = await prisma.user.findUnique({
    where: { id: input.targetUserId },
    select: { id: true, role: true, status: true, deletedAt: true },
  });

  if (!target || target.deletedAt !== null) {
    throw new NotFoundError('Target administrator not found');
  }
  if (target.role !== 'ADMIN') {
    throw new BadRequestError(
      'Approval requests are only required for actions targeting administrator accounts',
    );
  }

  const existingPending = await prisma.administrativeActionRequest.findFirst({
    where: {
      targetUserId: target.id,
      action: input.action,
      status: 'PENDING',
    },
  });
  if (existingPending) {
    throw new ConflictError('A pending request for this action and administrator already exists');
  }

  const request = await prisma.administrativeActionRequest.create({
    data: {
      requestedByUserId: actor.id,
      targetUserId: target.id,
      action: input.action,
      reason: input.reason ?? null,
    },
  });

  await recordAuditLog({
    actorUserId: actor.id,
    action: 'ADMIN_ACTION_REQUEST_CREATED',
    targetEntity: 'AdministrativeActionRequest',
    targetEntityId: request.id,
    outcome: 'SUCCESS',
    metadata: { targetUserId: target.id, requestedAction: input.action },
  });

  return toAdminActionRequestDTO(request);
}

export async function listAdminActionRequests(
  actor: AuthenticatedUser,
  query: { page: number; limit: number; status?: 'PENDING' | 'APPROVED' | 'REJECTED' },
) {
  if (actor.role !== 'ADMIN') {
    throw new ForbiddenError('Administrator permission required');
  }
  const pagination = toPagination(query);
  const where = {
    ...(query.status ? { status: query.status } : {}),
  };

  const [rows, total] = await Promise.all([
    prisma.administrativeActionRequest.findMany({
      where,
      orderBy: { requestedAt: 'desc' },
      skip: pagination.skip,
      take: pagination.limit,
    }),
    prisma.administrativeActionRequest.count({ where }),
  ]);

  return buildPaginatedResponse(rows.map(toAdminActionRequestDTO), total, pagination);
}

export async function getAdminActionRequestById(actor: AuthenticatedUser, requestId: string) {
  if (actor.role !== 'ADMIN') {
    throw new ForbiddenError('Administrator permission required');
  }
  const request = await prisma.administrativeActionRequest.findUnique({
    where: { id: requestId },
  });
  if (!request) {
    throw new NotFoundError('Administrative action request not found');
  }
  return toAdminActionRequestDTO(request);
}

export async function approveAdminActionRequest(actor: AuthenticatedUser, requestId: string) {
  const result = await prisma.$transaction(async (tx) => {
    const request = await tx.administrativeActionRequest.findUnique({
      where: { id: requestId },
    });
    if (!request) {
      throw new NotFoundError('Administrative action request not found');
    }

    if (
      !canDecideAdminActionRequest(
        { ...actor, deletedAt: null },
        { targetUserId: request.targetUserId, status: request.status },
      )
    ) {
      await recordAuditLog(
        {
          actorUserId: actor.id,
          action: 'ADMIN_ACTION_REQUEST_APPROVE_DENIED',
          targetEntity: 'AdministrativeActionRequest',
          targetEntityId: request.id,
          outcome: 'DENIED',
          metadata: { targetUserId: request.targetUserId },
        },
        tx,
      );
      throw new ForbiddenError('Only the target administrator can approve this pending request');
    }

    const activeAdminCount = await tx.user.count({
      where: {
        role: 'ADMIN',
        status: 'ACTIVE',
        deletedAt: null,
      },
    });
    if (activeAdminCount <= 1) {
      throw new ConflictError('Cannot execute action: platform must retain at least one active administrator');
    }

    const now = new Date();
    const updatedRequest = await tx.administrativeActionRequest.update({
      where: { id: request.id },
      data: {
        status: 'APPROVED',
        decidedAt: now,
        decidedByUserId: actor.id,
      },
    });

    if (request.action === 'BLOCK_USER') {
      await tx.user.update({
        where: { id: request.targetUserId },
        data: { status: 'BLOCKED' },
      });
    } else if (request.action === 'SOFT_DELETE_USER') {
      await tx.user.update({
        where: { id: request.targetUserId },
        data: { status: 'BLOCKED', deletedAt: now },
      });
    }

    await recordAuditLog(
      {
        actorUserId: actor.id,
        action: `ADMIN_ACTION_REQUEST_APPROVED_${request.action}`,
        targetEntity: 'AdministrativeActionRequest',
        targetEntityId: request.id,
        outcome: 'SUCCESS',
        metadata: { targetUserId: request.targetUserId, requestedByUserId: request.requestedByUserId },
      },
      tx,
    );

    return updatedRequest;
  });

  await invalidateUserSessions(result.targetUserId);
  return toAdminActionRequestDTO(result);
}

export async function rejectAdminActionRequest(actor: AuthenticatedUser, requestId: string) {
  const result = await prisma.$transaction(async (tx) => {
    const request = await tx.administrativeActionRequest.findUnique({
      where: { id: requestId },
    });
    if (!request) {
      throw new NotFoundError('Administrative action request not found');
    }

    if (
      !canDecideAdminActionRequest(
        { ...actor, deletedAt: null },
        { targetUserId: request.targetUserId, status: request.status },
      )
    ) {
      throw new ForbiddenError('Only the target administrator can reject this pending request');
    }

    const updatedRequest = await tx.administrativeActionRequest.update({
      where: { id: request.id },
      data: {
        status: 'REJECTED',
        decidedAt: new Date(),
        decidedByUserId: actor.id,
      },
    });

    await recordAuditLog(
      {
        actorUserId: actor.id,
        action: 'ADMIN_ACTION_REQUEST_REJECTED',
        targetEntity: 'AdministrativeActionRequest',
        targetEntityId: request.id,
        outcome: 'SUCCESS',
        metadata: { targetUserId: request.targetUserId, action: request.action },
      },
      tx,
    );

    return updatedRequest;
  });

  return toAdminActionRequestDTO(result);
}
