# Spec Global — PriceCheck

Convenções arquiteturais compartilhadas entre specs. Adicionar (nunca remover) com marca de origem.

## Stack
- **Frontend**: React 19 + Vite 6 + Tailwind v4 (`frontend/`).
- **Backend**: NestJS (TypeScript) containerizado (`backend/`).
- **Dados/Auth**: Supabase Cloud — Postgres + RLS, Supabase Auth (GoTrue/JWT), Storage.
- **Acesso a dados (backend)**: `@supabase/supabase-js` (client `anon` + `service-role`).
- **Orquestração local**: docker compose.

## Convenções

> Adicionado em: 2026-06-04 — ref: 2026-06-04-pricecheck-backend-nestjs-supabase-spec

- **Auth**: JWT do Supabase validado por `JwtAuthGuard`; usuário injetado via `@CurrentUser()`. Rotas de catálogo público sem auth; dados de usuário sempre escopados por `user_id`.
- **Segurança**: `service-role key` e segredos só no backend; frontend usa apenas `anon key` + URL pública. RLS obrigatória em tabelas de dados de usuário.
- **DTOs**: validação com `class-validator`; `ValidationPipe` global (whitelist + forbidNonWhitelisted).
- **Erros**: filtro global padroniza resposta `{ statusCode, message, error }`. Mapa de status: 400 validação, 401 token, 403 dono diferente, 404 inexistente, 409 conflito, 422 regra de negócio, 502 upstream Supabase.
- **Config**: 12-factor; toda config por env (backend) / `VITE_*` (frontend). Nenhum segredo commitado.
- **CORS**: restrito à origem do frontend; nunca `*` em produção.
- **Frontend ↔ API**: camada `services/` + `hooks/` com loading/erro e mutações otimistas com rollback. Sem `alert()` — usar toast.
- **LGPD**: base legal para dados pessoais; rotina de exclusão de conta/dados do usuário.
- **Testes**: unitários (services ≥90%), e2e happy-path + erros principais; `lint` (ESLint) + `typecheck` em CI.

> Adicionado em: 2026-06-04 — ref: 2026-06-04-monitoramento-precos-cesta-basica-sefaz-am-spec

- **Segundo serviço de backend (price-monitor)**: microserviço **independente** em
  **Python 3.12 + FastAPI + SQLAlchemy + PostgreSQL + APScheduler** (pasta sugerida
  `price-monitor/`), separado do backend NestJS. Convenções próprias do stack Python:
  - **Clean Architecture**: `api/ application/ domain/ infrastructure/`; controllers sem
    regra de negócio; interfaces de repositório/cliente no `domain`.
  - **Persistência append-only** para dados históricos (nenhum `UPDATE`/`DELETE` de
    histórico; migrations Alembic respeitam isso).
  - **Integração externa isolada** (cliente SEFAZ) atrás de interface, precedida de
    **Fase 0 — Discovery Técnica** + ADR quando a fonte é portal/scraping incerto.
  - **Normalização** via dicionário de aliases + fuzzy match (`rapidfuzz`) com limiar.
  - **DTOs** com Pydantic v2; **erros** REST seguem convenção FastAPI (`detail`), com o
    mesmo mapa semântico de status (400/401/404/409/429/502/503/504).
  - **Observabilidade**: `/health` + `/metrics` (Prometheus) + logs estruturados;
    **segurança**: API Key/JWT, rate limit, auditoria.
  - **Coleta ética**: respeitar termos/`robots.txt` do portal público, throttling cortês.
