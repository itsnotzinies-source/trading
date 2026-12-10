"""Fontes de dados de segurança: RugCheck (Solana) e GoPlus (multi-chain)."""
from __future__ import annotations

import logging
from typing import Any

from .http import HttpClient, HttpError

log = logging.getLogger(__name__)


class RugCheck:
    BASE = "https://api.rugcheck.xyz/v1"

    def __init__(self, http: HttpClient):
        self.http = http

    def report(self, mint: str) -> dict[str, Any] | None:
        try:
            return self.http.get(f"{self.BASE}/tokens/{mint}/report")
        except HttpError as e:
            log.warning("RugCheck falhou para %s: %s", mint, e)
            return None


class GoPlus:
    BASE = "https://api.gopluslabs.io/api/v1"

    def __init__(self, http: HttpClient):
        self.http = http

    def solana_token(self, mint: str) -> dict[str, Any] | None:
        try:
            data = self.http.get(f"{self.BASE}/solana/token_security", params={"contract_addresses": mint})
        except HttpError as e:
            log.warning("GoPlus falhou para %s: %s", mint, e)
            return None
        if not data or data.get("code") != 1:
            return None
        result = data.get("result") or {}
        return result.get(mint) or next(iter(result.values()), None)
