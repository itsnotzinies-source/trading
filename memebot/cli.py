"""Linha de comandos do memebot."""
from __future__ import annotations

import argparse
import logging
import sys
import time
from datetime import datetime
from pathlib import Path

from rich.console import Console
from rich.logging import RichHandler
from rich.panel import Panel
from rich.table import Table

from . import __version__
from .analysis.safety import SafetyChecker
from .analysis.scoring import prefilter, score
from .config import Config, ConfigError, load_config
from .engine import Candidate, Engine
from .montecarlo import MCParams, simulate
from .notify import Notifier
from .sources.dexscreener import DexScreener
from .sources.http import HttpClient
from .sources.jupiter import LAMPORTS_PER_SOL, Jupiter
from .sources.prices import Prices
from .sources.security import GoPlus, RugCheck
from .stats import max_drawdown_pct, position_return_pct, trade_stats
from .storage import Storage
from .trading.paper import ExecutionError, PaperExecutor

console = Console()
log = logging.getLogger("memebot")

DISCLAIMER = (
    "[bold yellow]⚠ Meme coins são extremamente arriscadas.[/] A maioria perde valor e muitas são fraudes. "
    "Este bot não garante lucros. Usa apenas dinheiro que aceitas perder na totalidade."
)


# ---------------------------------------------------------------------- utilidades
def setup_logging(cfg: Config, verbose: bool) -> None:
    Path(cfg.engine.data_dir).mkdir(parents=True, exist_ok=True)
    handlers: list[logging.Handler] = [RichHandler(console=console, show_path=False, markup=False)]
    fh = logging.FileHandler(Path(cfg.engine.data_dir) / "memebot.log", encoding="utf-8")
    fh.setFormatter(logging.Formatter("%(asctime)s %(levelname)s %(name)s: %(message)s"))
    handlers.append(fh)
    logging.basicConfig(level=logging.DEBUG if verbose else logging.INFO, handlers=handlers, format="%(message)s")
    logging.getLogger("httpx").setLevel(logging.WARNING)


class Services:
    def __init__(self, cfg: Config):
        self.http = HttpClient()
        self.dex = DexScreener(self.http)
        self.jupiter = Jupiter(self.http, cfg.execution.jupiter_base_url, cfg.secrets.jupiter_api_key)
        self.prices = Prices(self.http, cfg.prices.fallback_sol_usd, cfg.prices.fallback_eur_usd,
                             cfg.prices.refresh_minutes)
        self.safety = SafetyChecker(
            cfg.safety, RugCheck(self.http), GoPlus(self.http), self.jupiter, cfg.execution.slippage_bps
        )


def eur(usd: float, prices: Prices) -> str:
    return f"{prices.usd_to_eur(usd):,.2f}€"


def fmt_usd(x: float | None) -> str:
    if x is None:
        return "—"
    if abs(x) >= 1e6:
        return f"${x / 1e6:.2f}M"
    if abs(x) >= 1e3:
        return f"${x / 1e3:.1f}k"
    return f"${x:.0f}"


def pct_style(x: float) -> str:
    return f"[green]{x:+.1f}%[/]" if x >= 0 else f"[red]{x:+.1f}%[/]"


def progress_bar(cur: float, start: float, target: float, width: int = 30) -> str:
    import math

    if cur <= 0:
        frac = 0.0
    else:  # escala logarítmica: de 10€ a 100€ é metade do caminho para 1000€
        frac = max(0.0, min(1.0, math.log(cur / start) / math.log(target / start))) if cur > start else 0.0
    filled = int(frac * width)
    return f"[green]{'█' * filled}[/][dim]{'░' * (width - filled)}[/] {frac * 100:.0f}%"


