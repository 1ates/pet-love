import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AppError } from './errors';

export interface AuthenticatedRequest extends Request { userId?: string; token?: string; }

declare global { namespace Express { interface Request { userId?: string; token?: string; } } }

export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  const header = req.header('authorization');
  const token = header?.startsWith('Bearer ') ? header.slice(7) : undefined;
  if (!token) return next(new AppError(401, 'Not authorized', 'UNAUTHORIZED'));
  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    if (typeof payload === 'string' || !payload.sub) throw new Error('Invalid token');
    req.userId = payload.sub;
    req.token = token;
    next();
  } catch { next(new AppError(401, 'Not authorized', 'UNAUTHORIZED')); }
}

export function signToken(userId: string): string {
  return jwt.sign({}, env.JWT_SECRET, { subject: userId, expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'] });
}
