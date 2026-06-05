"""Use case: listar produtos (RF03)."""

from __future__ import annotations

from src.domain.entities import Produto
from src.domain.repositories import ProdutoRepository


class ListarProdutosUseCase:
    def __init__(self, produtos: ProdutoRepository) -> None:
        self._produtos = produtos

    def execute(self, *, ativo: bool | None = None) -> list[Produto]:
        return self._produtos.list(ativo=ativo)
