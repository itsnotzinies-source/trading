"""Estatísticas de desempenho a partir das posições fechadas."""
from __future__ import annotations

from dataclasses import dataclass

from .models import Position

RUG_THRESHOLD_PCT = -60.0  # perdas piores do que isto contam como "rug/desastre"


@dataclass
class TradeStats:
    n: int = 0
    wins: int = 0
    losses: int = 0
    rugs: int = 0
    win_rate: float = 0.0
    avg_win_pct: float = 0.0
    avg_loss_pct: float = 0.0  # perdas normais (sem rugs), valor positivo
    avg_rug_loss_pct: float = 0.0
    best_pct: float = 0.0
    worst_pct: float = 0.0
    total_pnl_usd: float = 0.0
    profit_factor: float = 0.0
    expectancy_pct: float = 0.0  # resultado médio por trade (% do montante investido)


def position_return_pct(p: Position) -> float:
    return p.realized_pnl_usd / p.cost_usd * 100 if p.cost_usd else 0.0


def trade_stats(positions: list[Position]) -> TradeStats:
    closed = [p for p in positions if p.status == "closed" and p.cost_usd > 0]
    st = TradeStats(n=len(closed))
    if not closed:
        return st
    rets = [position_return_pct(p) for p in closed]
    wins = [r for r in rets if r > 0]
    rugs = [r for r in rets if r <= RUG_THRESHOLD_PCT]
    losses = [r for r in rets if RUG_THRESHOLD_PCT < r <= 0]
    st.wins, st.losses, st.rugs = len(wins), len(losses) + len(rugs), len(rugs)
    st.win_rate = len(wins) / len(rets)
    st.avg_win_pct = sum(wins) / len(wins) if wins else 0.0
    st.avg_loss_pct = -sum(losses) / len(losses) if losses else 0.0
    st.avg_rug_loss_pct = -sum(rugs) / len(rugs) if rugs else 0.0
    st.best_pct, st.worst_pct = max(rets), min(rets)
    st.total_pnl_usd = sum(p.realized_pnl_usd for p in closed)
    gross_win = sum(p.realized_pnl_usd for p in closed if p.realized_pnl_usd > 0)
    gross_loss = -sum(p.realized_pnl_usd for p in closed if p.realized_pnl_usd < 0)
    st.profit_factor = gross_win / gross_loss if gross_loss else float("inf") if gross_win else 0.0
    st.expectancy_pct = sum(rets) / len(rets)
    return st


def max_drawdown_pct(values: list[float]) -> float:
    peak, mdd = 0.0, 0.0
    for v in values:
        peak = max(peak, v)
        if peak > 0:
            mdd = max(mdd, (1 - v / peak) * 100)
    return mdd
