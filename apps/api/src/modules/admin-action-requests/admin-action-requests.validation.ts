import { z } from 'zod';
import { paginationQuerySchema } from '../../shared/utils/pagination.js';

export const createAdminActionRequestSchema = z.object({
  targetUserId: z.string().min(1),
  action: z.enum(['BLOCK_USER', 'SOFT_DELETE_USER']),
  reason: z.string().max(500).optional(),
});

export const listAdminActionRequestsQuerySchema = paginationQuerySchema.extend({
  status: z.enum(['PENDING', 'APPROVED', 'REJECTED']).optional(),
});
