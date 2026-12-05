import { FastifyRequest } from 'fastify';
import { CSRF_COOKIE } from '../config/constants.js';

export function validateCsrf(request: FastifyRequest) {
  const path = request.url.split('?')[0];
  if (['GET', 'HEAD', 'OPTIONS'].includes(request.method) || path === '/auth/login' || path === '/auth/logout') return;
  if (request.headers.authorization?.startsWith('Bearer ')) return;
  const headerToken = request.headers['x-csrf-token'];
  if (!headerToken || headerToken !== request.cookies[CSRF_COOKIE]) throw new Error('CSRF token inválido');
}
