"""Health check e métricas Prometheus (RF15/RNF04)."""

from __future__ import annotations

import structlog
from fastapi import APIRouter, Response
from prometheus_client import CONTENT_TYPE_LATEST, generate_latest
from sqlalchemy import text

from src.api.rest.deps import SessionDep

logger = structlog.get_logger(__name__)

router = APIRouter(tags=["operacao"])


@router.get("/health")
def health(session: SessionDep) -> dict[str, str]:
    db_status = "up"
    try:
        session.execute(text("SELECT 1"))
    except Exception:  # noqa: BLE001 — health não deve vazar stack
        db_status = "down"
    return {"status": "ok", "db": db_status}


@router.get("/metrics")
def metrics() -> Response:
    return Response(content=generate_latest(), media_type=CONTENT_TYPE_LATEST)
