import type { Request, Response, NextFunction } from 'express';
import { generateOpaqueToken } from '../../shared/utils/crypto.js';
import * as authService from './auth.service.js';

export async function loginHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await authService.loginWithCredentials(req.body);

    await new Promise<void>((resolve, reject) => {
      req.session.regenerate((err) => {
        if (err) return reject(err);
        req.session.userId = user.id;
        req.session.csrfToken = generateOpaqueToken(24);
        req.session.save((saveErr) => {
          if (saveErr) return reject(saveErr);
          resolve();
        });
      });
    });

    res.json({
      data: {
        user,
        csrfToken: req.session.csrfToken,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function logoutHandler(req: Request, res: Response, next: NextFunction) {
  try {
    await new Promise<void>((resolve, reject) => {
      req.session.destroy((err) => {
        if (err) return reject(err);
        resolve();
      });
    });
    res.clearCookie('residence.sid');
    res.json({ data: { message: 'Signed out' } });
  } catch (err) {
    next(err);
  }
}

export async function meHandler(req: Request, res: Response) {
  res.json({ data: req.user });
}

export async function acceptInvitationHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await authService.acceptInvitation(req.body);
    res.json({ data: user });
  } catch (err) {
    next(err);
  }
}

export async function changePasswordHandler(req: Request, res: Response, next: NextFunction) {
  try {
    await authService.changePassword(req.user!.id, req.body);
    res.clearCookie('residence.sid');
    res.json({ data: { message: 'Password updated. Please sign in again.' } });
  } catch (err) {
    next(err);
  }
}
