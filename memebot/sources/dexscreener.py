"""DexScreener: descoberta de tokens e dados de mercado (API pública, sem chave)."""
from __future__ import annotations

import logging
import time
from typing import Iterable

from ..models import PairSnapshot
from .http import HttpClient, HttpError

log = logging.getLogger(__name__)

BASE = "https://api.dexscreener.com"
SOURCES = {
    "profiles": "/token-profiles/latest/v1",
    "boosts_latest": "/token-boosts/latest/v1",
    "boosts_top": "/token-boosts/top/v1",
    "takeovers": "/community-takeovers/latest/v1",
}
BATCH = 30  # máximo de endereços por pedido


def _chunks(items: list[str], n: int) -> Iterable[list[str]]:
    for i in range(0, len(items), n):
        yield items[i : i + n]


def best_pair_per_token(pairs: list[dict], chain: str) -> dict[str, dict]:
    """Escolhe, para cada token, o par com mais liquidez em que ele é o token base."""
    best: dict[str, dict] = {}
    for p in pairs:
        if p.get("chainId") != chain or not p.get("priceUsd"):
            continue
        tok = p["baseToken"]["address"]
        liq = (p.get("liquidity") or {}).get("usd") or 0
        cur = best.get(tok)
        if cur is None or liq > ((cur.get("liquidity") or {}).get("usd") or 0):
            best[tok] = p
    return best


class DexScreener:
    def __init__(self, http: HttpClient):
        self.http = http

    def discover(self, chain: str, sources: list[str]) -> list[str]:
        """Endereços de tokens recentes/promovidos na chain, sem duplicados."""
        seen: dict[str, None] = {}
        for name in sources:
            path = SOURCES.get(name)
            if not path:
                log.warning("Fonte de descoberta desconhecida: %s", name)
                continue
            try:
                items = self.http.get(BASE + path) or []
            except HttpError as e:
                log.warning("DexScreener %s falhou: %s", name, e)
                continue
            for it in items:
                if it.get("chainId") == chain and it.get("tokenAddress"):
                    seen.setdefault(it["tokenAddress"], None)
        return list(seen)

    def snapshots_for_tokens(self, chain: str, tokens: list[str]) -> dict[str, PairSnapshot]:
        out: dict[str, PairSnapshot] = {}
        for batch in _chunks(list(dict.fromkeys(tokens)), BATCH):
            try:
                pairs = self.http.get(f"{BASE}/tokens/v1/{chain}/{','.join(batch)}") or []
            except HttpError as e:
                log.warning("DexScreener tokens falhou: %s", e)
                continue
            now = time.time()
            for tok, p in best_pair_per_token(pairs, chain).items():
                try:
                    out[tok] = PairSnapshot.from_dexscreener(p, ts=now)
                except (KeyError, TypeError) as e:
                    log.debug("Par inválido para %s: %s", tok, e)
        return out

    def snapshot(self, chain: str, token: str) -> PairSnapshot | None:
        return self.snapshots_for_tokens(chain, [token]).get(token)

    def snapshots_for_pairs(self, chain: str, pair_addresses: list[str]) -> dict[str, PairSnapshot]:
        """Snapshots por endereço de par (usado para acompanhar posições abertas)."""
        out: dict[str, PairSnapshot] = {}
        for batch in _chunks(list(dict.fromkeys(pair_addresses)), BATCH):
            try:
                data = self.http.get(f"{BASE}/latest/dex/pairs/{chain}/{','.join(batch)}") or {}
            except HttpError as e:
                log.warning("DexScreener pairs falhou: %s", e)
                continue
            now = time.time()
            for p in data.get("pairs") or []:
                try:
                    out[p["pairAddress"]] = PairSnapshot.from_dexscreener(p, ts=now)
                except (KeyError, TypeError):
                    continue
        return out
