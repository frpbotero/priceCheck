---
origem: user-story
contexto: backend
status: draft
criado_em: 2026-06-04
servico: price-monitor (Python/FastAPI)
us: US-001
---

# Spec: Consulta e Monitoramento de Preços da Cesta Básica (Busca Preço SEFAZ-AM)

## User Story (origem)

> Como **sistema de monitoramento de preços**, quero **consultar diariamente os preços dos produtos da cesta básica no portal Busca Preço da SEFAZ-AM**, para **acompanhar a evolução dos preços praticados pelas principais redes de supermercados de Manaus e manter um histórico de variações**.

**Identificador:** US-001
**Portal alvo:** <https://buscapreco.sefaz.am.gov.br/home>

> Nota de stack: este é um **microserviço novo, separado** do PriceCheck (NestJS).
> Proposto em **Python 3.12 + FastAPI + SQLAlchemy + PostgreSQL + APScheduler**, com
> exposição **REST** e (opcional) **gRPC**. Convive com o monorepo como serviço
> independente (sugestão de pasta raiz: `price-monitor/`).

## Contexto

Bounded context: **Price Intelligence / Market Monitoring** (Manaus/AM). O serviço
coleta e historiza preços públicos da cesta básica a partir do portal Busca Preço da
SEFAZ-AM, normaliza estabelecimentos em redes canônicas e expõe consulta de histórico.

Pode futuramente alimentar o produto **PriceCheck** (ver
[[pricecheck-stack-decisions]]) como fonte de dados de preço regional, mas é
**deployável e operável de forma autônoma**.

Domínios internos:

| Subdomínio | Responsabilidade |
|---|---|
| **Catálogo (cesta básica)** | Cadastro dos produtos monitorados |
| **Integração SEFAZ** | Coleta de preços no Busca Preço (API interna ou scraping) |
| **Normalização de mercados** | Agrupar nomes/variações em redes canônicas |
| **Histórico de preços** | Persistência append-only das coletas |
| **Agendamento** | Job diário que orquestra a coleta |
| **Observabilidade/Segurança** | Health, métricas, auth, rate limit, auditoria |

## Problema

Atualmente não há coleta sistemática nem histórico dos preços praticados pelas
principais redes de Manaus. As consultas ao Busca Preço são manuais, pontuais e não
versionadas, o que impede análise de tendência, comparação entre redes e detecção de
variações. Além disso, o portal apresenta o **mesmo estabelecimento sob nomes
diferentes** (filiais, razão social, CNPJ), dificultando a agregação por rede.

Sem este serviço, não é possível responder "qual a evolução do preço do arroz na rede
DB nos últimos 90 dias?" de forma confiável e automática.

## Objetivo

- [ ] Endpoint de cadastro/listagem de produtos da cesta básica (persistidos em `cesta_basica`).
- [ ] Cliente de integração que consulta o Busca Preço por nome de produto e retorna preços por estabelecimento.
- [ ] Normalização de estabelecimentos para as 8 redes canônicas (DB, Nova Era, Atacadão, Baratão da Carne, Vitória, Veneza, Rodrigues, Carrefour).
- [ ] Persistência **append-only** de cada coleta em `preco_historico` (nenhum preço sobrescrito).
- [ ] Job agendado diário (`0 2 * * *`) que coleta preços de todos os produtos ativos.
- [ ] Endpoint de coleta manual sob demanda e endpoint de histórico por produto.
- [ ] Observabilidade (`/health`, `/metrics`), segurança (API Key/JWT, rate limit) e logs estruturados.
- [ ] **Fase 0 — Discovery Técnica** documentando como o portal expõe os dados (ver Perguntas em Aberto).

## Requisitos Funcionais

### Catálogo

- RF01: O sistema deve expor `POST /produtos` para cadastrar um produto monitorado, persistindo em `cesta_basica`.
- RF02: Cada produto deve conter `id`, `descricao`, `categoria` (opcional), `ativo` (default true) e `criado_em`.
- RF03: O sistema deve expor `GET /produtos` para listar produtos cadastrados (com filtro por `ativo`).

### Coleta

