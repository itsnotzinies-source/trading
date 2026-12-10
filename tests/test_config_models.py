from pathlib import Path

import pytest

from memebot.config import Config, ConfigError, load_config
from memebot.models import PairSnapshot

from .conftest import load_fixture

ROOT = Path(__file__).parent.parent


def test_example_config_matches_defaults():
    cfg = load_config(ROOT / "config.example.yaml", env_file=None)
    default = Config()
    for section in ("discovery", "filters", "safety", "scoring", "risk", "exits", "execution", "engine", "prices"):
        assert getattr(cfg, section) == getattr(default, section), section


def test_unknown_option_is_rejected(tmp_path):
    p = tmp_path / "c.yaml"
    p.write_text("risk:\n  position_pctt: 0.5\n")
    with pytest.raises(ConfigError, match="position_pctt"):
        load_config(p, env_file=None)


def test_invalid_values_rejected(tmp_path):
    p = tmp_path / "c.yaml"
    p.write_text("risk:\n  position_pct: 2\n")
    with pytest.raises(ConfigError):
        load_config(p, env_file=None)


def test_secrets_only_from_env(tmp_path, monkeypatch):
    for k in ("SOLANA_PRIVATE_KEY", "TELEGRAM_BOT_TOKEN"):
        monkeypatch.delenv(k, raising=False)
    (tmp_path / "c.yaml").write_text("secrets:\n  solana_private_key: nope\n")
    (tmp_path / ".env").write_text("SOLANA_PRIVATE_KEY=abc\n# comentário\nTELEGRAM_BOT_TOKEN='t'\n")
    cfg = load_config(tmp_path / "c.yaml", tmp_path / ".env")
    assert cfg.secrets.solana_private_key == "abc"
    assert cfg.secrets.telegram_bot_token == "t"


def test_parse_real_dexscreener_pairs():
    pairs = load_fixture("dexscreener_pairs.json")
    snaps = [PairSnapshot.from_dexscreener(p) for p in pairs]
    amm = snaps[0]
    assert amm.chain == "solana" and amm.price_usd > 0 and amm.liquidity_usd > 0
    assert amm.txns_h1 == amm.buys_h1 + amm.sells_h1
    curve = [s for s in snaps if s.dex == "pumpfun"][0]
    assert curve.liquidity_usd is None  # bonding curve não tem liquidez
    assert PairSnapshot.from_dict(amm.to_dict()) == amm
