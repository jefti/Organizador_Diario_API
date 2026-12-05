import { FastifyInstance } from 'fastify';
import { authController } from '../controllers/auth.controller.js';

export async function authRoutes(app: FastifyInstance) {
  app.post('/auth/login', { config: { rateLimit: { max: 5, timeWindow: '15 minutes' } } }, authController.login);
  app.post('/auth/logout', authController.logout);
  app.get('/auth/me', authController.me);
}
