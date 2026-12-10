"""Configuração do bot: valores por defeito + config.yaml + variáveis de ambiente (.env)."""
from __future__ import annotations

import os
from dataclasses import dataclass, field, fields, is_dataclass
from pathlib import Path
from typing import Any

import yaml


@dataclass
class DiscoveryConfig:
    chain: str = "solana"
    # Fontes DexScreener: profiles, boosts_latest, boosts_top, takeovers
    sources: list[str] = field(
        default_factory=lambda: ["profiles", "boosts_latest", "boosts_top", "takeovers"]
    )
    # Quanto tempo um token descoberto fica em observação (para entrar mais tarde e para replay)
    watch_hours: float = 6.0
    max_watchlist: int = 300


@dataclass
class FiltersConfig:
    """Filtros de mercado baratos (sem chamadas extra) aplicados antes da análise de segurança."""
    min_liquidity_usd: float = 8_000
    max_liquidity_usd: float | None = None
    min_market_cap: float = 15_000
    max_market_cap: float = 3_000_000
    min_age_minutes: float = 10
    max_age_hours: float = 48
    min_volume_h1: float = 5_000
    min_txns_h1: int = 80
    min_buy_sell_ratio_h1: float = 1.1
    min_change_m5: float = -5.0
    min_change_h1: float = 0.0
    max_change_h1: float = 400.0
    max_change_h24: float = 2_000.0
    require_socials: bool = True
    # Pares na bonding curve do pump.fun não têm liquidez conhecida — mais arriscados
    allow_bonding_curve: bool = False


@dataclass
class SafetyConfig:
    """Proteções anti-rug / anti-honeypot (RugCheck + GoPlus + rota de venda Jupiter)."""
    require_mint_revoked: bool = True
    require_freeze_revoked: bool = True
    min_lp_locked_pct: float = 90.0
    max_top10_pct: float = 35.0
    max_single_holder_pct: float = 15.0
    max_insider_pct: float = 20.0
    max_creator_pct: float = 5.0
    max_rugcheck_score: float = 40.0  # score_normalised do RugCheck (maior = mais arriscado)
    reject_danger_risks: bool = True
    ignore_risks: list[str] = field(default_factory=list)
    use_rugcheck: bool = True
    use_goplus: bool = True
    check_sell_route: bool = True
    max_round_trip_loss_pct: float = 12.0
    cache_minutes: float = 10.0


@dataclass
class ScoringConfig:
    min_score: float = 60.0


@dataclass
class RiskConfig:
    starting_capital_eur: float = 10.0
    target_eur: float = 1_000.0
    stop_at_target: bool = True
    position_pct: float = 0.30
    max_open_positions: int = 2
    min_position_usd: float = 2.0
    reserve_sol: float = 0.02  # SOL guardado para taxas de rede (modo live)
    max_daily_loss_pct: float = 50.0
    kill_switch_equity_pct: float = 30.0  # pára de vez se o capital cair abaixo de X% do inicial
    max_trades_per_day: int = 20
    reentry_cooldown_minutes: float = 240.0


@dataclass
class TakeProfit:
    at_pct: float  # ganho (%) que dispara a venda
    sell_pct: float  # % da posição restante a vender


@dataclass
class ExitConfig:
    stop_loss_pct: float = 25.0
    take_profits: list[TakeProfit] = field(
        default_factory=lambda: [TakeProfit(100, 50), TakeProfit(300, 50)]
    )
    trailing_activate_pct: float = 50.0
    trailing_stop_pct: float = 30.0
    time_stop_minutes: float = 45.0
    time_stop_min_gain_pct: float = 10.0
    max_hold_hours: float = 12.0
    liquidity_drop_exit_pct: float = 40.0


@dataclass
class ExecutionConfig:
    mode: str = "paper"  # paper | live
    # Modelo de custos do paper trading (aproximação da realidade)
    paper_fee_pct: float = 1.0  # taxa DEX/pool por lado
    paper_extra_slippage_pct: float = 1.5  # slippage extra além do impacto de preço
    network_fee_sol: float = 0.0006  # taxa de rede + prioridade por transação
    # Live (Jupiter)
    slippage_bps: int = 1_500
    max_slippage_bps: int = 4_000
    priority_fee_max_lamports: int = 300_000
    priority_level: str = "veryHigh"
    jupiter_base_url: str = "https://lite-api.jup.ag/swap/v1"
    skip_preflight: bool = False
    confirm_timeout_s: float = 60.0


