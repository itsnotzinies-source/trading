"""Gestão de risco: tamanho das posições, limites diários, kill switch e objetivo."""
from __future__ import annotations

from dataclasses import dataclass

from ..config import RiskConfig


@dataclass
class AccountState:
    equity_usd: float
    cash_usd: float
    open_positions: int
    starting_equity_usd: float
    day_start_equity_usd: float
    trades_today: int
    eur_usd: float
    sol_usd: float
    halted_reason: str | None = None


class RiskManager:
    def __init__(self, cfg: RiskConfig, mode: str = "paper"):
        self.cfg = cfg
        self.mode = mode
        self.cooldown_until: dict[str, float] = {}

    def halt_reason(self, st: AccountState) -> str | None:
        """Razão para parar DE VEZ (não apenas não abrir esta posição)."""
        if st.halted_reason:
            return st.halted_reason
        if st.equity_usd / st.eur_usd >= self.cfg.target_eur and self.cfg.stop_at_target:
            return f"objetivo de {self.cfg.target_eur:.0f}€ atingido"
        if st.equity_usd < st.starting_equity_usd * self.cfg.kill_switch_equity_pct / 100:
            return f"kill switch: capital abaixo de {self.cfg.kill_switch_equity_pct:.0f}% do inicial"
        return None

    def can_open(self, st: AccountState, token: str, now: float) -> tuple[bool, str]:
        if (r := self.halt_reason(st)) is not None:
            return False, r
        if st.equity_usd < st.day_start_equity_usd * (1 - self.cfg.max_daily_loss_pct / 100):
            return False, f"perda diária máxima ({self.cfg.max_daily_loss_pct:.0f}%) atingida — volta amanhã"
        if st.open_positions >= self.cfg.max_open_positions:
            return False, "máximo de posições abertas"
        if st.trades_today >= self.cfg.max_trades_per_day:
            return False, "máximo de trades por dia"
        if self.cooldown_until.get(token, 0) > now:
            return False, "token em período de espera após saída"
        if self.position_size_usd(st) <= 0:
            return False, "saldo insuficiente para uma posição mínima"
        return True, ""

    def position_size_usd(self, st: AccountState) -> float:
        reserve = self.cfg.reserve_sol * st.sol_usd if self.mode == "live" else 0.0
        size = min(st.equity_usd * self.cfg.position_pct, st.cash_usd - reserve)
        return size if size >= self.cfg.min_position_usd else 0.0

    def start_cooldown(self, token: str, now: float) -> None:
        self.cooldown_until[token] = now + self.cfg.reentry_cooldown_minutes * 60
