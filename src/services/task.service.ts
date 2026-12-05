import { taskRepository } from '../repositories/task.repository.js';

const normalizeWeekdays = (weekdays: number[]) => [...new Set(weekdays)].sort();
const toDate = (value: string) => new Date(`${value}T00:00:00.000Z`);

export const taskService = {
  async list(userId: string) { return (await taskRepository.listByUser(userId)).map(task => ({ ...task, weekdays: task.weekdays.map(item => item.weekday) })); },
  create(userId: string, data: { title: string; description?: string | null; weekdays: number[]; timesPerDay: number; sortOrder?: number }) {
    return taskRepository.create(userId, { ...data, weekdays: normalizeWeekdays(data.weekdays) });
  },
  async update(id: string, userId: string, data: Record<string, any>) {
    if (data.weekdays) data.weekdays = normalizeWeekdays(data.weekdays);
    const result = await taskRepository.update(id, userId, data);
    if (!result) return null;
    const task = await taskRepository.findByUser(id, userId);
    return task ? { ...task, weekdays: task.weekdays.map(item => item.weekday) } : null;
  },
  async deactivate(id: string, userId: string) { return (await taskRepository.deactivate(id, userId)).count > 0; },
  async getForDate(userId: string, value: string) {
    const date = toDate(value);
    const tasks = await taskRepository.findTasksForDate(userId, date, date.getUTCDay());
    return tasks.map(({ completions, weekdays, ...task }) => ({ ...task, weekdays: weekdays.map(item => item.weekday), completions: completions.map(item => item.occurrence), completedCount: completions.length, done: completions.length >= task.timesPerDay }));
  },
  async toggle(userId: string, taskId: string, value: string, occurrence: number) {
    const date = toDate(value);
    const task = await taskRepository.findByUser(taskId, userId);
    if (!task || !task.active) return null;
    const existing = await taskRepository.findCompletion(task.id, date, occurrence);
    if (existing) await taskRepository.removeCompletion(existing.id);
    else await taskRepository.complete(task.id, date, occurrence);
    return { completed: !existing };
  },
  async stats(userId: string) { const completions = await taskRepository.stats(userId); return Object.entries(completions.reduce<Record<string, number>>((counts, item) => ({ ...counts, [item.taskId]: (counts[item.taskId] ?? 0) + 1 }), {})).map(([taskId, count]) => ({ taskId, count })); }
};
