import type { Request, Response, NextFunction } from 'express';
import type { MembershipStatus, PropertyStatus, Role } from '../../shared/types/auth.types.js';
import * as propertiesService from './properties.service.js';

function param(req: Request, name: string): string {
  const raw = req.params[name];
  return Array.isArray(raw) ? raw[0] ?? '' : raw ?? '';
}

export async function createPropertyHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const property = await propertiesService.createProperty(req.user!, req.body);
    res.status(201).json({ data: property });
  } catch (err) {
    next(err);
  }
}

export async function listPropertiesHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await propertiesService.listProperties(req.user!, {
      page: Number(req.query['page'] ?? 1),
      limit: Number(req.query['limit'] ?? 20),
      search: req.query['search'] as string | undefined,
      status: req.query['status'] as PropertyStatus | undefined,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getPropertyHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const property = await propertiesService.getPropertyById(req.user!, param(req, 'propertyId'));
    res.json({ data: property });
  } catch (err) {
    next(err);
  }
}

export async function blockPropertyHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const property = await propertiesService.blockProperty(req.user!, param(req, 'propertyId'));
    res.json({ data: property });
  } catch (err) {
    next(err);
  }
}

export async function unblockPropertyHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const property = await propertiesService.unblockProperty(req.user!, param(req, 'propertyId'));
    res.json({ data: property });
  } catch (err) {
    next(err);
  }
}

export async function softDeletePropertyHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const property = await propertiesService.softDeleteProperty(req.user!, param(req, 'propertyId'));
    res.json({ data: property });
  } catch (err) {
    next(err);
  }
}

export async function createPropertyUserHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await propertiesService.createUserWithinProperty(
      req.user!,
      param(req, 'propertyId'),
      req.body,
    );
    res.status(201).json({ data: result });
  } catch (err) {
    next(err);
  }
}

export async function listPropertyUsersHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await propertiesService.listPropertyUsers(param(req, 'propertyId'), {
      page: Number(req.query['page'] ?? 1),
      limit: Number(req.query['limit'] ?? 20),
      role: req.query['role'] as Role | undefined,
      status: req.query['status'] as MembershipStatus | undefined,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getPropertyUserHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await propertiesService.getPropertyUser(
      param(req, 'propertyId'),
      param(req, 'userId'),
    );
    res.json({ data: result });
  } catch (err) {
    next(err);
  }
}

export async function blockPropertyUserHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await propertiesService.blockPropertyMembership(
      req.user!,
      param(req, 'propertyId'),
      param(req, 'userId'),
    );
    res.json({ data: result });
  } catch (err) {
    next(err);
  }
}

export async function unblockPropertyUserHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await propertiesService.unblockPropertyMembership(
      req.user!,
      param(req, 'propertyId'),
      param(req, 'userId'),
    );
    res.json({ data: result });
  } catch (err) {
    next(err);
  }
}

export async function softDeletePropertyUserHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await propertiesService.softDeletePropertyMembership(
      req.user!,
      param(req, 'propertyId'),
      param(req, 'userId'),
    );
    res.json({ data: result });
  } catch (err) {
    next(err);
  }
}

export async function assignUserHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await propertiesService.assignUserToProperty(
      req.user!,
      param(req, 'propertyId'),
      req.body.userId,
    );
    res.status(201).json({ data: result });
  } catch (err) {
    next(err);
  }
}