- RF04: O sistema deve consultar o Busca Preço da SEFAZ-AM **pelo nome (descrição)** do produto cadastrado.
- RF05: O sistema deve retornar os preços encontrados por estabelecimento (nome do mercado, nome do produto retornado, preço, data de coleta).
- RF06: O sistema deve expor `POST /produtos/{id}/consultar` para disparar coleta manual de um produto e responder a quantidade de registros coletados.

### Normalização

- RF07: O sistema deve mapear cada estabelecimento retornado para uma das **redes canônicas** via dicionário de aliases (`MARKET_ALIASES`).
- RF08: O sistema deve aplicar **matching aproximado** (ex.: `rapidfuzz`) para variações não previstas no dicionário, acima de um limiar configurável.
- RF09: Registros que não casarem com nenhuma rede conhecida devem ser tratados conforme política definida (ver Q05) — sugestão: persistir com `rede = "DESCONHECIDA"` e sinalizar para revisão.

### Histórico

- RF10: O sistema deve persistir **toda** coleta em `preco_historico` sem sobrescrever registros anteriores (append-only).
- RF11: O sistema deve expor `GET /produtos/{id}/historico` retornando `rede`, `preco`, `data` (com filtros por período/rede — ver Q06).

### Agendamento

- RF12: Um job agendado deve executar **diariamente às 02:00** (`0 2 * * *`).
- RF13: O job deve consultar **todos os produtos ativos**, normalizar mercados e registrar os preços com a data da coleta.
- RF14: O job deve gerar logs estruturados e métricas (produtos processados, coletas, falhas, duração).

### Operação

- RF15: O sistema deve expor `GET /health` e `GET /metrics` (Prometheus).

## Requisitos Não Funcionais

- RNF01 (Performance): Coletar até **100 produtos em < 30 minutos**.
- RNF02 (Escalabilidade): Buscas executadas em **paralelo** com **pool de conexões HTTP** e limite de concorrência configurável.
- RNF03 (Resiliência): Retry com backoff exponencial e timeout por requisição ao portal; uma falha isolada de produto não aborta o lote.
- RNF04 (Observabilidade): Logs estruturados (JSON), métricas Prometheus em `/metrics`, health check em `/health`.
- RNF05 (Segurança): Autenticação por **API Key ou JWT** nos endpoints de escrita/consulta; **rate limiting**; **auditoria** das consultas/coletas.
- RNF06 (Config): 12-factor; toda configuração por variáveis de ambiente; nenhum segredo commitado.
- RNF07 (Conformidade/Ética de coleta): Respeitar `robots.txt`/termos do portal público, identificar `User-Agent`, throttling cortês; tratar como dado público da SEFAZ.
- RNF08 (Portabilidade): Empacotamento em container + `docker compose` (API + Postgres + scheduler).
- RNF09 (Integridade temporal): `data_coleta` sempre registrada em timezone consistente (sugestão: armazenar em UTC; portal opera em America/Manaus).

## Regras de Negócio

- RN01: **Append-only** — nenhum registro de `preco_historico` é atualizado ou removido por coleta; cada coleta gera novas linhas.
- RN02: A **busca** usa a `descricao` do produto cadastrado como termo de consulta no portal.
- RN03: Somente produtos com `ativo = true` entram no job diário.
- RN04: Cada estabelecimento é resolvido para **exatamente uma** rede canônica (aliases exatos têm prioridade sobre fuzzy match).
- RN05: As 8 redes canônicas monitoradas: **DB, Nova Era, Atacadão, Baratão da Carne, Vitória, Veneza, Rodrigues, Carrefour**.
- RN06: O dicionário de aliases é a fonte de verdade para normalização; novas variações observadas devem poder ser incorporadas sem deploy de código (ver Q05/Q07).
- RN07: Fuzzy match só decide a rede quando o score ≥ limiar (sugestão 90); abaixo disso, `DESCONHECIDA`.
- RN08: `preco` é monetário `NUMERIC(10,2)`; valores não parseáveis são descartados e logados (não persistidos como 0).
- RN09: Um `supermercado` (estabelecimento físico/nome oficial) pertence a uma `rede`; coletas referenciam o `supermercado_id` resolvido (ou um placeholder de rede — ver Q03).

## Arquitetura Impactada

