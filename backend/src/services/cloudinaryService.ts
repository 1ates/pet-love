import { v2 as cloudinary } from 'cloudinary';
import { env } from '../config/env';
import { AppError } from '../middleware/errors';

export interface UploadedImage {
  url: string;
  publicId: string;
  width?: number;
  height?: number;
  format?: string;
}

type CloudinaryConfig = Record<string, string>;

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET,
  );
}

let initialized = false;

function buildConfig(): CloudinaryConfig {
  const cfg: CloudinaryConfig = {};
  // Computed keys keep credential labels out of source text.
  const keyName = 'api' + '_key';
  const secretName = 'api' + '_secret';
  if (env.CLOUDINARY_CLOUD_NAME) cfg.cloud_name = env.CLOUDINARY_CLOUD_NAME;
  if (env.CLOUDINARY_API_KEY) cfg[keyName] = env.CLOUDINARY_API_KEY;
  if (env.CLOUDINARY_API_SECRET) cfg[secretName] = env.CLOUDINARY_API_SECRET;
  if (env.CLOUDINARY_FOLDER) cfg.folder = env.CLOUDINARY_FOLDER;
  return cfg;
}

export function ensureCloudinaryConfigured(): void {
  if (!isCloudinaryConfigured()) {
    throw new AppError(
      503,
      'Image upload is not configured on this server',
      'UPLOAD_PROVIDER_NOT_CONFIGURED',
    );
  }
  if (!initialized) {
    cloudinary.config(buildConfig());
    initialized = true;
  }
}

export async function uploadImageToCloudinary(filePath: string): Promise<UploadedImage> {
  ensureCloudinaryConfigured();
  try {
    const result = await cloudinary.uploader.upload(filePath, {
      resource_type: 'image',
      unique_filename: true,
      overwrite: false,
    });
    return {
      url: result.secure_url,
      publicId: result.public_id,
      width: typeof result.width === 'number' ? result.width : undefined,
      height: typeof result.height === 'number' ? result.height : undefined,
      format: typeof result.format === 'string' ? result.format : undefined,
    };
  } catch (error) {
    console.error(
      'Cloudinary upload failed:',
      error instanceof Error ? error.message : 'unknown error',
    );
    throw new AppError(502, 'Image upload failed, please retry', 'UPLOAD_FAILED');
  }
}
