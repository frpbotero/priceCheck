"""
Seed script: registra produtos no price-monitor, coleta preços no portal
Busca Preço SEFAZ-AM e sincroniza os resultados com o Supabase (tabelas
products, stores, deals e product_price_history).

Uso:
    cd price-monitor
    .venv/bin/python scripts/seed_supabase.py [--dry-run] [--category CATEGORIA]

Variáveis de ambiente necessárias (pode usar .env na raiz do projeto):
    SUPABASE_URL              URL do projeto Supabase
    SUPABASE_SERVICE_ROLE_KEY Chave de serviço (ignora RLS)
    SEFAZ_BASE_URL            (opcional) padrão: https://buscapreco.sefaz.am.gov.br
    SEFAZ_LATITUDE            (opcional) padrão: -3.1190
    SEFAZ_LONGITUDE           (opcional) padrão: -60.0217
"""

from __future__ import annotations

import argparse
import asyncio
import os
import sys
import uuid
from decimal import Decimal
from pathlib import Path

# Garante que o pacote src seja encontrado ao rodar como script
sys.path.insert(0, str(Path(__file__).parent.parent))

import structlog
from dotenv import load_dotenv
from supabase import create_client, Client

from src.infrastructure.sefaz_client.client import BuscaPrecoHttpClient
from src.infrastructure.sefaz_client.aliases import MARKET_ALIASES
from src.domain.entities import PriceResult

load_dotenv(Path(__file__).parent.parent.parent / ".env")

logger = structlog.get_logger(__name__)

