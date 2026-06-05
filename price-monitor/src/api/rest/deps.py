"""Injeção de dependências e autenticação por API Key (RNF05)."""

from __future__ import annotations

from functools import lru_cache
from typing import Annotated

import structlog
from fastapi import Depends, Header, HTTPException, Request, status
from sqlalchemy.orm import Session

from src.api.rest.rate_limit import FixedWindowRateLimiter, client_key
from src.application.services.normalizar_mercado import NormalizarMercadoService
from src.application.use_cases.cadastrar_produto import CadastrarProdutoUseCase
from src.application.use_cases.coletar_precos import ColetarPrecosUseCase
from src.application.use_cases.consultar_historico import ConsultarHistoricoUseCase
from src.application.use_cases.listar_produtos import ListarProdutosUseCase
from src.config import Settings, get_settings
from src.infrastructure.database.repositories import (
    SqlAlchemyPrecoHistoricoRepository,
    SqlAlchemyProdutoRepository,
    SqlAlchemySupermercadoRepository,
)
from src.infrastructure.database.session import get_session
from src.infrastructure.metrics import PrometheusMetrics
from src.infrastructure.sefaz_client.client import BuscaPrecoHttpClient

logger = structlog.get_logger(__name__)

SessionDep = Annotated[Session, Depends(get_session)]
SettingsDep = Annotated[Settings, Depends(get_settings)]


def require_api_key(
    settings: SettingsDep,
    x_api_key: Annotated[str | None, Header(alias="X-API-Key")] = None,
) -> None:
    if not x_api_key or x_api_key != settings.api_key:
        logger.warning("auth_falhou")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Unauthorized"
        )


@lru_cache
def _default_rate_limiter() -> FixedWindowRateLimiter:
    return FixedWindowRateLimiter(get_settings().rate_limit_per_minute)


def get_rate_limiter() -> FixedWindowRateLimiter:
    return _default_rate_limiter()


def enforce_rate_limit(
    request: Request,
    limiter: Annotated[FixedWindowRateLimiter, Depends(get_rate_limiter)],
) -> None:
    limiter.check(client_key(request))


def get_cadastrar_produto(session: SessionDep) -> CadastrarProdutoUseCase:
    return CadastrarProdutoUseCase(SqlAlchemyProdutoRepository(session))


def get_listar_produtos(session: SessionDep) -> ListarProdutosUseCase:
    return ListarProdutosUseCase(SqlAlchemyProdutoRepository(session))


def get_consultar_historico(session: SessionDep) -> ConsultarHistoricoUseCase:
    return ConsultarHistoricoUseCase(
        SqlAlchemyProdutoRepository(session),
        SqlAlchemyPrecoHistoricoRepository(session),
    )


def get_coletar_precos(
    session: SessionDep, settings: SettingsDep
) -> ColetarPrecosUseCase:
    return ColetarPrecosUseCase(
        produtos=SqlAlchemyProdutoRepository(session),
        supermercados=SqlAlchemySupermercadoRepository(session),
        historico=SqlAlchemyPrecoHistoricoRepository(session),
        client=BuscaPrecoHttpClient(
            settings.sefaz_base_url,
            latitude=settings.sefaz_latitude,
            longitude=settings.sefaz_longitude,
            timeout_seconds=settings.http_timeout_seconds,
            max_pages=settings.sefaz_max_pages,
            min_price=settings.sefaz_min_price,
            max_retries=settings.http_max_retries,
        ),
        normalizador=NormalizarMercadoService(fuzzy_threshold=settings.fuzzy_threshold),
        max_concurrency=settings.http_max_concurrency,
        metrics=PrometheusMetrics(),
    )
