"""Dicionário de aliases das redes canônicas (RN06).

Fonte de verdade da normalização. Novas variações observadas devem ser
incorporadas aqui (ou, futuramente, em tabela editável — ver Q05/Q07 da spec).
"""

from __future__ import annotations

MARKET_ALIASES: dict[str, list[str]] = {
    "DB": [
        "DB",
        "SUPERMERCADO DB",
        "SUPERMERCADOS DB LTDA",
        "DB LTDA",
        "DB CIDADE NOVA",
        "DB COMPENSA",
    ],
    "NOVA ERA": [
        "NOVA ERA",
        "NOVA ERA FLORES",
        "NOVA ERA SUPERMERCADOS",
        "SUPERMERCADOS NOVA ERA",
    ],
    "ATACADAO": [
        "ATACADAO",
        "ATACADÃO",
    ],
    "BARATAO DA CARNE": [
        "BARATAO DA CARNE",
        "BARATÃO DA CARNE",
    ],
    "VITORIA": [
        "VITORIA",
        "SUPERMERCADO VITORIA",
    ],
    "VENEZA": [
        "VENEZA",
        "SUPERMERCADO VENEZA",
    ],
    "RODRIGUES": [
        "RODRIGUES",
        "SUPERMERCADOS RODRIGUES",
    ],
    "CARREFOUR": [
        "CARREFOUR",
        "CARREFOUR HIPER",
    ],
}
