"""DTOs de entrada/saída (Pydantic v2)."""

from __future__ import annotations

from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class CriarProdutoRequest(BaseModel):
    descricao: str = Field(min_length=1, max_length=255)
    categoria: str | None = Field(default=None, max_length=100)


class CriarProdutoResponse(BaseModel):
    id: UUID


class ProdutoResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    descricao: str
    categoria: str | None
    ativo: bool
    criado_em: datetime


class ColetaResponse(BaseModel):
    produto: str
    coletados: int


class HistoricoItemResponse(BaseModel):
    rede: str
    preco: Decimal
    data: datetime
