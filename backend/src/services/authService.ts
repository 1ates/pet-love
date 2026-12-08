import bcrypt from 'bcrypt';
import { prisma } from '../config/db';
import { AppError } from '../middleware/errors';
import { signToken } from '../middleware/auth';
import { noticeDto, petDto, userDto } from '../utils/serializers';

const fullInclude = { pets: true, favorites: { include: { notice: { include: { location: true, user: { select: { id: true, email: true, phone: true } } } } } }, viewed: { include: { notice: { include: { location: true, user: { select: { id: true, email: true, phone: true } } } } } } } as const;
const safeUser = { id: true, name: true, email: true, avatar: true, phone: true } as const;
export async function signup(input: {name:string;email:string;password:string}) {
  const exists = await prisma.user.findUnique({ where: { email: input.email.toLowerCase() } });
  if (exists) throw new AppError(409, 'Email is already in use', 'EMAIL_EXISTS');
  const password = await bcrypt.hash(input.password, 12);
  const user = await prisma.user.create({ data: { name: input.name, email: input.email.toLowerCase(), password } });
  return { name: user.name, email: user.email, token: signToken(user.id) };
}
export async function signin(input: {email:string;password:string}) {
  const user = await prisma.user.findUnique({ where: { email: input.email.toLowerCase() } });
  const valid = user ? await bcrypt.compare(input.password, user.password) : false;
  if (!user || !valid) throw new AppError(401, 'Email or password is incorrect', 'INVALID_CREDENTIALS');
  return { name: user.name, email: user.email, token: signToken(user.id) };
}
export async function current(userId: string, token?: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { ...safeUser, favorites: { include: { notice: { include: { location: true, user: { select: { id: true, email: true, phone: true } } } } } } } });
  if (!user) throw new AppError(404, 'User not found', 'USER_NOT_FOUND');
  return userDto(user, token);
}
export async function full(userId: string, token?: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, include: fullInclude });
  if (!user) throw new AppError(404, 'User not found', 'USER_NOT_FOUND');
  return userDto(user, token);
}
export async function edit(userId: string, input: any, token?: string) {
  if (input.email) { const other = await prisma.user.findFirst({ where: { email: input.email.toLowerCase(), NOT: { id: userId } } }); if (other) throw new AppError(409, 'Email is already in use', 'EMAIL_EXISTS'); input.email = input.email.toLowerCase(); }
  const user = await prisma.user.update({ where: { id: userId }, data: input, include: fullInclude });
  return userDto(user, token);
}
export async function addPet(userId: string, input: any, token?: string) {
  await prisma.pet.create({ data: { ...input, userId } }); return full(userId, token);
}
export async function removePet(userId: string, petId: string, token?: string) {
  const pet = await prisma.pet.findFirst({ where: { id: petId, userId } });
  if (!pet) throw new AppError(404, 'Pet not found', 'PET_NOT_FOUND');
  await prisma.pet.delete({ where: { id: pet.id } }); return full(userId, token);
}
export async function signout() { return { message: 'Sign out success' }; }
