---
origem: user-story
contexto: backend
status: draft
criado_em: 2026-06-04
fullstack: true
---

# Spec: PriceCheck — Backend NestJS + Supabase e integração do Frontend

## User Story (origem)

> Como **time de produto do PriceCheck**, quero **validar o frontend existente, corrigir seus pontos frágeis e criar um backend em NestJS integrado ao Supabase via docker compose**, para **transformar o protótipo de assistente de compras (hoje 100% mockado) em uma aplicação real com dados persistidos, autenticação e API consumível pelo app**.

### Contexto adicional fornecido

- Frontend já existe em `frontend/` (React 19 + Vite 6 + Tailwind v4, app "PriceCheck").
- Backend deve ser criado do zero em `backend/` (hoje vazio).
- Stack decidida com o usuário:
  - **Supabase Cloud** (projeto gerenciado) + **NestJS rodando em docker compose**.
  - Acesso a dados no NestJS via **`@supabase/supabase-js`** (PostgREST + RLS).
  - Autenticação via **Supabase Auth (GoTrue / JWT)**, validado no NestJS.
  - Frontend será **integrado ao backend real** (remoção do mock `data.ts` como fonte primária).

## Contexto

PriceCheck é um **Smart Grocery Assistant**: comparação de preços, histórico/tendências, previsão de preço, scanner de código de barras, mapa colaborativo (crowdsourcing) e tracker de economia em listas de compras.

Bounded contexts identificados a partir do frontend:

| Bounded Context | Domínio | Origem no frontend |
|---|---|---|
| **Catalog & Pricing** | Produtos, preços atuais/históricos, tendências 90d | `INITIAL_PRODUCTS`, `Product`, `PriceHistoryView` |
| **Shopping Lists** | Listas, itens, alternativas/economia | `ACTIVE_LIST_ITEMS`, `ListItem`, `ListsTab` |
| **Stores & Geo (Community Map)** | Lojas, marcadores no mapa, deals colaborativos | `INITIAL_MAP_MARKERS`, `CROWDSOURCED_DEALS`, `MapTab` |
| **Scanning** | Lookup de produto por código de barras | `ScanTab`, `Product.barcode` |
| **Savings & Stats** | Histórico de economia, agregados mensais | `RECENT_SAVINGS_HITS`, `MONTHLY_SAVINGS_CHART`, `StatsTab` |
| **Identity & Access** | Usuário autenticado, dados por usuário | Supabase Auth (novo) |

Arquitetura alvo:

```
[ Frontend React/Vite ] --HTTPS/JWT--> [ NestJS API (docker) ] --supabase-js--> [ Supabase Cloud ]
                                                                                  ├─ Postgres (RLS)
                                                                                  ├─ GoTrue (Auth/JWT)
                                                                                  └─ Storage (imagens)
```

## Problema

Hoje o frontend é um **protótipo de alta fidelidade, porém inteiramente estático**:

- Todos os dados vêm de `frontend/src/data.ts` (produtos, listas, mapa, deals, savings) — nada é persistido.
- Não há camada de API, autenticação, nem persistência; mutações (toggle/add/swap de itens) vivem só no estado React e se perdem no reload.
- Capacidade declarada `MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API` (`metadata.json`) e `GEMINI_API_KEY` (`.env.example`) **não estão implementadas** em nenhum lugar do código.
- Usabilidade/qualidade: uso de `alert()` para ações de produto (`App.tsx:102`, `ListsTab.tsx:266`, `PriceHistoryView.tsx:65`), imagens hotlinked de domínio `googleusercontent.com` (frágeis), `lint` é apenas `tsc --noEmit` (sem ESLint).

Isso impede que o app evolua para multiusuário, dados reais, colaboração de fato (crowdsourcing) e métricas persistidas.

## Objetivo

