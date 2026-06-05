"""Ports da camada de aplicação (abstrações para infraestrutura)."""

from __future__ import annotations

from typing import Protocol


class MetricsRecorder(Protocol):
    """Registra métricas de coleta (RF14/RNF04). Implementação concreta na infra."""

    def record_collection(self, coletados: int) -> None: ...

    def record_failure(self) -> None: ...

    def observe_batch(
        self, *, processados: int, coletados: int, falhas: int, duracao_segundos: float
    ) -> None: ...


class NoOpMetricsRecorder:
    """Default sem efeito — usado quando métricas não são necessárias (ex.: testes)."""

    def record_collection(self, coletados: int) -> None:
        return None

    def record_failure(self) -> None:
        return None

    def observe_batch(
        self, *, processados: int, coletados: int, falhas: int, duracao_segundos: float
    ) -> None:
        return None
