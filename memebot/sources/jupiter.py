"""Jupiter: cotações e transações de swap na Solana."""
from __future__ import annotations

import logging
from typing import Any

from .http import HttpClient, HttpError

log = logging.getLogger(__name__)

SOL_MINT = "So11111111111111111111111111111111111111112"
LAMPORTS_PER_SOL = 1_000_000_000


class Jupiter:
    def __init__(self, http: HttpClient, base_url: str = "https://lite-api.jup.ag/swap/v1", api_key: str = ""):
        self.http = http
        self.base = base_url.rstrip("/")
        self.headers = {"x-api-key": api_key} if api_key else {}

    def quote(self, input_mint: str, output_mint: str, amount: int, slippage_bps: int) -> dict[str, Any] | None:
        """Devolve a melhor rota, ou None se não existir rota (ex.: token impossível de vender)."""
        if amount <= 0:
            return None
        try:
            q = self.http.get(
                f"{self.base}/quote",
                params={
                    "inputMint": input_mint,
                    "outputMint": output_mint,
                    "amount": str(int(amount)),
                    "slippageBps": int(slippage_bps),
                },
                headers=self.headers,
            )
        except HttpError as e:
            log.info("Jupiter sem rota %s -> %s: %s", input_mint[:6], output_mint[:6], e)
            return None
        if not q or "outAmount" not in q or int(q.get("outAmount") or 0) <= 0:
            return None
        return q

    def swap_transaction(self, quote: dict[str, Any], user_pubkey: str, max_priority_lamports: int,
                         priority_level: str = "veryHigh") -> str:
        """Pede ao Jupiter a transação de swap (base64, ainda por assinar)."""
        body = {
            "quoteResponse": quote,
            "userPublicKey": user_pubkey,
            "wrapAndUnwrapSol": True,
            "dynamicComputeUnitLimit": True,
            "dynamicSlippage": False,
            "prioritizationFeeLamports": {
                "priorityLevelWithMaxLamports": {
                    "maxLamports": int(max_priority_lamports),
                    "priorityLevel": priority_level,
                }
            },
        }
        data = self.http.post(f"{self.base}/swap", json=body, headers=self.headers)
        if not data or not data.get("swapTransaction"):
            raise HttpError(f"Jupiter não devolveu transação: {str(data)[:200]}")
        return data["swapTransaction"]