# ------------------------------------------------------------------------ comandos
def cmd_scan(cfg: Config, args: argparse.Namespace) -> int:
    svc = Services(cfg)
    svc.prices.refresh(force=True)
    with console.status("A procurar tokens no DexScreener..."):
        tokens = svc.dex.discover(cfg.discovery.chain, cfg.discovery.sources)
        snaps = svc.dex.snapshots_for_tokens(cfg.discovery.chain, tokens)
    now = time.time()
    rows = []
    for s in snaps.values():
        rej = prefilter(s, cfg.filters, now)
        sc, _ = score(s)
        rows.append((s, rej, sc))
    rows.sort(key=lambda r: (bool(r[1]), -r[2]))
    passing = [r for r in rows if not r[1]]

    safety: dict[str, object] = {}
    if args.safety and passing:
        size = svc.prices.eur_to_usd(cfg.risk.starting_capital_eur) * cfg.risk.position_pct
        with console.status(f"A verificar segurança de {min(len(passing), args.safety)} tokens..."):
            for s, _, _ in passing[: args.safety]:
                safety[s.token] = svc.safety.check(s, size, svc.prices.sol_usd)

    t = Table(title=f"{len(snaps)} tokens analisados · {len(passing)} passam os filtros de mercado", show_lines=False)
    for col in ("Token", "MC", "Liquidez", "Idade", "Vol 1h", "1h", "5m", "C/V 1h", "Score", "Veredicto"):
        t.add_column(col, overflow="fold")
    for s, rej, sc in rows[: args.limit]:
        rep = safety.get(s.token)
        if rej:
            verdict = f"[dim]{rej[0]}[/]"
        elif rep is None:
            verdict = "[cyan]passa filtros[/]"
        elif rep.ok:  # type: ignore[attr-defined]
            sc, _ = score(s, rep)  # type: ignore[arg-type]
            verdict = "[bold green]CANDIDATO[/]" if sc >= cfg.scoring.min_score else "[yellow]score baixo[/]"
        else:
            verdict = f"[red]✗ {rep.fails[0]}[/]"  # type: ignore[attr-defined]
        age = s.age_minutes(now)
        t.add_row(
            f"{s.symbol[:12]}", fmt_usd(s.market_cap), fmt_usd(s.liquidity_usd),
            f"{age / 60:.1f}h" if age is not None else "—", fmt_usd(s.volume_h1),
            pct_style(s.change_h1), pct_style(s.change_m5), f"{s.buy_sell_ratio_h1:.2f}", f"{sc:.0f}", verdict,
        )
    console.print(t)
    for s, _, _ in passing[:10]:
        console.print(f"  [bold]{s.symbol}[/] {s.token}  [dim]{s.url}[/]")
    if passing and not args.safety:
        console.print("[dim]Dica: `memebot scan --safety 5` verifica também a segurança dos 5 melhores.[/]")
    return 0


