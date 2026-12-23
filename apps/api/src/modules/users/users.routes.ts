import { Router } from 'express';
import { authenticate } from '../../middleware/authentication.js';
import { authorizeAdmin } from '../../middleware/authorization.js';
import { validate, validateQuery } from '../../middleware/validation.js';
import * as controller from './users.controller.js';
import {
  createUserSchema,
  listUsersQuerySchema,
  updateUserSchema,
} from './users.validation.js';

export const usersRouter = Router();

usersRouter.use(authenticate, authorizeAdmin);

usersRouter.post('/', validate(createUserSchema), controller.createUserHandler);
usersRouter.get('/', validateQuery(listUsersQuerySchema), controller.listUsersHandler);
usersRouter.get('/:userId', controller.getUserHandler);
usersRouter.patch('/:userId', validate(updateUserSchema), controller.updateUserHandler);
usersRouter.patch('/:userId/block', controller.blockUserHandler);
usersRouter.patch('/:userId/unblock', controller.unblockUserHandler);
usersRouter.delete('/:userId', controller.softDeleteUserHandler);
