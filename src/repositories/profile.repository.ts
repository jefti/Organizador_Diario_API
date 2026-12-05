import { prisma } from '../database/prisma.js';

export const profileRepository = {
  find(userId: string) {
    return prisma.user.findUnique({ where: { id: userId }, select: { id: true, email: true, profile: true, progress: true } });
  },
  update(userId: string, data: { name?: string | null; profileImageUrl?: string | null }) {
    return prisma.userProfile.upsert({ where: { userId }, create: { userId, ...data }, update: data });
  }
};
