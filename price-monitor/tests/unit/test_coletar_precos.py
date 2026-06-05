"""Testes do use case de coleta (RF04-RF06, RN01/RN03/RN08, RNF03)."""

from __future__ import annotations

from datetime import datetime
from decimal import Decimal
from uuid import uuid4

import pytest

from src.application.services.normalizar_mercado import NormalizarMercadoService
from src.application.use_cases.coletar_precos import ColetarPrecosUseCase
from src.domain.entities import PriceResult, Produto
from src.domain.exceptions import ProdutoNaoEncontrado
from tests.fakes import (
    FakeBuscaPrecoClient,
    InMemoryPrecoHistoricoRepository,
    InMemoryProdutoRepository,
    InMemorySupermercadoRepository,
)


def _build(client: FakeBuscaPrecoClient):
    produtos = InMemoryProdutoRepository()
    supermercados = InMemorySupermercadoRepository()
    historico = InMemoryPrecoHistoricoRepository(supermercados)
    use_case = ColetarPrecosUseCase(
        produtos=produtos,
        supermercados=supermercados,
        historico=historico,
        client=client,
        normalizador=NormalizarMercadoService(),
    )
    return use_case, produtos, supermercados, historico


def _price(market: str, value: str) -> PriceResult:
    return PriceResult(
        market_name=market,
        product_name="Arroz Tipo 1 5kg",
        price=Decimal(value),
        collection_date=datetime(2026, 6, 4, 10, 0, 0),
    )


class TestColetarProduto:
    async def test_deve_coletar_normalizar_e_persistir(self) -> None:
        client = FakeBuscaPrecoClient(
            results=[_price("DB Cidade Nova", "27.90"), _price("Carrefour Hiper", "29.50")]
        )
        use_case, produtos, supermercados, historico = _build(client)
        produto = produtos.create(Produto(descricao="Arroz Tipo 1 5kg"))

        resultado = await use_case.coletar_produto(produto.id)

        assert resultado.coletados == 2
        assert resultado.produto == "Arroz Tipo 1 5kg"
        assert len(historico.items) == 2
        redes = {m.rede for m in supermercados.by_id.values()}
        assert redes == {"DB", "CARREFOUR"}

    async def test_deve_descartar_preco_invalido_rn08(self) -> None:
        client = FakeBuscaPrecoClient(
            results=[_price("DB", "0"), _price("Nova Era", "12.30")]
        )
        use_case, produtos, _, historico = _build(client)
        produto = produtos.create(Produto(descricao="Feijão 1kg"))

        resultado = await use_case.coletar_produto(produto.id)

        assert resultado.coletados == 1
        assert len(historico.items) == 1

    async def test_deve_lancar_quando_produto_nao_existe(self) -> None:
        use_case, *_ = _build(FakeBuscaPrecoClient())
        with pytest.raises(ProdutoNaoEncontrado):
            await use_case.coletar_produto(uuid4())


class TestColetarTodosAtivos:
    async def test_deve_processar_somente_ativos(self) -> None:
        client = FakeBuscaPrecoClient(results=[_price("DB", "10.00")])
        use_case, produtos, _, historico = _build(client)
        produtos.create(Produto(descricao="Produto A", ativo=True))
        produtos.create(Produto(descricao="Produto B", ativo=False))

        resultado = await use_case.coletar_todos_ativos()

        assert resultado.processados == 1  # RN03 — só o ativo
        assert resultado.coletados == 1
        assert resultado.falhas == 0
        assert len(historico.items) == 1

    async def test_falha_isolada_nao_aborta_o_lote_rnf03(self) -> None:
        client = FakeBuscaPrecoClient(error=RuntimeError("portal fora do ar"))
        use_case, produtos, _, _ = _build(client)
        produtos.create(Produto(descricao="Produto A"))
        produtos.create(Produto(descricao="Produto B"))

        resultado = await use_case.coletar_todos_ativos()

        assert resultado.processados == 2
        assert resultado.coletados == 0
        assert resultado.falhas == 2
