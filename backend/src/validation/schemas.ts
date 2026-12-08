import { z } from 'zod';
export const email = z.string().trim().email().max(254);
export const authSchema = z.object({ name: z.string().trim().min(2).max(80), email, password: z.string().min(7).max(128) });
export const loginSchema = z.object({ email, password: z.string().min(7).max(128) });
const imageUrl = z.string().url().regex(/\.(png|jpe?g|gif|bmp|webp)(\?.*)?$/i);
export const editSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(), email: email.optional(),
  avatar: imageUrl.optional().or(z.literal('')), phone: z.string().regex(/^\+38\d{10}$/).optional().or(z.literal('')),
}).refine((v) => Object.keys(v).length > 0, 'At least one field is required');
export const petSchema = z.object({ name: z.string().trim().min(1).max(80), title: z.string().trim().min(1).max(120), imgURL: imageUrl, species: z.string().min(1), birthday: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), sex: z.enum(['unknown','female','male','multiple']) });
const bool = z.enum(['true','false']).transform((v) => v === 'true');
export const noticesQuery = z.object({ keyword: z.string().trim().max(100).optional(), category: z.enum(['sell','free','lost','found']).optional(), species: z.string().optional(), locationId: z.string().optional(), byDate: bool.optional(), byPrice: bool.optional(), priceOrder: z.enum(['asc','desc']).optional(), byPopularity: bool.optional(), page: z.coerce.number().int().min(1).default(1), limit: z.coerce.number().int().min(1).max(50).default(6), sex: z.enum(['unknown','female','male','multiple']).optional() });
export const newsQuery = z.object({ keyword: z.string().trim().max(100).optional(), page: z.coerce.number().int().min(1).default(1), limit: z.coerce.number().int().min(1).max(50).default(6) });
export const cityQuery = z.object({ keyword: z.string().trim().min(3).max(48) });