```
                    +------------------+
                    | Cliente / API    |
                    +--------+---------+
                             | HTTP (REST) / gRPC
                    +--------v---------+
                    | price-monitor    |
                    |  (FastAPI)       |
                    |  api/ application/|
                    |  domain/ infra/  |
                    +----+--------+----+
       BuscaPrecoClient |        | repositories (SQLAlchemy)
         (httpx/scrape) |        |
            +-----------v--+   +-v------------------+
            | Busca Preço  |   | PostgreSQL          |
            | SEFAZ-AM     |   | cesta_basica        |
            +--------------+   | supermercado        |
                               | preco_historico     |
            APScheduler -------+ (job diário 02:00)  |
                               +---------------------+
```

Camadas (Clean Architecture):

- `api/rest`, `api/grpc` — controllers/handlers (sem regra de negócio).
- `application/use_cases`, `application/services` — orquestração (CadastrarProduto, ColetarPrecos, ConsultarHistorico, NormalizarMercado).
- `domain/entities`, `domain/repositories` — entidades (`Produto`, `Supermercado`, `PrecoHistorico`, `PriceResult`) e **interfaces** de repositório/cliente.
- `infrastructure/database`, `infrastructure/sefaz_client`, `infrastructure/scheduler` — implementações (SQLAlchemy, httpx/scraper, APScheduler).

## Fluxo Técnico

**Coleta (manual ou agendada):**

1. Trigger: `POST /produtos/{id}/consultar` ou job APScheduler (`0 2 * * *`).
2. `ColetarPrecosUseCase` busca o(s) produto(s) ativo(s) via `ProdutoRepository`.
3. Para cada produto, `BuscaPrecoClient.search_product(descricao)` consulta o portal (concorrência limitada, retry/backoff).
4. Cada `PriceResult.market_name` passa por `NormalizarMercadoService` (aliases exatos → fuzzy `rapidfuzz` → `DESCONHECIDA`).
5. Resolve/obtém `supermercado_id` (upsert por `nome_oficial`/rede).
6. `PrecoHistoricoRepository.append(produto_id, supermercado_id, preco, data_coleta)` (append-only).
7. Métricas e logs são emitidos (coletados, falhas, duração).

**Cadastro:** `POST /produtos` → `CadastrarProdutoUseCase` → `ProdutoRepository.create` → retorna `id`.

**Histórico:** `GET /produtos/{id}/historico` → `ConsultarHistoricoUseCase` → join `preco_historico × supermercado` → lista por rede/preço/data.

## Estrutura de Pastas

```
price-monitor/
└── src/
    ├── api/
    │   ├── rest/                 # routers FastAPI (produtos, historico, health, metrics)
    │   └── grpc/                 # (opcional) serviço gRPC + protos
    ├── application/
    │   ├── services/             # NormalizarMercadoService, ...
    │   └── use_cases/            # CadastrarProduto, ColetarPrecos, ConsultarHistorico
    ├── domain/
    │   ├── entities/             # Produto, Supermercado, PrecoHistorico, PriceResult
    │   └── repositories/         # interfaces (ProdutoRepository, PrecoHistoricoRepository, BuscaPrecoClient)
    ├── infrastructure/
    │   ├── database/             # engine, models SQLAlchemy, repos concretos, migrations (Alembic)
    │   ├── scheduler/            # APScheduler setup + job de coleta
    │   └── sefaz_client/         # cliente httpx/scraper + MARKET_ALIASES + fuzzy match
    └── main.py                   # bootstrap FastAPI + scheduler + DI
```

## Banco de Dados

```sql
CREATE TABLE cesta_basica (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    descricao VARCHAR(255) NOT NULL,
    categoria VARCHAR(100),
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE supermercado (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome_oficial VARCHAR(255) NOT NULL,
    rede VARCHAR(100) NOT NULL
);
CREATE UNIQUE INDEX ux_supermercado_nome ON supermercado (nome_oficial);
CREATE INDEX ix_supermercado_rede ON supermercado (rede);

CREATE TABLE preco_historico (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    produto_id UUID NOT NULL REFERENCES cesta_basica (id),
    supermercado_id UUID NOT NULL REFERENCES supermercado (id),
    preco NUMERIC(10,2) NOT NULL,
    data_coleta TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX ix_preco_produto_data ON preco_historico (produto_id, data_coleta);
CREATE INDEX ix_preco_supermercado ON preco_historico (supermercado_id);
```

