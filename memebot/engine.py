"""Motor do bot: descobre tokens, filtra, verifica segurança, entra e gere as saídas.

A mesma lógica é usada em tempo real (paper/live) e no replay de dados gravados.
"""
from __future__ import annotations

import logging
import time
from dataclasses import dataclass, field
from typing import Callable, Iterable, Protocol

from .analysis.safety import SafetyChecker
from .analysis.scoring import WEIGHTS, prefilter, score
from .config import Config
from .models import Fill, PairSnapshot, Position, SafetyReport
from .notify import Notifier
from .sources.dexscreener import DexScreener
from .sources.prices import Prices
from .storage import Storage
from .trading.portfolio import Portfolio
from .trading.risk import AccountState, RiskManager
from .trading.strategy import ExitDecision, evaluate_exit

log = logging.getLogger("memebot")

SafetyFn = Callable[[PairSnapshot, float], "SafetyReport | None"]


class Executor(Protocol):
    mode: str
    sol_usd: float

    def buy(self, snap: PairSnapshot, usd: float) -> Fill: ...

    def sell(self, pos: Position, fraction: float, snap: PairSnapshot, urgent: bool = False) -> Fill: ...


@dataclass
class Candidate:
    snap: PairSnapshot
    rejected: list[str] = field(default_factory=list)
    safety: SafetyReport | None = None
    score: float | None = None
    breakdown: dict[str, float] = field(default_factory=dict)
    action: str = ""


