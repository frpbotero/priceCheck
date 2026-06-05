# Estado de Progresso — price-monitor

> Arquivo de continuidade. Atualizar ao fim de cada tarefa.
> Última atualização: 2026-06-04

## Visão geral
- Spec: `docs/specs/backend/2026-06-04-monitoramento-precos-cesta-basica-sefaz-am-spec.md`
- Discovery do portal: **concluída** → `docs/adr-0001-integracao-sefaz.md`
- Prioridade atual: **price-monitor end-to-end** (Fase 1 → 2 → 3)

## Fase 1 — Cliente SEFAZ real ✅ (concluída, exceto 1.6)
- [x] 1.0 Discovery do portal (mecanismo, request, seletores, anti-bot) — ADR-0001
- [x] 1.0 Fixtures reais salvas em `tests/fixtures/` (`busca_preco_arroz.html`, `home.html`)
- [x] 1.1 Deps de parsing (`beautifulsoup4` + `lxml`)
- [x] 1.2 `BuscaPrecoHttpClient` (sessão GET /home → POST, paginação `/p/{n}`, parse de modais)
- [x] 1.3 Config (`SEFAZ_LATITUDE/LONGITUDE`, `SEFAZ_MAX_PAGES`, `SEFAZ_MIN_PRICE`, `HTTP_MAX_RETRIES`)
- [x] 1.4 RN08 + piso `MIN_PRICE` (descarta ruído `R$ 0,01`)
- [x] 1.5 Resiliência (retry/backoff/timeout; 5xx→`FalhaIntegracaoSefaz`)
- [ ] 1.6 Discovery 2ª: raio/período (1–7 dias) — **pendente** (form básico não envia; investigar opções/sessão)

Validação: parser extrai **150 preços** (9 produtos) da fixture real; ruído filtrado.
Testes do cliente rodam offline via `httpx.MockTransport`.

## Fase 2 — Validação com banco real ✅ (concluída)
- [x] 2.1 Postgres via Docker + `alembic upgrade head` (3 tabelas criadas)
- [x] 2.2 Integração com Postgres real — `tests/integration/test_repositories_pg.py`
      (4 testes; append-only RN01 verificado; pula se não houver PG)
- [x] 2.3 Coleta REAL ponta-a-ponta (portal → parse → normaliza → persiste no PG):
      2 produtos → **3.093 preços**; redes casadas (DB/Nova Era/Atacadão/...); 83 DESCONHECIDA.
      **CA08:** ~9,7s/produto → 100 c/ concorrência 10 ≈ **1,6 min** (meta <30). ✅

### Container de teste (Postgres)
- Subir: `docker run -d --name pricemon-test-db -e POSTGRES_USER=price -e POSTGRES_PASSWORD=price -e POSTGRES_DB=pricemonitor -p 5432:5432 postgres:16-alpine`
- Migrar: `DATABASE_URL=postgresql+psycopg://price:price@localhost:5432/pricemonitor ./.venv/bin/alembic upgrade head`
- Testes PG: rodar pytest com a mesma `DATABASE_URL` (sem ela, os testes PG são pulados).
- Derrubar: `docker rm -f pricemon-test-db`
- **Estado atual: container `pricemon-test-db` LIGADO.**

### ⚠️ Achado importante da coleta real (decisão Q05/Q09)
- O portal retorna TODOS os NFC-e (todas as redes + variantes do termo). 2 buscas
  geraram 3.093 linhas, sendo a maioria de mercados fora das 8 redes (DESCONHECIDA) e
  de variantes ("PORCAO ARROZ INFANTIL", "REFIL ARROZ"...). **Decisão necessária:**
  filtrar para as 8 redes monitoradas e/ou para o produto-alvo antes de persistir,
  senão o histórico cresce com muito ruído. Hoje persiste tudo (≥ MIN_PRICE).

## Fase 3 — Hardening (não iniciada)
- [ ] 3.1 Auditoria dedicada (RNF05)
- [ ] 3.2 CI (ruff + mypy + pytest)
- [ ] 3.3 gRPC (opcional, Q02)

## Decisões adiadas (bloco D — resolver quando travarem)
- supermercado = filial vs rede (Q03) · política DESCONHECIDA/aliases editáveis (Q05) ·
  filtros/agregações do histórico (Q06) · apresentações 1kg/5kg (Q09) · compliance (Q10)

## Notas de continuidade
- Parser usa os **modais** como fonte (`div.modal` → `<h4>` produto + cards de
  estabelecimento). Produtos com modal vazio (ex.: "REFIL ARROZ") são limitação v1.
- reCAPTCHA presente mas **não exigido no POST** (verificado). Monitorar.
- Testes do cliente rodam **offline** via `httpx.MockTransport` + fixtures (sem rede).

## Estado de validação (último run)
- ruff: OK · mypy: OK (35 arquivos) · **pytest: 43 passando** (39 + 4 integração PG)

## Próximo passo (retomada) — Fase 3 (Hardening)
- 3.1 Auditoria dedicada das consultas (RNF05).
- 3.2 CI (ruff + mypy + pytest) — testes PG opcionais/condicionais.
- 3.3 gRPC (opcional, Q02).
- **Decisão pendente que destrava qualidade dos dados:** filtro de redes/variantes
  (Q05/Q09) — ver achado acima. Recomendado resolver antes de operar em produção.
- 1.6 (raio/período 1–7 dias) ainda pendente.
