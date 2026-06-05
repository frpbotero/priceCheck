"""Mapeamento de exceções de domínio para respostas HTTP."""

from __future__ import annotations

from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse

from src.domain.exceptions import (
    FalhaIntegracaoSefaz,
    IntegracaoNaoImplementada,
    ProdutoDuplicado,
    ProdutoNaoEncontrado,
)

_STATUS_MAP: dict[type[Exception], int] = {
    ProdutoNaoEncontrado: status.HTTP_404_NOT_FOUND,
    ProdutoDuplicado: status.HTTP_409_CONFLICT,
    FalhaIntegracaoSefaz: status.HTTP_502_BAD_GATEWAY,
    IntegracaoNaoImplementada: status.HTTP_503_SERVICE_UNAVAILABLE,
}


def register_exception_handlers(app: FastAPI) -> None:
    async def handler(_request: Request, exc: Exception) -> JSONResponse:
        code = _STATUS_MAP.get(type(exc), status.HTTP_500_INTERNAL_SERVER_ERROR)
        return JSONResponse(status_code=code, content={"detail": str(exc)})

    for exc_type in _STATUS_MAP:
        app.add_exception_handler(exc_type, handler)
