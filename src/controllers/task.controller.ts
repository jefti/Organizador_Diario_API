import { FastifyReply, FastifyRequest } from 'fastify';
import { requireUser } from '../middlewares/auth.middleware.js';
import { dateSchema, occurrenceSchema, taskSchema } from '../schemas/task.schema.js';
import { taskService } from '../services/task.service.js';

const params = (request: FastifyRequest) => request.params as { id: string; date: string; taskId: string };

export const taskController = {
  async list(request: FastifyRequest, reply: FastifyReply) { if (!requireUser(request, reply)) return; return taskService.list(request.userId); },
  async create(request: FastifyRequest, reply: FastifyReply) {
    if (!requireUser(request, reply)) return;
    const parsed = taskSchema.safeParse(request.body); if (!parsed.success) return reply.code(400).send({ error: 'Dados da tarefa inválidos' });
    return reply.code(201).send(await taskService.create(request.userId, parsed.data));
  },
  async update(request: FastifyRequest, reply: FastifyReply) {
    if (!requireUser(request, reply)) return;
    const parsed = taskSchema.partial().safeParse(request.body); if (!parsed.success) return reply.code(400).send({ error: 'Dados da tarefa inválidos' });
    const task = await taskService.update(params(request).id, request.userId, parsed.data); if (!task) return reply.code(404).send({ error: 'Tarefa não encontrada' }); return task;
  },
  async remove(request: FastifyRequest, reply: FastifyReply) { if (!requireUser(request, reply)) return; return (await taskService.deactivate(params(request).id, request.userId)) ? { ok: true } : reply.code(404).send({ error: 'Tarefa não encontrada' }); },
  async day(request: FastifyRequest, reply: FastifyReply) {
    if (!requireUser(request, reply)) return; const parsed = dateSchema.safeParse(params(request).date); if (!parsed.success) return reply.code(400).send({ error: 'Data inválida' }); return taskService.getForDate(request.userId, parsed.data);
  },
  async toggle(request: FastifyRequest, reply: FastifyReply) {
    if (!requireUser(request, reply)) return; const path = params(request); const date = dateSchema.safeParse(path.date); const body = occurrenceSchema.safeParse(request.body); if (!date.success || !body.success) return reply.code(400).send({ error: 'Dados inválidos' }); const result = await taskService.toggle(request.userId, path.taskId, date.data, body.data.occurrence); return result ?? reply.code(404).send({ error: 'Tarefa não encontrada' });
  },
  async stats(request: FastifyRequest, reply: FastifyReply) { if (!requireUser(request, reply)) return; return taskService.stats(request.userId); }
};
