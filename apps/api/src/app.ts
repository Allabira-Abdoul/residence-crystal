import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { sessionMiddleware } from './config/session.js';
import { errorHandler } from './middleware/error-handler.js';
import { authRouter } from './modules/auth/auth.routes.js';
import { usersRouter } from './modules/users/users.routes.js';
import { propertiesRouter } from './modules/properties/properties.routes.js';
import { adminActionRequestsRouter } from './modules/admin-action-requests/admin-action-requests.routes.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(
    cors({
      origin: env.FRONTEND_URL,
      credentials: true,
    }),
  );

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      application: 'Residence Crystal API',
    });
  });

  app.use(sessionMiddleware);

  app.use('/api/auth', authRouter);
  app.use('/api/users', usersRouter);
  app.use('/api/properties', propertiesRouter);
  app.use('/api/admin-action-requests', adminActionRequestsRouter);

  app.use(errorHandler);

  return app;
}

const app = createApp();

export default app;
