export const EXPERIENCE_REWARDS = {
  LOW: { experience: 10, coins: 2 },
  MEDIUM: { experience: 25, coins: 5 },
  HIGH: { experience: 50, coins: 10 },
  VERY_HIGH: { experience: 100, coins: 20 }
} as const;

export type ExperienceDifficulty = keyof typeof EXPERIENCE_REWARDS;

export function levelForExperience(totalExperience: number) {
  return Math.floor(Math.sqrt(Math.max(0, totalExperience) / 25)) + 1;
}

export function experienceAtLevel(level: number) {
  return 25 * Math.max(0, level - 1) ** 2;
}

export function progressView(totalExperience: number, coins: number) {
  const level = levelForExperience(totalExperience);
  const levelStart = experienceAtLevel(level);
  const nextLevel = experienceAtLevel(level + 1);
  return { level, totalExperience, currentExperience: totalExperience - levelStart, experienceToNextLevel: nextLevel - levelStart, coins };
}
