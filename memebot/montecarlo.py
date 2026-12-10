"""Simulador de Monte Carlo: qual a probabilidade REAL de transformar X€ em Y€?

Simula milhares de "vidas" possíveis do bot com base em taxa de acerto, ganhos/perdas médios
e custos. Serve para pôr expectativas no sítio certo antes de arriscar dinheiro.
"""
from __future__ import annotations

import math
import random
import statistics
from dataclasses import dataclass

from .stats import TradeStats


@dataclass
class MCParams:
    start: float = 10.0
    target: float = 1000.0
    win_rate: float = 0.40  # fração de trades com lucro
    avg_win_pct: float = 70.0  # ganho médio de um trade vencedor (cauda longa: alguns fazem 5-10x)
    avg_loss_pct: float = 25.0  # perda média de um trade perdedor normal (stop loss)
    rug_rate: float = 0.03  # fração de trades que são rug/desastre
    rug_loss_pct: float = 90.0
    position_pct: float = 0.30  # fração do capital por trade
    cost_pct: float = 3.0  # custos por trade ida-e-volta (taxas DEX + slippage), % do montante
    fixed_cost: float = 0.06  # taxas de rede por trade ida-e-volta, em €
    min_stake: float = 1.5  # abaixo disto já não compensa operar
    max_trades: int = 500
    paths: int = 10_000
    seed: int | None = 42

    @classmethod
    def from_stats(cls, st: TradeStats, **overrides) -> "MCParams":
        """Parâmetros a partir do histórico real (os custos já estão incluídos nos resultados)."""
        p = cls(
            win_rate=st.win_rate,
            avg_win_pct=st.avg_win_pct,
            avg_loss_pct=st.avg_loss_pct,
            rug_rate=st.rugs / st.n if st.n else 0.0,
            rug_loss_pct=st.avg_rug_loss_pct or 90.0,
            cost_pct=0.0,
            fixed_cost=0.0,
        )
        for k, v in overrides.items():
            setattr(p, k, v)
        return p

    def expectancy_pct(self) -> float:
        lose = max(0.0, 1 - self.win_rate - self.rug_rate)
        return (self.win_rate * self.avg_win_pct - lose * self.avg_loss_pct
                - self.rug_rate * self.rug_loss_pct - self.cost_pct)


@dataclass
class MCResult:
    params: MCParams
    p_target: float
    p_ruin: float
    p_unfinished: float
    median_final: float
    p10_final: float
    p90_final: float
    median_trades_to_target: float | None
    expectancy_pct: float


def _trade_return(rng: random.Random, p: MCParams) -> float:
    u = rng.random()
    if u < p.rug_rate:
        return -p.rug_loss_pct / 100
    if u < p.rug_rate + p.win_rate:
        # lognormal com média = avg_win: a maioria dos ganhos é modesta, alguns são enormes
        sigma = 1.0
        mu = math.log(max(p.avg_win_pct, 0.1) / 100) - sigma ** 2 / 2
        return rng.lognormvariate(mu, sigma)
    return -min(0.95, p.avg_loss_pct / 100 * rng.uniform(0.6, 1.4))


def simulate(p: MCParams) -> MCResult:
    if p.win_rate + p.rug_rate > 1:
        raise ValueError("win_rate + rug_rate não pode passar de 1")
    rng = random.Random(p.seed)
    finals: list[float] = []
    hits: list[int] = []
    ruined = 0
    for _ in range(p.paths):
        cap = p.start
        for i in range(p.max_trades):
            if cap < p.min_stake:
                ruined += 1
                break
            stake = max(cap * p.position_pct, p.min_stake)
            cap += stake * _trade_return(rng, p) - stake * p.cost_pct / 100 - p.fixed_cost
            if cap >= p.target:
                hits.append(i + 1)
                break
        else:
            if cap < p.min_stake:
                ruined += 1
        finals.append(max(cap, 0.0))
    finals.sort()
    n = len(finals)
    return MCResult(
        params=p,
        p_target=len(hits) / n,
        p_ruin=ruined / n,
        p_unfinished=1 - len(hits) / n - ruined / n,
        median_final=statistics.median(finals),
        p10_final=finals[int(n * 0.10)],
        p90_final=finals[min(n - 1, int(n * 0.90))],
        median_trades_to_target=statistics.median(hits) if hits else None,
        expectancy_pct=p.expectancy_pct(),
    )
