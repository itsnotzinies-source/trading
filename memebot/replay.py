"""Replay: corre a estratégia sobre os dados de mercado gravados pelo bot.

Permite testar outros parâmetros (filtros, stops, take profits, tamanho das posições) sem esperar
dias. Limitações: só conhece os tokens que o bot observou, e a segurança usa as análises gravadas
(não as reavalia com outros limites).
"""
from __future__ import annotations

from dataclasses import dataclass

from .config import Config
from .engine import Engine
from .models import PairSnapshot, SafetyReport
from .notify import SilentNotifier
from .sources.prices import Prices
from .stats import TradeStats, max_drawdown_pct, trade_stats
from .storage import Storage
from .trading.paper import PaperExecutor
from .trading.strategy import ExitDecision

SAFETY_MAX_AGE_S = 30 * 60


@dataclass
class ReplayResult:
    ticks: int
    snapshots: int
    start_equity_usd: float
    final_equity_usd: float
    max_drawdown_pct: float
    stats: TradeStats
    skipped_no_safety: int
    engine: Engine


def _ticks(snaps: list[PairSnapshot], gap_s: float = 5.0) -> list[list[PairSnapshot]]:
    """Agrupa snapshots tirados quase ao mesmo tempo (o mesmo ciclo do bot)."""
    ticks: list[list[PairSnapshot]] = []
    for s in snaps:
        if ticks and s.ts - ticks[-1][-1].ts <= gap_s:
            ticks[-1].append(s)
        else:
            ticks.append([s])
    return ticks


def run_replay(cfg: Config, source: Storage, sol_usd: float | None = None, eur_usd: float | None = None) -> ReplayResult:
    snaps = list(source.iter_snapshots())
    safety = source.safety_reports()
    prices = Prices(None, sol_usd or cfg.prices.fallback_sol_usd, eur_usd or cfg.prices.fallback_eur_usd)
    executor = PaperExecutor(cfg.execution, prices.sol_usd)
    start = snaps[0].ts if snaps else 0.0
    engine = Engine(cfg, executor=executor, storage=Storage(":memory:"), prices=prices, record=False, now=start,
                    notifier=SilentNotifier())
    skipped: set[str] = set()

    def lookup(snap: PairSnapshot, _usd: float) -> SafetyReport | None:
        reps = [r for r in safety.get(snap.token, []) if r.checked_at <= snap.ts + 60]
        bad = [r for r in reps if not r.ok]
        if bad:  # reprovado uma vez = reprovado
            return bad[-1]
        if reps and snap.ts - reps[-1].checked_at <= SAFETY_MAX_AGE_S:
            return reps[-1]
        skipped.add(snap.token)
        return None

    equity: list[float] = []
    ticks = _ticks(snaps)
    for tick in ticks:
        now = tick[-1].ts
        by_token: dict[str, PairSnapshot] = {}
        for s in tick:
            by_token[s.token] = s
        engine.manage_positions(by_token, now)
        if not engine.halted:
            engine.process_candidates(by_token.values(), now, lookup)
        equity.append(engine.portfolio.equity_usd())

    end = ticks[-1][-1].ts if ticks else 0.0
    for pos in list(engine.portfolio.positions.values()):
        last = engine._last_snaps.get(pos.token)
        if last:
            engine.exit(pos, last, ExitDecision(1.0, "fim do replay"), end)

    return ReplayResult(
        ticks=len(ticks),
        snapshots=len(snaps),
        start_equity_usd=engine.portfolio.starting_equity_usd,
        final_equity_usd=engine.portfolio.equity_usd(),
        max_drawdown_pct=max_drawdown_pct(equity),
        stats=trade_stats(engine.storage.closed_positions()),
        skipped_no_safety=len(skipped),
        engine=engine,
    )
