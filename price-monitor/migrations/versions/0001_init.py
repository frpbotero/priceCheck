"""schema inicial: cesta_basica, supermercado, preco_historico

Revision ID: 0001_init
Revises:
Create Date: 2026-06-04
"""

from __future__ import annotations

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "0001_init"
down_revision: str | None = None
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "cesta_basica",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("descricao", sa.String(255), nullable=False),
        sa.Column("categoria", sa.String(100), nullable=True),
        sa.Column("ativo", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column(
            "criado_em",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
        sa.UniqueConstraint("descricao", name="ux_cesta_basica_descricao"),
    )

    op.create_table(
        "supermercado",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("nome_oficial", sa.String(255), nullable=False),
        sa.Column("rede", sa.String(100), nullable=False),
        sa.UniqueConstraint("nome_oficial", name="ux_supermercado_nome"),
    )
    op.create_index("ix_supermercado_rede", "supermercado", ["rede"])

    op.create_table(
        "preco_historico",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column(
            "produto_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("cesta_basica.id"),
            nullable=False,
        ),
        sa.Column(
            "supermercado_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("supermercado.id"),
            nullable=False,
        ),
        sa.Column("preco", sa.Numeric(10, 2), nullable=False),
        sa.Column(
            "data_coleta",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
    )
    op.create_index(
        "ix_preco_produto_data", "preco_historico", ["produto_id", "data_coleta"]
    )
    op.create_index(
        "ix_preco_supermercado", "preco_historico", ["supermercado_id"]
    )


def downgrade() -> None:
    op.drop_index("ix_preco_supermercado", table_name="preco_historico")
    op.drop_index("ix_preco_produto_data", table_name="preco_historico")
    op.drop_table("preco_historico")
    op.drop_index("ix_supermercado_rede", table_name="supermercado")
    op.drop_table("supermercado")
    op.drop_table("cesta_basica")
