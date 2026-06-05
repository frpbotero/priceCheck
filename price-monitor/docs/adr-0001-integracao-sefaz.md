# ADR-0001 — Integração com o Busca Preço SEFAZ-AM (Fase 0 / Discovery)

- **Status:** Aceito (Discovery concluída em 2026-06-04)
- **Contexto:** Q01 (bloqueador) da spec `2026-06-04-monitoramento-precos-cesta-basica-sefaz-am-spec.md`.
- **Portal:** https://buscapreco.sefaz.am.gov.br

## Decisão

A coleta será feita por **scraping de HTML server-rendered** — o portal **não expõe API
JSON/AJAX**. Os dados vêm de NFC-e armazenadas na SEFAZ/AM.

## Achados da Discovery

Tecnologia: app **Java server-rendered** (jQuery + Materialize 0.100.1), sessão via
`JSESSIONID`, charset **ISO-8859-1**, nginx. Não é SPA.

### Fluxo de requisição
1. `GET /home` → obtém cookie `JSESSIONID` (e expõe o formulário de busca).
2. `POST /item/grupo/p/{pagina}` — **form-urlencoded**:
   - `descricaoProd` — termo de busca (a `descricao` do produto). [RF04/RN02]
   - `latitude`, `longitude` — geolocalização (Manaus ≈ `-3.1190, -60.0217`).
   - `action=Pesquisar`
   - Paginação por path: `/item/grupo/p/1`, `/p/2`, ...
3. Resposta: **HTML** (`text/html; charset=ISO-8859-1`), ~425 KB para "arroz" (155 cards).

### Anti-bot (risco da spec — atualizado)
- Há **reCAPTCHA v2** no formulário (`data-sitekey=6Lc_BiITAAAAAHLKDifcu0SC-QOFbkkbGcDxmJKO`,
  `data-type="none"`), **porém NÃO é exigido no POST**: a submissão automatizada
  retornou `200` + resultados completos sem `g-recaptcha-response`.
- ⚠️ Continua sendo risco: a SEFAZ pode habilitar a verificação a qualquer momento.
  Mitigação: throttling cortês, `User-Agent` identificável, monitorar respostas e
  detectar página de captcha para alertar (degradação graciosa).

### Seletores de parsing (página de resultados)
- **Card de oferta:** `div.card.small.det` (155 por página no exemplo).
- **Estabelecimento (market_name):** `span.truncate.tooltipped[data-tooltip]` (ícone
  `location_city`); o nome também está em `<b>`. Ex.: `CAMARAO & CIA`.
- **Preço:** `.tb-valor-25` no formato `R$ 35,90` → `Decimal` (remover `R$`, `.`→milhar,
  `,`→decimal).
- **Produto (product_name):** `<h4>` do modal de detalhe (ex.: `ARROZ BRANCO`).
- **Data da coleta:** modal — `Consulta realizada em: <b>dd/mm/yyyy HH:MM:SS</b>`
  (fuso America/Manaus → converter p/ UTC, RNF09).

### Qualidade dos dados (impacta RN08)
- Aparecem preços-ruído `R$ 0,01` (≈5/155 no exemplo). **Regra adicional sugerida:**
  descartar preços abaixo de um piso plausível configurável (ex.: `MIN_PRICE`), além do
  já previsto descarte de não-parseáveis.

## Consequências / pendências para C1
- Adicionar dependências de parsing: `beautifulsoup4` + `lxml`.
- Implementar `BuscaPrecoHttpClient`: gerir cookie de sessão (GET /home → POST),
  decodificar latin-1, paginar `/p/{n}` até esgotar, parsear cards → `list[PriceResult]`.
- Config nova: `SEFAZ_LATITUDE`, `SEFAZ_LONGITUDE`, `SEFAZ_MAX_PAGES`, `MIN_PRICE`.
- A definir (Discovery secundária): como ajustar **raio** e **período (1–7 dias)** —
  o formulário básico não os envia; podem estar em sessão/opções. Investigar no C1.
- Detectar página de captcha/erro e levantar `FalhaIntegracaoSefaz` (não inventar dados).
