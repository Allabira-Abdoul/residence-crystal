import { z } from 'zod';
import type { PaginatedResponse, PaginationQuery } from '../types/auth.types.js';

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export function toPagination(query: { page: number; limit: number }): PaginationQuery {
  return {
    page: query.page,
    limit: query.limit,
    skip: (query.page - 1) * query.limit,
  };
}

export function buildPaginatedResponse<T>(
  data: T[],
  total: number,
  pagination: { page: number; limit: number },
): PaginatedResponse<T> {
  return {
    data,
    pagination: {
      page: pagination.page,
      limit: pagination.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / pagination.limit)),
    },
  };
}
