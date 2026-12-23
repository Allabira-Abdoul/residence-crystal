import { z } from 'zod';
import { ROLES } from '../../shared/types/auth.types.js';
import { paginationQuerySchema } from '../../shared/utils/pagination.js';

export const createPropertySchema = z.object({
  name: z.string().trim().min(1).max(150),
  address: z.string().trim().max(255).optional().nullable(),
  city: z.string().trim().max(100).optional().nullable(),
  country: z.string().trim().min(2).max(2).default('CM'),
  timezone: z.string().trim().min(1).max(64).default('Africa/Douala'),
  currency: z.string().trim().min(3).max(3).default('XAF'),
});

export const listPropertiesQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().max(100).optional(),
  status: z.enum(['ACTIVE', 'BLOCKED']).optional(),
});

export const createPropertyUserSchema = z.object({
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255),
  phoneNumber: z.string().trim().min(4).max(30).optional().nullable(),
  role: z.enum(ROLES),
  password: z.string().min(8).max(128).optional(),
});

export const assignUserSchema = z.object({
  userId: z.string().min(1),
});

export const listPropertyUsersQuerySchema = paginationQuerySchema.extend({
  role: z.enum(ROLES).optional(),
  status: z.enum(['ACTIVE', 'BLOCKED']).optional(),
});
