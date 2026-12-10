"""Carteira: dinheiro disponível, posições abertas e contabilidade de ganhos/perdas."""
from __future__ import annotations

import time
from datetime import datetime, timezone

from ..models import Fill, PairSnapshot, Position, Trade
from ..storage import Storage


def utc_day(ts: float) -> str:
    return datetime.fromtimestamp(ts, tz=timezone.utc).strftime("%Y-%m-%d")


class Portfolio:
    def __init__(self, storage: Storage, mode: str, starting_cash_usd: float, now: float | None = None):
        self.storage = storage
        self.mode = mode
        now = now or time.time()
        if storage.get_state("starting_equity_usd") is None:
            storage.set_state("starting_equity_usd", starting_cash_usd)
            storage.set_state("cash_usd", starting_cash_usd)
            storage.set_state("created_at", now)
        self.starting_equity_usd: float = storage.get_state("starting_equity_usd")
        self.cash_usd: float = storage.get_state("cash_usd")
        self.positions: dict[str, Position] = {p.token: p for p in storage.open_positions()}

    # --- valores ---
    def positions_value_usd(self) -> float:
        return sum(p.value_usd() for p in self.positions.values())

    def equity_usd(self) -> float:
        return self.cash_usd + self.positions_value_usd()

    def set_cash(self, usd: float) -> None:
        self.cash_usd = usd
        self.storage.set_state("cash_usd", usd)

    def day_start_equity(self, now: float) -> float:
        day = utc_day(now)
        if self.storage.get_state("day") != day:
            self.storage.set_state("day", day)
            self.storage.set_state("day_start_equity_usd", self.equity_usd())
        return self.storage.get_state("day_start_equity_usd")

    def trades_today(self, now: float) -> int:
        start = datetime.strptime(utc_day(now), "%Y-%m-%d").replace(tzinfo=timezone.utc).timestamp()
        return sum(1 for t in self.storage.trades_since(start) if t.side == "buy")

    # --- operações ---
    def mark(self, pos: Position, price: float) -> None:
        if price > 0:
            pos.last_price_usd = price
            pos.peak_price_usd = max(pos.peak_price_usd, price)
            self.storage.save_position(pos)

    def open(self, snap: PairSnapshot, fill: Fill, now: float, reason: str) -> Position:
        pos = Position(
            token=snap.token, symbol=snap.symbol, pair_address=snap.pair_address, opened_at=now,
            entry_price_usd=fill.price_usd, tokens=fill.tokens, tokens_bought=fill.tokens, cost_usd=fill.usd,
            entry_liquidity_usd=snap.liquidity_usd, peak_price_usd=snap.price_usd,
            last_price_usd=snap.price_usd, mode=self.mode,
        )
        self.storage.save_position(pos)
        self.positions[pos.token] = pos
        self.set_cash(self.cash_usd - fill.usd)
        self.storage.add_trade(Trade(
            ts=now, side="buy", token=pos.token, symbol=pos.symbol, usd=fill.usd, tokens=fill.tokens,
            price_usd=fill.price_usd, fee_usd=fill.fee_usd, reason=reason, mode=self.mode,
            position_id=pos.id, tx=fill.tx,
        ))
        return pos

    def apply_sell(self, pos: Position, fill: Fill, now: float, reason: str,
                   tp_level: float | None = None, closed: bool | None = None) -> Position:
        pos.tokens = max(0.0, pos.tokens - fill.tokens)
        pos.proceeds_usd += fill.usd
        if tp_level is not None:
            pos.tp_hit.append(tp_level)
        if closed is None:
            closed = pos.tokens <= pos.tokens_bought * 1e-6
        if closed:
            pos.tokens = 0.0
            pos.status = "closed"
            pos.closed_at = now
            pos.exit_reason = reason
            self.positions.pop(pos.token, None)
        self.storage.save_position(pos)
        self.set_cash(self.cash_usd + fill.usd)
        self.storage.add_trade(Trade(
            ts=now, side="sell", token=pos.token, symbol=pos.symbol, usd=fill.usd, tokens=fill.tokens,
            price_usd=fill.price_usd, fee_usd=fill.fee_usd, reason=reason, mode=self.mode,
            position_id=pos.id, tx=fill.tx,
        ))
        return pos
