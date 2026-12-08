import { prisma } from '../config/db';
export async function categories() { return ['sell','free','lost','found']; }
export async function sexes() { return ['female','male','multiple','unknown']; }
export async function species() { return ['dog','cat','monkey','bird','snake','turtle','lizard','frog','fish','ants','bees','butterfly','spider','scorpion']; }
export async function cities(keyword: string) { const rows = await prisma.city.findMany({ where: { OR: [{ cityEn: { contains: keyword, mode: 'insensitive' } }, { stateEn: { contains: keyword, mode: 'insensitive' } }] }, take: 30, orderBy: { cityEn: 'asc' } }); return rows.map((x) => ({ _id: x.id, stateEn: x.stateEn, cityEn: x.cityEn, countyEn: x.countyEn, useCounty: x.useCounty })); }
export async function locations() { const rows = await prisma.city.findMany({ where: { notices: { some: {} } }, orderBy: { cityEn: 'asc' } }); return rows.map((x) => ({ _id: x.id, stateEn: x.stateEn, cityEn: x.cityEn, countyEn: x.countyEn, useCounty: x.useCounty })); }
export async function friends() { const rows = await prisma.friend.findMany({ orderBy: { title: 'asc' } }); return rows.map((x) => ({ _id: x.id, title: x.title, url: x.url, addressUrl: x.addressUrl, address: x.address, imageUrl: x.imageUrl, workDays: x.workDays, phone: x.phone, email: x.email })); }
