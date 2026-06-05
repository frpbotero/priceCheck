# SaaS Full Audit Report — PriceCheck

> Gerado em: 2026-06-05

---

## Project Map

### Repository Structure

```
Projeto Final/
├── backend/          NestJS 10 + Supabase (TypeScript) — API REST
├── frontend/         React 19 + Vite + Tailwind CSS v4 (TypeScript) — SPA mobile-first
├── price-monitor/    FastAPI 0.1 + SQLAlchemy + APScheduler (Python) — coletor SEFAZ/AM
└── docs/specs/       Especificações SDD (.md)
```

### Technology Stack (derivado do código, não da doc)

| Camada | Tecnologia |
|---|---|
| Backend API | NestJS 10, `jsonwebtoken`, Supabase SDK v2 |
| Auth | Supabase GoTrue — JWT HS256, validado no backend |
| Banco de dados | Supabase Cloud Postgres (backend) + SQLite/PG próprio (price-monitor) |
| Frontend | React 19, Vite 6, Tailwind CSS 4, Motion/React, Lucide |
| Coletor | FastAPI, SQLAlchemy ORM, APScheduler, httpx, BeautifulSoup (SEFAZ-AM) |
| Infra | Docker + docker-compose (backend e price-monitor), sem CI/CD |

### Route Inventory — Backend

| Método | Path | Controller | Guard | Descrição |
|---|---|---|---|---|
| GET | `/health` | HealthController | — | Healthcheck + ping Supabase |
| GET | `/products` | ProductsController | — | Lista produtos (filtro category/search) |
| GET | `/products/barcode/:code` | ProductsController | — | Busca por código de barras |
| GET | `/products/:id` | ProductsController | — | Busca por ID |
| GET | `/stores/map` | StoresController | — | Marcadores do mapa |
| GET | `/deals` | StoresController | — | Lista deals crowdsourced |
| POST | `/deals` | StoresController | JwtAuthGuard | Cria deal (autenticado) |
| GET | `/lists` | ListsController | JwtAuthGuard | Lista shopping lists do usuário |
| POST | `/lists` | ListsController | JwtAuthGuard | Cria lista |
| DELETE | `/lists/:listId` | ListsController | JwtAuthGuard | Remove lista |
| GET | `/lists/:listId/items` | ListsController | JwtAuthGuard | Items de uma lista |
| POST | `/lists/:listId/items` | ListsController | JwtAuthGuard | Adiciona item |
| PATCH | `/lists/:listId/items/:itemId` | ListsController | JwtAuthGuard | Atualiza item (checked) |
| POST | `/lists/:listId/items/:itemId/swap` | ListsController | JwtAuthGuard | Troca por alternativa |
| DELETE | `/lists/:listId/items/:itemId` | ListsController | JwtAuthGuard | Remove item |
| GET | `/savings/history` | SavingsController | JwtAuthGuard | Histórico de economias |
| GET | `/savings/monthly` | SavingsController | JwtAuthGuard | Economias mensais |
| DELETE | `/account` | AccountController | JwtAuthGuard | Exclui conta (LGPD) |
| POST | `/produtos` | price-monitor | X-API-Key | Cadastra produto no coletor |
| GET | `/produtos` | price-monitor | X-API-Key | Lista produtos do coletor |
| POST | `/produtos/:id/consultar` | price-monitor | X-API-Key | Dispara coleta SEFAZ |
| GET | `/produtos/:id/historico` | price-monitor | X-API-Key | Histórico de preços coletados |

### Route Inventory — Frontend

| Tela/Tab | Componente | Guard | Dados usados |
|---|---|---|---|
| Home | `HomeTab` | — | **HARDCODED** (`INITIAL_PRODUCTS`, `IMAGES`) |
| Lists | `ListsTab` | — | **HARDCODED** (`ACTIVE_LIST_ITEMS`, state em App.tsx) |
| Scan | `ScanTab` | — | **HARDCODED** (`INITIAL_PRODUCTS`, câmera real) |
| Map/Network | `MapTab` | — | **HARDCODED** (`INITIAL_MAP_MARKERS`, `CROWDSOURCED_DEALS`) |
| Stats | `StatsTab` | — | **HARDCODED** (`MONTHLY_SAVINGS_CHART`, `RECENT_SAVINGS_HITS`) |

