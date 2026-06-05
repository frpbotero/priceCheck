"""Testes de integração da API (FastAPI TestClient + repos in-memory)."""

from __future__ import annotations

from datetime import datetime
from decimal import Decimal

from src.api.rest import deps
from src.api.rest.rate_limit import FixedWindowRateLimiter
from src.domain.entities import PriceResult
from src.domain.exceptions import IntegracaoNaoImplementada


class TestAuth:
    def test_deve_retornar_401_sem_api_key(self, api) -> None:
        resp = api.get("/produtos")
        assert resp.status_code == 401


class TestRateLimit:
    def test_deve_retornar_429_ao_exceder_o_limite(self, api, auth_headers) -> None:
        # Limite baixo só para este teste (RNF05) — mesma instância entre requests.
        limiter = FixedWindowRateLimiter(limit_per_minute=2)
        api.app.dependency_overrides[deps.get_rate_limiter] = lambda: limiter
        assert api.get("/produtos", headers=auth_headers).status_code == 200
        assert api.get("/produtos", headers=auth_headers).status_code == 200
        assert api.get("/produtos", headers=auth_headers).status_code == 429


class TestProdutos:
    def test_deve_cadastrar_e_listar_produto(self, api, auth_headers) -> None:
        criar = api.post(
            "/produtos", json={"descricao": "Arroz Tipo 1 5kg"}, headers=auth_headers
        )
        assert criar.status_code == 201
        produto_id = criar.json()["id"]

        listar = api.get("/produtos", headers=auth_headers)
        assert listar.status_code == 200
        corpo = listar.json()
        assert len(corpo) == 1
        assert corpo[0]["id"] == produto_id
        assert corpo[0]["descricao"] == "Arroz Tipo 1 5kg"
        assert corpo[0]["ativo"] is True

    def test_deve_retornar_409_para_descricao_duplicada(self, api, auth_headers) -> None:
        api.post("/produtos", json={"descricao": "Feijão"}, headers=auth_headers)
        dup = api.post("/produtos", json={"descricao": "Feijão"}, headers=auth_headers)
        assert dup.status_code == 409

    def test_deve_validar_descricao_vazia(self, api, auth_headers) -> None:
        resp = api.post("/produtos", json={"descricao": ""}, headers=auth_headers)
        assert resp.status_code == 422


class TestColeta:
    def test_deve_coletar_precos_de_um_produto(self, api, auth_headers, state) -> None:
        state.client_sefaz.results = [
            PriceResult(
                market_name="DB Cidade Nova",
                product_name="Arroz",
                price=Decimal("27.90"),
                collection_date=datetime(2026, 6, 4, 10, 0, 0),
            )
        ]
        criar = api.post(
            "/produtos", json={"descricao": "Arroz"}, headers=auth_headers
        )
        produto_id = criar.json()["id"]

        resp = api.post(f"/produtos/{produto_id}/consultar", headers=auth_headers)

        assert resp.status_code == 200
        assert resp.json() == {"produto": "Arroz", "coletados": 1}

    def test_deve_retornar_503_quando_integracao_nao_implementada(
        self, api, auth_headers, state
    ) -> None:
        state.client_sefaz.error = IntegracaoNaoImplementada("pendente fase 0")
        criar = api.post("/produtos", json={"descricao": "Leite"}, headers=auth_headers)
        produto_id = criar.json()["id"]

        resp = api.post(f"/produtos/{produto_id}/consultar", headers=auth_headers)

        assert resp.status_code == 503

    def test_deve_retornar_404_ao_consultar_produto_inexistente(
        self, api, auth_headers
    ) -> None:
        resp = api.post(
            "/produtos/00000000-0000-0000-0000-000000000000/consultar",
            headers=auth_headers,
        )
        assert resp.status_code == 404


class TestHistorico:
    def test_deve_retornar_404_para_produto_inexistente(self, api, auth_headers) -> None:
        resp = api.get(
            "/produtos/00000000-0000-0000-0000-000000000000/historico",
            headers=auth_headers,
        )
        assert resp.status_code == 404

    def test_deve_retornar_historico_vazio(self, api, auth_headers) -> None:
        criar = api.post("/produtos", json={"descricao": "Café"}, headers=auth_headers)
        produto_id = criar.json()["id"]
        resp = api.get(f"/produtos/{produto_id}/historico", headers=auth_headers)
        assert resp.status_code == 200
        assert resp.json() == []
