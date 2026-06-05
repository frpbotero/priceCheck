"""Normalização de estabelecimentos para redes canônicas (RF07/RF08/RN04-RN07)."""

from __future__ import annotations

import unicodedata

from rapidfuzz import fuzz, process

from src.domain.entities import REDE_DESCONHECIDA
from src.infrastructure.sefaz_client.aliases import MARKET_ALIASES

# Limiar default do fuzzy match (RN07). Configurável via construtor.
DEFAULT_FUZZY_THRESHOLD = 90


def normalize_name(value: str) -> str:
    """Uppercase, remove acentos e colapsa espaços — para comparação estável."""
    no_accents = "".join(
        ch
        for ch in unicodedata.normalize("NFKD", value)
        if not unicodedata.combining(ch)
    )
    return " ".join(no_accents.upper().split())


class NormalizarMercadoService:
    """Resolve o nome bruto de um estabelecimento na sua rede canônica.

    Ordem (RN04): alias exato tem prioridade sobre o fuzzy match. Abaixo do
    limiar, retorna DESCONHECIDA (RN07).
    """

    def __init__(
        self,
        aliases: dict[str, list[str]] | None = None,
        fuzzy_threshold: int = DEFAULT_FUZZY_THRESHOLD,
    ) -> None:
        self._fuzzy_threshold = fuzzy_threshold
        source = aliases if aliases is not None else MARKET_ALIASES
        # alias normalizado -> rede canônica
        self._exact: dict[str, str] = {}
        for rede, variacoes in source.items():
            for alias in variacoes:
                self._exact[normalize_name(alias)] = rede
        self._alias_keys = list(self._exact.keys())

    def resolve(self, market_name: str) -> str:
        normalized = normalize_name(market_name)
        if not normalized:
            return REDE_DESCONHECIDA

        # 1) Match exato (RN04 — prioridade).
        rede = self._exact.get(normalized)
        if rede is not None:
            return rede

        # 2) Fuzzy match acima do limiar (RN07).
        match = process.extractOne(
            normalized,
            self._alias_keys,
            scorer=fuzz.WRatio,
            score_cutoff=self._fuzzy_threshold,
        )
        if match is not None:
            alias_key = match[0]
            return self._exact[alias_key]

        return REDE_DESCONHECIDA
