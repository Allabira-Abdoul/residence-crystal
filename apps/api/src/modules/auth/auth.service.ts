import { prisma } from '../../config/database.js';
import {
  BadRequestError,
  UnauthorizedError,
} from '../../shared/errors/app-error.js';
import { isAccountActive } from '../../shared/policies/access-policy.js';
import { hashToken, normalizeEmail } from '../../shared/utils/crypto.js';
import { hashPassword, verifyPassword } from '../../shared/utils/password.js';
import { invalidateUserSessions } from '../../shared/utils/session-store.js';
import { recordAuditLog } from '../audit-logs/audit-logs.service.js';

export async function loginWithCredentials(input: { email: string; password: string }) {
  const email = normalizeEmail(input.email);
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user || !isAccountActive(user)) {
    await recordAuditLog({
      actorUserId: user?.id ?? null,
      action: 'AUTH_LOGIN_FAILED',
      targetEntity: 'User',
      targetEntityId: user?.id ?? null,
      outcome: 'FAILURE',
      metadata: { reason: user ? 'account_inactive_or_deleted' : 'not_found' },
    });
    throw new UnauthorizedError('Invalid email or password');
  }

  const valid = await verifyPassword(user.passwordHash, input.password);
  if (!valid) {
    await recordAuditLog({
      actorUserId: user.id,
      action: 'AUTH_LOGIN_FAILED',
      targetEntity: 'User',
      targetEntityId: user.id,
      outcome: 'FAILURE',
      metadata: { reason: 'invalid_password' },
    });
    throw new UnauthorizedError('Invalid email or password');
  }

  await recordAuditLog({
    actorUserId: user.id,
    action: 'AUTH_LOGIN_SUCCESS',
    targetEntity: 'User',
    targetEntityId: user.id,
    outcome: 'SUCCESS',
  });

  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    phoneNumber: user.phoneNumber,
    role: user.role,
    status: user.status,
  };
}

export async function acceptInvitation(input: { token: string; password: string }) {
  const tokenHash = hashToken(input.token);
  const passwordHash = await hashPassword(input.password);
  const now = new Date();

  const updatedUser = await prisma.$transaction(async (tx) => {
    const invitation = await tx.invitationToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (
      !invitation ||
      invitation.usedAt !== null ||
      invitation.expiresAt <= now ||
      !isAccountActive(invitation.user)
    ) {
      throw new BadRequestError('Invitation token is invalid or expired');
    }

    await tx.invitationToken.update({
      where: { id: invitation.id },
      data: { usedAt: now },
    });

    const user = await tx.user.update({
      where: { id: invitation.userId },
      data: { passwordHash },
    });

    await recordAuditLog(
      {
        actorUserId: user.id,
        action: 'AUTH_INVITATION_ACCEPTED',
        targetEntity: 'User',
        targetEntityId: user.id,
        outcome: 'SUCCESS',
      },
      tx,
    );

    return user;
  });

  return {
    id: updatedUser.id,
    firstName: updatedUser.firstName,
    lastName: updatedUser.lastName,
    email: updatedUser.email,
    phoneNumber: updatedUser.phoneNumber,
    role: updatedUser.role,
    status: updatedUser.status,
  };
}

export async function changePassword(
  userId: string,
  input: { currentPassword: string; newPassword: string },
) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });
  if (!user || !isAccountActive(user)) {
    throw new UnauthorizedError('Account is inactive or deleted');
  }

  const valid = await verifyPassword(user.passwordHash, input.currentPassword);
  if (!valid) {
    throw new UnauthorizedError('Current password is incorrect');
  }

  const newHash = await hashPassword(input.newPassword);
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: newHash },
  });

  await recordAuditLog({
    actorUserId: user.id,
    action: 'AUTH_PASSWORD_CHANGED',
    targetEntity: 'User',
    targetEntityId: user.id,
    outcome: 'SUCCESS',
  });

  await invalidateUserSessions(user.id);
}
