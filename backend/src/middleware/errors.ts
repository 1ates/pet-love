import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';

export class AppError extends Error {
  statusCode: number;
  code: string;
  constructor(statusCode: number, message: string, code = 'APP_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

export const notFound: RequestHandler = (_req, _res, next) => {
  next(new AppError(404, 'Resource not found', 'NOT_FOUND'));
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) {
    res.status(400).json({ message: 'Validation failed', code: 'VALIDATION_ERROR', fields: error.flatten().fieldErrors });
    return;
  }
  const status = error instanceof AppError ? error.statusCode : 500;
  const message = error instanceof AppError ? error.message : 'Internal server error';
  if (status >= 500) console.error(error instanceof Error ? error.message : error);
  res.status(status).json({ message, code: error instanceof AppError ? error.code : 'INTERNAL_ERROR' });
};
