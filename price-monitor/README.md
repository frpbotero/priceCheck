# price-monitor — Monitoramento de Preços da Cesta Básica (Busca Preço SEFAZ-AM)

Microserviço (Python 3.12 + FastAPI + SQLAlchemy + PostgreSQL + APScheduler) que
coleta, normaliza e historiza preços da cesta básica das principais redes de Manaus.
Implementa a spec `docs/specs/backend/2026-06-04-monitoramento-precos-cesta-basica-sefaz-am-spec.md` (US-001).

## ⚠️ Estado: Fase 0 pendente

A integração real com o portal (`BuscaPrecoClient`) está **bloqueada pela Discovery
Técnica (Q01)** — ainda não foi mapeado se o Busca Preço expõe API/AJAX ou exige
scraping. Enquanto isso, `POST /produtos/{id}/consultar` responde **503** (integração
não implementada). Todo o restante (catálogo, normalização, histórico, agendamento,
API, segurança) está implementado e testado.

## Arquitetura (Clean Architecture)

```
src/
├── api/rest/          # routers FastAPI, schemas, auth, error handlers
├── application/       # services (normalização) + use cases
├── domain/            # entidades, exceções, interfaces (ports)
└── infrastructure/    # database (SQLAlchemy), sefaz_client, scheduler
```

## Rodando com Docker

```bash
cp .env.example .env   # ajuste API_KEY
docker compose up --build
```

Sobe Postgres + API (com migrations Alembic aplicadas) em `http://localhost:8000`.
O scheduler diário (`0 2 * * *`) roda no mesmo processo.

## Desenvolvimento local

```bash
python3 -m venv .venv && source .venv/bin/activate
pip install -e ".[dev]"

# Banco (via docker) + migrations
alembic upgrade head

uvicorn src.main:app --reload
```

### Qualidade

```bash
ruff check .        # lint
mypy src            # type-check
pytest              # testes
```

## Endpoints

| Método | Rota | Auth |
|---|---|---|
| GET | `/health` | pública |
| GET | `/metrics` | pública (Prometheus) |
| POST | `/produtos` | X-API-Key |
| GET | `/produtos?ativo=` | X-API-Key |
| POST | `/produtos/{id}/consultar` | X-API-Key |
| GET | `/produtos/{id}/historico?rede=&desde=&ate=` | X-API-Key |

Autenticação (RNF05): header `X-API-Key: <API_KEY>`.

## Regras de negócio implementadas

- RN01 histórico **append-only** · RN03 job só processa ativos · RN04/RN05 normalização
  para 8 redes canônicas (alias exato → fuzzy `rapidfuzz` → `DESCONHECIDA`, RN07) ·
  RN08 descarte de preço inválido.

## Próximo passo (Fase 0)

Mapear como o portal expõe os dados e implementar `_fetch`/`_parse_response` em
`src/infrastructure/sefaz_client/client.py`, removendo o `raise IntegracaoNaoImplementada`.
