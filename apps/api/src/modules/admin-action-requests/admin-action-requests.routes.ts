import { Router } from 'express';
import { authenticate } from '../../middleware/authentication.js';
import { authorizeAdmin } from '../../middleware/authorization.js';
import { validate, validateQuery } from '../../middleware/validation.js';
import * as controller from './admin-action-requests.controller.js';
import {
  createAdminActionRequestSchema,
  listAdminActionRequestsQuerySchema,
} from './admin-action-requests.validation.js';

export const adminActionRequestsRouter = Router();

adminActionRequestsRouter.use(authenticate, authorizeAdmin);

adminActionRequestsRouter.post('/', validate(createAdminActionRequestSchema), controller.createHandler);
adminActionRequestsRouter.get('/', validateQuery(listAdminActionRequestsQuerySchema), controller.listHandler);
adminActionRequestsRouter.get('/:requestId', controller.getHandler);
adminActionRequestsRouter.patch('/:requestId/approve', controller.approveHandler);
adminActionRequestsRouter.patch('/:requestId/reject', controller.rejectHandler);
