import { z } from 'zod';
import { ROLES } from '../../shared/types/auth.types.js';
import { paginationQuerySchema } from '../../shared/utils/pagination.js';

export const createUserSchema = z.object({
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255),
  phoneNumber: z.string().trim().min(4).max(30).optional().nullable(),
  role: z.enum(ROLES),
  password: z.string().min(8).max(128).optional(),
});

export const updateUserSchema = z.object({
  firstName: z.string().trim().min(1).max(100).optional(),
  lastName: z.string().trim().min(1).max(100).optional(),
  phoneNumber: z.string().trim().min(4).max(30).optional().nullable(),
  role: z.enum(ROLES).optional(),
});

export const listUsersQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().max(100).optional(),
  role: z.enum(ROLES).optional(),
  status: z.enum(['ACTIVE', 'BLOCKED']).optional(),
  includeDeleted: z.coerce.boolean().optional().default(false),
});
