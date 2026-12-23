import { prisma } from '../../config/database.js';
import type { Prisma } from '../../../generated/prisma/client.js';
import type { AuditOutcome } from '../../shared/types/auth.types.js';

export interface AuditEntryInput {
  actorUserId?: string | null;
  action: string;
  targetEntity: string;
  targetEntityId?: string | null;
  propertyId?: string | null;
  outcome: AuditOutcome;
  metadata?: Record<string, unknown>;
}

const SENSITIVE_KEYS = new Set([
  'password',
  'passwordHash',
  'token',
  'tokenHash',
  'secret',
  'cookie',
  'sessionId',
]);

function sanitizeMetadata(
  metadata?: Record<string, unknown>,
): Prisma.InputJsonValue | undefined {
  if (!metadata) return undefined;
  const cleaned: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(metadata)) {
    if (SENSITIVE_KEYS.has(key)) continue;
    cleaned[key] = value;
  }
  return cleaned as Prisma.InputJsonValue;
}

export async function recordAuditLog(
  input: AuditEntryInput,
  tx?: Prisma.TransactionClient,
): Promise<void> {
  const client = tx ?? prisma;
  await client.auditLog.create({
    data: {
      actorUserId: input.actorUserId ?? null,
      action: input.action,
      targetEntity: input.targetEntity,
      targetEntityId: input.targetEntityId ?? null,
      propertyId: input.propertyId ?? null,
      outcome: input.outcome,
      metadata: sanitizeMetadata(input.metadata),
    },
  });
}
