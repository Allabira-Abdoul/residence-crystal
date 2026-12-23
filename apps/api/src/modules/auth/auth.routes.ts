import { Router } from 'express';
import { authenticate } from '../../middleware/authentication.js';
import { createRateLimiter } from '../../middleware/rate-limit.js';
import { validate } from '../../middleware/validation.js';
import * as controller from './auth.controller.js';
import {
  acceptInvitationSchema,
  changePasswordSchema,
  loginSchema,
} from './auth.validation.js';

const loginRateLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 20 });

export const authRouter = Router();

authRouter.post('/login', loginRateLimiter, validate(loginSchema), controller.loginHandler);
authRouter.post('/logout', authenticate, controller.logoutHandler);
authRouter.get('/me', authenticate, controller.meHandler);
authRouter.post(
  '/accept-invitation',
  loginRateLimiter,
  validate(acceptInvitationSchema),
  controller.acceptInvitationHandler,
);
authRouter.post(
  '/change-password',
  authenticate,
  validate(changePasswordSchema),
  controller.changePasswordHandler,
);
