"""Testes da normalização de mercados (RN04-RN07)."""

from __future__ import annotations

from src.application.services.normalizar_mercado import (
    NormalizarMercadoService,
    normalize_name,
)
from src.domain.entities import REDE_DESCONHECIDA


class TestNormalizarMercadoService:
    def setup_method(self) -> None:
        self.service = NormalizarMercadoService()

    def test_deve_resolver_alias_exato_para_rede_db(self) -> None:
        assert self.service.resolve("DB Cidade Nova") == "DB"
        assert self.service.resolve("Supermercados DB LTDA") == "DB"

    def test_deve_ser_insensivel_a_caixa_e_acento(self) -> None:
        assert self.service.resolve("atacadão") == "ATACADAO"
        assert self.service.resolve("BARATÃO DA CARNE") == "BARATAO DA CARNE"

    def test_deve_resolver_via_fuzzy_quando_acima_do_limiar(self) -> None:
        # Erro de digitação (não está nos aliases) que casa por fuzzy acima de 90.
        assert self.service.resolve("Carefour Hiper") == "CARREFOUR"

    def test_deve_retornar_desconhecida_abaixo_do_limiar(self) -> None:
        assert self.service.resolve("Padaria do Zé") == REDE_DESCONHECIDA

    def test_deve_retornar_desconhecida_para_nome_vazio(self) -> None:
        assert self.service.resolve("   ") == REDE_DESCONHECIDA

    def test_limiar_configuravel_afeta_decisao(self) -> None:
        estrito = NormalizarMercadoService(fuzzy_threshold=100)
        # Com limiar 100, a variação aproximada (typo) não casa mais.
        assert estrito.resolve("Carefour Hiper") == REDE_DESCONHECIDA


def test_normalize_name_remove_acentos_e_colapsa_espacos() -> None:
    assert normalize_name("  Atacadão   Manaus ") == "ATACADAO MANAUS"
