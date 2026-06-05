"""Fakes in-memory das interfaces de domínio para testes."""

from __future__ import annotations

from datetime import datetime
from uuid import UUID

from src.domain.entities import (
    PrecoHistorico,
    PriceResult,
    Produto,
    Supermercado,
)


class InMemoryProdutoRepository:
    def __init__(self) -> None:
        self.items: dict[UUID, Produto] = {}

    def create(self, produto: Produto) -> Produto:
        self.items[produto.id] = produto
        return produto

    def get(self, produto_id: UUID) -> Produto | None:
        return self.items.get(produto_id)

    def list(self, *, ativo: bool | None = None) -> list[Produto]:
        values = list(self.items.values())
        if ativo is None:
            return values
        return [p for p in values if p.ativo == ativo]

    def find_by_descricao(self, descricao: str) -> Produto | None:
        for produto in self.items.values():
            if produto.descricao == descricao:
                return produto
        return None


class InMemorySupermercadoRepository:
    def __init__(self) -> None:
        self.by_nome: dict[str, Supermercado] = {}
        self.by_id: dict[UUID, Supermercado] = {}

    def get_or_create(self, nome_oficial: str, rede: str) -> Supermercado:
        existing = self.by_nome.get(nome_oficial)
        if existing is not None:
            return existing
        mercado = Supermercado(nome_oficial=nome_oficial, rede=rede)
        self.by_nome[nome_oficial] = mercado
        self.by_id[mercado.id] = mercado
        return mercado


class InMemoryPrecoHistoricoRepository:
    def __init__(self, supermercados: InMemorySupermercadoRepository) -> None:
        self.items: list[PrecoHistorico] = []
        self._supermercados = supermercados

    def append(self, registro: PrecoHistorico) -> PrecoHistorico:
        self.items.append(registro)
        return registro

    def list_by_produto(
        self,
        produto_id: UUID,
        *,
        rede: str | None = None,
        desde: datetime | None = None,
        ate: datetime | None = None,
    ) -> list[tuple[PrecoHistorico, Supermercado]]:
        result: list[tuple[PrecoHistorico, Supermercado]] = []
        for registro in self.items:
            if registro.produto_id != produto_id:
                continue
            mercado = self._supermercados.by_id[registro.supermercado_id]
            if rede is not None and mercado.rede != rede:
                continue
            if desde is not None and registro.data_coleta < desde:
                continue
            if ate is not None and registro.data_coleta > ate:
                continue
            result.append((registro, mercado))
        return result


class FakeBuscaPrecoClient:
    """Cliente fake — retorna resultados pré-configurados ou levanta exceção."""

    def __init__(
        self,
        results: list[PriceResult] | None = None,
        error: Exception | None = None,
    ) -> None:
        self.results = results or []
        self.error = error

    async def search_product(self, product_name: str) -> list[PriceResult]:
        if self.error is not None:
            raise self.error
        return self.results
