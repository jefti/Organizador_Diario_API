import { prisma } from '../database/prisma.js';

export const requestLogRepository = {
  create(data: { userId?: string; method: string; path: string; statusCode: number; ip?: string; userAgent?: string; requestId?: string; durationMs: number }) {
    return prisma.requestLog.create({ data });
  }
};
