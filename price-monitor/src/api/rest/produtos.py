"""Endpoints REST de produtos, coleta e histórico."""

from __future__ import annotations

from datetime import datetime
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, Query, status

from src.api.rest.deps import (
    enforce_rate_limit,
    get_cadastrar_produto,
    get_coletar_precos,
    get_consultar_historico,
    get_listar_produtos,
    require_api_key,
)
from src.api.rest.schemas import (
    ColetaResponse,
    CriarProdutoRequest,
    CriarProdutoResponse,
    HistoricoItemResponse,
    ProdutoResponse,
)
from src.application.use_cases.cadastrar_produto import CadastrarProdutoUseCase
from src.application.use_cases.coletar_precos import ColetarPrecosUseCase
from src.application.use_cases.consultar_historico import ConsultarHistoricoUseCase
from src.application.use_cases.listar_produtos import ListarProdutosUseCase

router = APIRouter(
    prefix="/produtos",
    tags=["produtos"],
    dependencies=[Depends(require_api_key), Depends(enforce_rate_limit)],
)


@router.post("", status_code=status.HTTP_201_CREATED)
def criar_produto(
    payload: CriarProdutoRequest,
    use_case: Annotated[CadastrarProdutoUseCase, Depends(get_cadastrar_produto)],
) -> CriarProdutoResponse:
    produto = use_case.execute(payload.descricao, payload.categoria)
    return CriarProdutoResponse(id=produto.id)


@router.get("")
def listar_produtos(
    use_case: Annotated[ListarProdutosUseCase, Depends(get_listar_produtos)],
    ativo: Annotated[bool | None, Query()] = None,
) -> list[ProdutoResponse]:
    produtos = use_case.execute(ativo=ativo)
    return [ProdutoResponse.model_validate(p) for p in produtos]


@router.post("/{produto_id}/consultar")
async def consultar_produto(
    produto_id: UUID,
    use_case: Annotated[ColetarPrecosUseCase, Depends(get_coletar_precos)],
) -> ColetaResponse:
    resultado = await use_case.coletar_produto(produto_id)
    return ColetaResponse(produto=resultado.produto, coletados=resultado.coletados)


@router.get("/{produto_id}/historico")
def historico_produto(
    produto_id: UUID,
    use_case: Annotated[ConsultarHistoricoUseCase, Depends(get_consultar_historico)],
    rede: Annotated[str | None, Query()] = None,
    desde: Annotated[datetime | None, Query()] = None,
    ate: Annotated[datetime | None, Query()] = None,
) -> list[HistoricoItemResponse]:
    entradas = use_case.execute(produto_id, rede=rede, desde=desde, ate=ate)
    return [
        HistoricoItemResponse(rede=e.rede, preco=e.preco, data=e.data) for e in entradas
    ]
