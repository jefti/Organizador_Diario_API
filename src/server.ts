import Fastify from 'fastify';
import cookie from '@fastify/cookie';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import jwt from '@fastify/jwt';
import rateLimit from '@fastify/rate-limit';
import { prisma } from './database/prisma.js';
import { env } from './config/env.js';
import { requestLogRepository } from './repositories/request-log.repository.js';
import { authRoutes } from './routes/auth.routes.js';
import { taskRoutes } from './routes/task.routes.js';
import { profileRoutes } from './routes/profile.routes.js';
import { validateCsrf } from './middlewares/csrf.middleware.js';
import { SESSION_COOKIE } from './config/constants.js';
import './types.js';

export async function buildApp() {
  const app = Fastify({ logger: false, bodyLimit: 32 * 1024 });
  await app.register(cookie);
  await app.register(cors, { origin: env.frontendUrl, credentials: true, methods: ['GET', 'HEAD', 'POST', 'PATCH', 'DELETE', 'OPTIONS'], allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'] });
  await app.register(helmet);
  await app.register(jwt, { secret: env.jwtSecret, cookie: { cookieName: 'organizador_session', signed: false } });
  await app.register(rateLimit, { max: 120, timeWindow: '1 minute' });

  app.addHook('onRequest', async (request) => {
    try {
      const cookieToken = request.cookies[SESSION_COOKIE];
      const authorizationToken = request.headers.authorization?.replace(/^Bearer\s+/i, '');
      const token = cookieToken ?? authorizationToken;
      if (token) request.userId = (await app.jwt.verify<{ sub: string }>(token)).sub;
    } catch { /* Rotas privadas validam a ausência de usuário. */ }
    validateCsrf(request);
    (request as typeof request & { startedAt: number }).startedAt = Date.now();
  });
  app.addHook('onResponse', async (request, reply) => {
    const started = (request as typeof request & { startedAt?: number }).startedAt ?? Date.now();
    await requestLogRepository.create({ userId: request.userId, method: request.method, path: request.url.split('?')[0] ?? request.url, statusCode: reply.statusCode, ip: request.ip, userAgent: request.headers['user-agent'], requestId: request.id, durationMs: Date.now() - started }).catch(() => undefined);
  });

  app.get('/health', async () => ({ ok: true }));
  await app.register(authRoutes);
  await app.register(taskRoutes);
  await app.register(profileRoutes);
  app.setErrorHandler((error, request, reply) => {
    const statusCode = error instanceof Error && 'statusCode' in error ? Number((error as Error & { statusCode?: number }).statusCode) : 500;
    reply.code(statusCode).send({ error: statusCode < 500 && error instanceof Error ? error.message : 'Erro interno' });
  });
  return app;
}

const app = await buildApp();
await app.listen({ port: env.port, host: '0.0.0.0' });
process.on('SIGTERM', async () => { await app.close(); await prisma.$disconnect(); });
