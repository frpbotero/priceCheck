"""Integração com Postgres real: repositórios SQLAlchemy + append-only (RN01).

Pula automaticamente se não houver Postgres acessível em DATABASE_URL
(ex.: CI sem banco). Requer migrations aplicadas (`alembic upgrade head`).
"""

from __future__ import annotations

import os
from collections.abc import Iterator
from datetime import datetime, timedelta
from decimal import Decimal

import pytest
from sqlalchemy import create_engine, text
from sqlalchemy.orm import Session, sessionmaker

from src.domain.entities import PrecoHistorico, Produto
from src.infrastructure.database.repositories import (
    SqlAlchemyPrecoHistoricoRepository,
    SqlAlchemyProdutoRepository,
    SqlAlchemySupermercadoRepository,
)

DB_URL = os.environ.get(
    "DATABASE_URL",
    "postgresql+psycopg://price:price@localhost:5432/pricemonitor",
)


def _engine_or_skip():
    try:
        engine = create_engine(DB_URL, pool_pre_ping=True)
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        return engine
    except Exception as exc:  # noqa: BLE001
        pytest.skip(f"Postgres indisponível em {DB_URL}: {exc}")


@pytest.fixture
def session() -> Iterator[Session]:
    engine = _engine_or_skip()
    maker = sessionmaker(bind=engine, expire_on_commit=False)
    with maker() as s:
        s.execute(
            text("TRUNCATE preco_historico, supermercado, cesta_basica CASCADE")
        )
        s.commit()
        yield s
    engine.dispose()


class TestProdutoRepository:
    def test_create_get_list_e_find(self, session: Session) -> None:
        repo = SqlAlchemyProdutoRepository(session)
        criado = repo.create(Produto(descricao="Arroz Tipo 1 5kg", categoria="Grãos"))

        assert repo.get(criado.id) is not None
        assert repo.find_by_descricao("Arroz Tipo 1 5kg") is not None
        assert len(repo.list()) == 1

        repo.create(Produto(descricao="Inativo", ativo=False))
        assert len(repo.list(ativo=True)) == 1


class TestSupermercadoRepository:
    def test_get_or_create_idempotente(self, session: Session) -> None:
        repo = SqlAlchemySupermercadoRepository(session)
        a = repo.get_or_create("CAMARAO & CIA", "DESCONHECIDA")
        b = repo.get_or_create("CAMARAO & CIA", "DESCONHECIDA")
        assert a.id == b.id


class TestPrecoHistoricoAppendOnly:
    def test_duas_coletas_coexistem(self, session: Session) -> None:
        produtos = SqlAlchemyProdutoRepository(session)
        supers = SqlAlchemySupermercadoRepository(session)
        hist = SqlAlchemyPrecoHistoricoRepository(session)

        produto = produtos.create(Produto(descricao="Feijão 1kg"))
        loja = supers.get_or_create("SUPERMERCADO DB", "DB")

        ontem = datetime(2026, 6, 3, 10, 0, 0)
        hoje = datetime(2026, 6, 4, 10, 0, 0)
        hist.append(
            PrecoHistorico(
                produto_id=produto.id,
                supermercado_id=loja.id,
                preco=Decimal("8.50"),
                data_coleta=ontem,
            )
        )
        hist.append(
            PrecoHistorico(
                produto_id=produto.id,
                supermercado_id=loja.id,
                preco=Decimal("8.90"),
                data_coleta=hoje,
            )
        )

        # RN01 — nada sobrescrito: duas linhas coexistem.
        registros = hist.list_by_produto(produto.id)
        assert len(registros) == 2
        precos = {p.preco for p, _ in registros}
        assert precos == {Decimal("8.50"), Decimal("8.90")}

    def test_filtros_por_rede_e_periodo(self, session: Session) -> None:
        produtos = SqlAlchemyProdutoRepository(session)
        supers = SqlAlchemySupermercadoRepository(session)
        hist = SqlAlchemyPrecoHistoricoRepository(session)

        produto = produtos.create(Produto(descricao="Leite"))
        db = supers.get_or_create("DB", "DB")
        carrefour = supers.get_or_create("CARREFOUR", "CARREFOUR")
        base = datetime(2026, 6, 4, 10, 0, 0)
        hist.append(
            PrecoHistorico(
                produto_id=produto.id,
                supermercado_id=db.id,
                preco=Decimal("5.00"),
                data_coleta=base,
            )
        )
        hist.append(
            PrecoHistorico(
                produto_id=produto.id,
                supermercado_id=carrefour.id,
                preco=Decimal("5.50"),
                data_coleta=base - timedelta(days=10),
            )
        )

        por_rede = hist.list_by_produto(produto.id, rede="DB")
        assert len(por_rede) == 1
        assert por_rede[0][1].rede == "DB"

        recentes = hist.list_by_produto(produto.id, desde=base - timedelta(days=1))
        assert len(recentes) == 1
        assert recentes[0][0].preco == Decimal("5.00")
