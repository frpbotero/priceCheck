"""Use case: coletar preços do Busca Preço (RF04-RF06, RF12-RF14, RN01/RN03/RN08, RNF02)."""

from __future__ import annotations

import asyncio
import time
from dataclasses import dataclass
from decimal import Decimal
from uuid import UUID

import structlog

from src.application.ports import MetricsRecorder, NoOpMetricsRecorder
from src.application.services.normalizar_mercado import NormalizarMercadoService
from src.domain.entities import PrecoHistorico, PriceResult, Produto
from src.domain.exceptions import ProdutoNaoEncontrado
from src.domain.repositories import (
    BuscaPrecoClient,
    PrecoHistoricoRepository,
    ProdutoRepository,
    SupermercadoRepository,
)

logger = structlog.get_logger(__name__)


@dataclass(frozen=True)
class ColetaResult:
    produto: str
    coletados: int


@dataclass(frozen=True)
class ColetaLoteResult:
    processados: int
    coletados: int
    falhas: int


class ColetarPrecosUseCase:
    def __init__(
        self,
        produtos: ProdutoRepository,
        supermercados: SupermercadoRepository,
        historico: PrecoHistoricoRepository,
        client: BuscaPrecoClient,
        normalizador: NormalizarMercadoService,
        *,
        max_concurrency: int = 10,
        metrics: MetricsRecorder | None = None,
    ) -> None:
        self._produtos = produtos
        self._supermercados = supermercados
        self._historico = historico
        self._client = client
        self._normalizador = normalizador
        self._max_concurrency = max(1, max_concurrency)
        self._metrics = metrics or NoOpMetricsRecorder()

    async def coletar_produto(self, produto_id: UUID) -> ColetaResult:
        produto = self._produtos.get(produto_id)
        if produto is None:
            raise ProdutoNaoEncontrado(str(produto_id))

        resultados = await self._client.search_product(produto.descricao)
        coletados = self._persist(produto, resultados)
        self._metrics.record_collection(coletados)
        logger.info("coleta_concluida", produto=produto.descricao, coletados=coletados)
        return ColetaResult(produto=produto.descricao, coletados=coletados)

    async def coletar_todos_ativos(self) -> ColetaLoteResult:
        """RF13/RNF02/RNF03 — busca em paralelo (limitada); persiste sequencial.

        As buscas HTTP (lentas) rodam concorrentes sob um semáforo; a persistência
        é sequencial para respeitar a Session SQLAlchemy (não concorrente). Falha
        isolada não aborta o lote.
        """
        ativos = self._produtos.list(ativo=True)
        inicio = time.perf_counter()
        semaforo = asyncio.Semaphore(self._max_concurrency)

        async def buscar(
            produto: Produto,
        ) -> tuple[Produto, list[PriceResult] | None, Exception | None]:
            async with semaforo:
                try:
                    resultados = await self._client.search_product(produto.descricao)
                    return produto, resultados, None
                except Exception as exc:  # noqa: BLE001 — resiliência do lote
                    return produto, None, exc

        buscas = await asyncio.gather(*(buscar(p) for p in ativos))

        coletados = 0
        falhas = 0
        for produto, resultados, erro in buscas:
            if erro is not None or resultados is None:
                falhas += 1
                self._metrics.record_failure()
                logger.error(
                    "falha_coleta_produto", produto=produto.descricao, erro=str(erro)
                )
                continue
            count = self._persist(produto, resultados)
            coletados += count
            self._metrics.record_collection(count)

        duracao = time.perf_counter() - inicio
        processados = len(ativos)
        self._metrics.observe_batch(
            processados=processados,
            coletados=coletados,
            falhas=falhas,
            duracao_segundos=duracao,
        )
        logger.info(
            "coleta_lote_concluida",
            processados=processados,
            coletados=coletados,
            falhas=falhas,
            duracao_segundos=round(duracao, 3),
        )
        return ColetaLoteResult(
            processados=processados, coletados=coletados, falhas=falhas
        )

    def _persist(self, produto: Produto, resultados: list[PriceResult]) -> int:
        """Normaliza, resolve supermercado e grava (append-only). Retorna nº gravado."""
        coletados = 0
        for resultado in resultados:
            # RN08 — descarta preços inválidos (não persiste como 0).
            if resultado.price is None or resultado.price <= Decimal("0"):
                logger.warning(
                    "preco_invalido_descartado",
                    produto=produto.descricao,
                    market=resultado.market_name,
                )
                continue

            rede = self._normalizador.resolve(resultado.market_name)
            supermercado = self._supermercados.get_or_create(resultado.market_name, rede)
            # RN01 — append-only.
            self._historico.append(
                PrecoHistorico(
                    produto_id=produto.id,
                    supermercado_id=supermercado.id,
                    preco=resultado.price,
                    data_coleta=resultado.collection_date,
                )
            )
            coletados += 1
        return coletados
