from memebot.config import Config
from memebot.engine import Engine
from memebot.models import SafetyReport
from memebot.montecarlo import MCParams, simulate
from memebot.notify import SilentNotifier
from memebot.replay import run_replay
from memebot.sources.prices import Prices
from memebot.stats import max_drawdown_pct, trade_stats
from memebot.storage import Storage
from memebot.trading.paper import PaperExecutor

from .conftest import make_snap

T0 = 1_800_000_000.0


class FakeDex:
    def __init__(self):
        self.snaps = {}

    def discover(self, chain, sources):
        return list(self.snaps)

    def snapshots_for_tokens(self, chain, tokens):
        return {t: s for t, s in self.snaps.items() if t in tokens}

    def snapshots_for_pairs(self, chain, pairs):
        return {s.pair_address: s for s in self.snaps.values() if s.pair_address in pairs}


class FakeSafety:
    def __init__(self, bad=()):
        self.bad = set(bad)

    def cached(self, token):
        return None

    def check(self, snap, usd, sol_usd):
        ok = snap.token not in self.bad
        return SafetyReport(token=snap.token, ok=ok, fails=[] if ok else ["honeypot"], checked_at=snap.ts)


def make_engine(storage=None, bad=()):
    cfg = Config()
    prices = Prices(None, 60.0, 1.08)
    dex = FakeDex()
    eng = Engine(cfg, executor=PaperExecutor(cfg.execution, 60.0), storage=storage or Storage(), prices=prices,
                 dex=dex, safety=FakeSafety(bad), notifier=SilentNotifier(), now=T0)
    return eng, dex


def test_engine_buys_best_safe_candidate_and_respects_limits():
    eng, dex = make_engine(bad={"RUG"})
    # RUG tem o melhor score de mercado mas falha a segurança; C é o mais fraco
    for tok, buys in (("A", 600), ("B", 550), ("C", 380), ("RUG", 900)):
        dex.snaps[tok] = make_snap(token=tok, symbol=tok, pair_address="P" + tok, buys_h1=buys, ts=T0)
    cands = eng.scan_once(now=T0)
    actions = {c.snap.token: c.action for c in cands}
    assert actions["RUG"] == "rejeitado (segurança)"
    bought = sorted(t for t, a in actions.items() if a == "COMPRA")
    assert bought == ["A", "B"]  # os 2 melhores seguros (max_open_positions = 2)
    assert "máximo de posições" in actions["C"]
    assert eng.portfolio.cash_usd < eng.portfolio.starting_equity_usd
    assert eng.storage.snapshot_count() == 4  # gravado para replay


def test_engine_stop_loss_and_cooldown():
    eng, dex = make_engine()
    dex.snaps["A"] = make_snap(token="A", pair_address="PA", ts=T0)
    eng.scan_once(now=T0)
    assert "A" in eng.portfolio.positions
    dex.snaps["A"] = make_snap(token="A", pair_address="PA", price_usd=0.0005, ts=T0 + 60)
    eng.monitor_once(now=T0 + 60)
    assert "A" not in eng.portfolio.positions
    closed = eng.storage.closed_positions()[0]
    assert "stop loss" in closed.exit_reason and closed.realized_pnl_usd < 0
    # não volta a entrar logo a seguir no mesmo token
    dex.snaps["A"] = make_snap(token="A", pair_address="PA", ts=T0 + 120)
    cands = eng.scan_once(now=T0 + 120)
    assert "espera" in cands[0].action


def test_engine_reaches_target_sells_everything_and_halts():
    eng, dex = make_engine()
    dex.snaps["A"] = make_snap(token="A", pair_address="PA", ts=T0)
    eng.scan_once(now=T0)
    # preço x1000: o capital passa os 1000€ e o take-profit também dispara
    dex.snaps["A"] = make_snap(token="A", pair_address="PA", price_usd=1.0, liquidity_usd=50_000_000, ts=T0 + 60)
    eng.monitor_once(now=T0 + 60)
    assert eng.halted and "objetivo" in eng.halted
    assert not eng.portfolio.positions
    assert eng.storage.get_state("halted") == eng.halted


