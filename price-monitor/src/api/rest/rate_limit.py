"""Rate limiting in-memory (RNF05) — janela fixa por minuto.

Adequado para instância única. Para deploy distribuído, trocar o backend por
Redis (mesma interface de dependência).
"""

from __future__ import annotations

import time
from collections import defaultdict

from fastapi import HTTPException, Request, status


class FixedWindowRateLimiter:
    def __init__(self, limit_per_minute: int) -> None:
        self._limit = limit_per_minute
        # chave -> (janela_epoch_min, contador)
        self._hits: dict[str, tuple[int, int]] = defaultdict(lambda: (0, 0))

    def check(self, key: str) -> None:
        if self._limit <= 0:
            return
        window = int(time.time() // 60)
        current_window, count = self._hits[key]
        if current_window != window:
            self._hits[key] = (window, 1)
            return
        if count >= self._limit:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Too Many Requests",
            )
        self._hits[key] = (window, count + 1)


def client_key(request: Request) -> str:
    """Identifica o cliente para o rate limit: API key se presente, senão IP."""
    api_key = request.headers.get("X-API-Key")
    if api_key:
        return f"key:{api_key}"
    client = request.client
    return f"ip:{client.host if client else 'unknown'}"
