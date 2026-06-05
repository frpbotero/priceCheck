"""Testes do use case de histórico (RF11/RN01)."""

from __future__ import annotations

from datetime import datetime
from decimal import Decimal
from uuid import uuid4

import pytest

from src.application.use_cases.consultar_historico import ConsultarHistoricoUseCase
from src.domain.entities import PrecoHistorico, Produto
from src.domain.exceptions import ProdutoNaoEncontrado
from tests.fakes import (
    InMemoryPrecoHistoricoRepository,
    InMemoryProdutoRepository,
    InMemorySupermercadoRepository,
)


def _build():
    produtos = InMemoryProdutoRepository()
    supermercados = InMemorySupermercadoRepository()
    historico = InMemoryPrecoHistoricoRepository(supermercados)
    use_case = ConsultarHistoricoUseCase(produtos, historico)
    return use_case, produtos, supermercados, historico


class TestConsultarHistorico:
    def test_deve_lancar_quando_produto_nao_existe(self) -> None:
        use_case, *_ = _build()
        with pytest.raises(ProdutoNaoEncontrado):
            use_case.execute(uuid4())

    def test_deve_retornar_lista_vazia_quando_sem_coletas(self) -> None:
        use_case, produtos, _, _ = _build()
        produto = produtos.create(Produto(descricao="Arroz"))
        assert use_case.execute(produto.id) == []

    def test_deve_retornar_entradas_com_rede_e_preco(self) -> None:
        use_case, produtos, supermercados, historico = _build()
        produto = produtos.create(Produto(descricao="Arroz"))
        mercado = supermercados.get_or_create("DB Cidade Nova", "DB")
        historico.append(
            PrecoHistorico(
                produto_id=produto.id,
                supermercado_id=mercado.id,
                preco=Decimal("27.90"),
                data_coleta=datetime(2026, 6, 4),
            )
        )

        entradas = use_case.execute(produto.id)

        assert len(entradas) == 1
        assert entradas[0].rede == "DB"
        assert entradas[0].preco == Decimal("27.90")

    def test_deve_filtrar_por_rede(self) -> None:
        use_case, produtos, supermercados, historico = _build()
        produto = produtos.create(Produto(descricao="Arroz"))
        db = supermercados.get_or_create("DB", "DB")
        carrefour = supermercados.get_or_create("Carrefour", "CARREFOUR")
        historico.append(
            PrecoHistorico(
                produto_id=produto.id, supermercado_id=db.id, preco=Decimal("10")
            )
        )
        historico.append(
            PrecoHistorico(
                produto_id=produto.id, supermercado_id=carrefour.id, preco=Decimal("11")
            )
        )

        entradas = use_case.execute(produto.id, rede="DB")

        assert len(entradas) == 1
        assert entradas[0].rede == "DB"