### Data Model Summary (Supabase — inferido do código)

| Tabela | Campos-chave inferidos | Relações |
|---|---|---|
| `products` | `id`, `name`, `brand`, `size`, `category`, `barcode`, `image_url` | → product_price_history, deals |
| `product_price_history` | `product_id`, `price`, `captured_at` | → products |
| `deals` | `id`, `product_id`, `store_id`, `price`, `badge`, `created_by` | → products, stores |
| `stores` | `id`, `name`, `lat`, `lng` | → deals |
| `shopping_lists` | `id`, `user_id`, `name`, `created_at` | → list_items |
| `list_items` | `id`, `list_id`, `product_id`, `name`, `size`, `category`, `best_price`, `avg_price`, `checked`, `image_url`, `alternative` | → shopping_lists |
| `savings_history` | `id`, `user_id`, `created_at`, ... | — |

> **Nenhuma migration está commitada no repositório.**

### External Integrations

| Integração | Tipo | Status |
|---|---|---|
| Supabase Auth (GoTrue) | Auth/JWT | Implementado (backend valida JWT) |
| Supabase Postgres | Database | Implementado (admin client no backend) |
| SEFAZ-AM / BuscaPreço | Scraping HTTP | Implementado (price-monitor) |
| Prometheus | Métricas | Implementado (price-monitor) |
| Google GenAI (`@google/genai`) | IA | **Instalado mas NUNCA USADO** |
| BarcodeDetector API | Câmera browser | Implementado (ScanTab, com fallback) |
| Mapas (Leaflet, Google Maps) | Mapa | **NÃO implementado — imagem estática** |

---

## Executive Summary

**O projeto NÃO está pronto para produção.** O backend (NestJS) e o price-monitor (Python) estão bem implementados com segurança, separação de camadas e testes unitários. O problema crítico está na integração: **o frontend não consome a API em nenhuma tela**. Os serviços TypeScript existem mas são código morto — todos os dados exibidos vêm de fixtures hardcoded em `data.ts`. Além disso, não existe nenhuma tela de autenticação (login/registro), tornando os endpoints protegidos por JWT inacessíveis no app.

**Top 5 achados que bloqueiam produção:**

1. Frontend 100% desconectado do backend — todos os dados são mocks locais
2. Nenhuma UI de autenticação (sem login, sem logout, sem sessão)
3. Schema do Supabase não versionado (nenhuma migration no repositório)
4. price-monitor e NestJS backend são silos sem integração
5. Frontend sem nenhum teste

---

## Critical Findings (P0 — Blockers)

**[P0-1] Frontend não consome nenhum endpoint da API**

`App.tsx:3`, `HomeTab.tsx:3`, `ListsTab.tsx:3`, `MapTab.tsx:5`, `StatsTab.tsx:2`, `ScanTab.tsx:3` importam diretamente `INITIAL_PRODUCTS`, `ACTIVE_LIST_ITEMS`, `CROWDSOURCED_DEALS`, `INITIAL_MAP_MARKERS`, `MONTHLY_SAVINGS_CHART`, `RECENT_SAVINGS_HITS` do arquivo `data.ts`. Os 4 serviços (`products.service.ts`, `lists.service.ts`, `stores.service.ts`, `savings.service.ts`) e o `apiClient.ts` existem e estão corretamente implementados, mas nenhum componente os importa ou chama. O app exibe dados de demonstração permanentemente.

**[P0-2] Nenhuma tela de autenticação existe**

Não há componente de Login, Register ou Logout. O avatar no header é `"PC"` hardcoded (`App.tsx:133`). O `supabaseClient.ts` está inicializado mas `supabase.auth.signIn/signUp/signOut` nunca é chamado. Sem autenticação, `/lists`, `/savings`, `/account` retornam 401 sempre.

**[P0-3] ScanTab resolve barcodes contra mock local, não o backend**