def cmd_analyze(cfg: Config, args: argparse.Namespace) -> int:
    svc = Services(cfg)
    svc.prices.refresh(force=True)
    s = svc.dex.snapshot(cfg.discovery.chain, args.token)
    if s is None:
        console.print(f"[red]Token não encontrado no DexScreener ({cfg.discovery.chain}).[/]")
        return 1
    now = time.time()
    rej = prefilter(s, cfg.filters, now)
    size = svc.prices.eur_to_usd(cfg.risk.starting_capital_eur) * cfg.risk.position_pct
    with console.status("A verificar segurança (RugCheck, GoPlus, rota de venda Jupiter)..."):
        rep = svc.safety.check(s, size, svc.prices.sol_usd)
    sc, breakdown = score(s, rep)

    age = s.age_minutes(now)
    m = Table.grid(padding=(0, 2))
    m.add_row("Preço", f"${s.price_usd:.10g}", "Market cap", fmt_usd(s.market_cap))
    m.add_row("Liquidez", fmt_usd(s.liquidity_usd), "Idade", f"{age / 60:.1f} h" if age is not None else "—")
    m.add_row("Volume 1h / 24h", f"{fmt_usd(s.volume_h1)} / {fmt_usd(s.volume_h24)}",
              "Transações 1h", f"{s.buys_h1} compras / {s.sells_h1} vendas")
    m.add_row("Variação 5m/1h/24h", f"{s.change_m5:+.1f}% / {s.change_h1:+.1f}% / {s.change_h24:+.1f}%",
              "DEX", s.dex)
    console.print(Panel(m, title=f"{s.symbol} — {s.name}", subtitle=s.url))

    st = Table(title="Segurança", show_header=False)
    st.add_column("", style="bold")
    st.add_column("")
    for f in rep.fails:
        st.add_row("[red]✗[/]", f)
    for w in rep.warnings:
        st.add_row("[yellow]![/]", w)
    for k, v in rep.details.items():
        st.add_row(f"[dim]{k}[/]", f"[dim]{v}[/]")
    console.print(st)

    sb = Table(title=f"Score {sc:.0f}/100 (mínimo para comprar: {cfg.scoring.min_score:.0f})", show_header=False)
    for k, v in breakdown.items():
        sb.add_row(k.replace("_", " "), f"{v:.1f}")
    console.print(sb)

    if rep.ok and not rej and sc >= cfg.scoring.min_score:
        verdict = "[bold green]✔ O bot COMPRARIA este token (se houver capital e posições livres)[/]"
    else:
        why = rep.fails[:2] + rej[:2] + ([f"score {sc:.0f} abaixo do mínimo"] if sc < cfg.scoring.min_score else [])
        verdict = "[bold red]✗ O bot NÃO compraria:[/] " + "; ".join(why)
    console.print(Panel(verdict))
    return 0


def build_engine(cfg: Config, live: bool) -> tuple[Engine, Services]:
    svc = Services(cfg)
    svc.prices.refresh(force=True)
    mode = "live" if live else "paper"
    cfg.execution.mode = mode
    if live:
        from .trading.live import LiveExecutor

        executor = LiveExecutor(cfg.execution, cfg.secrets, svc.http, svc.jupiter, svc.prices.sol_usd)
    else:
        executor = PaperExecutor(cfg.execution, svc.prices.sol_usd)
    storage = Storage(cfg.db_path(mode))
    if live and storage.get_state("starting_equity_usd") is None:
        # No modo live o capital inicial é o saldo real da carteira
        cash = executor.cash_usd()  # type: ignore[attr-defined]
        storage.set_state("starting_equity_usd", cash)
        storage.set_state("cash_usd", cash)
    notifier = Notifier(cfg.secrets.telegram_bot_token, cfg.secrets.telegram_chat_id)
    engine = Engine(cfg, executor=executor, storage=storage, prices=svc.prices, dex=svc.dex,
                    safety=svc.safety, notifier=notifier)
    return engine, svc


def cmd_run(cfg: Config, args: argparse.Namespace) -> int:
    console.print(Panel(DISCLAIMER))
    if args.live:
        if cfg.execution.mode != "live":
            console.print("[red]Para dinheiro real tens de pôr `execution.mode: live` no config.yaml E usar --live.[/]")
            return 1
        from .trading.live import load_keypair

        kp = load_keypair(cfg.secrets.solana_private_key)
        console.print(f"[bold red]MODO LIVE — DINHEIRO REAL[/] · carteira {kp.pubkey()}")
        if not args.yes:
            ans = console.input("Escreve [bold]SIM[/] para confirmar que aceitas perder todo o saldo desta carteira: ")
            if ans.strip().upper() != "SIM":
                console.print("Cancelado.")
                return 1
    engine, svc = build_engine(cfg, args.live)

    def on_scan(cands: list[Candidate]) -> None:
        passing = [c for c in cands if not c.rejected and c.action]
        eq = engine.portfolio.equity_usd()
        log.info("Scan: %d tokens · %d passam filtros · capital %s · %d posições abertas",
                 len(cands), len(passing), eur(eq, svc.prices), len(engine.portfolio.positions))
        for c in passing:
            important = c.action == "COMPRA" or c.safety is not None or c.action.startswith("falhou")
            log.log(logging.INFO if important else logging.DEBUG, "  %-12s score %-5s %s%s", c.snap.symbol[:12],
                    f"{c.score:.0f}" if c.score else "—", c.action,
                    f" — {c.rejected[0]}" if c.rejected else "")

    try:
        engine.run_forever(on_scan)
    except KeyboardInterrupt:
        console.print("\n[yellow]Parado pelo utilizador. As posições abertas continuam em carteira "
                      "(usa `memebot close-all` para vender tudo).[/]")
    return 0


