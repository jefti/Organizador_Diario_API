import argon2 from 'argon2';
import { randomBytes } from 'node:crypto';
import { userRepository } from '../repositories/user.repository.js';

export const authService = {
  async login(email: string, password: string) {
    const user = await userRepository.findByEmail(email.toLowerCase());
    if (!user || !user.active || !(await argon2.verify(user.passwordHash, password))) return null;
    return { user: { id: user.id, email: user.email }, csrfToken: randomBytes(32).toString('hex') };
  },
  getUser(id: string) {
    return userRepository.findPublicById(id);
  }
};
