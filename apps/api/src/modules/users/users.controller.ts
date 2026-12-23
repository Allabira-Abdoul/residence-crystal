import type { Request, Response, NextFunction } from 'express';
import type { AccountStatus, Role } from '../../shared/types/auth.types.js';
import * as usersService from './users.service.js';

function param(req: Request, name: string): string {
  const raw = req.params[name];
  return Array.isArray(raw) ? raw[0] ?? '' : raw ?? '';
}

export async function createUserHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await usersService.createUserAccount(req.user!, req.body);
    res.status(201).json({ data: result });
  } catch (err) {
    next(err);
  }
}

export async function listUsersHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await usersService.listUsers({
      page: Number(req.query['page'] ?? 1),
      limit: Number(req.query['limit'] ?? 20),
      search: req.query['search'] as string | undefined,
      role: req.query['role'] as Role | undefined,
      status: req.query['status'] as AccountStatus | undefined,
      includeDeleted: req.query['includeDeleted'] === 'true',
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getUserHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await usersService.getUserById(param(req, 'userId'));
    res.json({ data: user });
  } catch (err) {
    next(err);
  }
}

export async function updateUserHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await usersService.updateUser(req.user!, param(req, 'userId'), req.body);
    res.json({ data: user });
  } catch (err) {
    next(err);
  }
}

export async function blockUserHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await usersService.blockUserGlobally(req.user!, param(req, 'userId'));
    res.json({ data: user });
  } catch (err) {
    next(err);
  }
}

export async function unblockUserHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await usersService.unblockUserGlobally(req.user!, param(req, 'userId'));
    res.json({ data: user });
  } catch (err) {
    next(err);
  }
}

export async function softDeleteUserHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await usersService.softDeleteUserGlobally(req.user!, param(req, 'userId'));
    res.json({ data: user });
  } catch (err) {
    next(err);
  }
}
