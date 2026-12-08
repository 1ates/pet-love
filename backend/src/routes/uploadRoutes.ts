import { Router } from 'express';
import multer from 'multer';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { uploadImage } from '../controllers/uploadController';
import { requireAuth } from '../middleware/auth';
import { env } from '../config/env';
import { AppError } from '../middleware/errors';
import { isCloudinaryConfigured } from '../services/cloudinaryService';

export const uploadRoutes = Router();

const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, os.tmpdir()),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase().slice(0, 10);
    const safeExt = /^\.[a-z0-9]+$/.test(ext) ? ext : '';
    cb(null, `petlove-${crypto.randomBytes(16).toString('hex')}${safeExt}`);
  },
});

const uploadMiddleware = multer({
  storage,
  limits: {
    fileSize: env.CLOUDINARY_MAX_FILE_SIZE_MB * 1024 * 1024,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME.has(file.mimetype)) {
      cb(new AppError(400, 'Only JPEG, PNG, WEBP or GIF images are allowed', 'INVALID_FILE_TYPE'));
      return;
    }
    cb(null, true);
  },
});

// Fail fast with a stable 503 before any bytes are written when the provider is absent.
uploadRoutes.post(
  '/image',
  requireAuth,
  (req, res, next) => {
    if (!isCloudinaryConfigured()) {
      next(
        new AppError(
          503,
          'Image upload is not configured on this server',
          'UPLOAD_PROVIDER_NOT_CONFIGURED',
        ),
      );
      return;
    }
    next();
  },
  uploadMiddleware.single('image'),
  uploadImage,
);
