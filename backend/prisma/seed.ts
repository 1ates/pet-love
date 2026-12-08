import bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
async function main() {
  const city = await prisma.city.upsert({ where: { id: '11111111-1111-1111-1111-111111111111' }, update: {}, create: { id: '11111111-1111-1111-1111-111111111111', stateEn: 'Kyivska', cityEn: 'Kyiv', countyEn: 'Kyiv', useCounty: '0' } });
  await prisma.friend.upsert({ where: { id: '22222222-2222-2222-2222-222222222222' }, update: {}, create: { id: '22222222-2222-2222-2222-222222222222', title: 'Happy Paw', url: 'https://happypaw.ua', addressUrl: 'https://maps.google.com', address: 'Kyiv, Ukraine', imageUrl: 'https://ftp.goit.study/img/petsfriends/2.webp', workDays: [{ isOpen: true, from: '09:00', to: '17:00' }], phone: '+380000000000', email: 'hello@happypaw.ua' } });
  await prisma.news.upsert({ where: { id: '33333333-3333-3333-3333-333333333333' }, update: {}, create: { id: '33333333-3333-3333-3333-333333333333', title: 'Pet care tips for every season', text: 'Practical ideas for a healthier and happier companion.', date: '2024-01-01T09:00:00Z', imgUrl: 'https://ftp.goit.study/img/pets/1.webp', url: 'https://www.petmd.com/' } });
  const user = await prisma.user.findFirst();
  if (user) await prisma.notice.upsert({ where: { id: '44444444-4444-4444-4444-444444444444' }, update: {}, create: { id: '44444444-4444-4444-4444-444444444444', species: 'dog', category: 'free', title: 'A friendly companion', name: 'Buddy', birthday: '2021-01-01', comment: 'Looking for a caring home.', sex: 'male', imgURL: 'https://ftp.goit.study/img/pets/1.webp', popularity: 5, locationId: city.id, userId: user.id } });
  else {
    const demoUser = await prisma.user.create({ data: { name: 'PetLove Demo', email: 'demo@petlove.local', password: await bcrypt.hash('petlove-demo-password', 12) } });
    await prisma.notice.upsert({ where: { id: '44444444-4444-4444-4444-444444444444' }, update: {}, create: { id: '44444444-4444-4444-4444-444444444444', species: 'dog', category: 'free', title: 'A friendly companion', name: 'Buddy', birthday: '2021-01-01', comment: 'Looking for a caring home.', sex: 'male', imgURL: 'https://ftp.goit.study/img/pets/1.webp', popularity: 5, locationId: city.id, userId: demoUser.id } });
  }
  console.log('Seed complete');
}
main().catch((error) => { console.error(error); process.exit(1); }).finally(() => prisma.$disconnect());
