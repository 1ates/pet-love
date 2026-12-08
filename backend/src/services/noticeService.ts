import { prisma } from '../config/db';
import { AppError } from '../middleware/errors';
import { noticeDto } from '../utils/serializers';

const include = { location: true, user: { select: { id: true, email: true, phone: true } } } as const;

export async function listNotices(input: { keyword?: string; category?: string; species?: string; locationId?: string; byDate?: boolean; byPrice?: boolean; priceOrder?: 'asc' | 'desc'; byPopularity?: boolean; page: number; limit: number; sex?: string }) {
  const where: any = {};
  if (input.keyword) where.OR = [{ title: { contains: input.keyword, mode: 'insensitive' } }, { name: { contains: input.keyword, mode: 'insensitive' } }, { comment: { contains: input.keyword, mode: 'insensitive' } }];
  if (input.category) where.category = input.category;
  if (input.species) where.species = input.species;
  if (input.locationId) where.locationId = input.locationId;
  if (input.sex) where.sex = input.sex;
  const orderBy = input.byPrice
    ? { price: (input.priceOrder ?? 'asc') as 'asc' | 'desc' }
    : input.byPopularity
      ? { popularity: 'desc' as const }
      : { createdAt: 'desc' as const };
  const [total, rows] = await Promise.all([
    prisma.notice.count({ where }),
    prisma.notice.findMany({ where, include, orderBy, skip: (input.page - 1) * input.limit, take: input.limit }),
  ]);
  return { page: input.page, perPage: input.limit, totalPages: Math.ceil(total / input.limit), results: rows.map(noticeDto) };
}

export async function getNotice(id: string, userId?: string) {
  const notice = await prisma.notice.findUnique({ where: { id }, include });
  if (!notice) throw new AppError(404, 'Notice not found', 'NOTICE_NOT_FOUND');
  if (userId) await prisma.viewedNotice.upsert({ where: { userId_noticeId: { userId, noticeId: id } }, create: { userId, noticeId: id }, update: {} });
  return noticeDto(notice);
}

async function assertNotice(id: string) {
  const notice = await prisma.notice.findUnique({ where: { id } });
  if (!notice) throw new AppError(404, 'Notice not found', 'NOTICE_NOT_FOUND');
}

export async function addFavorite(userId: string, id: string) {
  await assertNotice(id);
  await prisma.favoriteNotice.upsert({ where: { userId_noticeId: { userId, noticeId: id } }, create: { userId, noticeId: id }, update: {} });
  const items = await prisma.favoriteNotice.findMany({ where: { userId }, select: { noticeId: true } });
  return items.map((item) => item.noticeId);
}

export async function removeFavorite(userId: string, id: string) {
  await assertNotice(id);
  await prisma.favoriteNotice.deleteMany({ where: { userId, noticeId: id } });
  const items = await prisma.favoriteNotice.findMany({ where: { userId }, select: { noticeId: true } });
  return items.map((item) => item.noticeId);
}
