import { FastifyInstance } from 'fastify';
import { profileController } from '../controllers/profile.controller.js';

export async function profileRoutes(app: FastifyInstance) {
  app.get('/profile', profileController.get);
  app.patch('/profile', profileController.update);
}
