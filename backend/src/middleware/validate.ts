import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';

export const validateBody = (schema: ZodType): RequestHandler => (req, _res, next) => {
  req.body = schema.parse(req.body);
  next();
};

export const validateQuery = (schema: ZodType): RequestHandler => (req, _res, next) => {
  req.query = schema.parse(req.query) as typeof req.query;
  next();
};