> Migrations versionadas via **Alembic** (RN01 exige que nenhuma migration faça `UPDATE`/`DELETE` de histórico).

## Contratos / API

### `POST /produtos`

**Auth**: API Key / JWT
**Request**:

```json
{ "descricao": "string — ex.: Arroz Tipo 1 5kg", "categoria": "string | null" }
```

**Response `201`**:

```json
{ "id": "uuid" }
```

### `GET /produtos`

**Auth**: API Key / JWT
**Query**: `?ativo=true`
**Response `200`**:

```json
[{ "id": "uuid", "descricao": "Arroz Tipo 1 5kg", "categoria": "Grãos", "ativo": true, "criado_em": "2026-06-04T10:00:00Z" }]
```

### `POST /produtos/{id}/consultar`

**Auth**: API Key / JWT — dispara coleta manual.
**Response `200`**:

```json
{ "produto": "Arroz Tipo 1 5kg", "coletados": 18 }
```

**`404`** se o produto não existe.

### `GET /produtos/{id}/historico`

**Auth**: API Key / JWT
**Query** (sugerido): `?rede=DB&desde=2026-05-01&ate=2026-06-04`
**Response `200`**:

```json
[{ "rede": "DB", "preco": 27.90, "data": "2026-06-04" }]
```

### `GET /health`

**Auth**: pública — `{ "status": "ok", "db": "up" }`.

### `GET /metrics`

**Auth**: pública (ou restrita à rede interna) — formato Prometheus.

### (Opcional) gRPC

Serviço espelhando os contratos REST (ver Q02 para decisão de incluir já ou adiar).

## DTOs

```python
# api/rest/schemas.py  (Pydantic v2)
from pydantic import BaseModel, Field, ConfigDict
from uuid import UUID
from datetime import datetime
from decimal import Decimal

class CriarProdutoRequest(BaseModel):
    descricao: str = Field(min_length=1, max_length=255)
    categoria: str | None = Field(default=None, max_length=100)

class ProdutoResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    descricao: str
    categoria: str | None
    ativo: bool
    criado_em: datetime

class ColetaResponse(BaseModel):
    produto: str
    coletados: int

class HistoricoItemResponse(BaseModel):
    rede: str
    preco: Decimal
    data: datetime

# domain — resultado do cliente SEFAZ
class PriceResult(BaseModel):
    market_name: str
    product_name: str
    price: Decimal
    collection_date: datetime
```

```python
# domain/repositories (interfaces)
from typing import Protocol

class BuscaPrecoClient(Protocol):
    async def search_product(self, product_name: str) -> list["PriceResult"]: ...
```

## Casos de Erro

| Código | Mensagem | Quando ocorre |
|--------|----------|---------------|
| 400 | Validation error | Body/Query inválido (Pydantic) |
| 401 | Unauthorized | API Key/JWT ausente ou inválido |
| 404 | Produto não encontrado | `{id}` inexistente em coleta/histórico |
| 409 | Produto já cadastrado | Descrição duplicada (se unicidade for adotada — Q04) |
| 429 | Too Many Requests | Rate limit excedido |
| 502 | Falha ao consultar Busca Preço | Erro/instabilidade do portal upstream |
| 503 | Coleta indisponível | Anti-bot/portal fora do ar; job marca falha e segue |
| 504 | Timeout na coleta | Requisição ao portal excedeu o timeout |

## Critérios de Aceite

- [ ] CA01: Dado `POST /produtos` com descrição válida, então o produto é persistido em `cesta_basica` e a resposta retorna `id`.
- [ ] CA02: Dado `GET /produtos`, então retorna a lista de produtos cadastrados (com filtro `ativo`).
- [ ] CA03: Dado um produto ativo, quando `POST /produtos/{id}/consultar`, então preços são coletados, normalizados por rede e persistidos, e a resposta informa `coletados`.
- [ ] CA04: Dado um estabelecimento "DB Cidade Nova"/"Supermercados DB LTDA", então é normalizado para a rede **DB**.
- [ ] CA05: Dado um nome não previsto, quando o fuzzy score ≥ limiar, então casa com a rede correta; caso contrário, `DESCONHECIDA` (RN07).
- [ ] CA06: Dadas duas coletas do mesmo produto/rede em dias diferentes, então ambas coexistem em `preco_historico` (nada sobrescrito — RN01).
- [ ] CA07: Dado o job das 02:00, então todos os produtos ativos são consultados e novos preços registrados com `data_coleta`.
- [ ] CA08: Dado 100 produtos, quando o job roda, então conclui em < 30 min (RNF01).
- [ ] CA09: Dado endpoint protegido sem API Key/JWT, então retorna `401`.
- [ ] CA10: Dado o portal indisponível para um produto, então a falha é logada/contabilizada e o lote continua (RNF03).
- [ ] CA11: `GET /health` e `GET /metrics` respondem corretamente.

