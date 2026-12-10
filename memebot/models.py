"""Estruturas de dados partilhadas."""
from __future__ import annotations

import time
from dataclasses import asdict, dataclass, field
from typing import Any


def _f(x: Any, default: float = 0.0) -> float:
    try:
        return float(x) if x is not None else default
    except (TypeError, ValueError):
        return default


@dataclass
class PairSnapshot:
    """Fotografia do mercado de um token num instante (vinda do DexScreener)."""

    chain: str
    token: str
    symbol: str
    name: str
    pair_address: str
    dex: str
    quote_symbol: str
    price_usd: float
    liquidity_usd: float | None
    market_cap: float | None
    volume_m5: float = 0.0
    volume_h1: float = 0.0
    volume_h6: float = 0.0
    volume_h24: float = 0.0
    buys_m5: int = 0
    sells_m5: int = 0
    buys_h1: int = 0
    sells_h1: int = 0
    buys_h24: int = 0
    sells_h24: int = 0
    change_m5: float = 0.0
    change_h1: float = 0.0
    change_h6: float = 0.0
    change_h24: float = 0.0
    created_at_ms: int | None = None
    has_website: bool = False
    has_twitter: bool = False
    has_telegram: bool = False
    boosts: int = 0
    url: str = ""
    ts: float = field(default_factory=time.time)

    def age_minutes(self, now: float | None = None) -> float | None:
        if not self.created_at_ms:
            return None
        return max(0.0, ((now or self.ts) * 1000 - self.created_at_ms) / 60_000)

    @property
    def txns_h1(self) -> int:
        return self.buys_h1 + self.sells_h1

    @property
    def buy_sell_ratio_h1(self) -> float:
        return self.buys_h1 / max(self.sells_h1, 1)

    @property
    def buy_sell_ratio_m5(self) -> float:
        return self.buys_m5 / max(self.sells_m5, 1)

    @property
    def socials_count(self) -> int:
        return int(self.has_website) + int(self.has_twitter) + int(self.has_telegram)

    @classmethod
    def from_dexscreener(cls, d: dict[str, Any], ts: float | None = None) -> "PairSnapshot":
        txns = d.get("txns") or {}
        vol = d.get("volume") or {}
        chg = d.get("priceChange") or {}
        info = d.get("info") or {}
        socials = {(s.get("type") or "").lower() for s in info.get("socials") or []}
        liq = (d.get("liquidity") or {}).get("usd")
        return cls(
            chain=d.get("chainId", ""),
            token=d["baseToken"]["address"],
            symbol=d["baseToken"].get("symbol", "?"),
            name=d["baseToken"].get("name", ""),
            pair_address=d.get("pairAddress", ""),
            dex=d.get("dexId", ""),
            quote_symbol=(d.get("quoteToken") or {}).get("symbol", ""),
            price_usd=_f(d.get("priceUsd")),
            liquidity_usd=_f(liq) if liq is not None else None,
            market_cap=_f(d.get("marketCap") or d.get("fdv")) or None,
            volume_m5=_f(vol.get("m5")),
            volume_h1=_f(vol.get("h1")),
            volume_h6=_f(vol.get("h6")),
            volume_h24=_f(vol.get("h24")),
            buys_m5=int(_f((txns.get("m5") or {}).get("buys"))),
            sells_m5=int(_f((txns.get("m5") or {}).get("sells"))),
            buys_h1=int(_f((txns.get("h1") or {}).get("buys"))),
            sells_h1=int(_f((txns.get("h1") or {}).get("sells"))),
            buys_h24=int(_f((txns.get("h24") or {}).get("buys"))),
            sells_h24=int(_f((txns.get("h24") or {}).get("sells"))),
            change_m5=_f(chg.get("m5")),
            change_h1=_f(chg.get("h1")),
            change_h6=_f(chg.get("h6")),
            change_h24=_f(chg.get("h24")),
            created_at_ms=d.get("pairCreatedAt"),
            has_website=bool(info.get("websites")),
            has_twitter="twitter" in socials or "x" in socials,
            has_telegram="telegram" in socials,
            boosts=int(_f((d.get("boosts") or {}).get("active"))),
            url=d.get("url", ""),
            ts=ts if ts is not None else time.time(),
        )

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)

    @classmethod
    def from_dict(cls, d: dict[str, Any]) -> "PairSnapshot":
        return cls(**d)


@dataclass
class SafetyReport:
    token: str
    ok: bool
    fails: list[str] = field(default_factory=list)
    warnings: list[str] = field(default_factory=list)
    risk_points: float = 0.0  # 0 (limpo) a 100 (muito arriscado)
    details: dict[str, Any] = field(default_factory=dict)
    checked_at: float = field(default_factory=time.time)

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)

    @classmethod
    def from_dict(cls, d: dict[str, Any]) -> "SafetyReport":
        return cls(**d)


@dataclass
class Fill:
    """Resultado de uma ordem executada (paper ou real)."""

    tokens: float  # tokens recebidos (compra) ou vendidos (venda)
    usd: float  # dinheiro que saiu (compra) ou entrou (venda), já com custos
    price_usd: float  # preço efetivo por token
    fee_usd: float = 0.0
    tx: str | None = None


@dataclass
class Position:
    token: str
    symbol: str
    pair_address: str
    opened_at: float
    entry_price_usd: float  # preço efetivo pago por token (inclui custos)
    tokens: float  # tokens ainda detidos
    tokens_bought: float
    cost_usd: float  # total investido
    entry_liquidity_usd: float | None
    peak_price_usd: float
    mode: str = "paper"
    proceeds_usd: float = 0.0  # total recebido com vendas
    tp_hit: list[float] = field(default_factory=list)  # níveis de take-profit já executados
    last_price_usd: float = 0.0
    status: str = "open"
    closed_at: float | None = None
    exit_reason: str | None = None
    id: int | None = None

    def gain_pct(self, price: float) -> float:
        return (price / self.entry_price_usd - 1) * 100 if self.entry_price_usd > 0 else 0.0

    def value_usd(self, price: float | None = None) -> float:
        return self.tokens * (price if price is not None else self.last_price_usd)

    @property
    def realized_pnl_usd(self) -> float:
        return self.proceeds_usd - self.cost_usd

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)

    @classmethod
    def from_dict(cls, d: dict[str, Any]) -> "Position":
        return cls(**d)


@dataclass
class Trade:
    ts: float
    side: str  # buy | sell
    token: str
    symbol: str
    usd: float
    tokens: float
    price_usd: float
    fee_usd: float
    reason: str
    mode: str
    position_id: int | None = None
    tx: str | None = None
    id: int | None = None
