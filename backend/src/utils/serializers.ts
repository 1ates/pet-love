import type { Prisma } from '@prisma/client';

type NoticeWithRelations = Prisma.NoticeGetPayload<{ include: { location: true; user: { select: { id: true; email: true; phone: true } } } }>;
export function noticeDto(notice: NoticeWithRelations | any) {
  return {
    _id: notice.id, species: notice.species, category: notice.category, price: notice.price ?? undefined,
    title: notice.title, name: notice.name, birthday: notice.birthday, comment: notice.comment, sex: notice.sex,
    location: notice.location ? { _id: notice.location.id, stateEn: notice.location.stateEn, cityEn: notice.location.cityEn, countyEn: notice.location.countyEn } : notice.locationId ?? undefined,
    imgURL: notice.imgURL, imageUrl: notice.imgURL, popularity: notice.popularity,
    user: notice.user ? { _id: notice.user.id, email: notice.user.email, phone: notice.user.phone } : notice.userId,
    createdAt: notice.createdAt, updatedAt: notice.updatedAt,
  };
}
export function petDto(pet: any) { return { _id: pet.id, name: pet.name, title: pet.title, imgURL: pet.imgURL, species: pet.species, birthday: pet.birthday, sex: pet.sex }; }
export function userDto(user: any, token?: string) {
  const result: any = { _id: user.id, name: user.name, email: user.email };
  if (user.avatar !== undefined) result.avatar = user.avatar;
  if (user.phone !== undefined) result.phone = user.phone;
  if (token) result.token = token;
  if (user.favorites) result.noticesFavorites = user.favorites.map((item: any) => noticeDto(item.notice));
  if (user.viewed) result.noticesViewed = user.viewed.map((item: any) => noticeDto(item.notice));
  if (user.pets) result.pets = user.pets.map(petDto);
  return result;
}