## Perguntas em Aberto

- [ ] Q01 (**bloqueante — Fase 0 Discovery**): Como o Busca Preço expõe os dados — **API interna/AJAX (JSON)** ou **scraping HTML**? Há paginação/captcha/anti-bot? Isso define toda a implementação do `BuscaPrecoClient`.
- >     # Relatório de Discovery Técnico & ADR: Integração Busca Preço SEFAZ-AM

        Este documento formaliza as descobertas da **Fase 0 - Discovery Técnica** para a integração com o portal **Busca Preço Sefaz AM** (`https://buscapreco.sefaz.am.gov.br`), respondendo diretamente às dúvidas de arquitetura levantadas na **Q01**.

        ---

        ## 🔍 Resumo do Discovery Técnico

        A análise de tráfego e comportamento do portal durante buscas reais (como *Arroz Faccio*, *Feijão Tio João* e *Leite em pó Itambé*) revelou dados cruciais para o dimensionamento do **BuscaPrecoClient**.

        ### 1. Protocolo de Comunicação & Exposição dos Dados
        *   **Formato de Retorno**: O portal utiliza renderização do lado do servidor (**Server-Side Rendered - SSR**). Os dados de preços são expostos como **HTML bruto**, e não por uma API REST/JSON estruturada.
        *   **Endpoint de Busca e Paginação**: O acesso direto aos resultados ocorre através do endpoint:
            `POST https://buscapreco.sefaz.am.gov.br/item/grupo/page/{PAGE_NUMBER}`
            Onde `{PAGE_NUMBER}` é um inteiro sequencial (iniciando em `1`).
        *   **Payload do Request**: O request deve ser feito com `Content-Type: application/x-www-form-urlencoded; charset=UTF-8` contendo o parâmetro `descricaoProd` no corpo:
            ```http
            POST /item/grupo/page/1 HTTP/1.1
            Host: buscapreco.sefaz.am.gov.br
            Content-Type: application/x-www-form-urlencoded; charset=UTF-8

            descricaoProd=Arroz+Faccio
            ```
        *   **Tratamento de Acentuação**: Definir explicitamente `charset=UTF-8` no header resolve problemas de codificação no servidor Tomcat remoto, permitindo termos como `Leite em pó Itambé`.

        ---

        ## 🛡️ Barreiras de Segurança (Anti-Bot & Captcha)

        > [!IMPORTANT]
        > **Descoberta Crítica**: Embora a página inicial (`/home`) exiba um reCAPTCHA v2 do Google, o endpoint de busca e paginação de dados (`/item/grupo/page/{N}`) **não valida o CAPTCHA** e é **completamente stateless (sem estado)**.
        > 
        > Não é necessário resolver o CAPTCHA, nem persistir cookies ou sessões de navegação para obter os resultados. Requisições `POST` diretas a partir de um cliente HTTP simples (como Axios no Node.js) retornam o HTML de resultados com sucesso absoluto.

        ### Riscos de Bloqueio por IP/Volume (Rate Limiting)
        Apesar da ausência de captcha no endpoint de busca, o backend da Sefaz-AM monitora abusos. Para garantir a estabilidade do **BuscaPrecoClient**:
        1.  **Delay de Requisições**: Adicionar um delay aleatório de **1000ms a 1500ms** entre as requisições de página.
        2.  **Pool de User-Agents**: Rotacionar cabeçalhos de `User-Agent` de navegadores modernos comuns.
        3.  **Execução em Lote**: Executar as buscas de forma sequencial por produto (evitar disparar 100 buscas paralelas concorrentes, o que geraria bloqueio temporário do IP da aplicação).

        ---

        ## 📄 Estrutura do HTML & Mapeamento DOM

        Para converter o HTML recebido em dados estruturados dentro do NestJS (usando `cheerio` ou similar), o mapeamento dos seletores DOM é o seguinte:

        *   **Wrapper do Produto**: `div.card.small`
        *   **Nome do Produto**: Ler o atributo `data-tooltip` de `span.card-title` (evita nomes truncados com reticências). Exemplo: `LEITE PO ITAMBE DESN`.
        *   **Preço**: `.card-content .tb-valor-25 b` text. Limpar o prefixo `R$ ` e converter a vírgula para ponto antes de converter para float. Exemplo: `R$ 4,99` -> `4.99`.
        *   **Nome do Estabelecimento**: Ler o atributo `data-tooltip` de `p.truncate.tooltipped`. Exemplo: `ATACADAO S.A.`.
        *   **Endereço**: Ler o atributo `data-tooltip` de `span.truncate.tb-valor-10`.
        *   **Tempo de Captura**: `.card-content .tb-valor-10` text. Exemplo: `Há 27 minuto(s) 58 segundo(s)`.

        ---

        ## 🔄 Estratégia de Paginação ("Stop-on-Empty")

        O totalizer de itens informado na tela (ex: *Encontrados 325 itens nesta busca*) reflete a base histórica geral de notas fiscais emitidas, e **não** os itens que de fato serão exibidos na paginação atual (que é restrita a notas emitidas nas últimas 24 horas por padrão).
        *   **Problema**: Se tentarmos calcular o número de páginas dividindo o número total por 9 (itens por página), faremos requisições desnecessárias para páginas inexistentes ou vazias no final.
        *   **Solução**: Implementar a estratégia **Stop-on-Empty**:
            1.  Requisitar a página `1`.
            2.  Verificar se existem elementos `.card.small` no HTML ou se o texto do cabeçalho contém `Encontrados 0 itens nesta busca`.
            3.  Se positivo, processar os dados e ir para a página `2`.
            4.  Interromper o loop imediatamente na primeira página que retornar vazia (0 cards encontrados).

        ---

        ## 🎯 Viabilidade do RNF01 (100 produtos em < 30 minutos)

        Como o endpoint não requer renderização de JS pesado (Puppeteer/Playwright/browser automation) e responde diretamente com HTML estático por requisição `POST`:
        *   Cada requisição HTTP leva entre **200ms e 500ms** de resposta.
        *   Considerando uma média de 3 páginas de resultados por produto e um delay de **1 segundo** entre requisições:
            $$\text{Tempo por produto} = 3 \text{ páginas} \times (0.5\text{s (resposta)} + 1\text{s (delay)}) = 4.5 \text{ segundos por produto}$$
            $$\text{Tempo para 100 produtos} = 100 \times 4.5\text{s} = 450 \text{ segundos } (\approx 7.5 \text{ minutos})$$

        O requisito **RNF01** (buscar 100 produtos em menos de 30 minutos) é **totalmente viável e seguro**, operando de forma sequencial com folga no rate limit.