def cmd_status(cfg: Config, args: argparse.Namespace) -> int:
    mode = "live" if args.live else "paper"
    path = cfg.db_path(mode)
    if not path.exists():
        console.print(f"Ainda não há dados em modo {mode}. Corre `memebot run` primeiro.")
        return 0
    storage = Storage(path)
    http = HttpClient()
    prices = Prices(http, cfg.prices.fallback_sol_usd, cfg.prices.fallback_eur_usd)
    prices.refresh(force=True)
    positions = storage.open_positions()
    if positions:
        snaps = DexScreener(http).snapshots_for_pairs(cfg.discovery.chain, [p.pair_address for p in positions])
        by_tok = {s.token: s for s in snaps.values()}
        for p in positions:
            if p.token in by_tok:
                p.last_price_usd = by_tok[p.token].price_usd
    cash = storage.get_state("cash_usd", 0.0)
    start = storage.get_state("starting_equity_usd", 0.0)
    equity = cash + sum(p.value_usd() for p in positions)
    target_usd = prices.eur_to_usd(cfg.risk.target_eur)
    halted = storage.get_state("halted")

    g = Table.grid(padding=(0, 2))
    g.add_row("Modo", f"[bold]{mode.upper()}[/]" + (f"  [red](parado: {halted})[/]" if halted else ""))
    g.add_row("Capital", f"[bold]{eur(equity, prices)}[/]  (início {eur(start, prices)}, "
                         f"{pct_style((equity / start - 1) * 100 if start else 0)})")
    g.add_row("Disponível", eur(cash, prices))
    g.add_row(f"Objetivo {cfg.risk.target_eur:.0f}€", progress_bar(equity, start, target_usd))
    hist = [e for _, e in storage.equity_history()]
    if hist:
        g.add_row("Drawdown máx.", f"{max_drawdown_pct(hist):.0f}%")
    console.print(Panel(g, title="memebot · estado"))

    if positions:
        t = Table(title="Posições abertas")
        for c in ("Token", "Aberta", "Investido", "Valor atual", "Resultado", "Pico", "TPs"):
            t.add_column(c)
        for p in positions:
            gain = p.gain_pct(p.last_price_usd)
            t.add_row(p.symbol, datetime.fromtimestamp(p.opened_at).strftime("%d/%m %H:%M"),
                      eur(p.cost_usd - p.proceeds_usd, prices), eur(p.value_usd(), prices), pct_style(gain),
                      pct_style(p.gain_pct(p.peak_price_usd)), ", ".join(f"+{x:.0f}%" for x in p.tp_hit) or "—")
        console.print(t)

    st = trade_stats(storage.closed_positions())
    if st.n:
        t = Table(title=f"Desempenho ({st.n} trades fechados)", show_header=False)
        t.add_row("Taxa de acerto", f"{st.win_rate * 100:.0f}% ({st.wins} ganhos / {st.losses} perdas, {st.rugs} desastres)")
        t.add_row("Ganho médio / perda média", f"+{st.avg_win_pct:.0f}% / -{st.avg_loss_pct:.0f}%")
        t.add_row("Melhor / pior", f"{st.best_pct:+.0f}% / {st.worst_pct:+.0f}%")
        t.add_row("Resultado por trade (média)", pct_style(st.expectancy_pct))
        t.add_row("Profit factor", f"{st.profit_factor:.2f}")
        t.add_row("Lucro/prejuízo total", eur(st.total_pnl_usd, prices))
        console.print(t)
        if st.n < 30:
            console.print("[dim]Menos de 30 trades: estatísticas ainda pouco fiáveis.[/]")
    return 0


