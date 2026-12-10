"""Execução simulada (paper trading) com modelo de custos realista."""
from __future__ import annotations

from ..config import ExecutionConfig
from ..models import Fill, PairSnapshot, Position


class ExecutionError(RuntimeError):
    pass


def price_impact(usd: float, liquidity_usd: float | None) -> float:
    """Impacto de preço aproximado num pool de produto constante (fração)."""
    if not liquidity_usd or liquidity_usd <= 0:
        return 0.02
    side = liquidity_usd / 2  # metade da liquidez está do lado do token
    return usd / (side + usd)


class PaperExecutor:
    mode = "paper"

    def __init__(self, cfg: ExecutionConfig, sol_usd: float = 60.0):
        self.cfg = cfg
        self.sol_usd = sol_usd

    def network_fee_usd(self) -> float:
        return self.cfg.network_fee_sol * self.sol_usd

    def buy(self, snap: PairSnapshot, usd: float) -> Fill:
        if snap.price_usd <= 0 or usd <= 0:
            raise ExecutionError("preço ou montante inválido")
        net_fee = self.network_fee_usd()
        dex_fee = (usd - net_fee) * self.cfg.paper_fee_pct / 100
        tradable = usd - net_fee - dex_fee
        if tradable <= 0:
            raise ExecutionError("montante não cobre as taxas")
        slip = price_impact(tradable, snap.liquidity_usd) + self.cfg.paper_extra_slippage_pct / 100
        tokens = tradable / (snap.price_usd * (1 + slip))
        return Fill(tokens=tokens, usd=usd, price_usd=usd / tokens, fee_usd=net_fee + dex_fee)

    def sell(self, pos: Position, fraction: float, snap: PairSnapshot, urgent: bool = False) -> Fill:
        fraction = min(max(fraction, 0.0), 1.0)
        tokens = pos.tokens if fraction >= 0.999 else pos.tokens * fraction
        gross = tokens * snap.price_usd
        slip = price_impact(gross, snap.liquidity_usd) + self.cfg.paper_extra_slippage_pct / 100
        if urgent:
            slip *= 1.5  # saídas de pânico executam pior
        after_slip = gross * max(0.0, 1 - slip)
        dex_fee = after_slip * self.cfg.paper_fee_pct / 100
        net_fee = self.network_fee_usd()
        received = max(0.0, after_slip - dex_fee - net_fee)
        return Fill(tokens=tokens, usd=received, price_usd=received / tokens if tokens else 0.0,
                    fee_usd=dex_fee + net_fee)