`ScanTab.tsx:170-172`: `const match = INITIAL_PRODUCTS.find(p => p.barcode === rawValue || p.id === rawValue)`. Mesmo quando o BarcodeDetector lê um EAN real, a busca ocorre contra os 6 produtos do array local. `productsService.getByBarcode()` nunca é chamado.

**[P0-4] Schema do Supabase não está versionado**

Não há nenhum arquivo de migration SQL no repositório de backend. As 7 tabelas inferidas do código existem apenas em Supabase Cloud. Qualquer novo ambiente (dev, staging, CI) não pode ser provisionado automaticamente. Risco de perda de schema em caso de reset do projeto.

**[P0-5] price-monitor e NestJS são bancos isolados sem bridge**

O price-monitor coleta preços SEFAZ e persiste em seu próprio Postgres (gerenciado por Alembic com tabelas `produtos`, `supermercados`, `precos_historico`). O NestJS lê de Supabase (tabelas `products`, `product_price_history`). Não há nenhum job, webhook ou integração que copie os dados do price-monitor para o Supabase. Os preços coletados automaticamente nunca aparecem no app.

---

## Security Audit

| Vulnerabilidade | Categoria | Localização | Severidade | Fix |
|---|---|---|---|---|
| Sem rate limiting no backend NestJS | Broken Access Control | Todos os endpoints | Média | Adicionar `ThrottlerModule` do NestJS; aplicar guard em especial no `POST /deals` |
| `deleteAccount` não é atômica | Data Integrity | `account.service.ts:16-40` | Baixa | Executar remoção na ordem inversa (auth user primeiro, depois dados); documentar o risco residual |
| `supabaseClient.ts` não falha a inicialização sem env vars | Segurança de Config | `frontend/src/lib/supabaseClient.ts:15` | Baixa | O `console.warn` é intencional (dev UX), mas adicionar flag `authDisabled` para não silenciar erros em produção |
| `ws as any` no SupabaseService | Type safety | `supabase.service.ts:33` | Muito baixa | Usar `import type { ClientOptions } from 'ws'` corretamente |
| CORS configurável por env, mas `.env` está commitado | Exposição de segredo | `backend/.env` (no git) | **Alta** se contiver segredos reais | Verificar se `.env` contém secrets reais; remover do histórico git se necessário |

> **Alerta:** o `.env` do backend aparece listado pelo `git status` como arquivo staged. Se contiver `SUPABASE_SERVICE_ROLE_KEY` ou `SUPABASE_JWT_SECRET` reais, esses segredos estarão no histórico git.

---

## Performance Audit

| Issue | Tipo | Localização | Impacto | Fix |
|---|---|---|---|---|
| `getMapMarkers` faz `SELECT *` em todas as stores e todos os deals sem paginação | Unbounded query | `stores.service.ts:22-34` | Médio | Adicionar `limit` ou usar agregação SQL no Supabase com `.rpc()` |
| `assemble()` faz 3 queries Supabase por chamada a `findAll` | N queries (batch correto) | `products.service.ts:63-116` | Baixo | Aceitável; poderia ser view materializada |
| `assertListOwnership` executa 1 query extra antes de toda operação de lista | Extra round-trip | `lists.service.ts:174-192` | Baixo | Aceitável para segurança; poderia ser unificado em JOIN |

---

## Functional Audit

| Flow | Comportamento esperado | Comportamento atual | Severidade |
|---|---|---|---|
| Busca de produtos | Chama `GET /products?search=...` | Filtra `INITIAL_PRODUCTS` localmente em memória | P0 |
| Visualização de shopping list | Carrega listas via `GET /lists` | Exibe `ACTIVE_LIST_ITEMS` hardcoded (3 itens fixos) | P0 |
| Toggle de item na lista | Chama `PATCH /lists/:id/items/:id` | Atualiza apenas state React local | P0 |
| Troca de alternativa (swap) | Chama `POST /lists/:id/items/:id/swap` | Atualiza apenas state local | P0 |
| Scan de código de barras | `GET /products/barcode/:code` | Busca em `INITIAL_PRODUCTS` local | P0 |
| Mapa de lojas | `GET /stores/map` | Exibe `INITIAL_MAP_MARKERS` hardcoded (São Francisco, CA) | P0 |
| Deals colaborativos | `GET /deals` | Exibe `CROWDSOURCED_DEALS` hardcoded | P0 |
| Histórico de economias | `GET /savings/history` | Exibe `RECENT_SAVINGS_HITS` hardcoded | P0 |
| Gráfico mensal | `GET /savings/monthly` | Exibe `MONTHLY_SAVINGS_CHART` hardcoded | P0 |
| Login do usuário | Supabase Auth UI | Não existe — sem tela de auth | P0 |
| "Shop with List" button | Otimiza rota de compra | Exibe toast com valor hardcoded | P2 |
| Notificações (bell) | Gerencia preferências no servidor | Alterna apenas state local | P2 |
| Menu hambúrguer | Abre configurações | Exibe toast de placeholder | P2 |