def cmd_trades(cfg: Config, args: argparse.Namespace) -> int:
    mode = "live" if args.live else "paper"
    storage = Storage(cfg.db_path(mode))
    prices = Prices(None, cfg.prices.fallback_sol_usd, cfg.prices.fallback_eur_usd)
    t = Table(title=f"Últimos trades ({mode})")
    for c in ("Data", "Tipo", "Token", "Valor", "Preço", "Motivo", "Tx"):
        t.add_column(c, overflow="fold")
    for tr in storage.trades(args.n):
        t.add_row(datetime.fromtimestamp(tr.ts).strftime("%d/%m %H:%M:%S"),
                  "[green]compra[/]" if tr.side == "buy" else "[red]venda[/]", tr.symbol,
                  eur(tr.usd, prices), f"${tr.price_usd:.8g}", tr.reason or "", (tr.tx or "")[:16])
    console.print(t)
    pos = storage.closed_positions()[-args.n:]
    if pos:
        t = Table(title="Posições fechadas")
        for c in ("Token", "Investido", "Recebido", "Resultado", "Motivo"):
            t.add_column(c)
        for p in reversed(pos):
            t.add_row(p.symbol, eur(p.cost_usd, prices), eur(p.proceeds_usd, prices),
                      pct_style(position_return_pct(p)), p.exit_reason or "")
        console.print(t)
    return 0


def cmd_montecarlo(cfg: Config, args: argparse.Namespace) -> int:
    overrides = {k: v for k, v in {
        "start": args.start, "target": args.target, "win_rate": args.win_rate, "avg_win_pct": args.avg_win,
        "avg_loss_pct": args.avg_loss, "rug_rate": args.rug_rate, "position_pct": args.position_pct,
        "cost_pct": args.cost_pct, "paths": args.paths, "max_trades": args.max_trades,
    }.items() if v is not None}
    overrides.setdefault("start", cfg.risk.starting_capital_eur)
    overrides.setdefault("target", cfg.risk.target_eur)
    overrides.setdefault("position_pct", cfg.risk.position_pct)
    if args.from_history:
        st = trade_stats(Storage(cfg.db_path("live" if args.live else "paper")).closed_positions())
        if st.n < 10:
            console.print(f"[yellow]Só há {st.n} trades fechados — precisas de pelo menos 10 (idealmente 50+).[/]")
            return 1
        p = MCParams.from_stats(st, **overrides)
        src = f"histórico real ({st.n} trades)"
    else:
        p = MCParams(**overrides)
        src = "pressupostos manuais (podes alterá-los com opções)"
    with console.status(f"A simular {p.paths:,} percursos..."):
        r = simulate(p)
    g = Table.grid(padding=(0, 2))
    g.add_row("Base", src)
    g.add_row("Pressupostos", f"acerto {p.win_rate * 100:.0f}% · ganho médio +{p.avg_win_pct:.0f}% · perda média "
                              f"-{p.avg_loss_pct:.0f}% · rugs {p.rug_rate * 100:.0f}% · custos {p.cost_pct:.1f}% · "
                              f"{p.position_pct * 100:.0f}% do capital por trade")
    g.add_row("Resultado esperado/trade", pct_style(r.expectancy_pct) + " do montante apostado")
    g.add_row("", "")
    g.add_row(f"[bold]Chegar a {p.target:.0f}€[/]", f"[bold]{r.p_target * 100:.1f}%[/]"
              + (f" (mediana de {r.median_trades_to_target:.0f} trades)" if r.median_trades_to_target else ""))
    g.add_row("[bold]Perder (quase) tudo[/]", f"[bold red]{r.p_ruin * 100:.1f}%[/]")
    g.add_row(f"Nem uma coisa nem outra em {p.max_trades} trades", f"{r.p_unfinished * 100:.1f}%")
    g.add_row("Capital final (10% pior / mediana / 10% melhor)",
              f"{r.p10_final:.2f}€ / {r.median_final:.2f}€ / {r.p90_final:.2f}€")
    console.print(Panel(g, title=f"Monte Carlo: {p.start:.0f}€ → {p.target:.0f}€"))
    if r.expectancy_pct <= 0:
        console.print("[red]Com resultado esperado negativo, quanto mais trades fizeres, mais perdes. "
                      "Nenhuma gestão de capital resolve isto.[/]")
    return 0


