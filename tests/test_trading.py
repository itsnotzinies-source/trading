import pytest

from memebot.config import ExecutionConfig, ExitConfig, RiskConfig, TakeProfit
from memebot.models import Position
from memebot.storage import Storage
from memebot.trading.paper import PaperExecutor
from memebot.trading.portfolio import Portfolio
from memebot.trading.risk import AccountState, RiskManager
from memebot.trading.strategy import evaluate_exit

from .conftest import make_snap

T0 = 1_800_000_000.0


def pos(**kw) -> Position:
    base = dict(token="TOKEN1", symbol="TEST", pair_address="PAIR1", opened_at=T0, entry_price_usd=1.0,
                tokens=10, tokens_bought=10, cost_usd=10, entry_liquidity_usd=30_000, peak_price_usd=1.0)
    base.update(kw)
    return Position(**base)


EX = ExitConfig()


def test_stop_loss():
    d = evaluate_exit(pos(), make_snap(price_usd=0.70, ts=T0 + 60), EX, T0 + 60)
    assert d and d.fraction == 1 and "stop loss" in d.reason and d.urgent


def test_take_profit_ladder_then_trailing():
    p = pos()
    d = evaluate_exit(p, make_snap(price_usd=2.1), EX, T0 + 60)
    assert d.tp_level == 100 and d.fraction == 0.5
    p.tp_hit.append(100)
    assert evaluate_exit(p, make_snap(price_usd=2.1), EX, T0 + 60) is None
    d = evaluate_exit(p, make_snap(price_usd=4.5), EX, T0 + 120)
    assert d.tp_level == 300
    p.tp_hit.append(300)
    p.peak_price_usd = 5.0
    d = evaluate_exit(p, make_snap(price_usd=3.4), EX, T0 + 180)  # -32% do pico
    assert d and "trailing" in d.reason and d.fraction == 1


def test_time_stop_and_max_hold():
    d = evaluate_exit(pos(), make_snap(price_usd=1.02), EX, T0 + 46 * 60)
    assert d and "temporal" in d.reason
    # se já esteve bem acima, o stop temporal não se aplica (o trailing trata disso)
    assert evaluate_exit(pos(peak_price_usd=1.6), make_snap(price_usd=1.3), EX, T0 + 46 * 60) is None
    d = evaluate_exit(pos(peak_price_usd=1.6), make_snap(price_usd=1.3), EX, T0 + 13 * 3600)
    assert d and "máximo" in d.reason


def test_liquidity_pull_triggers_urgent_exit():
    d = evaluate_exit(pos(), make_snap(price_usd=1.1, liquidity_usd=10_000), EX, T0 + 60)
    assert d and d.urgent and "rug" in d.reason


def test_custom_take_profits_sorted():
    cfg = ExitConfig(take_profits=[TakeProfit(300, 100), TakeProfit(50, 25)])
    d = evaluate_exit(pos(), make_snap(price_usd=1.6), cfg, T0 + 60)
    assert d.tp_level == 50 and d.fraction == 0.25


def state(**kw) -> AccountState:
    base = dict(equity_usd=10.8, cash_usd=10.8, open_positions=0, starting_equity_usd=10.8,
                day_start_equity_usd=10.8, trades_today=0, eur_usd=1.08, sol_usd=60)
    base.update(kw)
    return AccountState(**base)


def test_risk_sizing_and_limits():
    rm = RiskManager(RiskConfig())
    assert rm.position_size_usd(state()) == pytest.approx(10.8 * 0.30)
    assert rm.can_open(state(), "T", T0)[0]
    assert not rm.can_open(state(open_positions=2), "T", T0)[0]
    assert not rm.can_open(state(trades_today=20), "T", T0)[0]
    assert "diária" in rm.can_open(state(equity_usd=5, cash_usd=5), "T", T0)[1]
    assert "kill switch" in rm.can_open(state(equity_usd=3, cash_usd=3, day_start_equity_usd=3), "T", T0)[1]
    assert "objetivo" in rm.halt_reason(state(equity_usd=1100, cash_usd=1100))
    assert not rm.can_open(state(cash_usd=1.0), "T", T0)[0]  # posição abaixo do mínimo
    rm.start_cooldown("T", T0)
    assert not rm.can_open(state(), "T", T0 + 60)[0]
    assert rm.can_open(state(), "T", T0 + 5 * 3600)[0]


def test_live_keeps_sol_reserve():
    rm = RiskManager(RiskConfig(reserve_sol=0.02), mode="live")
    # 0.02 SOL * 60$ = 1.2$ de reserva
    assert rm.position_size_usd(state(equity_usd=10, cash_usd=3.2)) == pytest.approx(2.0)


def test_paper_round_trip_costs_money_at_flat_price():
    ex = PaperExecutor(ExecutionConfig(), sol_usd=60)
    snap = make_snap(price_usd=0.001)
    fill = ex.buy(snap, 3.0)
    assert fill.usd == 3.0 and fill.price_usd > snap.price_usd
    p = pos(tokens=fill.tokens, tokens_bought=fill.tokens, cost_usd=fill.usd, entry_price_usd=fill.price_usd)
    out = ex.sell(p, 1.0, snap)
    loss = 1 - out.usd / 3.0
    assert 0.03 < loss < 0.15  # taxas + slippage + rede numa posição de 3$


def test_paper_impact_grows_with_size_and_low_liquidity():
    ex = PaperExecutor(ExecutionConfig(), sol_usd=60)
    deep = ex.buy(make_snap(liquidity_usd=500_000), 100).price_usd
    thin = ex.buy(make_snap(liquidity_usd=5_000), 100).price_usd
    assert thin > deep


def test_portfolio_accounting_and_persistence(tmp_path):
    db = tmp_path / "p.db"
    st = Storage(db)
    pf = Portfolio(st, "paper", 10.0, now=T0)
    ex = PaperExecutor(ExecutionConfig(), 60)
    snap = make_snap(price_usd=0.001)
    fill = ex.buy(snap, 3.0)
    p = pf.open(snap, fill, T0, "teste")
    assert pf.cash_usd == pytest.approx(7.0)
    pf.mark(p, 0.002)
    assert pf.equity_usd() > 10
    half = ex.sell(p, 0.5, make_snap(price_usd=0.002))
    pf.apply_sell(p, half, T0 + 60, "tp", tp_level=100)
    assert p.status == "open" and p.tokens == pytest.approx(fill.tokens / 2)
    rest = ex.sell(p, 1.0, make_snap(price_usd=0.002))
    pf.apply_sell(p, rest, T0 + 120, "fim", closed=True)
    assert p.status == "closed" and p.realized_pnl_usd > 0 and not pf.positions
    assert len(st.trades()) == 3

    # reabrir a base de dados mantém o estado
    pf2 = Portfolio(Storage(db), "paper", 999.0, now=T0)
    assert pf2.starting_equity_usd == 10.0
    assert pf2.cash_usd == pytest.approx(pf.cash_usd)
    assert Storage(db).closed_positions()[0].tp_hit == [100]
