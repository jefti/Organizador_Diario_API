import { profileRepository } from '../repositories/profile.repository.js';
import { progressView } from '../utils/experience.js';

export const profileService = {
  async get(userId: string) {
    const result = await profileRepository.find(userId);
    if (!result) return null;
    return { id: result.id, email: result.email, profile: result.profile, progress: progressView(result.progress?.totalExperience ?? 0, result.progress?.coins ?? 0) };
  },
  update(userId: string, data: { name?: string | null; profileImageUrl?: string | null }) { return profileRepository.update(userId, data); }
};