- [ ] Q02: gRPC entra no MVP ou fica como evolução (REST-first)?
- > Vamos iniciar com REST para viabilizar o MVP o quanto antes, se necessario fazemos a migração posteriormente.
- [ ] Q03: `supermercado` deve representar a **filial** (nome oficial único) ou a **rede**? Como resolver/duplicar `supermercado_id` por estabelecimento físico vs rede canônica?
- > Deve representar a **filial** (nome oficial único), o campo supermercado_id é o identificador único da filial no portal Busca Preço. O campo rede é o identificador único da rede no sistema.

- [ ] Q04: `descricao` de produto é única? (define o 409).
- > A descrição de um produto pode variar de um supermercado para outro, então não deve ser única.
- [ ] Q05: Política para estabelecimento `DESCONHECIDO`: persistir e revisar, descartar, ou fila de curadoria? Aliases ficam em código ou em tabela editável?
- > Deve registrar, em fila de curadoria. Talvez seja necessrio um sistema de curadoria para agregar supermercados com o mesmo endereço físico.
- [ ] Q06: Filtros e granularidade do histórico (por rede, período, agregações como min/avg por dia)?
- > inicialmente só agregamos por dia.
- [ ] Q07: Limiar de fuzzy match (`rapidfuzz`) e estratégia de reprocessamento quando o dicionário mudar.
- > Começamos com 80.
- [ ] Q08: Auth — **API Key** (serviço-a-serviço) vs **JWT** (usuários)? Há multi-cliente?
- > Inicialmente não vamos autenticar, após MVP vamos implementar JWT.
- [ ] Q09: Identidade do produto no portal: a busca por nome pode trazer **apresentações diferentes** (1kg/5kg/unidade) — como filtrar/associar à descrição cadastrada (RN/risco 3)?
- > O MVP não vai se preocupar com isso, mas é importante para o futuro.
- [ ] Q10: Legalidade/termos de uso da coleta automatizada do portal público (compliance).
- > O MVP não vai se preocupar com isso, mas é importante para o futuro.

