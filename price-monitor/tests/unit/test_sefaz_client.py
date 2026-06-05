"""Testes do cliente SEFAZ — parser (fixture real) e orquestração HTTP (offline)."""

from __future__ import annotations

from datetime import datetime
from decimal import Decimal
from pathlib import Path

import httpx
import pytest

from src.domain.exceptions import FalhaIntegracaoSefaz
from src.infrastructure.sefaz_client.client import (
    BuscaPrecoHttpClient,
    parse_price,
    parse_results,
)

FIXTURES = Path(__file__).resolve().parent.parent / "fixtures"
FIXED_AT = datetime(2026, 6, 4, 19, 5, 0)


def _load(name: str) -> str:
    return (FIXTURES / name).read_bytes().decode("iso-8859-1")


class TestParsePrice:
    @pytest.mark.parametrize(
        ("texto", "esperado"),
        [
            ("R$ 35,90", Decimal("35.90")),
            ("R$ 1.234,56", Decimal("1234.56")),
            ("R$ 0,01", Decimal("0.01")),
            ("preço: R$ 5,00 hoje", Decimal("5.00")),
        ],
    )
    def test_converte_formato_brasileiro(self, texto: str, esperado: Decimal) -> None:
        assert parse_price(texto) == esperado

    def test_retorna_none_para_invalido(self) -> None:
        assert parse_price("indisponível") is None


class TestParseResults:
    def test_extrai_produtos_e_estabelecimentos_da_fixture(self) -> None:
        html = _load("busca_preco_arroz.html")
        results = parse_results(
            html, collected_at=FIXED_AT, min_price=Decimal("0.10")
        )

        assert len(results) > 0
        # Todos com campos válidos e preço acima do piso.
        assert all(r.market_name for r in results)
        assert all(r.product_name for r in results)
        assert all(r.price >= Decimal("0.10") for r in results)
        assert all(r.collection_date == FIXED_AT for r in results)

        nomes = {r.product_name for r in results}
        assert "ARROZ BRANCO" in nomes

    def test_piso_descarta_ruido_de_um_centavo(self) -> None:
        html = _load("busca_preco_arroz.html")
        com_piso = parse_results(html, collected_at=FIXED_AT, min_price=Decimal("0.10"))
        sem_piso = parse_results(html, collected_at=FIXED_AT, min_price=Decimal("0"))

        assert all(r.price >= Decimal("0.10") for r in com_piso)
        # Sem piso, entram os R$ 0,01 → mais registros.
        assert len(sem_piso) > len(com_piso)

    def test_html_sem_modais_retorna_vazio(self) -> None:
        assert parse_results(
            "<html><body>nada</body></html>",
            collected_at=FIXED_AT,
            min_price=Decimal("0.10"),
        ) == []


class TestSearchProductHttp:
    async def test_fluxo_get_home_post_e_paginacao(self) -> None:
        fixture = _load("busca_preco_arroz.html").encode("iso-8859-1")
        chamadas: list[str] = []

        def handler(request: httpx.Request) -> httpx.Response:
            chamadas.append(f"{request.method} {request.url.path}")
            if request.url.path == "/home":
                return httpx.Response(200, content=b"<html></html>")
            if request.url.path == "/item/grupo/p/1":
                return httpx.Response(200, content=fixture)
            # Página 2 vazia → encerra a paginação.
            return httpx.Response(200, content=b"<html></html>")

        client = BuscaPrecoHttpClient(
            "https://portal.test",
            latitude=-3.1,
            longitude=-60.0,
            max_pages=5,
            transport=httpx.MockTransport(handler),
        )
        results = await client.search_product("arroz")

        assert len(results) > 0
        assert chamadas[0] == "GET /home"
        assert "POST /item/grupo/p/1" in chamadas
        # Parou na página 2 (vazia), não percorreu até max_pages.
        assert "POST /item/grupo/p/3" not in chamadas

    async def test_envia_descricao_e_geolocalizacao_no_post(self) -> None:
        capturado: dict[str, str] = {}

        def handler(request: httpx.Request) -> httpx.Response:
            if request.method == "POST":
                body = request.content.decode()
                for par in body.split("&"):
                    k, _, v = par.partition("=")
                    capturado[k] = v
            return httpx.Response(200, content=b"<html></html>")

        client = BuscaPrecoHttpClient(
            "https://portal.test",
            latitude=-3.119,
            longitude=-60.0217,
            transport=httpx.MockTransport(handler),
        )
        await client.search_product("feijao carioca")

        assert capturado["descricaoProd"] == "feijao+carioca"
        assert capturado["latitude"] == "-3.119"
        assert capturado["longitude"] == "-60.0217"

    async def test_erro_5xx_apos_retries_vira_falha_integracao(self) -> None:
        def handler(request: httpx.Request) -> httpx.Response:
            if request.url.path == "/home":
                return httpx.Response(200, content=b"<html></html>")
            return httpx.Response(503, content=b"indisponivel")

        client = BuscaPrecoHttpClient(
            "https://portal.test",
            latitude=-3.1,
            longitude=-60.0,
            max_retries=2,
            transport=httpx.MockTransport(handler),
        )
        with pytest.raises(FalhaIntegracaoSefaz):
            await client.search_product("arroz")
