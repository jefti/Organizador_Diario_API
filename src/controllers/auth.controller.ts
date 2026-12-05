import { FastifyReply, FastifyRequest } from 'fastify';
import { env } from '../config/env.js';
import { CSRF_COOKIE, SESSION_COOKIE } from '../config/constants.js';
import { loginSchema } from '../schemas/auth.schema.js';
import { authService } from '../services/auth.service.js';
import { requireUser } from '../middlewares/auth.middleware.js';

export const authController = {
  async login(request: FastifyRequest, reply: FastifyReply) {
    const parsed = loginSchema.safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: 'Dados de login inválidos' });
    const result = await authService.login(parsed.data.email, parsed.data.password);
    if (!result) return reply.code(401).send({ error: 'E-mail ou senha inválidos' });
    const token = await reply.jwtSign({ sub: result.user.id });
    const cookieOptions = { secure: env.isProduction, sameSite: env.isProduction ? 'none' as const : 'lax' as const, path: '/', ...(env.cookieDomain ? { domain: env.cookieDomain } : {}) };
    reply.setCookie(SESSION_COOKIE, token, { ...cookieOptions, httpOnly: true });
    reply.setCookie(CSRF_COOKIE, result.csrfToken, { ...cookieOptions, httpOnly: false });
    return { user: result.user, accessToken: token };
  },
  logout(_request: FastifyRequest, reply: FastifyReply) {
    const cookieOptions = { path: '/', ...(env.cookieDomain ? { domain: env.cookieDomain } : {}) };
    reply.clearCookie(SESSION_COOKIE, cookieOptions); reply.clearCookie(CSRF_COOKIE, cookieOptions); return { ok: true };
  },
  async me(request: FastifyRequest, reply: FastifyReply) {
    if (!requireUser(request, reply)) return;
    return { user: await authService.getUser(request.userId) };
  }
};
