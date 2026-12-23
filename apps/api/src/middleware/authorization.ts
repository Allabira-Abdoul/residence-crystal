import type { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/database.js';
import {
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
} from '../shared/errors/app-error.js';
import {
  canAccessPropertyMembership,
  canAccessPropertyOperations,
  canModifyPropertyAccounting,
  canReadPropertyAccounting,
} from '../shared/policies/access-policy.js';
import type { Role } from '../shared/types/auth.types.js';

export function authorize(...allowedRoles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new UnauthorizedError());
      return;
    }
    if (!allowedRoles.includes(req.user.role)) {
      next(new ForbiddenError('Insufficient role permissions'));
      return;
    }
    next();
  };
}

export const authorizeAdmin = authorize('ADMIN');

function getPropertyIdParam(req: Request): string {
  const raw = req.params['propertyId'];
  return Array.isArray(raw) ? raw[0] ?? '' : raw ?? '';
}

async function loadPropertyAndMembership(req: Request) {
  if (!req.user) {
    throw new UnauthorizedError();
  }
  const propertyId = getPropertyIdParam(req);
  if (!propertyId) {
    throw new NotFoundError('Property not found');
  }

  const [property, membership] = await Promise.all([
    prisma.property.findUnique({
      where: { id: propertyId },
      select: { id: true, status: true, deletedAt: true },
    }),
    prisma.propertyMembership.findUnique({
      where: {
        userId_propertyId: {
          userId: req.user.id,
          propertyId,
        },
      },
      select: { id: true, userId: true, propertyId: true, status: true, deletedAt: true },
    }),
  ]);

  if (!property || property.deletedAt !== null) {
    throw new NotFoundError('Property not found');
  }

  return {
    actor: { ...req.user, deletedAt: null },
    property,
    membership,
  };
}

export function authorizePropertyAccess(options?: {
  allowAdmin?: boolean;
  allowedRoles?: Role[];
}) {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      const { actor, property, membership } = await loadPropertyAndMembership(req);

      if (options?.allowAdmin && actor.role === 'ADMIN') {
        next();
        return;
      }

      if (options?.allowedRoles && !options.allowedRoles.includes(actor.role)) {
        throw new ForbiddenError('Insufficient permissions for this property');
      }

      if (!canAccessPropertyMembership(actor, property, membership)) {
        throw new ForbiddenError('Active property membership required');
      }

      req.propertyMembership = {
        id: membership!.id,
        userId: membership!.userId,
        propertyId: membership!.propertyId,
        status: membership!.status,
      };
      next();
    } catch (err) {
      next(err);
    }
  };
}

export async function authorizePropertyOwnerOrAdmin(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { actor, property, membership } = await loadPropertyAndMembership(req);
    if (actor.role === 'ADMIN') {
      next();
      return;
    }
    if (actor.role !== 'OWNER' || !canAccessPropertyMembership(actor, property, membership)) {
      throw new ForbiddenError('Property owner or administrator permission required');
    }
    req.propertyMembership = {
      id: membership!.id,
      userId: membership!.userId,
      propertyId: membership!.propertyId,
      status: membership!.status,
    };
    next();
  } catch (err) {
    next(err);
  }
}

export async function authorizePropertyOperations(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { actor, property, membership } = await loadPropertyAndMembership(req);
    if (!canAccessPropertyOperations(actor, property, membership)) {
      throw new ForbiddenError('Property operational access required');
    }
    req.propertyMembership = {
      id: membership!.id,
      userId: membership!.userId,
      propertyId: membership!.propertyId,
      status: membership!.status,
    };
    next();
  } catch (err) {
    next(err);
  }
}

export async function authorizeAccountingRead(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { actor, property, membership } = await loadPropertyAndMembership(req);
    if (!canReadPropertyAccounting(actor, property, membership)) {
      throw new ForbiddenError('Property accounting read access required');
    }
    req.propertyMembership = {
      id: membership!.id,
      userId: membership!.userId,
      propertyId: membership!.propertyId,
      status: membership!.status,
    };
    next();
  } catch (err) {
    next(err);
  }
}

export async function authorizeAccountingWrite(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { actor, property, membership } = await loadPropertyAndMembership(req);
    if (!canModifyPropertyAccounting(actor, property, membership)) {
      throw new ForbiddenError('Property accounting write access denied');
    }
    req.propertyMembership = {
      id: membership!.id,
      userId: membership!.userId,
      propertyId: membership!.propertyId,
      status: membership!.status,
    };
    next();
  } catch (err) {
    next(err);
  }
}