- [ ] Subir um backend NestJS containerizado conectado ao Supabase Cloud, exposto ao frontend via REST + JWT.
- [ ] Modelar e migrar o schema Postgres (produtos, preços históricos, listas, itens, lojas, deals, savings) com RLS por usuário.
- [ ] Substituir os mocks do frontend por chamadas reais à API, mantendo a UX atual (loading/erro/otimismo).
- [ ] Autenticação via Supabase Auth integrada no frontend e validada no NestJS.
- [ ] `docker compose up` sobe a API (e dependências locais de apoio), com `.env` documentado.
- [ ] Corrigir os pontos frágeis do frontend (alerts → toasts, env, ESLint, assets, camada HTTP).

## Requisitos Funcionais

### Backend (API)

- RF01: A API deve expor endpoints REST para **listar e buscar produtos** com preço atual, histórico e tendência 90d.
- RF02: A API deve permitir **buscar um produto por código de barras** (`GET /products/barcode/:code`) para o fluxo de scan.
- RF03: A API deve permitir **CRUD de listas de compras** do usuário autenticado (criar lista, listar, obter, remover).
- RF04: A API deve permitir **gerenciar itens da lista**: adicionar, marcar/desmarcar (`checked`), remover e **trocar por alternativa** (swap) recalculando preços/economia.
- RF05: A API deve expor **lojas e marcadores de mapa** e **deals colaborativos** (crowdsourced), incluindo `updatedTimeLabel` derivado do timestamp real.
- RF06: A API deve permitir que um usuário **submeta um deal** (preço observado de um produto em uma loja) — base do crowdsourcing.
- RF07: A API deve expor **histórico de economia** e **agregados mensais** do usuário (alimenta `StatsTab`).
- RF08: A API deve calcular, para um item, a **melhor loja/preço (`bestPriceAt`/`bestPrice`)** a partir dos deals/preços disponíveis.
- RF09: Todos os endpoints de dados do usuário (listas, savings) devem exigir **JWT do Supabase Auth** e escopar por `user_id`.

### Frontend (integração + correções)

- RF10: O frontend deve consumir a API real para Produtos, Listas, Mapa, Deals e Stats, removendo `data.ts` como fonte primária (pode permanecer como fixture de teste/fallback de dev).
- RF11: O frontend deve ter **fluxo de autenticação** (login/sessão) usando Supabase, anexando o JWT às requisições.
- RF12: As mutações de lista (toggle/add/delete/swap) devem **persistir via API** com atualização otimista e rollback em erro.
- RF13: Substituir `alert(...)` por componente de **toast/notificação** não bloqueante.
- RF14: Centralizar URL da API e chaves públicas em variáveis `import.meta.env` (`VITE_*`), com `.env.example` atualizado.

## Requisitos Não Funcionais

- RNF01 (Segurança): Segredos (`SUPABASE_SERVICE_ROLE_KEY`, JWT secret) **somente no backend**; o frontend usa apenas `anon key` e URL pública.
- RNF02 (Segurança): **RLS habilitada** em todas as tabelas com dados de usuário; service role usada só no backend para operações administrativas.
- RNF03 (LGPD): Dados pessoais (usuário, listas, histórico de economia, localização aproximada de scans) tratados sob base legal; endpoint/rotina de exclusão de conta e dados associada ao usuário (direito de eliminação).
- RNF04 (Performance): Respostas de listagem ≤ 300ms p95 com índices adequados (`barcode`, `user_id`, `product_id`).
- RNF05 (Observabilidade): Logs estruturados (request id, user id, latência) e healthcheck `GET /health`.
- RNF06 (Config): 12-factor — toda configuração por env; nenhuma credencial commitada (`.gitignore` já cobre `.env*`).
- RNF07 (Qualidade): `lint` (ESLint), `typecheck`, testes unitários e e2e rodando em CI antes do merge.
- RNF08 (CORS): API deve restringir CORS à origem do frontend (`APP_URL`/`VITE` origin), não usar `*` em produção.
- RNF09 (Portabilidade): `docker compose up` deve subir o ambiente sem passos manuais além de preencher `.env`.

## Regras de Negócio

