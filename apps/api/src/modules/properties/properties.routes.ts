import { Router } from 'express';
import { authenticate } from '../../middleware/authentication.js';
import {
  authorizeAdmin,
  authorizePropertyOwnerOrAdmin,
} from '../../middleware/authorization.js';
import { validate, validateQuery } from '../../middleware/validation.js';
import * as controller from './properties.controller.js';
import {
  assignUserSchema,
  createPropertySchema,
  createPropertyUserSchema,
  listPropertiesQuerySchema,
  listPropertyUsersQuerySchema,
} from './properties.validation.js';

export const propertiesRouter = Router();

propertiesRouter.use(authenticate);

// Property administration
propertiesRouter.post('/', authorizeAdmin, validate(createPropertySchema), controller.createPropertyHandler);
propertiesRouter.get('/', validateQuery(listPropertiesQuerySchema), controller.listPropertiesHandler);
propertiesRouter.get('/:propertyId', controller.getPropertyHandler);
propertiesRouter.patch('/:propertyId/block', authorizeAdmin, controller.blockPropertyHandler);
propertiesRouter.patch('/:propertyId/unblock', authorizeAdmin, controller.unblockPropertyHandler);
propertiesRouter.delete('/:propertyId', authorizeAdmin, controller.softDeletePropertyHandler);

// Property owner / admin user management (membership-scoped)
propertiesRouter.post(
  '/:propertyId/users',
  authorizePropertyOwnerOrAdmin,
  validate(createPropertyUserSchema),
  controller.createPropertyUserHandler,
);
propertiesRouter.get(
  '/:propertyId/users',
  authorizePropertyOwnerOrAdmin,
  validateQuery(listPropertyUsersQuerySchema),
  controller.listPropertyUsersHandler,
);
propertiesRouter.get(
  '/:propertyId/users/:userId',
  authorizePropertyOwnerOrAdmin,
  controller.getPropertyUserHandler,
);
propertiesRouter.patch(
  '/:propertyId/users/:userId/block',
  authorizePropertyOwnerOrAdmin,
  controller.blockPropertyUserHandler,
);
propertiesRouter.patch(
  '/:propertyId/users/:userId/unblock',
  authorizePropertyOwnerOrAdmin,
  controller.unblockPropertyUserHandler,
);
propertiesRouter.delete(
  '/:propertyId/users/:userId',
  authorizePropertyOwnerOrAdmin,
  controller.softDeletePropertyUserHandler,
);

// Property assignment management
propertiesRouter.post(
  '/:propertyId/assignments',
  authorizePropertyOwnerOrAdmin,
  validate(assignUserSchema),
  controller.assignUserHandler,
);
propertiesRouter.get(
  '/:propertyId/assignments',
  authorizePropertyOwnerOrAdmin,
  validateQuery(listPropertyUsersQuerySchema),
  controller.listPropertyUsersHandler,
);
propertiesRouter.delete(
  '/:propertyId/assignments/:userId',
  authorizePropertyOwnerOrAdmin,
  controller.softDeletePropertyUserHandler,
);
