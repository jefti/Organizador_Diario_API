import { FastifyRequest } from 'fastify';

declare module 'fastify' {
  interface FastifyRequest {
    userId?: string;
  }
}

export type AuthedRequest = FastifyRequest & { userId: string };
