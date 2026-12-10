import copy

from memebot.analysis.safety import (
    SafetyChecker, evaluate_goplus, evaluate_round_trip, evaluate_rugcheck,
)
from memebot.analysis.scoring import prefilter, score
from memebot.config import FiltersConfig, SafetyConfig
from memebot.models import SafetyReport

from .conftest import make_snap

CFG = SafetyConfig()


def test_real_report_passes_and_excludes_pool_from_holders(rug_report):
    fails, warns, det = evaluate_rugcheck(rug_report, CFG)
    assert fails == []
    # O maior "holder" (23%) é o pool da AMM e não pode contar como baleia
    assert rug_report["topHolders"][0]["pct"] > 20
    assert det["top1_pct"] < 10
    assert det["lp_locked_pct"] > 99


def test_mint_and_freeze_authority_fail(rug_report):
    rep = copy.deepcopy(rug_report)
    rep["token"]["mintAuthority"] = "SomeAuthority1111111111111111111111111111"
    rep["token"]["freezeAuthority"] = "SomeAuthority1111111111111111111111111111"
    fails, _, _ = evaluate_rugcheck(rep, CFG)
    assert any("Mint" in f for f in fails) and any("Freeze" in f for f in fails)


def test_unlocked_lp_whale_and_danger_risk_fail(rug_report):
    rep = copy.deepcopy(rug_report)
    for m in rep["markets"]:
        m["lp"]["lpLockedPct"] = 10
    rep["topHolders"].append({"address": "whale", "owner": "whale_owner", "pct": 40.0, "insider": True})
    rep["risks"] = [{"name": "Large Amount of LP Unlocked", "level": "danger"},
                    {"name": "Copycat token", "level": "warn"}]
    fails, warns, _ = evaluate_rugcheck(rep, CFG)
    joined = " | ".join(fails)
    assert "bloqueada" in joined and "Top 10" in joined and "Um holder" in joined and "Insiders" in joined
    assert "RugCheck: Large Amount of LP Unlocked" in fails
    assert "RugCheck: Copycat token" in warns


def test_ignore_risks(rug_report):
    rep = copy.deepcopy(rug_report)
    rep["risks"] = [{"name": "Low amount of LP Providers", "level": "danger"}]
    cfg = SafetyConfig(ignore_risks=["low amount of lp providers"])
    assert evaluate_rugcheck(rep, cfg)[0] == []


def test_rugged_and_creator_holdings(rug_report):
    rep = copy.deepcopy(rug_report)
    rep["rugged"] = True
    rep["creatorBalance"] = rep["token"]["supply"] * 0.2
    fails, _, det = evaluate_rugcheck(rep, CFG)
    assert any("rugged" in f for f in fails)
    assert det["creator_pct"] == 20.0


def test_goplus_flags():
    clean = {"mintable": {"status": "0"}, "freezable": {"status": "0"}, "transfer_hook": [],
             "transfer_fee": {}, "default_account_state": "1", "non_transferable": "0"}
    assert evaluate_goplus(clean)[0] == []
    bad = dict(clean, freezable={"status": "1"}, transfer_hook=["hook"], balance_mutable_authority={"status": "1"})
    fails = evaluate_goplus(bad)[0]
    assert len(fails) == 3


def test_round_trip():
    buy = {"outAmount": "1000", "priceImpactPct": "0.01"}
    assert evaluate_round_trip(1_000_000, buy, None, CFG)[0][0].startswith("Sem rota de venda")
    ok = evaluate_round_trip(1_000_000, buy, {"outAmount": "950000", "priceImpactPct": "0.02"}, CFG)
    assert ok[0] == [] and ok[2]["round_trip_loss_pct"] == 5.0
    bad = evaluate_round_trip(1_000_000, buy, {"outAmount": "700000"}, CFG)
    assert bad[0] and "30.0%" in bad[0][0]


class FakeRug:
    def __init__(self, rep):
        self.rep, self.calls = rep, 0

    def report(self, mint):
        self.calls += 1
        return self.rep


class FakeJup:
    def __init__(self, sell_ok=True):
        self.sell_ok = sell_ok

    def quote(self, i, o, amount, slip):
        if i.startswith("So111"):  # compra: guarda os lamports gastos
            self.lamports_in = amount
            return {"outAmount": str(10**9), "priceImpactPct": "0.001"}
        if not self.sell_ok:
            return None
        return {"outAmount": str(int(self.lamports_in * 0.97)), "priceImpactPct": "0.001"}


def test_checker_caches_and_detects_honeypot(rug_report):
    rug = FakeRug(rug_report)
    chk = SafetyChecker(CFG, rug, None, FakeJup(sell_ok=False))
    snap = make_snap(token="X")
    rep = chk.check(snap, 3.0, 60.0)
    assert not rep.ok and "honeypot" in rep.fails[0]
    chk.check(snap, 3.0, 60.0)
    assert rug.calls == 1  # resultado em cache

    ok = SafetyChecker(CFG, FakeRug(rug_report), None, FakeJup()).check(make_snap(token="Y"), 3.0, 60.0)
    assert ok.ok and 0 <= ok.risk_points < 100
    assert ok.details["round_trip_loss_pct"] == 3.0


def test_rugcheck_unavailable_means_no_buy():
    rep = SafetyChecker(CFG, FakeRug(None), None, None).check(make_snap(), 3, 60)
    assert not rep.ok


def test_prefilter_reasons():
    f = FiltersConfig()
    assert prefilter(make_snap(), f) == []
    assert any("bonding" in r for r in prefilter(make_snap(liquidity_usd=None), f))
    assert any("demasiado novo" in r for r in prefilter(make_snap(created_at_ms=int(make_snap().ts * 1000)), f))
    assert any("já subiu" in r for r in prefilter(make_snap(change_h1=900), f))
    assert any("a cair" in r for r in prefilter(make_snap(change_m5=-20), f))
    assert any("redes sociais" in r for r in prefilter(
        make_snap(has_website=False, has_twitter=False, has_telegram=False), f))


def test_score_prefers_healthy_momentum():
    good, _ = score(make_snap())
    weak, _ = score(make_snap(buys_h1=300, sells_h1=300, volume_h1=3_000, change_h1=2, change_m5=-4))
    assert 0 <= weak < good <= 100
    risky = SafetyReport(token="T", ok=True, risk_points=80)
    assert score(make_snap(), risky)[0] < score(make_snap(), SafetyReport(token="T", ok=True))[0]
