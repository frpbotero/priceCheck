# PriceCheck — Backend (NestJS + Supabase)

API REST do PriceCheck. NestJS rodando em Docker, conectado ao **Supabase Cloud**
(Postgres + Auth/GoTrue + Storage) via `@supabase/supabase-js`.

## Pré-requisitos

- Node.js 20+ (dev local) ou Docker + Docker Compose
- Um projeto **Supabase Cloud** com o schema aplicado (ver `supabase/migrations/`)

## Configuração

1. Copie o template de ambiente e preencha com as credenciais do seu projeto Supabase
   (Dashboard → Settings → API):

   ```bash
   cp .env.example .env
   ```

   | Variável | Onde obter |
   |---|---|
   | `SUPABASE_URL` | Settings → API → Project URL |
   | `SUPABASE_ANON_KEY` | Settings → API → `anon` `public` |
   | `SUPABASE_SERVICE_ROLE_KEY` | Settings → API → `service_role` (**secreta**) |
   | `SUPABASE_JWT_SECRET` | Settings → API → JWT Secret |
   | `CORS_ORIGINS` | origem do frontend, ex. `http://localhost:3000` |

   > A `service_role` e o `JWT secret` vivem **apenas** no backend. Nunca exponha no frontend.

2. Aplique o schema no Supabase: cole `supabase/migrations/0001_init.sql` no SQL Editor
   (ou use o Supabase CLI: `supabase db push`).

## Rodando

### Docker Compose (recomendado)

```bash
docker compose up --build
```

A API sobe em `http://localhost:3001` (healthcheck em `/health`).

### Local

```bash
npm install
npm run start:dev
```

## Scripts

| Script | Descrição |
|---|---|
| `npm run start:dev` | Dev com watch |
| `npm run build` | Build de produção (`dist/`) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm test` | Testes unitários (Jest) |
| `npm run test:cov` | Cobertura |

## Endpoints

| Método | Rota | Auth |
|---|---|---|
| GET | `/health` | pública |
| GET | `/products` | pública |
| GET | `/products/:id` | pública |
| GET | `/products/barcode/:code` | pública |
| GET | `/stores/map` | pública |
| GET | `/deals` | pública |
| POST | `/deals` | Bearer JWT |
| GET | `/lists` | Bearer JWT |
| POST | `/lists` | Bearer JWT |
| DELETE | `/lists/:listId` | Bearer JWT |
| GET | `/lists/:listId/items` | Bearer JWT |
| POST | `/lists/:listId/items` | Bearer JWT |
| PATCH | `/lists/:listId/items/:itemId` | Bearer JWT |
| POST | `/lists/:listId/items/:itemId/swap` | Bearer JWT |
| DELETE | `/lists/:listId/items/:itemId` | Bearer JWT |
| GET | `/savings/history` | Bearer JWT |
| GET | `/savings/monthly` | Bearer JWT |
| DELETE | `/account` | Bearer JWT (LGPD) |

Autenticação: envie o JWT do Supabase Auth no header `Authorization: Bearer <token>`.

## Arquitetura

- `src/supabase/` — clients anon/service-role
- `src/common/` — `JwtAuthGuard`, `@CurrentUser`, filtro de erros
- `src/products` · `src/lists` · `src/stores` · `src/savings` · `src/account` · `src/health`
- Mappers puros (`*.mapper.ts`) concentram as regras de negócio (RN01–RN08) e são
  cobertos por testes unitários.
