import { prisma } from '../database/prisma.js';
import { levelForExperience } from '../utils/experience.js';

export const taskRepository = {
  listByUser(userId: string) {
    return prisma.task.findMany({ where: { userId }, include: { weekdays: true }, orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }] });
  },
  create(userId: string, data: { title: string; description?: string | null; weekdays: number[]; timesPerDay: number; sortOrder?: number; experienceDifficulty: 'LOW' | 'MEDIUM' | 'HIGH' | 'VERY_HIGH'; experience: number; coins: number }) {
    return prisma.$transaction(async transaction => {
      const task = await transaction.task.create({ data: { userId, title: data.title, description: data.description, timesPerDay: data.timesPerDay, sortOrder: data.sortOrder ?? 0, experienceDifficulty: data.experienceDifficulty, experienceReward: data.experience, coinReward: data.coins } });
      await transaction.taskWeekday.createMany({ data: data.weekdays.map(weekday => ({ taskId: task.id, weekday })) });
      return transaction.task.findUnique({ where: { id: task.id }, include: { weekdays: true } });
    });
  },
  update(id: string, userId: string, data: { title?: string; description?: string | null; weekdays?: number[]; timesPerDay?: number; sortOrder?: number }) {
    return prisma.$transaction(async transaction => {
      const task = await transaction.task.findFirst({ where: { id, userId } });
      if (!task) return false;
      const { weekdays, ...taskData } = data;
      await transaction.task.update({ where: { id }, data: taskData });
      if (weekdays) {
        await transaction.taskWeekday.deleteMany({ where: { taskId: id } });
        await transaction.taskWeekday.createMany({ data: weekdays.map(weekday => ({ taskId: id, weekday })) });
      }
      return true;
    });
  },
  findByUser(id: string, userId: string) {
    return prisma.task.findFirst({ where: { id, userId }, include: { weekdays: true } });
  },
  deactivate(id: string, userId: string) {
    return prisma.task.updateMany({ where: { id, userId }, data: { active: false } });
  },
  findTasksForDate(userId: string, date: Date, weekday: number) {
    return prisma.task.findMany({
      where: { userId, active: true, weekdays: { some: { weekday } } },
      include: { weekdays: true, completions: { where: { date }, orderBy: { occurrence: 'asc' } } },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }]
    });
  },
  findCompletion(taskId: string, date: Date, occurrence: number) {
    return prisma.taskCompletion.findUnique({ where: { taskId_date_occurrence: { taskId, date, occurrence } } });
  },
  toggleWithProgress(userId: string, taskId: string, date: Date, occurrence: number) {
    return prisma.$transaction(async transaction => {
      const task = await transaction.task.findFirst({ where: { id: taskId, userId, active: true } });
      if (!task) return null;
      const existing = await transaction.taskCompletion.findUnique({ where: { taskId_date_occurrence: { taskId, date, occurrence } } });
      const progress = await transaction.userProgress.upsert({ where: { userId }, create: { userId }, update: {} });
      const totalExperience = Math.max(0, progress.totalExperience + (existing ? -existing.experienceAwarded : task.experienceReward));
      const coins = Math.max(0, progress.coins + (existing ? -existing.coinsAwarded : task.coinReward));
      if (existing) await transaction.taskCompletion.delete({ where: { id: existing.id } });
      else await transaction.taskCompletion.create({ data: { taskId, date, occurrence, experienceAwarded: task.experienceReward, coinsAwarded: task.coinReward } });
      await transaction.userProgress.update({ where: { userId }, data: { totalExperience, coins, level: levelForExperience(totalExperience) } });
      return { completed: !existing, experienceAwarded: existing ? -existing.experienceAwarded : task.experienceReward, coinsAwarded: existing ? -existing.coinsAwarded : task.coinReward, level: levelForExperience(totalExperience), totalExperience, coins };
    });
  },
  complete(taskId: string, date: Date, occurrence: number) {
    return prisma.taskCompletion.create({ data: { taskId, date, occurrence } });
  },
  removeCompletion(id: string) {
    return prisma.taskCompletion.delete({ where: { id } });
  },
  stats(userId: string) {
    return prisma.taskCompletion.findMany({ where: { task: { userId } }, select: { taskId: true } });
  }
};
