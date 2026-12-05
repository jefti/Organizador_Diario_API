import { FastifyReply, FastifyRequest } from 'fastify';
import { requireUser } from '../middlewares/auth.middleware.js';
import { profileSchema } from '../schemas/profile.schema.js';
import { profileService } from '../services/profile.service.js';

export const profileController = {
  async get(request: FastifyRequest, reply: FastifyReply) { if (!requireUser(request, reply)) return; const profile = await profileService.get(request.userId); return profile ?? reply.code(404).send({ error: 'Usuário não encontrado' }); },
  async update(request: FastifyRequest, reply: FastifyReply) { if (!requireUser(request, reply)) return; const parsed = profileSchema.safeParse(request.body); if (!parsed.success) return reply.code(400).send({ error: 'Dados de perfil inválidos' }); return profileService.update(request.userId, parsed.data); }
};
