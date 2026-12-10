import json
import time
from pathlib import Path

import pytest

from memebot.models import PairSnapshot

FIXTURES = Path(__file__).parent / "fixtures"


def load_fixture(name: str):
    return json.loads((FIXTURES / name).read_text())


def make_snap(**kw) -> PairSnapshot:
    """Um snapshot que passa todos os filtros por defeito."""
    now = kw.pop("ts", time.time())
    base = dict(
        chain="solana", token="TOKEN1", symbol="TEST", name="Test", pair_address="PAIR1", dex="pumpswap",
        quote_symbol="SOL", price_usd=0.001, liquidity_usd=30_000, market_cap=100_000,
        volume_m5=5_000, volume_h1=60_000, volume_h6=150_000, volume_h24=200_000,
        buys_m5=40, sells_m5=20, buys_h1=600, sells_h1=300, buys_h24=2000, sells_h24=1500,
        change_m5=4, change_h1=60, change_h6=80, change_h24=90,
        created_at_ms=int((now - 3 * 3600) * 1000), has_website=True, has_twitter=True, has_telegram=True,
        boosts=0, url="https://dexscreener.com/solana/pair1", ts=now,
    )
    base.update(kw)
    return PairSnapshot(**base)


@pytest.fixture
def rug_report():
    return load_fixture("rugcheck_report.json")