- RN01: `bestPrice` de um produto = menor preço válido entre deals/preços de lojas; `bestPriceAt` = loja correspondente.
- RN02: Ao **trocar item por alternativa** (swap), o item assume `name`/`price` da alternativa, `avgPrice` é recalculado e a `alternative` é removida (comportamento atual de `App.tsx:34`).
- RN03: `percentVsLastMonth` / variação é derivado de `currentPrice` vs `historicalPrice` (mês anterior) — calculado no backend, não enviado pelo cliente.
- RN04: Um usuário só acessa/edita **suas próprias** listas, itens e histórico de economia (isolamento por `user_id` via RLS).
- RN05: `listsCount` (badge da navbar) = itens **não marcados** (`!checked`) da lista ativa.
- RN06: Deal colaborativo expira/é sinalizado como "antigo" conforme `updated_at` (label "Updated X mins/hours ago" calculado no servidor ou no client a partir do timestamp ISO).
- RN07: Catálogo de produtos e lojas é **leitura pública** (sem auth); contribuições (deals) e dados pessoais exigem auth.
- RN08: Economia (`savings`) de um item = `avgPrice - bestPrice` (não pode ser negativa; piso 0).

## Arquitetura Impactada

### Novo — `backend/`

```
backend/
├── src/
│   ├── main.ts                      # bootstrap, CORS, ValidationPipe global
│   ├── app.module.ts
│   ├── config/                      # config tipada (env) + validação (joi/zod)
│   ├── common/
│   │   ├── guards/jwt-auth.guard.ts # valida JWT do Supabase
│   │   ├── decorators/current-user.decorator.ts
│   │   └── filters/http-exception.filter.ts
│   ├── supabase/
│   │   ├── supabase.module.ts       # provê client anon + service-role
│   │   └── supabase.service.ts
│   ├── products/                    # Catalog & Pricing
│   ├── lists/                       # Shopping Lists (+ items)
│   ├── stores/                      # Stores & Map + crowdsourced deals
│   ├── savings/                     # Savings & Stats
│   └── health/                      # GET /health
├── test/                            # e2e
├── Dockerfile
├── .env.example
└── docker-compose.yml               # serviço api (+ apoio local opcional)
```

### Modificado — `frontend/`

```
frontend/src/
├── lib/
│   ├── apiClient.ts        # NOVO: fetch wrapper c/ baseURL + Authorization
│   └── supabaseClient.ts   # NOVO: createClient(anon)
├── services/               # NOVO: products.service.ts, lists.service.ts, ...
├── hooks/                  # NOVO: useProducts, useLists (loading/erro/otimista)
├── components/ui/Toast.tsx # NOVO: substitui alert()
├── data.ts                 # vira fixture de teste/fallback dev (não fonte primária)
└── App.tsx, components/*    # ajustados p/ consumir hooks/serviços
```

### Schema Supabase (Postgres)

```
products(id, name, brand, size, category, current_price, avg_price,
         historical_price, image_url, barcode UNIQUE, sparkline_type, created_at)
product_price_history(id, product_id FK, price, captured_at)        -- trend90d
stores(id, name, lat, lng, created_at)
deals(id, product_id FK, store_id FK, price, badge, created_by FK auth.users,
      created_at)                                                   -- crowdsourcing
shopping_lists(id, user_id FK auth.users, name, created_at)
list_items(id, list_id FK, product_id FK NULL, name, size, category,
           avg_price, best_price, checked, image_url, alternative JSONB)
savings_history(id, user_id FK auth.users, name, store_name, savings, created_at)
```

## Fluxo Técnico

**Exemplo: marcar item da lista como comprado**

1. Usuário toca o checkbox → `useLists.toggleItem(id)` faz update otimista no estado.
2. `lists.service.ts` chama `PATCH /lists/:listId/items/:itemId` com `{ checked }` e header `Authorization: Bearer <jwt>`.
3. `JwtAuthGuard` valida o JWT (Supabase) e injeta `user_id`.
4. `ListsController` → `ListsService.toggleItem(userId, listId, itemId, checked)`.
5. `ListsService` usa `supabase-js` (service role) com filtro `user_id`/`list_id` (defesa em profundidade + RLS).
6. Retorna o item atualizado → frontend confirma; em erro, faz rollback do estado otimista e mostra toast.

