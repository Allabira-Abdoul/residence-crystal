import type { Request, Response, NextFunction } from 'express';
import * as service from './admin-action-requests.service.js';

function param(req: Request, name: string): string {
  const raw = req.params[name];
  return Array.isArray(raw) ? raw[0] ?? '' : raw ?? '';
}

export async function createHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await service.createAdminActionRequest(req.user!, req.body);
    res.status(201).json({ data: result });
  } catch (err) {
    next(err);
  }
}

export async function listHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const query = {
      page: Number(req.query['page'] ?? 1),
      limit: Number(req.query['limit'] ?? 20),
      status: req.query['status'] as 'PENDING' | 'APPROVED' | 'REJECTED' | undefined,
    };
    const result = await service.listAdminActionRequests(req.user!, query);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await service.getAdminActionRequestById(req.user!, param(req, 'requestId'));
    res.json({ data: result });
  } catch (err) {
    next(err);
  }
}

export async function approveHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await service.approveAdminActionRequest(req.user!, param(req, 'requestId'));
    res.json({ data: result });
  } catch (err) {
    next(err);
  }
}

export async function rejectHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await service.rejectAdminActionRequest(req.user!, param(req, 'requestId'));
    res.json({ data: result });
  } catch (err) {
    next(err);
  }
}
