import type { Request, Response, NextFunction } from 'express';

export function authorize(..._roles: string[]) {
  return (_req: Request, _res: Response, next: NextFunction): void => {
    // TODO: Implement role-based authorization
    next();
  };
}
