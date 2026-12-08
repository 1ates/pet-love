import type { RequestHandler } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { AppError } from '../middleware/errors';
import { googleAuth } from '../services/googleAuthService';

export const authenticate: RequestHandler = asyncHandler(async (req, res) => {
  const credential = typeof req.body?.credential === 'string' ? req.body.credential : '';
  if (!credential) {
    throw new AppError(400, 'Google credential is required', 'MISSING_CREDENTIAL');
  }
  res.json(await googleAuth(credential));
});