---

## Visual and UX Audit

| Tela / Componente | Issue | Impacto | Recomendação |
|---|---|---|---|
| ScanTab | Mistura PT-BR e EN: "Alinhamento para leitura de barras" ao lado de "Upload", "Camera" | Inconsistência de UX | Definir idioma único (PT-BR ou EN) para todo o app |
| ListsTab | `GripVertical` (ícone de arrasto) é o botão de DELETE — ação destrutiva com ícone errado | UX crítico | Trocar para ícone `Trash2`; adicionar confirmação para deleção |
| MapTab | Mapa é uma imagem estática de São Francisco, CA; pins são CSS absolutos sem coordenadas reais | UX enganoso | Integrar Leaflet.js com dados reais de Manaus/AM |
| StatsTab | Valores "128 Products Monitored", "14%", "$47" são hardcoded no JSX | UX enganoso | Conectar a `savingsService` |
| App.tsx header | Avatar "PC" é hardcoded; `notificationsEnabled` não persiste | UX incompleto | Exibir inicial real do usuário logado; integrar com Supabase Auth |
| HomeTab | "Recent Searches" é array hardcoded no componente | UX falso | Usar localStorage ou backend para histórico real |
| HomeTab | Categoria hardcoded com `item.id === 'freq_1' ? 'Dairy' : 'Produce'` | Código frágil | Usar dados reais do backend |

---

## Design System Audit

| Elemento | Issue | Instâncias | Recomendação |
|---|---|---|---|
| Imagens externas | Todas as imagens vêm de `lh3.googleusercontent.com/aida-public/...` sem fallback | ~18 URLs | Hospedar no Supabase Storage; adicionar `onError` fallback |
| Markup de 15% duplicado | Aplicado tanto no frontend (`App.tsx:76`) quanto no backend (`lists.service.ts:91`) | 2 lugares | Remover do frontend; manter apenas no backend |
| Valores mágicos de preço | `avgPrice: 9.80`, `bestPrice: 7.20` hardcoded em `App.tsx:65-66` | 1 lugar | Buscar do backend ou remover |
| z-index fora da escala | `z-45` em `ListsTab.tsx:249` não é valor padrão do Tailwind | 1 lugar | Usar `z-40` ou `z-50` |

---

## Code Quality Audit

| Arquivo / Módulo | Problema | Risco |
|---|---|---|
| `frontend/src/data.ts` | 275 linhas de dados mock que deveriam vir do backend | Todo o frontend exibe dados falsos |
| `frontend/src/services/*.ts` | 4 arquivos de serviço implementados e nunca importados | Código morto — falsa sensação de integração |
| `frontend/package.json` | `@google/genai` declarado como dependência mas não usado | Bundle inflado desnecessariamente |
| `frontend/src/components/ListsTab.tsx:3` | `ACTIVE_LIST_ITEMS` importado mas não usado | Dead import |
| `stores.service.ts:68,95` | `eslint-disable @typescript-eslint/no-explicit-any` para cast do join Supabase | Perde type safety |
| `supabase.service.ts:33` | `ws as any` | Casting desnecessário |
| `ScanTab.tsx:151` | `new (window as any).BarcodeDetector` | Usar `declare class BarcodeDetector` |
| `MapTab.tsx:15-16` | `deal.id === 'deal_1' ? 'marker_1' : ...` hardcoded | Frágil; quebra com qualquer ID diferente |
| `stores.controller.ts:9` | `@Controller()` sem prefix, paths definidos manualmente | Inconsistente com os demais controllers |

