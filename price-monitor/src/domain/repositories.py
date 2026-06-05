"""Interfaces (ports) — dependa de abstrações, não de implementações (DIP)."""

from __future__ import annotations

from datetime import datetime
from typing import Protocol
from uuid import UUID

from src.domain.entities import (
    PrecoHistorico,
    PriceResult,
    Produto,
    Supermercado,
)


class ProdutoRepository(Protocol):
    def create(self, produto: Produto) -> Produto: ...

    def get(self, produto_id: UUID) -> Produto | None: ...

    def list(self, *, ativo: bool | None = None) -> list[Produto]: ...

    def find_by_descricao(self, descricao: str) -> Produto | None: ...


class SupermercadoRepository(Protocol):
    def get_or_create(self, nome_oficial: str, rede: str) -> Supermercado: ...


class PrecoHistoricoRepository(Protocol):
    def append(self, registro: PrecoHistorico) -> PrecoHistorico:
        """Insere um novo registro — nunca atualiza/sobrescreve (RN01)."""
        ...

    def list_by_produto(
        self,
        produto_id: UUID,
        *,
        rede: str | None = None,
        desde: datetime | None = None,
        ate: datetime | None = None,
    ) -> list[tuple[PrecoHistorico, Supermercado]]: ...


class BuscaPrecoClient(Protocol):
    """Cliente de integração com o portal Busca Preço da SEFAZ-AM."""

    async def search_product(self, product_name: str) -> list[PriceResult]: ...
