"""Exceções de domínio — mapeadas para HTTP na camada de API."""

from __future__ import annotations


class DomainError(Exception):
    """Base para erros de domínio."""


class ProdutoNaoEncontrado(DomainError):
    """Produto inexistente (→ 404)."""


class ProdutoDuplicado(DomainError):
    """Descrição de produto já cadastrada (→ 409)."""


class FalhaIntegracaoSefaz(DomainError):
    """Erro ao consultar o portal Busca Preço (→ 502)."""


class IntegracaoNaoImplementada(DomainError):
    """Cliente SEFAZ ainda não implementado — pendente da Fase 0/Discovery (→ 503)."""