class Engine:
    def __init__(self, cfg: Config, *, executor: Executor, storage: Storage, prices: Prices,
                 dex: DexScreener | None = None, safety: SafetyChecker | None = None,
                 notifier: Notifier | None = None, record: bool | None = None, now: float | None = None):
        self.cfg = cfg
        self.dex = dex
        self.safety = safety
        self.executor = executor
        self.storage = storage
        self.prices = prices
        self.notifier = notifier or Notifier()
        self.record = cfg.engine.record_snapshots if record is None else record
        self.mode = executor.mode
        self.portfolio = Portfolio(storage, self.mode, prices.eur_to_usd(cfg.risk.starting_capital_eur), now)
        self.risk = RiskManager(cfg.risk, self.mode)
        self.risk.cooldown_until = dict(storage.get_state("cooldowns", {}))
        self.watchlist: dict[str, float] = dict(storage.get_state("watchlist", {}))
        self.halted: str | None = storage.get_state("halted")
        self._last_equity_log = 0.0
        self._last_prune = 0.0
        self._last_snaps: dict[str, PairSnapshot] = {}
        self._recorded_at: dict[str, float] = {}
        self._sell_failures: dict[str, int] = {}

    # ------------------------------------------------------------------ estado
    def account_state(self, now: float) -> AccountState:
        return AccountState(
            equity_usd=self.portfolio.equity_usd(),
            cash_usd=self.portfolio.cash_usd,
            open_positions=len(self.portfolio.positions),
            starting_equity_usd=self.portfolio.starting_equity_usd,
            day_start_equity_usd=self.portfolio.day_start_equity(now),
            trades_today=self.portfolio.trades_today(now),
            eur_usd=self.prices.eur_usd,
            sol_usd=self.prices.sol_usd,
            halted_reason=self.halted,
        )

    def _sync_prices(self) -> None:
        self.prices.refresh()
        self.executor.sol_usd = self.prices.sol_usd
        if self.mode == "live" and hasattr(self.executor, "cash_usd"):
            try:
                self.portfolio.set_cash(self.executor.cash_usd())  # type: ignore[attr-defined]
            except Exception as e:
                log.warning("Não foi possível ler o saldo da carteira: %s", e)

    def _halt(self, reason: str, now: float) -> None:
        if self.halted:
            return
        self.halted = reason
        self.storage.set_state("halted", reason)
        eq = self.portfolio.equity_usd()
        self.notifier.send(f"⛔ Bot parado: {reason}. Capital: {self.prices.usd_to_eur(eq):.2f}€")
        if reason.startswith("objetivo"):
            for pos in list(self.portfolio.positions.values()):
                snap = self._last_snaps.get(pos.token)
                if snap:
                    self.exit(pos, snap, ExitDecision(1.0, "objetivo atingido — garantir lucro"), now)

    # ------------------------------------------------------------- descoberta
    def scan_once(self, now: float | None = None) -> list[Candidate]:
        assert self.dex is not None and self.safety is not None
        now = now or time.time()
        self._sync_prices()
        d = self.cfg.discovery
        for tok in self.dex.discover(d.chain, d.sources):
            self.watchlist.setdefault(tok, now)
        cutoff = now - d.watch_hours * 3600
        live = sorted(((t, ts) for t, ts in self.watchlist.items() if ts >= cutoff), key=lambda x: -x[1])
        self.watchlist = dict(live[: d.max_watchlist])
        self.storage.set_state("watchlist", self.watchlist)
        snaps = self.dex.snapshots_for_tokens(d.chain, list(self.watchlist))
        keep = set(self.watchlist) | set(self.portfolio.positions)
        self._last_snaps = {t: s for t, s in self._last_snaps.items() if t in keep}
        self._record(list(snaps.values()), now)
        return self.process_candidates(snaps.values(), now, self._live_safety)

    def _record(self, snaps: list[PairSnapshot], now: float, force: bool = False) -> None:
        """Grava snapshots para replay, sem encher o disco."""
        e = self.cfg.engine
        if not self.record or not snaps:
            return
        if not force:
            snaps = [s for s in snaps if s.token in self.portfolio.positions or (
                s.volume_h1 >= e.record_min_volume_h1
                and now - self._recorded_at.get(s.token, 0.0) >= e.record_interval_s)]
        for s in snaps:
            self._recorded_at[s.token] = now
        if snaps:
            self.storage.add_snapshots(snaps)
        if now - self._last_prune > 3600:
            self._last_prune = now
            self.storage.prune_snapshots(now - e.retention_days * 86400)
            self._recorded_at = {t: ts for t, ts in self._recorded_at.items() if ts > now - 3600}

    def _live_safety(self, snap: PairSnapshot, usd: float) -> SafetyReport:
        assert self.safety is not None
        cached = self.safety.cached(snap.token)
        rep = self.safety.check(snap, usd, self.prices.sol_usd)
        if cached is None:
            self.storage.add_safety(rep)
        return rep

    def process_candidates(self, snaps: Iterable[PairSnapshot], now: float, safety_fn: SafetyFn) -> list[Candidate]:
        out: list[Candidate] = []
        passing: list[Candidate] = []
        for s in snaps:
            self._last_snaps[s.token] = s
            c = Candidate(s)
            if s.token in self.portfolio.positions:
                c.action = "em carteira"
            else:
                c.rejected = prefilter(s, self.cfg.filters, now)
                if not c.rejected:
                    c.score, c.breakdown = score(s)
                    passing.append(c)
            out.append(c)

        passing.sort(key=lambda c: c.score or 0, reverse=True)
        min_score = self.cfg.scoring.min_score
        for c in passing:
            # A segurança vale no máximo +5 pontos face à estimativa sem ela: se nem assim chega, nem vale
            # a pena gastar chamadas às APIs de segurança
            if (c.score or 0) + WEIGHTS["seguranca"] * 0.5 < min_score:
                c.action = f"score {c.score:.0f} < {min_score:.0f}"
                continue
            st = self.account_state(now)
            if (halt := self.risk.halt_reason(st)) is not None:
                self._halt(halt, now)
                c.action = f"não entra: {halt}"
                continue
            ok, why = self.risk.can_open(st, c.snap.token, now)
            if not ok:
                c.action = f"não entra: {why}"
                continue
            size = self.risk.position_size_usd(st)
            rep = safety_fn(c.snap, size)
            if rep is None:
                c.action = "sem dados de segurança"
                continue
            c.safety = rep
            c.score, c.breakdown = score(c.snap, rep)
            if not rep.ok:
                c.rejected = rep.fails
                c.action = "rejeitado (segurança)"
                continue
            if c.score < min_score:
                c.action = f"score {c.score:.0f} < {min_score:.0f}"
                continue
            c.action = "COMPRA" if self.enter(c.snap, size, c.score, now) else "falhou a compra"
        return out

    # ---------------------------------------------------------------- entrada
    def enter(self, snap: PairSnapshot, usd: float, sc: float, now: float) -> bool:
        try:
            fill = self.executor.buy(snap, usd)
        except Exception as e:  # nunca deixar uma ordem falhada derrubar o bot
            log.error("Compra de %s falhou: %s", snap.symbol, e)
            self.risk.start_cooldown(snap.token, now)
            self._save_cooldowns()
            return False
        pos = self.portfolio.open(snap, fill, now, reason=f"score {sc:.0f}")
        eur = self.prices.usd_to_eur(fill.usd)
        self.notifier.send(
            f"🟢 COMPRA {snap.symbol} | {eur:.2f}€ @ ${pos.entry_price_usd:.8g} | score {sc:.0f} | "
            f"MC ${snap.market_cap or 0:,.0f} | {snap.url}"
        )
        return True

    # ------------------------------------------------------------------ saída
    def monitor_once(self, now: float | None = None) -> None:
        if not self.portfolio.positions or self.dex is None:
            return
        now = now or time.time()
        self._sync_prices()
        chain = self.cfg.discovery.chain
        by_pair = self.dex.snapshots_for_pairs(chain, [p.pair_address for p in self.portfolio.positions.values()])
        snaps = {s.token: s for s in by_pair.values()}
        missing = [t for t in self.portfolio.positions if t not in snaps]
        if missing:  # o par pode ter mudado/desaparecido: procurar pelo token
            snaps.update(self.dex.snapshots_for_tokens(chain, missing))
            for t in missing:
                if t not in snaps:
                    log.warning("Sem preço para %s neste ciclo", self.portfolio.positions[t].symbol)
        self._record(list(snaps.values()), now, force=True)
        self.manage_positions(snaps, now)

    def manage_positions(self, snaps: dict[str, PairSnapshot], now: float) -> None:
        for pos in list(self.portfolio.positions.values()):
            s = snaps.get(pos.token)
            if s is None:
                continue
            self._last_snaps[pos.token] = s
            self.portfolio.mark(pos, s.price_usd)
            decision = evaluate_exit(pos, s, self.cfg.exits, now)
            if decision:
                self.exit(pos, s, decision, now)
        st = self.account_state(now)
        if (halt := self.risk.halt_reason(st)) is not None:
            self._halt(halt, now)
        if now - self._last_equity_log >= 60:
            self.storage.add_equity(now, st.equity_usd, st.cash_usd)
            self._last_equity_log = now

    def exit(self, pos: Position, snap: PairSnapshot, d: ExitDecision, now: float) -> None:
        try:
            fill = self.executor.sell(pos, d.fraction, snap, urgent=d.urgent)
        except Exception as e:
            n = self._sell_failures[pos.token] = self._sell_failures.get(pos.token, 0) + 1
            log.error("Venda de %s falhou (%s): %s — tento de novo no próximo ciclo", pos.symbol, d.reason, e)
            if n == 3:
                self.notifier.send(f"⚠️ Não consigo vender {pos.symbol} ({d.reason}): {e}. "
                                   f"Pode ser preciso vender à mão: {snap.url}")
            return
        self._sell_failures.pop(pos.token, None)
        closed = True if d.fraction >= 0.999 else None
        self.portfolio.apply_sell(pos, fill, now, d.reason, tp_level=d.tp_level, closed=closed)
        if pos.status == "closed":
            self.risk.start_cooldown(pos.token, now)
            self._save_cooldowns()
            pnl = pos.realized_pnl_usd
            pct = pnl / pos.cost_usd * 100 if pos.cost_usd else 0
            icon = "✅" if pnl >= 0 else "🔴"
            self.notifier.send(
                f"{icon} FECHO {pos.symbol} | {d.reason} | resultado {self.prices.usd_to_eur(pnl):+.2f}€ "
                f"({pct:+.0f}%) | capital {self.prices.usd_to_eur(self.portfolio.equity_usd()):.2f}€"
            )
        else:
            self.notifier.send(
                f"🟡 VENDA PARCIAL {pos.symbol} | {d.reason} | recebido {self.prices.usd_to_eur(fill.usd):.2f}€"
            )

    def close_all(self, reason: str, now: float | None = None) -> None:
        now = now or time.time()
        for pos in list(self.portfolio.positions.values()):
            snap = self._last_snaps.get(pos.token)
            if snap is None and self.dex is not None:
                snap = self.dex.snapshots_for_pairs(self.cfg.discovery.chain, [pos.pair_address]).get(pos.pair_address)
            if snap is not None:
                self.exit(pos, snap, ExitDecision(1.0, reason, urgent=True), now)

    def _save_cooldowns(self) -> None:
        now = time.time()
        self.storage.set_state("cooldowns", {k: v for k, v in self.risk.cooldown_until.items() if v > now})

    # ------------------------------------------------------------------- ciclo
    def run_forever(self, on_scan: Callable[[list[Candidate]], None] | None = None) -> None:
        last_scan = 0.0
        self.notifier.send(
            f"🤖 memebot iniciado em modo {self.mode.upper()} | capital "
            f"{self.prices.usd_to_eur(self.portfolio.equity_usd()):.2f}€ | objetivo {self.cfg.risk.target_eur:.0f}€"
        )
        if self.halted:
            log.warning("Bot está parado (%s). Só gere posições abertas. Usa 'memebot resume' para retomar.",
                        self.halted)
        while True:
            t0 = time.monotonic()
            try:
                self.monitor_once()
                if time.monotonic() - last_scan >= self.cfg.engine.scan_interval_s:
                    last_scan = time.monotonic()
                    if not self.halted:
                        cands = self.scan_once()
                        if on_scan:
                            on_scan(cands)
            except KeyboardInterrupt:
                raise
            except Exception as e:  # o ciclo nunca morre por um erro pontual de rede/API
                log.exception("Erro no ciclo: %s", e)
            time.sleep(max(1.0, self.cfg.engine.monitor_interval_s - (time.monotonic() - t0)))