## Estratégia de Testes

### Testes Unitários

- `NormalizarMercadoService`: aliases exatos, acentuação ("ATACADÃO"/"ATACADAO"), fuzzy acima/abaixo do limiar, `DESCONHECIDA`.
- `ColetarPrecosUseCase`: happy path, produto inexistente, falha isolada de um produto (lote continua), preço não parseável descartado (RN08).
- Parser do `BuscaPrecoClient`: fixtures de resposta (JSON ou HTML) → `list[PriceResult]`.
- `ConsultarHistoricoUseCase`: filtros por rede/período; lista vazia → `[]`.

### Testes de Integração

- Repositórios SQLAlchemy contra Postgres real (append-only verificado: 2 coletas → 2 linhas).
- Endpoints FastAPI (`TestClient`): cadastro, listagem, coleta manual (com `BuscaPrecoClient` fake), histórico, 401/404/429.
- Job APScheduler: dispara coleta sobre produtos ativos (cliente mockado).

### Cobertura mínima esperada

- Normalização e use cases (lógica de domínio): **90%**.
- Endpoints: cenários principais + erros (401/404/429/502).

## Checklist de Implementação

- [ ] **Fase 0 — Discovery Técnica** do portal (Q01) e ADR registrando a abordagem (API vs scraping).
- [ ] Scaffold do projeto (`price-monitor/`), `pyproject`, lint (`ruff`), format (`black`), type-check (`mypy`).
- [ ] Modelagem SQLAlchemy + migrations Alembic (3 tabelas + índices).
- [ ] Entidades de domínio + interfaces de repositório/cliente.
- [ ] `BuscaPrecoClient` (httpx async; parser conforme Discovery) com retry/backoff/timeout e concorrência limitada.
- [ ] `MARKET_ALIASES` + `NormalizarMercadoService` com `rapidfuzz`.
- [ ] Use cases: CadastrarProduto, ColetarPrecos, ConsultarHistorico.
- [ ] Routers REST (produtos, historico, health, metrics) + schemas Pydantic + tratamento de erros.
- [ ] (Opcional) Serviço gRPC (Q02).
- [ ] APScheduler com job `0 2 * * *` + métricas/logs estruturados.
- [ ] Auth (API Key/JWT), rate limiting, auditoria de consultas (RNF05).
- [ ] `/metrics` Prometheus + `/health`.
- [ ] Dockerfile + `docker-compose.yml` (api + postgres + scheduler).
- [ ] Testes unitários + integração; rodar lint + type-check.
- [ ] Revisão de segurança/compliance (segredos por env, termos de uso do portal — RNF07/Q10).

## Riscos Técnicos

1. O portal SEFAZ-AM pode mudar HTML/APIs internas → quebra do `BuscaPrecoClient` (mitigar com camada isolada + testes de contrato/fixtures + alerta).
2. Proteção anti-bot/captcha → coleta intermitente (mitigar com throttling cortês, retry, e fallback/alerta; avaliar viabilidade na Fase 0).
3. Mesma busca retorna **apresentações diferentes** (1kg/5kg/unidade) → ruído no histórico (Q09 — estratégia de associação/normalização de produto).
4. Redes sob CNPJ/razão social distintos → normalização incompleta (mitigar com aliases editáveis + fuzzy + revisão de `DESCONHECIDA`).
5. Paginação/múltiplas requisições por consulta → custo/tempo (impacta RNF01; medir na Fase 0).