def test_halted_state_survives_restart(tmp_path):
    st = Storage(tmp_path / "x.db")
    eng, _ = make_engine(st)
    eng._halt("kill switch: teste", T0)
    eng2, _ = make_engine(Storage(tmp_path / "x.db"))
    assert eng2.halted == "kill switch: teste"


def test_replay_reuses_recorded_data():
    src = Storage()
    eng, dex = make_engine(src)
    prices = [0.001, 0.0011, 0.0013, 0.0016, 0.0021, 0.0024, 0.0019, 0.0016]
    for i, p in enumerate(prices):
        ts = T0 + i * 60
        dex.snaps["A"] = make_snap(token="A", pair_address="PA", price_usd=p, ts=ts)
        eng.monitor_once(now=ts)
        eng.scan_once(now=ts)
    assert src.snapshot_count() > 0
    r = run_replay(Config(), src)
    assert r.stats.n == 1
    assert r.final_equity_usd > r.start_equity_usd  # TP a +100% e saída no trailing com lucro
    assert r.skipped_no_safety == 0


def test_stats_and_drawdown():
    assert max_drawdown_pct([10, 12, 6, 15]) == 50.0
    assert trade_stats([]).n == 0


def test_montecarlo_sanity():
    neg = simulate(MCParams(win_rate=0.3, avg_win_pct=40, avg_loss_pct=30, paths=2000))
    assert neg.expectancy_pct < 0 and neg.p_target < 0.01 and neg.p_ruin > 0.5
    pos = simulate(MCParams(win_rate=0.6, avg_win_pct=100, avg_loss_pct=20, rug_rate=0, paths=2000))
    assert pos.p_target > 0.5
    again = simulate(MCParams(win_rate=0.6, avg_win_pct=100, avg_loss_pct=20, rug_rate=0, paths=2000))
    assert again.p_target == pos.p_target  # determinístico com seed


def test_recording_is_throttled_but_positions_always_recorded():
    eng, dex = make_engine()
    dex.snaps["A"] = make_snap(token="A", pair_address="PA", ts=T0)
    dex.snaps["DEAD"] = make_snap(token="DEAD", pair_address="PD", volume_h1=10, ts=T0)
    eng.scan_once(now=T0)
    assert eng.storage.snapshot_count() == 1  # DEAD (sem volume) não é gravado
    assert "A" in eng.portfolio.positions
    dex.snaps["A"] = make_snap(token="A", pair_address="PA", ts=T0 + 10)
    eng.scan_once(now=T0 + 10)  # dentro do intervalo de 60 s: A é posição, por isso grava-se na mesma
    dex.snaps["A"] = make_snap(token="A", pair_address="PA", ts=T0 + 20)
    eng.monitor_once(now=T0 + 20)
    assert eng.storage.snapshot_count() == 3
    old = eng.storage.snapshot_count()
    eng.storage.prune_snapshots(T0 + 15)
    assert eng.storage.snapshot_count() == old - 2


class FailingExecutor(PaperExecutor):
    def sell(self, *a, **kw):
        raise RuntimeError("sem rota")


class RecordingNotifier(SilentNotifier):
    def __init__(self):
        super().__init__()
        self.msgs = []

    def send(self, text):
        self.msgs.append(text)


def test_sell_failures_alert_once_and_position_stays_open():
    eng, dex = make_engine()
    eng.notifier = RecordingNotifier()
    dex.snaps["A"] = make_snap(token="A", pair_address="PA", ts=T0)
    eng.scan_once(now=T0)
    eng.executor = FailingExecutor(eng.cfg.execution, 60.0)
    dex.snaps["A"] = make_snap(token="A", pair_address="PA", price_usd=0.0005, ts=T0 + 60)
    for i in range(5):
        eng.monitor_once(now=T0 + 60 + i * 10)
    assert "A" in eng.portfolio.positions
    alerts = [m for m in eng.notifier.msgs if "Não consigo vender" in m]
    assert len(alerts) == 1