**Exemplo: scan de código de barras**

1. `ScanTab` detecta/seleciona `barcode`.
2. `products.service.ts` → `GET /products/barcode/:code`.
3. `ProductsService` consulta `products` por `barcode`; agrega `bestPrice/bestPriceAt` de `deals`.
4. Retorna `Product`; frontend abre `PriceHistoryView`.

## Estrutura de Pastas

(ver "Arquitetura Impactada" — `backend/src/<módulo>` com `controller`, `service`, `dto/`, e `*.module.ts`; frontend ganha `lib/`, `services/`, `hooks/`, `components/ui/`).

## Contratos / API

> Base URL: `${VITE_API_URL}` (ex.: `http://localhost:3001`). Erros padronizados (ver Casos de Erro).

### `GET /products`

**Auth**: pública
**Query**: `?category=string&search=string`
**Response `200`**:

```json
[{
  "id": "prod_1",
  "name": "Organic Whole Milk",
  "brand": "FarmFresh Dairy",
  "size": "1 Gallon",
  "category": "Dairy",
  "currentPrice": 5.49,
  "avgPrice": 5.49,
  "historicalPrice": 5.25,
  "percentVsLastMonth": "+4%",
  "imageUrl": "https://...",
  "sparklineType": "up",
  "trend90d": [30,40,50,70,80],
  "bestPriceAt": "Grocerly",
  "bestPrice": 5.15,
  "barcode": "78910001"
}]
```

### `GET /products/:id`

**Auth**: pública — retorna `Product` com `trend90d` completo (de `product_price_history`).

### `GET /products/barcode/:code`

**Auth**: pública
**Response `200`**: `Product` | **`404`** se não encontrado.

### `GET /lists`

**Auth**: Bearer JWT — listas do usuário.

### `POST /lists`

**Auth**: Bearer JWT
**Request**:

```json
{ "name": "string — nome da lista" }
```

**Response `201`**: lista criada.

### `GET /lists/:listId/items` · `POST /lists/:listId/items`

**Auth**: Bearer JWT
**POST Request** (`AddListItemDto`):

```json
{
  "productId": "string | null — referência ao catálogo (opcional)",
  "name": "string",
  "size": "string",
  "category": "string",
  "price": "number — best price observado"
}
```

### `PATCH /lists/:listId/items/:itemId`

**Auth**: Bearer JWT — `{ "checked": boolean }` (toggle) ou swap (ver abaixo).

### `POST /lists/:listId/items/:itemId/swap`

**Auth**: Bearer JWT — aplica a alternativa (RN02). **Response `200`**: item atualizado.

### `DELETE /lists/:listId/items/:itemId`

**Auth**: Bearer JWT — **`204`**.

### `GET /stores/map`

**Auth**: pública — marcadores p/ `MapTab`:

```json
[{ "id":"marker_1","lat":37.77,"lng":-122.41,"price":4.99,"storeName":"Supermarket A" }]
```

### `GET /deals` · `POST /deals`

**Auth**: GET pública; POST Bearer JWT (crowdsourcing).
**POST Request** (`CreateDealDto`):

```json
{ "productId": "string", "storeId": "string", "price": "number", "badge": "string | null" }
```

### `GET /savings/history` · `GET /savings/monthly`

**Auth**: Bearer JWT — alimenta `StatsTab` (histórico e agregados mensais).

### `GET /health`

**Auth**: pública — `{ "status": "ok", "supabase": "up" }`.

## DTOs

