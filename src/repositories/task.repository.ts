import { prisma } from '../database/prisma.js';

export const taskRepository = {
  listByUser(userId: string) {
    return prisma.task.findMany({ where: { userId }, include: { weekdays: true }, orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }] });
  },
  create(userId: string, data: { title: string; description?: string | null; weekdays: number[]; timesPerDay: number; sortOrder?: number }) {
    return prisma.$transaction(async transaction => {
      const task = await transaction.task.create({ data: { userId, title: data.title, description: data.description, timesPerDay: data.timesPerDay, sortOrder: data.sortOrder ?? 0 } });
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
