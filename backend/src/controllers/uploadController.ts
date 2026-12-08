import { promises as fs } from 'node:fs';
import type { RequestHandler } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { AppError } from '../middleware/errors';
import { uploadImageToCloudinary } from '../services/cloudinaryService';

async function removeTempFile(filePath: string | undefined): Promise<void> {
  if (!filePath) return;
  try {
    await fs.unlink(filePath);
  } catch {
    // Temp cleanup must never mask the real response; log only a short marker.
    console.error('Temp upload cleanup failed for file:', filePath.split('/').pop());
  }
}

export const uploadImage: RequestHandler = asyncHandler(async (req, res) => {
  const filePath = req.file?.path;
  if (!filePath) {
    throw new AppError(400, 'No image file uploaded', 'MISSING_FILE');
  }

  try {
    const result = await uploadImageToCloudinary(filePath);
    res.status(201).json(result);
  } finally {
    // The temporary local copy is deleted on success and on every failure path.
    await removeTempFile(filePath);
  }
});