```typescript
// lists/dto/add-list-item.dto.ts
import { IsString, IsNumber, IsOptional, Min, MaxLength } from 'class-validator';

export class AddListItemDto {
  @IsOptional() @IsString()
  productId?: string;

  @IsString() @MaxLength(120)
  name: string;

  @IsString() @MaxLength(60)
  size: string;

  @IsString() @MaxLength(60)
  category: string;

  @IsNumber() @Min(0)
  price: number;
}

// lists/dto/update-list-item.dto.ts
import { IsBoolean } from 'class-validator';
export class UpdateListItemDto {
  @IsBoolean()
  checked: boolean;
}

// stores/dto/create-deal.dto.ts
import { IsString, IsNumber, IsOptional, Min } from 'class-validator';
export class CreateDealDto {
  @IsString() productId: string;
  @IsString() storeId: string;
  @IsNumber() @Min(0) price: number;
  @IsOptional() @IsString() badge?: string;
}

// lists/dto/create-list.dto.ts
import { IsString, MaxLength } from 'class-validator';
export class CreateListDto {
  @IsString() @MaxLength(80)
  name: string;
}
```

## Casos de Erro

| Código | Mensagem | Quando ocorre |
|--------|----------|---------------|
| 400 | `Validation failed` | Body/Query inválido (class-validator) |
| 401 | `Missing or invalid token` | JWT ausente/expirado/ inválido em rota protegida |
| 403 | `Forbidden resource` | Token válido mas recurso pertence a outro `user_id` |
| 404 | `Product/List/Item not found` | Recurso inexistente (inclui barcode sem match) |
| 409 | `Barcode already exists` | Conflito ao cadastrar produto/deal duplicado |
| 422 | `Cannot swap: item has no alternative` | Swap em item sem `alternative` (RN02) |
| 502 | `Upstream Supabase error` | Falha de comunicação com Supabase |

## Critérios de Aceite

- [ ] CA01: Dado `docker compose up` com `.env` preenchido, quando acesso `GET /health`, então recebo `200 {status:"ok"}`.
- [ ] CA02: Dado um barcode existente, quando chamo `GET /products/barcode/:code`, então recebo o `Product` correspondente; barcode inexistente retorna `404`.
- [ ] CA03: Dado usuário autenticado, quando crio lista e adiciono item via API, então o item persiste e reaparece após reload do frontend.
- [ ] CA04: Dado um item com alternativa, quando faço swap, então `name`/`bestPrice` mudam, `avgPrice` é recalculado e `alternative` some (RN02).
- [ ] CA05: Dado usuário A, quando tento acessar lista do usuário B, então recebo `403`/`404` (RLS + escopo).
- [ ] CA06: Dado o frontend integrado, quando marco/desmarco item, então a mudança persiste e o badge `listsCount` reflete itens não marcados (RN05).
- [ ] CA07: Dado um endpoint protegido sem JWT, então recebo `401`.
- [ ] CA08: Nenhum segredo de service role aparece no bundle do frontend (apenas `anon key`/URL).
- [ ] CA09: `npm run lint` e `npm run typecheck` passam no backend; e2e do happy-path passa.
- [ ] CA10: Toda ação que hoje usa `alert()` passa a usar toast não bloqueante.

## Perguntas em Aberto

- [ ] Q01: A capacidade Gemini (`metadata.json`) será implementada (ex.: previsão de preço / sugestão de alternativa) nesta fase ou fica fora do escopo? Onde rodaria — NestJS (server-side)?
Na verdade vamos implementar um microserviço com Python Flask que fara uso de algumas estrategias para busca de preço sefaz utilizando buscar preços: <https://buscapreco.sefaz.am.gov.br/home>
- [ ] Q02: `trend90d` deve vir de histórico real (`product_price_history`) ou permanece sintético até haver coleta de preços?
Devemos apresentar o historico real, mas termos uma base de dados da cesta basica, que deve ser cacheada para facilitar as consultas do usuario
- [ ] Q03: Origem dos dados iniciais de catálogo/lojas: seed a partir de `data.ts`, importação ou cadastro manual?
Vamos rodar o buscador de preços para gerar uma base de dados inicial e os preços serão atualizados com o tempo.  
- [ ] Q04: As imagens hotlinked (`googleusercontent.com`) migram para Supabase Storage? Necessário por estabilidade/RNF.
Sim, vamos migrar as imagens para Supabase Storage.
- [ ] Q05: Mapa: manter posicionamento `top%/left%` (mock visual) ou usar lat/lng com mapa real (ex.: tiles)? Impacta `stores/map`.
Manter o mock visual por enquanto.
- Colocar um banner simples sobre a tela que sera implementado na tela de mapas com o texto:
"Você está no bairro Alvorada
Os preços apresentados são aproximados e servem apenas como referência."
Banner com escrita Implementação em breve.
- [ ] Q06: Multi-tenant/colaboração: deals são globais (qualquer usuário vê) e moderados? Há reputação/validação de deal?
Avaliar depois
- [ ] Q07: Estratégia de ambientes Supabase (dev/prod) e migrations (Supabase CLI vs SQL versionado no repo).
dev e prod usando supabase CLI

