"""Testes de métricas e paralelismo do lote (RF14/RNF02)."""

from __future__ import annotations

from datetime import datetime
from decimal import Decimal

from src.application.services.normalizar_mercado import NormalizarMercadoService
from src.application.use_cases.coletar_precos import ColetarPrecosUseCase
from src.domain.entities import PriceResult, Produto
from tests.fakes import (
    FakeBuscaPrecoClient,
    InMemoryPrecoHistoricoRepository,
    InMemoryProdutoRepository,
    InMemorySupermercadoRepository,
)


class SpyMetrics:
    def __init__(self) -> None:
        self.collections: list[int] = []
        self.failures = 0
        self.batches: list[dict[str, float]] = []

    def record_collection(self, coletados: int) -> None:
        self.collections.append(coletados)

    def record_failure(self) -> None:
        self.failures += 1

    def observe_batch(
        self, *, processados: int, coletados: int, falhas: int, duracao_segundos: float
    ) -> None:
        self.batches.append(
            {
                "processados": processados,
                "coletados": coletados,
                "falhas": falhas,
                "duracao": duracao_segundos,
            }
        )


def _price(market: str, value: str) -> PriceResult:
    return PriceResult(
        market_name=market,
        product_name="X",
        price=Decimal(value),
        collection_date=datetime(2026, 6, 4, 10, 0, 0),
    )


def _build(client: FakeBuscaPrecoClient, metrics: SpyMetrics) -> ColetarPrecosUseCase:
    supermercados = InMemorySupermercadoRepository()
    return ColetarPrecosUseCase(
        produtos=InMemoryProdutoRepository(),
        supermercados=supermercados,
        historico=InMemoryPrecoHistoricoRepository(supermercados),
        client=client,
        normalizador=NormalizarMercadoService(),
        max_concurrency=5,
        metrics=metrics,
    )


class TestMetricas:
    async def test_observe_batch_registra_resumo(self) -> None:
        metrics = SpyMetrics()
        use_case = _build(FakeBuscaPrecoClient(results=[_price("DB", "10.00")]), metrics)
        produtos: InMemoryProdutoRepository = use_case._produtos  # type: ignore[assignment]
        produtos.create(Produto(descricao="A"))
        produtos.create(Produto(descricao="B"))

        await use_case.coletar_todos_ativos()

        assert len(metrics.batches) == 1
        assert metrics.batches[0]["processados"] == 2
        assert metrics.batches[0]["coletados"] == 2
        assert metrics.collections == [1, 1]

    async def test_falha_registra_metrica_de_falha(self) -> None:
        metrics = SpyMetrics()
        use_case = _build(
            FakeBuscaPrecoClient(error=RuntimeError("down")), metrics
        )
        produtos: InMemoryProdutoRepository = use_case._produtos  # type: ignore[assignment]
        produtos.create(Produto(descricao="A"))

        resultado = await use_case.coletar_todos_ativos()

        assert resultado.falhas == 1
        assert metrics.failures == 1
        assert metrics.batches[0]["falhas"] == 1
