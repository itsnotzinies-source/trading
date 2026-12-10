"""Preços de referência: SOL/USD e EUR/USD (via EURC) a partir do DexScreener."""
from __future__ import annotations

import logging
import time

from .dexscreener import BASE
from .http import HttpClient, HttpError
from .jupiter import SOL_MINT

log = logging.getLogger(__name__)

EURC_MINT = "HzwqbKZw8HxMN6bF2yFZNrht3c2iXXzpKcFu7uBEDKtr"


class Prices:
    def __init__(self, http: HttpClient | None, fallback_sol_usd: float, fallback_eur_usd: float,
                 refresh_minutes: float = 5.0):
        self.http = http
        self.sol_usd = fallback_sol_usd
        self.eur_usd = fallback_eur_usd
        self.refresh_s = refresh_minutes * 60
        self._updated = 0.0

    def refresh(self, force: bool = False) -> None:
        if self.http is None or (not force and time.time() - self._updated < self.refresh_s):
            return
        try:
            pairs = self.http.get(f"{BASE}/tokens/v1/solana/{SOL_MINT},{EURC_MINT}") or []
        except HttpError as e:
            log.warning("Não foi possível atualizar SOL/EUR: %s", e)
            return
        best: dict[str, tuple[float, float]] = {}
        for p in pairs:
            if (p.get("quoteToken") or {}).get("symbol") not in ("USDC", "USDT"):
                continue
            tok = p["baseToken"]["address"]
            liq = (p.get("liquidity") or {}).get("usd") or 0
            if p.get("priceUsd") and liq > best.get(tok, (0, 0))[1]:
                best[tok] = (float(p["priceUsd"]), liq)
        if SOL_MINT in best:
            self.sol_usd = best[SOL_MINT][0]
        if EURC_MINT in best and 0.5 < best[EURC_MINT][0] < 2:
            self.eur_usd = best[EURC_MINT][0]
        self._updated = time.time()

    def usd_to_eur(self, usd: float) -> float:
        return usd / self.eur_usd

    def eur_to_usd(self, eur: float) -> float:
        return eur * self.eur_usd
