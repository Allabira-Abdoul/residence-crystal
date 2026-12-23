import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { sessionMiddleware } from "./config/session.js";
import { errorHandler } from './middleware/error-handler.js';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.FRONTEND_URL, credentials: true
    })
  );

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      application: "Residence Crystal API"
    });
  });
  app.use(sessionMiddleware);
  app.set("trust proxy", 1);
  app.use(errorHandler);

  return app;
}

const app = createApp();

export default app;
