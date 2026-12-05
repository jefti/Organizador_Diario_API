import { FastifyReply, FastifyRequest } from 'fastify';

export function requireUser(request: FastifyRequest, reply: FastifyReply): request is FastifyRequest & { userId: string } {
  if (!request.userId) { reply.code(401).send({ error: 'Não autenticado' }); return false; }
  return true;
}
