"""Use case: cadastrar produto da cesta básica (RF01/RF02)."""

from __future__ import annotations

from src.domain.entities import Produto
from src.domain.exceptions import ProdutoDuplicado
from src.domain.repositories import ProdutoRepository


class CadastrarProdutoUseCase:
    def __init__(self, produtos: ProdutoRepository) -> None:
        self._produtos = produtos

    def execute(self, descricao: str, categoria: str | None = None) -> Produto:
        # Q04 — descrição única; duplicidade → 409.
        if self._produtos.find_by_descricao(descricao) is not None:
            raise ProdutoDuplicado(descricao)
        return self._produtos.create(Produto(descricao=descricao, categoria=categoria))
