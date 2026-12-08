import { prisma } from '../config/db';
export async function listNews(input: {keyword?:string;page:number;limit:number}) {
  const where = input.keyword ? { OR: [{ title: { contains: input.keyword, mode: 'insensitive' as const } }, { text: { contains: input.keyword, mode: 'insensitive' as const } }] } : {};
  const [total, rows] = await Promise.all([prisma.news.count({ where }), prisma.news.findMany({ where, orderBy: { date: 'desc' }, skip: (input.page-1)*input.limit, take: input.limit })]);
  return { page: input.page, perPage: input.limit, totalPages: Math.ceil(total/input.limit), results: rows.map((x) => ({ _id: x.id, imgUrl: x.imgUrl, title: x.title, text: x.text, date: x.date, url: x.url })) };
}
