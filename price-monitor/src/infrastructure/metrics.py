"""Métricas Prometheus de coleta (RF14/RNF04).

Registradas no registry default → expostas em GET /metrics.
"""

from __future__ import annotations

from prometheus_client import Counter, Histogram

_collections_total = Counter(
    "price_monitor_collections_total",
    "Total de coletas de produto concluídas com sucesso",
)
_prices_collected_total = Counter(
    "price_monitor_prices_collected_total",
    "Total de preços (registros) persistidos",
)
_collection_failures_total = Counter(
    "price_monitor_collection_failures_total",
    "Total de falhas de coleta por produto",
)
_batch_duration_seconds = Histogram(
    "price_monitor_batch_duration_seconds",
    "Duração do job de coleta em lote",
)
_batch_products = Counter(
    "price_monitor_batch_products_total",
    "Total de produtos processados em lotes",
)


class PrometheusMetrics:
    """Implementa o port MetricsRecorder sobre o registry default do prometheus_client."""

    def record_collection(self, coletados: int) -> None:
        _collections_total.inc()
        if coletados > 0:
            _prices_collected_total.inc(coletados)

    def record_failure(self) -> None:
        _collection_failures_total.inc()

    def observe_batch(
        self, *, processados: int, coletados: int, falhas: int, duracao_segundos: float
    ) -> None:
        _batch_duration_seconds.observe(duracao_segundos)
        if processados > 0:
            _batch_products.inc(processados)