---

## Architecture Audit

| Concern | Descrição | Localização | Padrão Recomendado |
|---|---|---|---|
| price-monitor ↔ NestJS sem integração | Dois sistemas coletam/exibem preços em bancos separados sem bridge | price-monitor/src, backend/src | Job que sincroniza do Postgres do price-monitor para Supabase, OU price-monitor apontando direto para Supabase |
| Frontend sem camada de estado global | Estado de `listItems`, `selectedProduct` vive em `App.tsx` e é passado por props por 2+ níveis | `App.tsx` → `ListsTab` | Adicionar Zustand ou Context API para estado de auth + lista ativa |

---

## Mocked / Hardcoded Data

| Localização | Valor Hardcoded | Deveria vir de | Prioridade |
|---|---|---|---|
| `frontend/src/data.ts` — `INITIAL_PRODUCTS` | 6 produtos com preços, imagens, sparklines | `GET /products` | P0 |
| `frontend/src/data.ts` — `ACTIVE_LIST_ITEMS` | 3 itens da lista semanal | `GET /lists/:id/items` | P0 |
| `frontend/src/data.ts` — `INITIAL_MAP_MARKERS` | 3 lojas em San Francisco, CA | `GET /stores/map` | P0 |
| `frontend/src/data.ts` — `CROWDSOURCED_DEALS` | 3 deals com timestamps relativos | `GET /deals` | P0 |
| `frontend/src/data.ts` — `RECENT_SAVINGS_HITS` | 2 itens de economia recente | `GET /savings/history` | P0 |
| `frontend/src/data.ts` — `MONTHLY_SAVINGS_CHART` | 5 meses MAY-SEP com valores fixos | `GET /savings/monthly` | P0 |
| `StatsTab.tsx` | `"$47"`, `"128"`, `"14%"`, `"12% more than August"` | `GET /savings/monthly` + agregações | P1 |
| `ListsTab.tsx` | Alert banner "Coffee is 28% cheaper today!" | Sistema de alertas (não implementado) | P2 |
| `HomeTab.tsx` | `recentSearches` hardcoded no componente | localStorage / backend | P2 |
| `App.tsx:133` | Avatar `"PC"` | `supabase.auth.getUser()` | P1 |

---

## Integration and Persistence Gaps

| Feature | Frontend | Backend | Status | Gap |
|---|---|---|---|---|
| Produtos / Busca | `productsService` existe mas **não é chamado** | Implementado | Desconectado | Frontend usa mock |
| Shopping Lists | `listsService` existe mas **não é chamado** | Implementado | Desconectado | Frontend usa mock; mutations são locais |
| Deals / Mapa | `storesService` existe mas **não é chamado** | Implementado | Desconectado | Frontend usa mock; mapa usa imagem estática |
| Savings | `savingsService` existe mas **não é chamado** | Implementado | Desconectado | Frontend usa mock |
| Auth | `supabaseClient` inicializado mas **sem UI** | JwtAuthGuard implementado | Sem UI de login | Endpoints protegidos inacessíveis |
| Coleta SEFAZ → Supabase | N/A | Sem bridge | Sem integração | price-monitor e NestJS são silos |
| Exclusão de conta | Não implementado na UI | `DELETE /account` implementado | Sem botão na UI | — |
| Criação de deal crowdsourced | Não implementado na UI | `POST /deals` implementado | Sem formulário | — |

---

## Test Coverage Gaps

| Módulo | Teste ausente | Risco |
|---|---|---|
| `frontend/src/**` | **ZERO testes** — nenhum arquivo `.test.tsx` ou `.spec.ts` | Qualquer refatoração pode quebrar silenciosamente |
| `backend/src/account/` | Sem spec | Risco em exclusão de conta LGPD |
| `backend/src/savings/` | Sem spec de service | Cálculo de economias sem cobertura |
| `backend/src/stores/` | Sem spec de service | Crowdsourcing sem cobertura |
| `backend/` | Sem testes e2e (`/test/jest-e2e.json` não existe) | Nenhum fluxo completo HTTP testado |

