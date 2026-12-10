"""Cliente HTTP partilhado com limite de pedidos por host e novas tentativas."""
from __future__ import annotations

import logging
import threading
import time
from typing import Any
from urllib.parse import urlparse

import httpx

log = logging.getLogger(__name__)

# Intervalo mínimo entre pedidos (segundos) por host, para respeitar os limites gratuitos
DEFAULT_MIN_INTERVAL = {
    "api.dexscreener.com": 0.25,  # ~240/min (limite 300/min nos endpoints de pares)
    "api.rugcheck.xyz": 1.0,
    "api.gopluslabs.io": 1.0,
    "api.geckoterminal.com": 2.5,
    "lite-api.jup.ag": 1.1,  # plano gratuito ~60/min
}


class HttpError(RuntimeError):
    pass


class HttpClient:
    def __init__(self, timeout: float = 20.0, retries: int = 3, min_interval: dict[str, float] | None = None,
                 user_agent: str = "memebot/0.1"):
        self.client = httpx.Client(timeout=timeout, headers={"User-Agent": user_agent, "Accept": "application/json"})
        self.retries = retries
        self.min_interval = {**DEFAULT_MIN_INTERVAL, **(min_interval or {})}
        self._last: dict[str, float] = {}
        self._lock = threading.Lock()

    def _throttle(self, host: str) -> None:
        gap = self.min_interval.get(host, 0.0)
        with self._lock:
            wait = self._last.get(host, 0.0) + gap - time.monotonic()
            if wait > 0:
                time.sleep(wait)
            self._last[host] = time.monotonic()

    def request(self, method: str, url: str, **kwargs: Any) -> Any:
        host = urlparse(url).hostname or ""
        last_err: Exception | None = None
        for attempt in range(self.retries + 1):
            self._throttle(host)
            try:
                r = self.client.request(method, url, **kwargs)
            except httpx.HTTPError as e:
                last_err = e
            else:
                if r.status_code == 404:
                    return None
                if r.status_code == 429 or r.status_code >= 500:
                    last_err = HttpError(f"{host} respondeu {r.status_code}")
                    retry_after = r.headers.get("retry-after")
                    delay = float(retry_after) if retry_after and retry_after.isdigit() else 2 ** attempt
                    if attempt < self.retries:
                        time.sleep(min(delay, 30))
                    continue
                if r.status_code >= 400:
                    raise HttpError(f"{host} respondeu {r.status_code}: {r.text[:200]}")
                try:
                    return r.json()
                except ValueError as e:
                    raise HttpError(f"{host} devolveu resposta inválida") from e
            if attempt < self.retries:
                time.sleep(2 ** attempt)
        raise HttpError(f"Falha a contactar {host}: {last_err}")

    def get(self, url: str, **kwargs: Any) -> Any:
        return self.request("GET", url, **kwargs)

    def post(self, url: str, **kwargs: Any) -> Any:
        return self.request("POST", url, **kwargs)

    def close(self) -> None:
        self.client.close()
