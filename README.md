# Organizador Diário — API

API privada em Node.js, Fastify, TypeScript, Prisma e PostgreSQL.

## Arquitetura

```text
src/
├── config/          # ambiente e constantes
├── controllers/     # entrada HTTP e respostas
├── database/        # cliente Prisma
├── middlewares/     # autenticação e CSRF
├── repositories/    # acesso ao banco
├── routes/          # mapa de endpoints
├── schemas/         # validação Zod
├── services/        # regras de negócio
└── server.ts        # composição da aplicação
```

## Modelo de dados

- `User`: identidade e credencial do usuário.
- `Task`: definição da tarefa, sem repetir dias ou conclusões.
- `TaskWeekday`: relação 1:N entre tarefa e dia da semana, com unicidade por `(taskId, weekday)`.
- `TaskCompletion`: uma ocorrência concluída por `(taskId, date, occurrence)`.
- `RequestLog`: auditoria das requisições.

O modelo evita arrays multivalorados e evita repetir `userId` em `TaskCompletion`, pois o usuário já é obtido pela relação `Task -> User`. As regras de integridade ficam nas chaves estrangeiras, índices e restrições únicas do PostgreSQL.

## Desenvolvimento

1. Copie `.env.example` para `.env` e preencha `DATABASE_URL` e `JWT_SECRET`.
2. Instale: `npm install`.
3. Crie/atualize o banco: `npm run db:push`.
4. Crie o único usuário autorizado por seed: `npm run db:seed-admin`.
5. Inicie: `npm run dev`.

O seed lê `ADMIN_EMAIL` e `ADMIN_PASSWORD` do `.env`; não existe endpoint público de cadastro.

## Segurança

- Senhas com Argon2id e sessão em cookie HttpOnly.
- CORS restrito ao frontend, Helmet, limite de corpo e rate limit global/login.
- Prisma usa queries parametrizadas; não há SQL concatenado.
- Cada requisição, inclusive falhas de autenticação e respostas de erro, é registrada em `RequestLog`.
- Todas as rotas de dados exigem o usuário autenticado e filtram pelo `userId`.

## Deploy no Render

Crie um Web Service conectado a este repositório:

- Build command: `npm install && npx prisma generate && npm run build`
- Start command: `npm start`
- Variáveis: `NODE_ENV=production`, `DATABASE_URL`, `JWT_SECRET`, `FRONTEND_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`.

Depois de criar o banco Neon e preencher `DATABASE_URL`, execute `npx prisma db push` uma vez (localmente apontando para o banco de produção) e `npm run db:seed-admin`.