---

## Correction Roadmap

### P0 — Blocking (fix antes de qualquer deploy)

---

**[P0-1] Conectar autenticação — criar tela de Login/Registro**

- **Objetivo**: Sem auth, nenhum endpoint protegido funciona. É o pré-requisito para tudo mais.
- **Arquivos afetados**: `frontend/src/App.tsx`, novo `frontend/src/components/AuthScreen.tsx`
- **Steps**:
  1. Criar `AuthScreen.tsx` com form de email+senha usando `supabase.auth.signInWithPassword` e `supabase.auth.signUp`
  2. Em `App.tsx`, usar `supabase.auth.onAuthStateChange` para controlar se exibe `AuthScreen` ou o app
  3. Adicionar botão de Logout no header que chame `supabase.auth.signOut`
  4. Exibir `user.email` ou inicial real no avatar
- **Critério de aceite**: usuário consegue criar conta, logar e o token é enviado em requests à API

---

**[P0-2] Conectar HomeTab ao backend (GET /products)**

- **Objetivo**: Busca real de produtos em vez de dados mock
- **Arquivos afetados**: `frontend/src/components/HomeTab.tsx`, `frontend/src/services/products.service.ts`
- **Steps**:
  1. Em `HomeTab`, substituir `INITIAL_PRODUCTS` por state com `useState<Product[]>([])`
  2. Adicionar `useEffect` que chama `productsService.list({ search: searchQuery, category: filterCategory })` com debounce de 300ms
  3. Adicionar estado de loading e erro
  4. No `ScanTab`, substituir match local por `productsService.getByBarcode(rawValue)` (async)
- **Critério de aceite**: digitar "Arroz" retorna produtos do Supabase

---

**[P0-3] Conectar ListsTab ao backend**

- **Objetivo**: Listas e itens persistidos por usuário no Supabase
- **Arquivos afetados**: `frontend/src/App.tsx`, `frontend/src/components/ListsTab.tsx`
- **Steps**:
  1. Adicionar estado `lists: ShoppingList[]` e `activeListId: string | null`
  2. Na abertura da tab Lists: `listsService.list()` para carregar listas do usuário
  3. Exibir seletor de lista ativa; ao selecionar, `listsService.getItems(listId)`
  4. Toggle: chamar `listsService.toggleItem(listId, itemId, !item.checked)` + atualizar state local (optimistic)
  5. Swap: chamar `listsService.swapItem(listId, itemId)`
  6. Delete item: chamar `listsService.deleteItem(listId, itemId)`
  7. Add item: chamar `listsService.addItem(listId, payload)`
- **Critério de aceite**: lista persiste após reload da página

---

**[P0-4] Conectar MapTab ao backend (GET /stores/map + GET /deals)**

- **Objetivo**: Dados reais de lojas e deals
- **Arquivos afetados**: `frontend/src/components/MapTab.tsx`
- **Steps**:
  1. Substituir `INITIAL_MAP_MARKERS` e `CROWDSOURCED_DEALS` por chamadas a `storesService.getMapMarkers()` e `storesService.getDeals()` em `useEffect`
  2. Adicionar estado de loading
  3. Integrar Leaflet.js com lat/lng reais das lojas retornadas pelo backend
- **Critério de aceite**: mapa exibe lojas reais de Manaus/AM (quando houver dados no Supabase)

---

**[P0-5] Conectar StatsTab ao backend (GET /savings)**

- **Objetivo**: Economias reais do usuário autenticado
- **Arquivos afetados**: `frontend/src/components/StatsTab.tsx`
- **Steps**:
  1. Chamar `savingsService.getHistory()` e `savingsService.getMonthly()`
  2. Substituir `RECENT_SAVINGS_HITS`, `MONTHLY_SAVINGS_CHART`, e os valores hardcoded `"$47"`, `"128"`, `"14%"`
  3. Calcular o total a partir dos dados retornados
- **Critério de aceite**: ao salvar economia no backend, aparece no StatsTab

---

**[P0-6] Versionar schema do Supabase**

