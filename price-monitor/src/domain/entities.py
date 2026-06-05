"""Entidades de domínio (puras, sem dependência de framework)."""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import UTC, datetime
from decimal import Decimal
from uuid import UUID, uuid4


def utcnow() -> datetime:
    """UTC sem tzinfo — armazenamento temporal consistente (RNF09)."""
    return datetime.now(UTC).replace(tzinfo=None)

# Redes canônicas monitoradas (RN05).
REDES_CANONICAS: tuple[str, ...] = (
    "DB",
    "NOVA ERA",
    "ATACADAO",
    "BARATAO DA CARNE",
    "VITORIA",
    "VENEZA",
    "RODRIGUES",
    "CARREFOUR",
)

# Marcador para estabelecimento não reconhecido (RF09/RN07).
REDE_DESCONHECIDA = "DESCONHECIDA"


@dataclass
class Produto:
    """Produto da cesta básica monitorado."""

    descricao: str
    categoria: str | None = None
    ativo: bool = True
    id: UUID = field(default_factory=uuid4)
    criado_em: datetime = field(default_factory=utcnow)


@dataclass
class Supermercado:
    """Estabelecimento (nome oficial) associado a uma rede canônica."""

    nome_oficial: str
    rede: str
    id: UUID = field(default_factory=uuid4)


@dataclass
class PrecoHistorico:
    """Registro append-only de um preço coletado (RN01)."""

    produto_id: UUID
    supermercado_id: UUID
    preco: Decimal
    data_coleta: datetime = field(default_factory=utcnow)
    id: UUID = field(default_factory=uuid4)


@dataclass(frozen=True)
class PriceResult:
    """Resultado bruto retornado pelo cliente de integração SEFAZ."""

    market_name: str
    product_name: str
    price: Decimal
    collection_date: datetime
