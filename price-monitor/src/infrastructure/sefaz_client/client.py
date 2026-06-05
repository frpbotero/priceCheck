"""Cliente de integração com o Busca Preço da SEFAZ-AM (scraping de HTML).

Discovery: ver `docs/adr-0001-integracao-sefaz.md`. O portal é um app Java
server-rendered (ISO-8859-1); a busca é um form POST e os resultados vêm em HTML
paginado. O parsing usa os modais (`<h4>` = produto + cards por estabelecimento).
"""

from __future__ import annotations

import asyncio
import re
from datetime import datetime
from decimal import Decimal, InvalidOperation

import httpx
import structlog
from bs4 import BeautifulSoup, Tag

from src.domain.entities import PriceResult, utcnow
from src.domain.exceptions import FalhaIntegracaoSefaz

logger = structlog.get_logger(__name__)

# RNF07 — identificação cortês do agente coletor.
_USER_AGENT = "price-monitor/0.1 (+monitoramento cesta basica; contato: ops@example.com)"
_ENCODING = "ISO-8859-1"
_PRICE_RE = re.compile(r"R\$\s*([\d.]+,\d{2})")


def parse_price(text: str) -> Decimal | None:
    """Converte 'R$ 1.234,56' em Decimal('1234.56'). Retorna None se inválido."""
    match = _PRICE_RE.search(text)
    if not match:
        return None
    raw = match.group(1).replace(".", "").replace(",", ".")
    try:
        return Decimal(raw)
    except InvalidOperation:
        return None


def parse_results(
    html: str,
    *,
    collected_at: datetime,
    min_price: Decimal,
) -> list[PriceResult]:
    """Extrai (produto, estabelecimento, preço) dos modais da página de resultados.

    RN08 + piso: descarta preços não-parseáveis ou abaixo de `min_price`.
    """
    soup = BeautifulSoup(html, "lxml")
    results: list[PriceResult] = []

    for modal in soup.select("div.modal"):
        if not isinstance(modal, Tag):
            continue
        h4 = modal.find("h4")
        product_name = h4.get_text(strip=True) if h4 else ""
        if not product_name:
            continue

        for card in modal.select("div.card.small.det"):
            estab = card.select_one("span.truncate.tooltipped")
            price_el = card.select_one(".tb-valor-25")
            if estab is None or price_el is None:
                continue

            tooltip = estab.get("data-tooltip")
            market_name = (
                tooltip.strip()
                if isinstance(tooltip, str) and tooltip.strip()
                else estab.get_text(strip=True)
            )
            price = parse_price(price_el.get_text())
            if price is None or price < min_price:
                continue

            results.append(
                PriceResult(
                    market_name=market_name,
                    product_name=product_name,
                    price=price,
                    collection_date=collected_at,
                )
            )

    return results


class BuscaPrecoHttpClient:
    """Implementa o port BuscaPrecoClient sobre httpx (scraping)."""

    def __init__(
        self,
        base_url: str,
        *,
        latitude: float,
        longitude: float,
        timeout_seconds: float = 15.0,
        max_pages: int = 5,
        min_price: float = 0.10,
        max_retries: int = 3,
        transport: httpx.AsyncBaseTransport | None = None,
    ) -> None:
        self._base_url = base_url.rstrip("/")
        self._latitude = latitude
        self._longitude = longitude
        self._timeout = timeout_seconds
        self._max_pages = max(1, max_pages)
        self._min_price = Decimal(str(min_price))
        self._max_retries = max(1, max_retries)
        self._transport = transport

    async def search_product(self, product_name: str) -> list[PriceResult]:
        collected_at = utcnow()
        results: list[PriceResult] = []

        async with httpx.AsyncClient(
            base_url=self._base_url,
            timeout=self._timeout,
            headers={"User-Agent": _USER_AGENT},
            transport=self._transport,
            follow_redirects=True,
        ) as client:
            # GET /home estabelece o cookie de sessão (JSESSIONID).
            await self._request(client, "GET", "/home")

            for page in range(1, self._max_pages + 1):
                resp = await self._request(
                    client,
                    "POST",
                    f"/item/grupo/p/{page}",
                    data={
                        "descricaoProd": product_name,
                        "latitude": str(self._latitude),
                        "longitude": str(self._longitude),
                        "action": "Pesquisar",
                    },
                )
                html = resp.content.decode(_ENCODING, errors="replace")
                page_results = parse_results(
                    html, collected_at=collected_at, min_price=self._min_price
                )
                if not page_results:
                    break
                results.extend(page_results)

        logger.info(
            "sefaz_busca_concluida", produto=product_name, coletados=len(results)
        )
        return results

    async def _request(
        self,
        client: httpx.AsyncClient,
        method: str,
        url: str,
        *,
        data: dict[str, str] | None = None,
    ) -> httpx.Response:
        """Requisição com retry/backoff. Falha definitiva → FalhaIntegracaoSefaz."""
        last_error: Exception | None = None
        for attempt in range(self._max_retries):
            try:
                resp = await client.request(method, url, data=data)
                if resp.status_code >= 500:
                    raise FalhaIntegracaoSefaz(
                        f"status {resp.status_code} em {url}"
                    )
                return resp
            except (httpx.HTTPError, FalhaIntegracaoSefaz) as exc:
                last_error = exc
                if attempt < self._max_retries - 1:
                    await asyncio.sleep(0.5 * (2**attempt))
        logger.error("sefaz_request_falhou", url=url, erro=str(last_error))
        raise FalhaIntegracaoSefaz(str(last_error))