- **Objetivo**: Qualquer ambiente pode ser provisionado
- **Arquivos afetados**: novo `backend/supabase/migrations/001_initial_schema.sql`
- **Steps**:
  1. Usar `supabase db dump` para exportar o schema atual
  2. Criar `001_initial_schema.sql` com todas as tabelas e RLS policies
  3. Adicionar ao README instruções de setup
- **Critério de aceite**: `psql < 001_initial_schema.sql` cria todas as tabelas em ambiente limpo

---

**[P0-7] Remover `.env` do git se contiver secrets**

- **Objetivo**: Segurança de credenciais
- **Steps**:
  1. Verificar se `backend/.env` contém valores reais (não placeholders)
  2. Se sim: `git rm --cached backend/.env`, adicionar ao `.gitignore`, usar `git filter-repo` para limpar histórico
  3. Rotacionar as chaves Supabase expostas

---

### P1 — Important (próxima sprint)

**[P1-1] Integrar price-monitor com Supabase**

Criar um job/script que leia `precos_historico` do Postgres do price-monitor e escreva em `product_price_history` do Supabase, mapeando produtos por nome/barcode. Alternativa mais simples: configurar price-monitor para usar a Supabase connection string diretamente.

**[P1-2] Adicionar formulário de criação de deal na UI**

`POST /deals` existe no backend mas não há botão ou form na UI. Adicionar em `MapTab` ou em `PriceHistoryView` um botão "Reportar preço" que abre modal com campos produto, loja, preço.

**[P1-3] Adicionar tela de criação/seleção de lista**

Atualmente `ListsTab` assume uma única lista. Implementar UI para `POST /lists`, seleção entre listas existentes e `DELETE /lists/:listId`.

**[P1-4] Adicionar throttling ao backend NestJS**

```bash
npm install @nestjs/throttler
```

Aplicar `ThrottlerModule.forRoot` no `AppModule` e `@Throttle` em especial no `POST /deals`.

**[P1-5] Corrigir ícone de deleção no ListsTab**

`GripVertical` em `ListsTab.tsx:208` é usado como botão de remoção — ícone semanticamente errado. Trocar para `Trash2` com confirmação.

**[P1-6] Testes de frontend (componentes críticos)**

Adicionar Vitest + React Testing Library. Prioridade: `HomeTab` (busca), `ListsTab` (toggle, swap), `AuthScreen` (login flow).

---

### P2 — Improvement (backlog)

- **Mapa real**: Substituir imagem estática por Leaflet.js com marcadores reais
- **Persistir preferências**: `notificationsEnabled` via Supabase user metadata
- **Histórico de buscas**: Armazenar em localStorage ou no backend
- **Remover `@google/genai`**: Dependência não usada (`npm uninstall @google/genai`)
- **Padronizar idioma**: Escolher PT-BR ou EN para toda a UI; ScanTab tem strings em PT-BR enquanto o resto é EN
- **CI/CD**: Adicionar GitHub Actions com `lint`, `typecheck`, `test` para backend e frontend
- **Testes e2e**: Playwright para fluxo completo login → busca → adicionar à lista → confirmar compra

---

### P3 — Technical Debt

- Extrair constante `AVG_PRICE_MARKUP` para config compartilhada (existe duplicado: frontend e backend aplicam 15% de forma independente)
- Tipar corretamente os `as any` em `stores.service.ts` e `supabase.service.ts`
- Mapear `deal.id → marker.id` com estrutura de dados no `MapTab` em vez de if-chain hardcoded
- Adicionar `@Controller('stores')` prefix consistente no `StoresController`
- Remover import morto `ACTIVE_LIST_ITEMS` de `ListsTab.tsx`

---

## Final Recommendation

**O único item que desbloqueia tudo é o P0-1: criar a tela de autenticação.**

Sem auth, o usuário não pode ter uma sessão; sem sessão o `apiClient.ts` não envia token; sem token `/lists`, `/savings` e `/account` retornam 401 sempre. Uma vez que o usuário consegue logar, os P0-2 a P0-5 (conexão das telas ao backend) podem ser implementados em sequência — e aí o app para de ser uma demo estática e passa a funcionar com dados reais. Toda a camada de backend está bem construída e aguardando ser consumida.