def cmd_replay(cfg: Config, args: argparse.Namespace) -> int:
    from .replay import run_replay

    src_path = Path(args.db) if args.db else cfg.db_path("paper")
    if not src_path.exists():
        console.print(f"[red]{src_path} não existe. Corre o bot em paper durante algumas horas para gravar dados.[/]")
        return 1
    src = Storage(src_path)
    if src.snapshot_count() == 0:
        console.print("[red]Não há snapshots gravados.[/]")
        return 1
    with console.status(f"A reproduzir {src.snapshot_count():,} snapshots..."):
        r = run_replay(cfg, src)
    prices = r.engine.prices
    g = Table.grid(padding=(0, 2))
    g.add_row("Dados", f"{r.snapshots:,} snapshots em {r.ticks:,} ciclos")
    g.add_row("Capital", f"{eur(r.start_equity_usd, prices)} → [bold]{eur(r.final_equity_usd, prices)}[/] "
                         f"({pct_style((r.final_equity_usd / r.start_equity_usd - 1) * 100)})")
    g.add_row("Drawdown máx.", f"{r.max_drawdown_pct:.0f}%")
    g.add_row("Trades", f"{r.stats.n} (acerto {r.stats.win_rate * 100:.0f}%, média {r.stats.expectancy_pct:+.1f}%)")
    g.add_row("Tokens ignorados (sem análise de segurança gravada)", str(r.skipped_no_safety))
    console.print(Panel(g, title="Replay com a configuração atual"))
    return 0


def cmd_resume(cfg: Config, args: argparse.Namespace) -> int:
    storage = Storage(cfg.db_path("live" if args.live else "paper"))
    reason = storage.get_state("halted")
    storage.set_state("halted", None)
    console.print(f"Bot retomado (estava parado por: {reason})." if reason else "O bot não estava parado.")
    return 0


def cmd_reset(cfg: Config, args: argparse.Namespace) -> int:
    path = cfg.db_path("paper")
    if not args.yes:
        console.print(f"Isto apaga {path} (paper trading). Repete com --yes para confirmar.")
        return 1
    if path.exists():
        path.unlink()
    console.print("Paper trading reiniciado.")
    return 0


def cmd_close_all(cfg: Config, args: argparse.Namespace) -> int:
    if args.live and cfg.execution.mode != "live":
        console.print("[red]execution.mode não está em live no config.yaml.[/]")
        return 1
    if not args.yes:
        console.print("Isto vende TODAS as posições abertas a mercado. Repete com --yes para confirmar.")
        return 1
    engine, _ = build_engine(cfg, args.live)
    engine.close_all("venda manual (close-all)")
    console.print("Feito. Vê `memebot status`.")
    return 0


def cmd_wallet(cfg: Config, args: argparse.Namespace) -> int:
    from .trading.live import SolanaRpc, load_keypair

    kp = load_keypair(cfg.secrets.solana_private_key)
    http = HttpClient()
    prices = Prices(http, cfg.prices.fallback_sol_usd, cfg.prices.fallback_eur_usd)
    prices.refresh(force=True)
    lamports = SolanaRpc(http, cfg.secrets.solana_rpc_url).sol_balance(str(kp.pubkey()))
    sol = lamports / LAMPORTS_PER_SOL
    console.print(f"Carteira: [bold]{kp.pubkey()}[/]\nSaldo: {sol:.4f} SOL ≈ {eur(sol * prices.sol_usd, prices)}")
    return 0


