import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import swaggerDocument from '../docs/openapi.json';
import { env } from './config/env';
import { userRoutes } from './routes/userRoutes';
import { noticeRoutes } from './routes/noticeRoutes';
import { catalogRoutes } from './routes/catalogRoutes';
import { googleAuthRoutes } from './routes/googleAuthRoutes';
import { uploadRoutes } from './routes/uploadRoutes';
import { notFound, errorHandler } from './middleware/errors';

export function createApp() {
  const app = express();
  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGIN.split(',').map((x) => x.trim()) }));
  app.use(express.json({ limit: '1mb' }));
  app.get('/health', (_req, res) => res.json({ status: 'ok' }));
  app.get('/ready', (_req, res) => res.json({ status: 'ready' }));
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
  app.use('/api/users', userRoutes);
  app.use('/api/users', googleAuthRoutes);
  app.use('/api/uploads', uploadRoutes);
  app.use('/api', noticeRoutes);
  app.use('/api', catalogRoutes);
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