# ---------------------------------------------------------------------------
# Lista canônica de produtos a cadastrar
# Espelha frontend/src/data/productSuggestions.ts
# ---------------------------------------------------------------------------
PRODUTOS_SEED: list[tuple[str, str]] = [
    # (nome, categoria)
    # Hortifruti
    ("Banana", "Hortifruti"),
    ("Maçã", "Hortifruti"),
    ("Laranja", "Hortifruti"),
    ("Limão", "Hortifruti"),
    ("Mamão", "Hortifruti"),
    ("Tomate", "Hortifruti"),
    ("Cenoura", "Hortifruti"),
    ("Cebola", "Hortifruti"),
    ("Alho", "Hortifruti"),
    ("Batata", "Hortifruti"),
    ("Batata-doce", "Hortifruti"),
    ("Mandioca", "Hortifruti"),
    ("Alface", "Hortifruti"),
    ("Couve", "Hortifruti"),
    ("Brócolis", "Hortifruti"),
    ("Coentro", "Hortifruti"),
    ("Cebolinha", "Hortifruti"),
    # Grãos e Cereais
    ("Arroz branco", "Grãos e Cereais"),
    ("Arroz integral", "Grãos e Cereais"),
    ("Arroz parboilizado", "Grãos e Cereais"),
    ("Feijão carioca", "Grãos e Cereais"),
    ("Feijão preto", "Grãos e Cereais"),
    ("Lentilha", "Grãos e Cereais"),
    ("Grão-de-bico", "Grãos e Cereais"),
    ("Milho para pipoca", "Grãos e Cereais"),
    ("Aveia em flocos", "Grãos e Cereais"),
    # Óleos e Gorduras
    ("Óleo de soja", "Óleos e Gorduras"),
    ("Azeite de oliva extra virgem", "Óleos e Gorduras"),
    ("Óleo de girassol", "Óleos e Gorduras"),
    ("Óleo de canola", "Óleos e Gorduras"),
    # Temperos e Condimentos
    ("Sal refinado", "Temperos e Condimentos"),
    ("Pimenta-do-reino", "Temperos e Condimentos"),
    ("Maionese", "Temperos e Condimentos"),
    ("Ketchup", "Temperos e Condimentos"),
    ("Mostarda", "Temperos e Condimentos"),
    ("Caldo de frango", "Temperos e Condimentos"),
    ("Caldo de carne", "Temperos e Condimentos"),
    ("Orégano", "Temperos e Condimentos"),
    ("Colorau", "Temperos e Condimentos"),
    ("Vinagre", "Temperos e Condimentos"),
    ("Tempero completo", "Temperos e Condimentos"),
    # Matinais e Café
    ("Café moído", "Matinais e Café"),
    ("Café solúvel", "Matinais e Café"),
    ("Achocolatado em pó", "Matinais e Café"),
    ("Açúcar cristal", "Matinais e Café"),
    ("Açúcar refinado", "Matinais e Café"),
    ("Mel", "Matinais e Café"),
    ("Chá mate", "Matinais e Café"),
    # Massas e Molhos
    ("Macarrão espaguete", "Massas e Molhos"),
    ("Macarrão parafuso", "Massas e Molhos"),
    ("Macarrão instantâneo", "Massas e Molhos"),
    ("Molho de tomate", "Massas e Molhos"),
    ("Extrato de tomate", "Massas e Molhos"),
    # Farinhas e Grãos Moídos
    ("Farinha de trigo", "Farinhas e Grãos Moídos"),
    ("Farinha de mandioca", "Farinhas e Grãos Moídos"),
    ("Fubá", "Farinhas e Grãos Moídos"),
    ("Amido de milho", "Farinhas e Grãos Moídos"),
    ("Fermento em pó", "Farinhas e Grãos Moídos"),
    ("Tapioca granulada", "Farinhas e Grãos Moídos"),
    # Enlatados e Conservas
    ("Milho em conserva", "Enlatados e Conservas"),
    ("Ervilha em conserva", "Enlatados e Conservas"),
    ("Atum em lata", "Enlatados e Conservas"),
    ("Sardinha em lata", "Enlatados e Conservas"),
    ("Molho de tomate em lata", "Enlatados e Conservas"),
    # Biscoitos e Snacks
    ("Biscoito cream cracker", "Biscoitos e Snacks"),
    ("Biscoito água e sal", "Biscoitos e Snacks"),
    ("Biscoito maisena", "Biscoitos e Snacks"),
    ("Biscoito recheado", "Biscoitos e Snacks"),
    ("Amendoim", "Biscoitos e Snacks"),
    # Açougue e Peixaria
    ("Frango inteiro", "Açougue e Peixaria"),
    ("Peito de frango", "Açougue e Peixaria"),
    ("Coxa de frango", "Açougue e Peixaria"),
    ("Carne moída", "Açougue e Peixaria"),
    ("Costela bovina", "Açougue e Peixaria"),
    ("Filé de tilápia", "Açougue e Peixaria"),
    ("Camarão", "Açougue e Peixaria"),
    ("Linguiça fresca", "Açougue e Peixaria"),
    ("Bacon", "Açougue e Peixaria"),
    # Frios e Laticínios
    ("Leite integral", "Frios e Laticínios"),
    ("Leite desnatado", "Frios e Laticínios"),
    ("Leite sem lactose", "Frios e Laticínios"),
    ("Iogurte natural", "Frios e Laticínios"),
    ("Queijo mussarela", "Frios e Laticínios"),
    ("Queijo prato", "Frios e Laticínios"),
    ("Requeijão", "Frios e Laticínios"),
    ("Manteiga", "Frios e Laticínios"),
    ("Creme de leite", "Frios e Laticínios"),
    ("Presunto", "Frios e Laticínios"),
    ("Mortadela", "Frios e Laticínios"),
    # Padaria e Confeitaria
    ("Pão de forma", "Padaria e Confeitaria"),
    ("Pão de forma integral", "Padaria e Confeitaria"),
    ("Pão de queijo", "Padaria e Confeitaria"),
    # Bebidas
    ("Água mineral", "Bebidas"),
    ("Suco de laranja", "Bebidas"),
    ("Refrigerante cola", "Bebidas"),
    ("Refrigerante guaraná", "Bebidas"),
    ("Cerveja", "Bebidas"),
    # Congelados
    ("Pizza congelada", "Congelados"),
    ("Nuggets de frango", "Congelados"),
    ("Batata frita congelada", "Congelados"),
    # Higiene Pessoal
    ("Sabonete", "Higiene Pessoal"),
    ("Shampoo", "Higiene Pessoal"),
    ("Desodorante", "Higiene Pessoal"),
    ("Pasta de dente", "Higiene Pessoal"),
    ("Papel higiênico", "Higiene Pessoal"),
    # Limpeza e Utilidades
    ("Detergente líquido", "Limpeza e Utilidades"),
    ("Sabão em pó", "Limpeza e Utilidades"),
    ("Água sanitária", "Limpeza e Utilidades"),
    ("Desinfetante", "Limpeza e Utilidades"),
    ("Esponja de louça", "Limpeza e Utilidades"),
    ("Saco de lixo", "Limpeza e Utilidades"),
]

# Coordenadas de Manaus (centro)
DEFAULT_LAT = float(os.getenv("SEFAZ_LATITUDE", "-3.1190"))
DEFAULT_LNG = float(os.getenv("SEFAZ_LONGITUDE", "-60.0217"))


def build_supabase() -> Client:
    url = os.environ["SUPABASE_URL"]
    key = os.environ["SUPABASE_SERVICE_ROLE_KEY"]
    return create_client(url, key)


def get_or_create_store(sb: Client, name: str, cache: dict[str, str]) -> str:
    """Retorna UUID da loja, usando cache em memória para evitar chamadas repetidas."""
    if name in cache:
        return cache[name]
    res = sb.table("stores").select("id").eq("name", name).maybe_single().execute()
    if res and res.data:
        cache[name] = res.data["id"]
        return cache[name]
    new_id = str(uuid.uuid4())
    sb.table("stores").insert({
        "id": new_id,
        "name": name,
        "lat": DEFAULT_LAT,
        "lng": DEFAULT_LNG,
    }).execute()
    cache[name] = new_id
    logger.info("store_criada", name=name, id=new_id)
    return new_id