@dataclass
class EngineConfig:
    scan_interval_s: float = 30.0
    monitor_interval_s: float = 10.0
    data_dir: str = "data"
    record_snapshots: bool = True
    record_interval_s: float = 60.0  # no máximo 1 snapshot por token a cada X segundos (posições: sempre)
    record_min_volume_h1: float = 1_000.0  # não gravar tokens mortos
    retention_days: float = 7.0


@dataclass
class PricesConfig:
    fallback_sol_usd: float = 60.0
    fallback_eur_usd: float = 1.08
    refresh_minutes: float = 5.0


@dataclass
class Secrets:
    solana_private_key: str = ""
    solana_rpc_url: str = "https://api.mainnet-beta.solana.com"
    jupiter_api_key: str = ""
    telegram_bot_token: str = ""
    telegram_chat_id: str = ""


@dataclass
class Config:
    discovery: DiscoveryConfig = field(default_factory=DiscoveryConfig)
    filters: FiltersConfig = field(default_factory=FiltersConfig)
    safety: SafetyConfig = field(default_factory=SafetyConfig)
    scoring: ScoringConfig = field(default_factory=ScoringConfig)
    risk: RiskConfig = field(default_factory=RiskConfig)
    exits: ExitConfig = field(default_factory=ExitConfig)
    execution: ExecutionConfig = field(default_factory=ExecutionConfig)
    engine: EngineConfig = field(default_factory=EngineConfig)
    prices: PricesConfig = field(default_factory=PricesConfig)
    secrets: Secrets = field(default_factory=Secrets, repr=False)

    def db_path(self, mode: str | None = None) -> Path:
        return Path(self.engine.data_dir) / f"{mode or self.execution.mode}.db"


class ConfigError(ValueError):
    pass


def _build(cls: type, data: dict[str, Any], path: str) -> Any:
    if not isinstance(data, dict):
        raise ConfigError(f"'{path}' devia ser um bloco de chaves")
    known = {f.name: f for f in fields(cls)}
    kwargs: dict[str, Any] = {}
    for key, value in data.items():
        if key not in known:
            raise ConfigError(f"Opção desconhecida: '{path}.{key}'")
        default = getattr(cls(), key) if key != "take_profits" else None
        if is_dataclass(default):
            kwargs[key] = _build(type(default), value or {}, f"{path}.{key}")
        elif key == "take_profits":
            kwargs[key] = [TakeProfit(float(tp["at_pct"]), float(tp["sell_pct"])) for tp in value or []]
        else:
            kwargs[key] = value
    return cls(**kwargs)


def load_dotenv(path: str | Path = ".env") -> None:
    """Leitor mínimo de .env (não sobrepõe variáveis já definidas)."""
    p = Path(path)
    if not p.exists():
        return
    for line in p.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, _, value = line.partition("=")
        os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


def load_config(path: str | Path | None = "config.yaml", env_file: str | Path | None = ".env") -> Config:
    data: dict[str, Any] = {}
    if path and Path(path).exists():
        data = yaml.safe_load(Path(path).read_text(encoding="utf-8")) or {}
    data.pop("secrets", None)  # segredos só vêm do .env
    cfg = _build(Config, data, "config")
    if env_file:
        load_dotenv(env_file)
    cfg.secrets = Secrets(
        solana_private_key=os.environ.get("SOLANA_PRIVATE_KEY", ""),
        solana_rpc_url=os.environ.get("SOLANA_RPC_URL") or Secrets.solana_rpc_url,
        jupiter_api_key=os.environ.get("JUPITER_API_KEY", ""),
        telegram_bot_token=os.environ.get("TELEGRAM_BOT_TOKEN", ""),
        telegram_chat_id=os.environ.get("TELEGRAM_CHAT_ID", ""),
    )
    validate(cfg)
    return cfg


def validate(cfg: Config) -> None:
    if cfg.execution.mode not in ("paper", "live"):
        raise ConfigError("execution.mode tem de ser 'paper' ou 'live'")
    if not 0 < cfg.risk.position_pct <= 1:
        raise ConfigError("risk.position_pct tem de estar entre 0 e 1")
    if cfg.risk.max_open_positions < 1:
        raise ConfigError("risk.max_open_positions tem de ser >= 1")
    if not 0 < cfg.exits.stop_loss_pct < 100:
        raise ConfigError("exits.stop_loss_pct tem de estar entre 0 e 100")
    for tp in cfg.exits.take_profits:
        if tp.at_pct <= 0 or not 0 < tp.sell_pct <= 100:
            raise ConfigError("cada take_profit precisa de at_pct > 0 e 0 < sell_pct <= 100")
    if cfg.risk.starting_capital_eur <= 0 or cfg.risk.target_eur <= cfg.risk.starting_capital_eur:
        raise ConfigError("risk.target_eur tem de ser maior que risk.starting_capital_eur")
