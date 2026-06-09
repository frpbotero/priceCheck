# PriceCheck — Frontend

SPA mobile-first do PriceCheck, construída com React, Vite, Tailwind CSS e Supabase Auth.

## Pré-requisitos

- Node.js 20+
- Backend NestJS rodando em `http://localhost:3001`
- Projeto Supabase com Auth habilitado e schema aplicado pelo backend

## Configuração

```bash
cp .env.example .env
```

Preencha:

| Variável | Descrição |
|---|---|
| `VITE_API_URL` | URL da API NestJS, ex. `http://localhost:3001` |
| `VITE_SUPABASE_URL` | Project URL do Supabase |
| `VITE_SUPABASE_ANON_KEY` | anon public key do Supabase |

Nunca coloque `service_role` ou `JWT secret` no frontend.

## Rodando localmente

```bash
npm install
npm run dev
```

A aplicação sobe em `http://localhost:3000`.

## Qualidade

```bash
npm run lint
npm run build
```

## Fluxos integrados

- Login, registro e logout via Supabase Auth
- Busca de produtos via `GET /products`
- Scanner de código de barras via `GET /products/barcode/:code`
- Lista de compras persistida via endpoints `/lists`