def upsert_product(sb: Client, name: str, category: str, price: Decimal) -> str:
    """Upsert produto pelo nome; retorna UUID."""
    res = sb.table("products").select("id,current_price").ilike("name", name).maybe_single().execute()
    if res and res.data:
        pid = res.data["id"]
        sb.table("products").update({"current_price": float(price)}).eq("id", pid).execute()
        return pid

    new_id = str(uuid.uuid4())
    sb.table("products").insert({
        "id": new_id,
        "name": name,
        "brand": "",
        "size": "",
        "category": category,
        "current_price": float(price),
        "avg_price": float(price),
        "historical_price": float(price),
        "image_url": "",
        "sparkline_type": "stable",
    }).execute()
    logger.info("product_criado", name=name, id=new_id)
    return new_id


def dedupe_best_price(results: list[PriceResult], max_stores: int = 30) -> list[PriceResult]:
    """Mantém apenas o melhor preço por loja, limitado a max_stores lojas."""
    best: dict[str, PriceResult] = {}
    for r in results:
        if r.market_name not in best or r.price < best[r.market_name].price:
            best[r.market_name] = r
    # Ordena por preço e retorna os max_stores mais baratos
    return sorted(best.values(), key=lambda r: r.price)[:max_stores]


def sync_results(
    sb: Client,
    produto_nome: str,
    categoria: str,
    results: list[PriceResult],
    store_cache: dict[str, str],
    *,
    dry_run: bool,
) -> int:
    """Persiste preços no Supabase. Retorna nº de registros gravados."""
    if not results:
        return 0

    # Um resultado por loja, máximo 30 lojas
    deduped = dedupe_best_price(results, max_stores=30)

    prices = [r.price for r in deduped]
    avg = sum(prices) / len(prices)
    best = deduped[0]

    if dry_run:
        logger.info(
            "dry_run",
            produto=produto_nome,
            raw=len(results),
            deduped=len(deduped),
            melhor=f"R${best.price} em {best.market_name}",
        )
        return len(deduped)

    product_id = upsert_product(sb, produto_nome, categoria, avg)

    # Batch insert histórico de uma vez
    history_rows = [
        {"id": str(uuid.uuid4()), "product_id": product_id, "price": float(r.price)}
        for r in deduped
    ]
    sb.table("product_price_history").insert(history_rows).execute()

    # Busca deals existentes para este produto em uma única query
    existing_deals_res = (
        sb.table("deals").select("id,store_id").eq("product_id", product_id).execute()
    )
    existing_by_store: dict[str, str] = {}
    if existing_deals_res and existing_deals_res.data:
        for row in existing_deals_res.data:
            existing_by_store[row["store_id"]] = row["id"]

    new_deals = []
    for r in deduped:
        store_id = get_or_create_store(sb, r.market_name, store_cache)
        if store_id in existing_by_store:
            sb.table("deals").update({"price": float(r.price)}).eq("id", existing_by_store[store_id]).execute()
        else:
            new_deals.append({
                "id": str(uuid.uuid4()),
                "product_id": product_id,
                "store_id": store_id,
                "price": float(r.price),
            })

    if new_deals:
        sb.table("deals").insert(new_deals).execute()

    logger.info("sync_concluida", produto=produto_nome, gravados=len(deduped))
    return len(deduped)


async def run(args: argparse.Namespace) -> None:
    sb = build_supabase()

    sefaz_url = os.getenv("SEFAZ_BASE_URL", "https://buscapreco.sefaz.am.gov.br")
    client = BuscaPrecoHttpClient(
        sefaz_url,
        latitude=DEFAULT_LAT,
        longitude=DEFAULT_LNG,
        timeout_seconds=20.0,
        max_pages=int(os.getenv("SEFAZ_MAX_PAGES", "3")),
        min_price=0.10,
        max_retries=3,
    )

    produtos = PRODUTOS_SEED
    if args.category:
        produtos = [(n, c) for n, c in produtos if c == args.category]

    # Cache em memória: evita N queries para a mesma loja entre produtos
    store_cache: dict[str, str] = {}

    total_gravados = 0
    falhas = 0

    for nome, categoria in produtos:
        logger.info("buscando", produto=nome, categoria=categoria)
        try:
            results = await client.search_product(nome)
            gravados = sync_results(sb, nome, categoria, results, store_cache, dry_run=args.dry_run)
            total_gravados += gravados
            logger.info("ok", produto=nome, gravados=gravados)
        except Exception as exc:
            falhas += 1
            logger.error("falha", produto=nome, erro=str(exc))

        await asyncio.sleep(1.5)

    logger.info(
        "seed_concluido",
        total_produtos=len(produtos),
        total_gravados=total_gravados,
        falhas=falhas,
    )


def main() -> None:
    parser = argparse.ArgumentParser(description="Seed produtos do SEFAZ-AM → Supabase")
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Busca SEFAZ mas não grava no Supabase",
    )
    parser.add_argument(
        "--category",
        metavar="CATEGORIA",
        help="Filtra por categoria (ex: 'Frios e Laticínios')",
    )
    args = parser.parse_args()

    asyncio.run(run(args))


if __name__ == "__main__":
    main()
