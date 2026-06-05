"""Fixtures compartilhadas: estado in-memory + TestClient com overrides."""

from __future__ import annotations

import os
from dataclasses import dataclass

import pytest

# Desliga o scheduler antes de qualquer import que leia settings.
os.environ["SCHEDULER_ENABLED"] = "false"
os.environ["API_KEY"] = "test-key"

from fastapi.testclient import TestClient  # noqa: E402

from src.api.rest import deps  # noqa: E402
from src.application.services.normalizar_mercado import (  # noqa: E402
    NormalizarMercadoService,
)
from src.application.use_cases.cadastrar_produto import (  # noqa: E402
    CadastrarProdutoUseCase,
)
from src.application.use_cases.coletar_precos import ColetarPrecosUseCase  # noqa: E402
from src.application.use_cases.consultar_historico import (  # noqa: E402
    ConsultarHistoricoUseCase,
)
from src.application.use_cases.listar_produtos import (  # noqa: E402
    ListarProdutosUseCase,
)
from src.config import get_settings  # noqa: E402
from src.main import create_app  # noqa: E402
from tests.fakes import (  # noqa: E402
    FakeBuscaPrecoClient,
    InMemoryPrecoHistoricoRepository,
    InMemoryProdutoRepository,
    InMemorySupermercadoRepository,
)

API_KEY = "test-key"


@dataclass
class State:
    produtos: InMemoryProdutoRepository
    supermercados: InMemorySupermercadoRepository
    historico: InMemoryPrecoHistoricoRepository
    client_sefaz: FakeBuscaPrecoClient


@pytest.fixture
def state() -> State:
    supermercados = InMemorySupermercadoRepository()
    return State(
        produtos=InMemoryProdutoRepository(),
        supermercados=supermercados,
        historico=InMemoryPrecoHistoricoRepository(supermercados),
        client_sefaz=FakeBuscaPrecoClient(),
    )


@pytest.fixture
def api(state: State) -> TestClient:
    get_settings.cache_clear()
    app = create_app()
    normalizador = NormalizarMercadoService()

    app.dependency_overrides[deps.get_cadastrar_produto] = (
        lambda: CadastrarProdutoUseCase(state.produtos)
    )
    app.dependency_overrides[deps.get_listar_produtos] = (
        lambda: ListarProdutosUseCase(state.produtos)
    )
    app.dependency_overrides[deps.get_consultar_historico] = (
        lambda: ConsultarHistoricoUseCase(state.produtos, state.historico)
    )
    app.dependency_overrides[deps.get_coletar_precos] = lambda: ColetarPrecosUseCase(
        produtos=state.produtos,
        supermercados=state.supermercados,
        historico=state.historico,
        client=state.client_sefaz,
        normalizador=normalizador,
    )

    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


@pytest.fixture
def auth_headers() -> dict[str, str]:
    return {"X-API-Key": API_KEY}
