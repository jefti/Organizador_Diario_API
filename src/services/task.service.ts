import { taskRepository } from '../repositories/task.repository.js';
import { EXPERIENCE_REWARDS, ExperienceDifficulty } from '../utils/experience.js';

const normalizeWeekdays = (weekdays: number[]) => [...new Set(weekdays)].sort();
const toDate = (value: string) => new Date(`${value}T00:00:00.000Z`);

export const taskService = {
  async list(userId: string) { return (await taskRepository.listByUser(userId)).map(task => ({ ...task, weekdays: task.weekdays.map(item => item.weekday) })); },
  create(userId: string, data: { title: string; description?: string | null; weekdays: number[]; timesPerDay: number; sortOrder?: number }) {
    const difficulty = (data as typeof data & { experienceDifficulty?: ExperienceDifficulty }).experienceDifficulty ?? 'LOW';
    return taskRepository.create(userId, { ...data, weekdays: normalizeWeekdays(data.weekdays), experienceDifficulty: difficulty, ...EXPERIENCE_REWARDS[difficulty] });
  },
  async update(id: string, userId: string, data: Record<string, any>) {
    if (data.weekdays) data.weekdays = normalizeWeekdays(data.weekdays);
    if (data.experienceDifficulty) {
      const reward = EXPERIENCE_REWARDS[data.experienceDifficulty as ExperienceDifficulty];
      data.experienceReward = reward.experience;
      data.coinReward = reward.coins;
    }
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
    return taskRepository.toggleWithProgress(userId, taskId, date, occurrence);
  },
  async stats(userId: string) { const completions = await taskRepository.stats(userId); return Object.entries(completions.reduce<Record<string, number>>((counts, item) => ({ ...counts, [item.taskId]: (counts[item.taskId] ?? 0) + 1 }), {})).map(([taskId, count]) => ({ taskId, count })); }
};
