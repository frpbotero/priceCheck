"""Configuração 12-factor via variáveis de ambiente (RNF06)."""

from __future__ import annotations

from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env", env_file_encoding="utf-8", extra="ignore"
    )

    # Server
    app_name: str = "price-monitor"
    environment: str = "development"

    # Database
    database_url: str = "postgresql+psycopg://price:price@localhost:5432/pricemonitor"

    # Segurança (RNF05) — API Key para acesso aos endpoints protegidos.
    api_key: str = "changeme"
    # Rate limiting (RNF05) — requisições por minuto por chave/cliente (0 = desligado).
    rate_limit_per_minute: int = 60

    # Integração SEFAZ
    sefaz_base_url: str = "https://buscapreco.sefaz.am.gov.br"
    http_timeout_seconds: float = 15.0
    http_max_concurrency: int = 10
    http_max_retries: int = 3
    # Geolocalização da busca (centro de Manaus por padrão).
    sefaz_latitude: float = -3.1190
    sefaz_longitude: float = -60.0217
    # Paginação e piso de preço plausível (descarta ruído tipo R$ 0,01).
    sefaz_max_pages: int = 5
    sefaz_min_price: float = 0.10

    # Normalização
    fuzzy_threshold: int = 90

    # Agendamento (RF12) — cron diário às 02:00.
    collect_cron: str = "0 2 * * *"
    scheduler_enabled: bool = True
    scheduler_timezone: str = "America/Manaus"


@lru_cache
def get_settings() -> Settings:
    return Settings()
