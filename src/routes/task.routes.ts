import { FastifyInstance } from 'fastify';
import { taskController } from '../controllers/task.controller.js';

export async function taskRoutes(app: FastifyInstance) {
  app.get('/tasks', taskController.list);
  app.post('/tasks', taskController.create);
  app.patch('/tasks/:id', taskController.update);
  app.delete('/tasks/:id', taskController.remove);
  app.get('/days/:date', taskController.day);
  app.post('/days/:date/tasks/:taskId/toggle', taskController.toggle);
  app.get('/stats', taskController.stats);
}
