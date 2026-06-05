"""Use case: consultar histórico de preços de um produto (RF11)."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime
from decimal import Decimal
from uuid import UUID

from src.domain.exceptions import ProdutoNaoEncontrado
from src.domain.repositories import PrecoHistoricoRepository, ProdutoRepository


@dataclass(frozen=True)
class HistoricoEntry:
    rede: str
    preco: Decimal
    data: datetime


class ConsultarHistoricoUseCase:
    def __init__(
        self,
        produtos: ProdutoRepository,
        historico: PrecoHistoricoRepository,
    ) -> None:
        self._produtos = produtos
        self._historico = historico

    def execute(
        self,
        produto_id: UUID,
        *,
        rede: str | None = None,
        desde: datetime | None = None,
        ate: datetime | None = None,
    ) -> list[HistoricoEntry]:
        if self._produtos.get(produto_id) is None:
            raise ProdutoNaoEncontrado(str(produto_id))

        registros = self._historico.list_by_produto(
            produto_id, rede=rede, desde=desde, ate=ate
        )
        return [
            HistoricoEntry(rede=mercado.rede, preco=preco.preco, data=preco.data_coleta)
            for preco, mercado in registros
        ]
