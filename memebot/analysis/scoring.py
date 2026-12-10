"""Filtros de mercado e pontuação de momentum (0-100).

Os pesos são heurísticas de partida, não uma fórmula comprovada: valida-os com paper trading
e com `memebot replay` antes de arriscar dinheiro.
"""
from __future__ import annotations

import math

from ..config import FiltersConfig
from ..models import PairSnapshot, SafetyReport


def prefilter(s: PairSnapshot, f: FiltersConfig, now: float | None = None) -> list[str]:
    """Devolve as razões pelas quais o token NÃO passa (lista vazia = passa)."""
    r: list[str] = []
    if s.price_usd <= 0:
        r.append("sem preço")
    if s.liquidity_usd is None:
        if not f.allow_bonding_curve:
            r.append("liquidez desconhecida (bonding curve)")
    else:
        if s.liquidity_usd < f.min_liquidity_usd:
            r.append(f"liquidez ${s.liquidity_usd:,.0f} < ${f.min_liquidity_usd:,.0f}")
        if f.max_liquidity_usd and s.liquidity_usd > f.max_liquidity_usd:
            r.append(f"liquidez ${s.liquidity_usd:,.0f} > máximo")
    mc = s.market_cap or 0
    if mc < f.min_market_cap:
        r.append(f"market cap ${mc:,.0f} < ${f.min_market_cap:,.0f}")
    if mc > f.max_market_cap:
        r.append(f"market cap ${mc:,.0f} > ${f.max_market_cap:,.0f}")
    age = s.age_minutes(now)
    if age is None:
        r.append("idade desconhecida")
    else:
        if age < f.min_age_minutes:
            r.append(f"demasiado novo ({age:.0f} min)")
        if age > f.max_age_hours * 60:
            r.append(f"demasiado antigo ({age / 60:.0f} h)")
    if s.volume_h1 < f.min_volume_h1:
        r.append(f"volume 1h ${s.volume_h1:,.0f} < ${f.min_volume_h1:,.0f}")
    if s.txns_h1 < f.min_txns_h1:
        r.append(f"{s.txns_h1} transações/1h < {f.min_txns_h1}")
    if s.buy_sell_ratio_h1 < f.min_buy_sell_ratio_h1:
        r.append(f"compras/vendas 1h {s.buy_sell_ratio_h1:.2f} < {f.min_buy_sell_ratio_h1}")
    if s.change_m5 < f.min_change_m5:
        r.append(f"a cair nos últimos 5 min ({s.change_m5:+.0f}%)")
    if s.change_h1 < f.min_change_h1:
        r.append(f"variação 1h {s.change_h1:+.0f}% < {f.min_change_h1:+.0f}%")
    if s.change_h1 > f.max_change_h1:
        r.append(f"já subiu demasiado em 1h ({s.change_h1:+.0f}%)")
    if s.change_h24 > f.max_change_h24:
        r.append(f"já subiu demasiado em 24h ({s.change_h24:+.0f}%)")
    if f.require_socials and s.socials_count == 0:
        r.append("sem redes sociais/site")
    return r


def _ramp(x: float, lo: float, hi: float) -> float:
    """0 abaixo de lo, 1 acima de hi, linear entre os dois."""
    if hi == lo:
        return 1.0 if x >= hi else 0.0
    return max(0.0, min(1.0, (x - lo) / (hi - lo)))


def _plateau(x: float, zero_lo: float, one_lo: float, one_hi: float, zero_hi: float) -> float:
    """1 dentro de [one_lo, one_hi], a descer até 0 em zero_lo e zero_hi."""
    if x <= zero_lo or x >= zero_hi:
        return 0.0
    if x < one_lo:
        return (x - zero_lo) / (one_lo - zero_lo)
    if x > one_hi:
        return (zero_hi - x) / (zero_hi - one_hi)
    return 1.0


WEIGHTS = {
    "pressao_compra_1h": 20,
    "pressao_compra_5m": 10,
    "volume_vs_liquidez": 20,
    "momentum_1h": 15,
    "momentum_5m": 10,
    "atividade": 10,
    "comunidade": 5,
    "seguranca": 10,
}


def score(s: PairSnapshot, safety: SafetyReport | None = None) -> tuple[float, dict[str, float]]:
    liq = s.liquidity_usd or max((s.market_cap or 0) * 0.15, 1.0)
    parts = {
        "pressao_compra_1h": _ramp(s.buy_sell_ratio_h1, 1.0, 2.5),
        "pressao_compra_5m": _ramp(s.buy_sell_ratio_m5, 0.9, 2.5),
        "volume_vs_liquidez": _ramp(s.volume_h1 / liq, 0.2, 3.0),
        "momentum_1h": _plateau(s.change_h1, 0, 20, 120, 400),
        "momentum_5m": _plateau(s.change_m5, -5, 0, 15, 40),
        "atividade": _ramp(math.log10(max(s.txns_h1, 1)), math.log10(50), math.log10(800)),
        "comunidade": s.socials_count / 3,
        "seguranca": 1 - (safety.risk_points / 100) if safety else 0.5,
    }
    breakdown = {k: round(v * WEIGHTS[k], 1) for k, v in parts.items()}
    return round(sum(breakdown.values()), 1), breakdown