# --------------------------------------------------------------------------- main
def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(prog="memebot", description="Bot de análise e trading de meme coins (Solana)")
    p.add_argument("--config", default="config.yaml", help="ficheiro de configuração (default: config.yaml)")
    p.add_argument("--env", default=".env", help="ficheiro com segredos (default: .env)")
    p.add_argument("-v", "--verbose", action="store_true")
    p.add_argument("--version", action="version", version=f"memebot {__version__}")
    sub = p.add_subparsers(dest="cmd", required=True)

    s = sub.add_parser("scan", help="procura e mostra candidatos agora (não compra nada)")
    s.add_argument("--limit", type=int, default=25)
    s.add_argument("--safety", type=int, default=0, metavar="N", help="verificar segurança dos N melhores")
    s.set_defaults(func=cmd_scan)

    s = sub.add_parser("analyze", help="análise completa de um token")
    s.add_argument("token", help="endereço (mint) do token")
    s.set_defaults(func=cmd_analyze)

    s = sub.add_parser("run", help="corre o bot (paper trading por defeito)")
    s.add_argument("--live", action="store_true", help="DINHEIRO REAL (requer execution.mode: live)")
    s.add_argument("--yes", action="store_true", help="não pedir confirmação no modo live")
    s.set_defaults(func=cmd_run)

    for name, fn, hlp in (("status", cmd_status, "capital, posições e desempenho"),
                          ("trades", cmd_trades, "histórico de trades"),
                          ("resume", cmd_resume, "retomar depois de uma paragem automática")):
        s = sub.add_parser(name, help=hlp)
        s.add_argument("--live", action="store_true", help="ver o modo live em vez do paper")
        if name == "trades":
            s.add_argument("-n", type=int, default=20)
        s.set_defaults(func=fn)

    s = sub.add_parser("montecarlo", help="probabilidade real de atingir o objetivo")
    s.add_argument("--from-history", action="store_true", help="usar os resultados reais do bot")
    s.add_argument("--live", action="store_true")
    s.add_argument("--start", type=float)
    s.add_argument("--target", type=float)
    s.add_argument("--win-rate", type=float, help="ex.: 0.4")
    s.add_argument("--avg-win", type=float, help="ganho médio em %%")
    s.add_argument("--avg-loss", type=float, help="perda média em %%")
    s.add_argument("--rug-rate", type=float)
    s.add_argument("--position-pct", type=float)
    s.add_argument("--cost-pct", type=float)
    s.add_argument("--paths", type=int)
    s.add_argument("--max-trades", type=int)
    s.set_defaults(func=cmd_montecarlo)

    s = sub.add_parser("replay", help="testar a configuração atual nos dados gravados")
    s.add_argument("--db", help="base de dados com snapshots (default: data/paper.db)")
    s.set_defaults(func=cmd_replay)

    s = sub.add_parser("reset", help="apagar o paper trading e recomeçar")
    s.add_argument("--yes", action="store_true")
    s.set_defaults(func=cmd_reset)

    s = sub.add_parser("close-all", help="vender todas as posições abertas")
    s.add_argument("--live", action="store_true")
    s.add_argument("--yes", action="store_true")
    s.set_defaults(func=cmd_close_all)

    s = sub.add_parser("wallet", help="ver endereço e saldo da carteira live")
    s.set_defaults(func=cmd_wallet)
    return p


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    try:
        cfg = load_config(args.config, args.env)
    except ConfigError as e:
        console.print(f"[red]Erro na configuração:[/] {e}")
        return 2
    setup_logging(cfg, args.verbose)
    try:
        return args.func(cfg, args)
    except ExecutionError as e:
        console.print(f"[red]Erro:[/] {e}")
        return 1
    except KeyboardInterrupt:
        return 130


if __name__ == "__main__":
    sys.exit(main())
