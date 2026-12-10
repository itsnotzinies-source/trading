"""Regras de saída: stop loss, take profit em escada, trailing stop, stop temporal e alarme de rug."""
from __future__ import annotations

from dataclasses import dataclass

from ..config import ExitConfig
from ..models import PairSnapshot, Position


@dataclass
class ExitDecision:
    fraction: float  # fração da posição atual a vender (0-1]
    reason: str
    tp_level: float | None = None
    urgent: bool = False  # vender mesmo com slippage alto (ex.: rug em curso)


def evaluate_exit(pos: Position, snap: PairSnapshot, cfg: ExitConfig, now: float) -> ExitDecision | None:
    price = snap.price_usd
    if price <= 0:
        return None
    gain = pos.gain_pct(price)
    peak_gain = pos.gain_pct(max(pos.peak_price_usd, price))
    held_min = (now - pos.opened_at) / 60

    if pos.entry_liquidity_usd and snap.liquidity_usd is not None:
        drop = (1 - snap.liquidity_usd / pos.entry_liquidity_usd) * 100
        if drop >= cfg.liquidity_drop_exit_pct:
            return ExitDecision(1.0, f"liquidez caiu {drop:.0f}% (possível rug)", urgent=True)

    if gain <= -cfg.stop_loss_pct:
        return ExitDecision(1.0, f"stop loss ({gain:+.0f}%)", urgent=True)

    for tp in sorted(cfg.take_profits, key=lambda t: t.at_pct):
        if tp.at_pct not in pos.tp_hit and gain >= tp.at_pct:
            return ExitDecision(tp.sell_pct / 100, f"take profit +{tp.at_pct:.0f}% ({gain:+.0f}%)", tp_level=tp.at_pct)

    if peak_gain >= cfg.trailing_activate_pct:
        drawdown = (1 - price / max(pos.peak_price_usd, price)) * 100
        if drawdown >= cfg.trailing_stop_pct:
            return ExitDecision(1.0, f"trailing stop (-{drawdown:.0f}% do pico, ganho {gain:+.0f}%)")

    if held_min >= cfg.time_stop_minutes and gain < cfg.time_stop_min_gain_pct and peak_gain < cfg.trailing_activate_pct:
        return ExitDecision(1.0, f"stop temporal ({held_min:.0f} min sem arrancar, {gain:+.0f}%)")

    if held_min >= cfg.max_hold_hours * 60:
        return ExitDecision(1.0, f"tempo máximo de posição ({gain:+.0f}%)")
    return None
