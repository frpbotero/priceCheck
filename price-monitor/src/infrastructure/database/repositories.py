"""Implementações concretas dos repositórios (adapters SQLAlchemy)."""

from __future__ import annotations

from datetime import datetime
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from src.domain.entities import (
    PrecoHistorico,
    Produto,
    Supermercado,
)
from src.infrastructure.database.models import (
    PrecoHistoricoModel,
    ProdutoModel,
    SupermercadoModel,
)


def _to_produto(model: ProdutoModel) -> Produto:
    return Produto(
        id=model.id,
        descricao=model.descricao,
        categoria=model.categoria,
        ativo=model.ativo,
        criado_em=model.criado_em,
    )


def _to_supermercado(model: SupermercadoModel) -> Supermercado:
    return Supermercado(id=model.id, nome_oficial=model.nome_oficial, rede=model.rede)


class SqlAlchemyProdutoRepository:
    def __init__(self, session: Session) -> None:
        self._session = session

    def create(self, produto: Produto) -> Produto:
        model = ProdutoModel(
            id=produto.id,
            descricao=produto.descricao,
            categoria=produto.categoria,
            ativo=produto.ativo,
            criado_em=produto.criado_em,
        )
        self._session.add(model)
        self._session.commit()
        self._session.refresh(model)
        return _to_produto(model)

    def get(self, produto_id: UUID) -> Produto | None:
        model = self._session.get(ProdutoModel, produto_id)
        return _to_produto(model) if model else None

    def list(self, *, ativo: bool | None = None) -> list[Produto]:
        stmt = select(ProdutoModel)
        if ativo is not None:
            stmt = stmt.where(ProdutoModel.ativo == ativo)
        return [_to_produto(m) for m in self._session.scalars(stmt)]

    def find_by_descricao(self, descricao: str) -> Produto | None:
        stmt = select(ProdutoModel).where(ProdutoModel.descricao == descricao)
        model = self._session.scalars(stmt).first()
        return _to_produto(model) if model else None


class SqlAlchemySupermercadoRepository:
    def __init__(self, session: Session) -> None:
        self._session = session

    def get_or_create(self, nome_oficial: str, rede: str) -> Supermercado:
        stmt = select(SupermercadoModel).where(
            SupermercadoModel.nome_oficial == nome_oficial
        )
        model = self._session.scalars(stmt).first()
        if model is None:
            model = SupermercadoModel(nome_oficial=nome_oficial, rede=rede)
            model.id = Supermercado(nome_oficial=nome_oficial, rede=rede).id
            self._session.add(model)
            self._session.commit()
            self._session.refresh(model)
        return _to_supermercado(model)


class SqlAlchemyPrecoHistoricoRepository:
    def __init__(self, session: Session) -> None:
        self._session = session

    def append(self, registro: PrecoHistorico) -> PrecoHistorico:
        # RN01 — somente INSERT; nunca atualiza/sobrescreve.
        model = PrecoHistoricoModel(
            id=registro.id,
            produto_id=registro.produto_id,
            supermercado_id=registro.supermercado_id,
            preco=registro.preco,
            data_coleta=registro.data_coleta,
        )
        self._session.add(model)
        self._session.commit()
        return registro

    def list_by_produto(
        self,
        produto_id: UUID,
        *,
        rede: str | None = None,
        desde: datetime | None = None,
        ate: datetime | None = None,
    ) -> list[tuple[PrecoHistorico, Supermercado]]:
        stmt = (
            select(PrecoHistoricoModel, SupermercadoModel)
            .join(
                SupermercadoModel,
                PrecoHistoricoModel.supermercado_id == SupermercadoModel.id,
            )
            .where(PrecoHistoricoModel.produto_id == produto_id)
            .order_by(PrecoHistoricoModel.data_coleta.desc())
        )
        if rede is not None:
            stmt = stmt.where(SupermercadoModel.rede == rede)
        if desde is not None:
            stmt = stmt.where(PrecoHistoricoModel.data_coleta >= desde)
        if ate is not None:
            stmt = stmt.where(PrecoHistoricoModel.data_coleta <= ate)

        result: list[tuple[PrecoHistorico, Supermercado]] = []
        for preco_model, mercado_model in self._session.execute(stmt):
            preco = PrecoHistorico(
                id=preco_model.id,
                produto_id=preco_model.produto_id,
                supermercado_id=preco_model.supermercado_id,
                preco=preco_model.preco,
                data_coleta=preco_model.data_coleta,
            )
            result.append((preco, _to_supermercado(mercado_model)))
        return result
