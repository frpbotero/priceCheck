"""Agendamento da coleta diária via APScheduler (RF12-RF14)."""

from __future__ import annotations

import structlog
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.cron import CronTrigger

from src.application.services.normalizar_mercado import NormalizarMercadoService
from src.application.use_cases.coletar_precos import ColetarPrecosUseCase
from src.config import Settings
from src.infrastructure.database.repositories import (
    SqlAlchemyPrecoHistoricoRepository,
    SqlAlchemyProdutoRepository,
    SqlAlchemySupermercadoRepository,
)
from src.infrastructure.database.session import SessionLocal
from src.infrastructure.metrics import PrometheusMetrics
from src.infrastructure.sefaz_client.client import BuscaPrecoHttpClient

logger = structlog.get_logger(__name__)


async def run_daily_collection(settings: Settings) -> None:
    """Job: coleta preços de todos os produtos ativos (RF13)."""
    session = SessionLocal()
    try:
        use_case = ColetarPrecosUseCase(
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
            normalizador=NormalizarMercadoService(
                fuzzy_threshold=settings.fuzzy_threshold
            ),
            max_concurrency=settings.http_max_concurrency,
            metrics=PrometheusMetrics(),
        )
        await use_case.coletar_todos_ativos()
    finally:
        session.close()


def build_scheduler(settings: Settings) -> AsyncIOScheduler:
    scheduler = AsyncIOScheduler(timezone=settings.scheduler_timezone)
    trigger = CronTrigger.from_crontab(
        settings.collect_cron, timezone=settings.scheduler_timezone
    )
    scheduler.add_job(
        run_daily_collection,
        trigger=trigger,
        args=[settings],
        id="daily_collection",
        replace_existing=True,
        max_instances=1,
    )
    logger.info("scheduler_configurado", cron=settings.collect_cron)
    return scheduler
