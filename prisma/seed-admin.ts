import 'dotenv/config';
import argon2 from 'argon2';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < 12) {
    throw new Error('Defina ADMIN_EMAIL e ADMIN_PASSWORD (mínimo 12 caracteres).');
  }
  const passwordHash = await argon2.hash(password, { type: argon2.argon2id });
  const user = await prisma.user.upsert({
    where: { email },
    update: { passwordHash, active: true },
    create: { email, passwordHash }
  });
  await prisma.userProfile.upsert({ where: { userId: user.id }, update: {}, create: { userId: user.id } });
  await prisma.userProgress.upsert({ where: { userId: user.id }, update: {}, create: { userId: user.id } });
}

main().finally(() => prisma.$disconnect());
