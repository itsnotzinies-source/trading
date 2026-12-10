"""Persistência em SQLite: posições, trades, snapshots de mercado, análises de segurança e estado."""
from __future__ import annotations

import json
import sqlite3
from dataclasses import fields
from pathlib import Path
from typing import Any, Iterator

from .models import PairSnapshot, Position, SafetyReport, Trade

SCHEMA = """
CREATE TABLE IF NOT EXISTS state (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS positions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    token TEXT NOT NULL, status TEXT NOT NULL, opened_at REAL NOT NULL, data TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_positions_status ON positions(status);
CREATE TABLE IF NOT EXISTS trades (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ts REAL NOT NULL, side TEXT NOT NULL, token TEXT NOT NULL, symbol TEXT, usd REAL, tokens REAL,
    price_usd REAL, fee_usd REAL, reason TEXT, mode TEXT, position_id INTEGER, tx TEXT
);
CREATE TABLE IF NOT EXISTS snapshots (
    ts REAL NOT NULL, token TEXT NOT NULL, price_usd REAL, liquidity_usd REAL, data TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_snapshots_ts ON snapshots(ts);
CREATE TABLE IF NOT EXISTS safety (
    token TEXT NOT NULL, ts REAL NOT NULL, ok INTEGER NOT NULL, data TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_safety_token ON safety(token);
CREATE TABLE IF NOT EXISTS equity (ts REAL NOT NULL, equity_usd REAL NOT NULL, cash_usd REAL NOT NULL);
"""


class Storage:
    def __init__(self, path: str | Path = ":memory:"):
        if str(path) != ":memory:":
            Path(path).parent.mkdir(parents=True, exist_ok=True)
        self.path = str(path)
        self.conn = sqlite3.connect(self.path)
        self.conn.row_factory = sqlite3.Row
        self.conn.executescript(SCHEMA)
        self.conn.commit()

    def close(self) -> None:
        self.conn.close()

    # --- estado chave/valor ---
    def get_state(self, key: str, default: Any = None) -> Any:
        row = self.conn.execute("SELECT value FROM state WHERE key=?", (key,)).fetchone()
        return json.loads(row["value"]) if row else default

    def set_state(self, key: str, value: Any) -> None:
        self.conn.execute(
            "INSERT INTO state(key, value) VALUES(?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
            (key, json.dumps(value)),
        )
        self.conn.commit()

    # --- posições ---
    def save_position(self, pos: Position) -> Position:
        data = pos.to_dict()
        data.pop("id", None)
        payload = json.dumps(data)
        if pos.id is None:
            cur = self.conn.execute(
                "INSERT INTO positions(token, status, opened_at, data) VALUES(?,?,?,?)",
                (pos.token, pos.status, pos.opened_at, payload),
            )
            pos.id = cur.lastrowid
        else:
            self.conn.execute(
                "UPDATE positions SET status=?, data=? WHERE id=?", (pos.status, payload, pos.id)
            )
        self.conn.commit()
        return pos

    def _positions(self, where: str = "", args: tuple = ()) -> list[Position]:
        rows = self.conn.execute(f"SELECT id, data FROM positions {where} ORDER BY opened_at", args)
        out = []
        for r in rows:
            p = Position.from_dict(json.loads(r["data"]))
            p.id = r["id"]
            out.append(p)
        return out

    def open_positions(self) -> list[Position]:
        return self._positions("WHERE status='open'")

    def closed_positions(self) -> list[Position]:
        return self._positions("WHERE status='closed'")

    def all_positions(self) -> list[Position]:
        return self._positions()

    # --- trades ---
    def add_trade(self, t: Trade) -> Trade:
        cur = self.conn.execute(
            "INSERT INTO trades(ts, side, token, symbol, usd, tokens, price_usd, fee_usd, reason, mode, position_id, tx)"
            " VALUES(?,?,?,?,?,?,?,?,?,?,?,?)",
            (t.ts, t.side, t.token, t.symbol, t.usd, t.tokens, t.price_usd, t.fee_usd, t.reason, t.mode,
             t.position_id, t.tx),
        )
        self.conn.commit()
        t.id = cur.lastrowid
        return t

    def trades(self, limit: int | None = None) -> list[Trade]:
        sql = "SELECT * FROM trades ORDER BY ts DESC" + (f" LIMIT {int(limit)}" if limit else "")
        return [Trade(**dict(r)) for r in self.conn.execute(sql)]

    def trades_since(self, ts: float) -> list[Trade]:
        return [Trade(**dict(r)) for r in self.conn.execute("SELECT * FROM trades WHERE ts>=? ORDER BY ts", (ts,))]

    # --- snapshots (para replay) ---
    def add_snapshots(self, snaps: list[PairSnapshot]) -> None:
        # Guardado como lista de valores (na ordem dos campos) para ocupar metade do espaço
        self.conn.executemany(
            "INSERT INTO snapshots(ts, token, price_usd, liquidity_usd, data) VALUES(?,?,?,?,?)",
            [(s.ts, s.token, s.price_usd, s.liquidity_usd, json.dumps(list(s.to_dict().values()),
                                                                     separators=(",", ":"))) for s in snaps],
        )
        self.conn.commit()

    def iter_snapshots(self) -> Iterator[PairSnapshot]:
        names = [f.name for f in fields(PairSnapshot)]
        for r in self.conn.execute("SELECT data FROM snapshots ORDER BY ts"):
            data = json.loads(r["data"])
            yield PairSnapshot.from_dict(data if isinstance(data, dict) else dict(zip(names, data)))

    def prune_snapshots(self, older_than_ts: float) -> int:
        cur = self.conn.execute("DELETE FROM snapshots WHERE ts < ?", (older_than_ts,))
        self.conn.commit()
        return cur.rowcount

    def snapshot_count(self) -> int:
        return self.conn.execute("SELECT COUNT(*) FROM snapshots").fetchone()[0]

    # --- análises de segurança ---
    def add_safety(self, rep: SafetyReport) -> None:
        self.conn.execute(
            "INSERT INTO safety(token, ts, ok, data) VALUES(?,?,?,?)",
            (rep.token, rep.checked_at, int(rep.ok), json.dumps(rep.to_dict())),
        )
        self.conn.commit()

    def safety_reports(self) -> dict[str, list[SafetyReport]]:
        out: dict[str, list[SafetyReport]] = {}
        for r in self.conn.execute("SELECT data FROM safety ORDER BY ts"):
            rep = SafetyReport.from_dict(json.loads(r["data"]))
            out.setdefault(rep.token, []).append(rep)
        return out

    # --- histórico de capital ---
    def add_equity(self, ts: float, equity_usd: float, cash_usd: float) -> None:
        self.conn.execute("INSERT INTO equity(ts, equity_usd, cash_usd) VALUES(?,?,?)", (ts, equity_usd, cash_usd))
        self.conn.commit()

    def equity_history(self) -> list[tuple[float, float]]:
        return [(r["ts"], r["equity_usd"]) for r in self.conn.execute("SELECT ts, equity_usd FROM equity ORDER BY ts")]