## Estratégia de Testes

### Testes Unitários (backend)

- `ProductsService`: lookup por barcode, cálculo de `bestPrice/bestPriceAt`, agregação de `trend90d`.
- `ListsService`: toggle, add, delete, swap (RN02), isolamento por `user_id`.
- `SavingsService`: cálculo de savings (RN08, piso 0), agregados mensais.
- `JwtAuthGuard`: token válido/ inválido/ expirado.

### Testes de Integração / e2e (backend)

- `GET /health` com Supabase mockado/stub.
- Fluxo autenticado: criar lista → add item → toggle → swap → delete (com Supabase de teste ou client mockado).
- Acesso cruzado entre usuários retorna `403`/`404`.
- Rotas públicas (`/products`, `/stores/map`, `/deals` GET) acessíveis sem token.

### Frontend

- Hooks (`useLists`) com update otimista e rollback em erro (mock do `apiClient`).
- `apiClient` anexa `Authorization` quando há sessão.

### Cobertura mínima esperada

- Lógica de domínio (services): 90%.
- Controllers/endpoints: happy-path + principais erros (401/403/404/422).

## Checklist de Implementação

### Backend

- [ ] Scaffold NestJS em `backend/` (`@nestjs/cli`), ESLint + Prettier + tsconfig.
- [ ] `SupabaseModule` provendo client `anon` e `service-role` a partir de config tipada.
- [ ] `JwtAuthGuard` validando JWT do Supabase + `@CurrentUser()` decorator.
- [ ] Filtro global de exceções (formato de erro padronizado) e `ValidationPipe` global.
- [ ] Migrations/schema Postgres + RLS + índices (`barcode`, `user_id`, `product_id`).
- [ ] Módulos `products`, `lists`, `stores`, `savings`, `health` (controller + service + DTOs).
- [ ] CORS restrito à origem do frontend; `GET /health`.
- [ ] `Dockerfile` (multi-stage) + `docker-compose.yml` (serviço `api`); `.env.example`.
- [ ] Seed inicial (a partir de `data.ts`) — condicionado à Q03.
- [ ] Testes unitários + e2e; `lint` + `typecheck` no CI.

### Frontend (correções + integração)

- [ ] Adicionar ESLint (hoje `lint` = só `tsc --noEmit`).
- [ ] `lib/apiClient.ts` + `lib/supabaseClient.ts`; envs `VITE_API_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`; atualizar `.env.example`.
- [ ] Camada `services/` + `hooks/` consumindo a API; remover `data.ts` como fonte primária.
- [ ] Fluxo de auth (login/sessão) com Supabase; anexar JWT às requisições.
- [ ] Persistir mutações de lista com update otimista + rollback.
- [ ] Componente `Toast` substituindo `alert()` (`App.tsx:102`, `ListsTab.tsx:266`, `PriceHistoryView.tsx:65`).
- [ ] Tratar estados de loading/erro/empty nas abas.
- [ ] (Q04) Migrar imagens para Supabase Storage.

### Revisão de segurança / LGPD

- [ ] Service role nunca exposta no frontend (CA08).
- [ ] RLS validada por testes de acesso cruzado.
- [ ] Endpoint/rotina de exclusão de conta e dados (RNF03).
