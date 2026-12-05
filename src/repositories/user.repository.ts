import { prisma } from '../database/prisma.js';

export const userRepository = {
  findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  },
  findPublicById(id: string) {
    return prisma.user.findUnique({ where: { id }, select: { id: true, email: true } });
  }
};
