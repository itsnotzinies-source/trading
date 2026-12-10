"""Análise de segurança: tenta excluir rugs, honeypots e tokens manipulados.

Nenhuma verificação é infalível: isto reduz o risco, não o elimina.
"""
from __future__ import annotations

import logging
import time
from typing import Any

from ..config import SafetyConfig
from ..models import PairSnapshot, SafetyReport
from ..sources.jupiter import LAMPORTS_PER_SOL, SOL_MINT, Jupiter
from ..sources.security import GoPlus, RugCheck

log = logging.getLogger(__name__)

NULL_AUTHORITY = {None, "", "11111111111111111111111111111111"}


def evaluate_rugcheck(rep: dict[str, Any], cfg: SafetyConfig) -> tuple[list[str], list[str], dict[str, Any]]:
    fails: list[str] = []
    warns: list[str] = []
    det: dict[str, Any] = {}

    token = rep.get("token") or {}
    if rep.get("rugged"):
        fails.append("RugCheck marca o token como 'rugged'")

    mint_auth = token.get("mintAuthority", rep.get("mintAuthority"))
    freeze_auth = token.get("freezeAuthority", rep.get("freezeAuthority"))
    det["mint_authority"] = mint_auth
    det["freeze_authority"] = freeze_auth
    if cfg.require_mint_revoked and mint_auth not in NULL_AUTHORITY:
        fails.append("Mint authority ativa (o criador pode imprimir mais tokens)")
    if cfg.require_freeze_revoked and freeze_auth not in NULL_AUTHORITY:
        fails.append("Freeze authority ativa (o criador pode congelar a tua carteira)")

    fee = (rep.get("transferFee") or {}).get("pct") or 0
    det["transfer_fee_pct"] = fee
    if fee and fee > 0:
        fails.append(f"Taxa de transferência de {fee}%")

    # Concentração de holders, excluindo pools/lockers conhecidos
    excluded = set((rep.get("knownAccounts") or {}).keys())
    for m in rep.get("markets") or []:
        for key in ("pubkey", "liquidityA", "liquidityB", "liquidityAAccount", "liquidityBAccount"):
            v = m.get(key)
            if isinstance(v, dict):
                v = v.get("owner")
            if isinstance(v, str) and v:
                excluded.add(v)
    holders = [
        h for h in rep.get("topHolders") or []
        if h.get("owner") not in excluded and h.get("address") not in excluded
    ]
    pcts = sorted((float(h.get("pct") or 0) for h in holders), reverse=True)
    top10 = sum(pcts[:10])
    top1 = pcts[0] if pcts else 0.0
    insider_pct = sum(float(h.get("pct") or 0) for h in holders if h.get("insider"))
    det.update(top10_pct=round(top10, 2), top1_pct=round(top1, 2), insider_pct=round(insider_pct, 2))
    det["holders"] = rep.get("totalHolders")
    if top10 > cfg.max_top10_pct:
        fails.append(f"Top 10 holders têm {top10:.1f}% (máx {cfg.max_top10_pct}%)")
    if top1 > cfg.max_single_holder_pct:
        fails.append(f"Um holder tem {top1:.1f}% (máx {cfg.max_single_holder_pct}%)")
    if insider_pct > cfg.max_insider_pct:
        fails.append(f"Insiders detetados com {insider_pct:.1f}% do supply")
    if rep.get("graphInsidersDetected"):
        det["insider_wallets"] = rep["graphInsidersDetected"]
        warns.append(f"{rep['graphInsidersDetected']} carteiras ligadas entre si (insiders)")

    supply = float(token.get("supply") or 0)
    creator_bal = float(rep.get("creatorBalance") or 0)
    if supply > 0:
        creator_pct = creator_bal / supply * 100
        det["creator_pct"] = round(creator_pct, 2)
        if creator_pct > cfg.max_creator_pct:
            fails.append(f"Criador ainda tem {creator_pct:.1f}% do supply")

    # Liquidez bloqueada/queimada, ponderada pela liquidez de cada mercado
    total, locked = 0.0, 0.0
    for m in rep.get("markets") or []:
        lp = m.get("lp") or {}
        usd = float(lp.get("quoteUSD") or 0) + float(lp.get("baseUSD") or 0)
        total += usd
        locked += usd * float(lp.get("lpLockedPct") or 0) / 100
    if total > 0:
        lp_pct = locked / total * 100
        det["lp_locked_pct"] = round(lp_pct, 2)
        if lp_pct < cfg.min_lp_locked_pct:
            fails.append(f"Só {lp_pct:.0f}% da liquidez está bloqueada/queimada (mín {cfg.min_lp_locked_pct}%)")
    else:
        warns.append("Não foi possível verificar o bloqueio da liquidez")

    meta = rep.get("tokenMeta") or {}
    if meta.get("mutable"):
        warns.append("Metadados mutáveis")

    score = rep.get("score_normalised")
    det["rugcheck_score"] = score
    if score is not None and float(score) > cfg.max_rugcheck_score:
        fails.append(f"Score de risco RugCheck {score} (máx {cfg.max_rugcheck_score})")

    ignore = {r.lower() for r in cfg.ignore_risks}
    for r in rep.get("risks") or []:
        name = r.get("name", "?")
        if name.lower() in ignore:
            continue
        if r.get("level") == "danger" and cfg.reject_danger_risks:
            fails.append(f"RugCheck: {name}")
        else:
            warns.append(f"RugCheck: {name}")
    return fails, warns, det


def evaluate_goplus(g: dict[str, Any]) -> tuple[list[str], list[str], dict[str, Any]]:
    fails: list[str] = []
    warns: list[str] = []

    def flag(key: str) -> bool:
        v = g.get(key)
        return str((v or {}).get("status") if isinstance(v, dict) else v) == "1"

    if flag("mintable"):
        fails.append("GoPlus: token pode ser cunhado (mintable)")
    if flag("freezable"):
        fails.append("GoPlus: contas podem ser congeladas (freezable)")
    if flag("balance_mutable_authority"):
        fails.append("GoPlus: alguém pode alterar saldos")
    if flag("closable"):
        fails.append("GoPlus: o token pode ser fechado pelo criador")
    if str(g.get("non_transferable")) == "1":
        fails.append("GoPlus: token não transferível")
    if g.get("transfer_hook"):
        fails.append("GoPlus: tem transfer hook (pode bloquear vendas)")
    if str(g.get("default_account_state")) == "2":
        fails.append("GoPlus: contas novas nascem congeladas")
    if g.get("transfer_fee"):
        fails.append("GoPlus: tem taxa de transferência")
    if flag("transfer_fee_upgradable"):
        warns.append("GoPlus: taxa de transferência pode ser ativada")
    if flag("transfer_hook_upgradable"):
        warns.append("GoPlus: transfer hook pode ser ativado")
    if flag("metadata_mutable"):
        warns.append("GoPlus: metadados mutáveis")
    return fails, warns, {"goplus_trusted": g.get("trusted_token")}


def evaluate_round_trip(sol_in_lamports: int, buy_quote: dict | None, sell_quote: dict | None,
                        cfg: SafetyConfig) -> tuple[list[str], list[str], dict[str, Any]]:
    """Simula comprar e vender logo a seguir. Sem rota de venda = possível honeypot."""
    if buy_quote is None:
        return ["Jupiter não encontra rota de compra"], [], {}
    if sell_quote is None:
        return ["Sem rota de venda no Jupiter (possível honeypot)"], [], {}
    back = int(sell_quote["outAmount"])
    loss = (1 - back / sol_in_lamports) * 100
    det = {
        "round_trip_loss_pct": round(loss, 2),
        "buy_impact_pct": round(float(buy_quote.get("priceImpactPct") or 0) * 100, 3),
        "sell_impact_pct": round(float(sell_quote.get("priceImpactPct") or 0) * 100, 3),
    }
    if loss > cfg.max_round_trip_loss_pct:
        return [f"Comprar e vender já custa {loss:.1f}% (máx {cfg.max_round_trip_loss_pct}%)"], [], det
    return [], [], det


def risk_points(fails: list[str], warns: list[str], det: dict[str, Any]) -> float:
    if fails:
        return 100.0
    pts = 5.0 * len(warns)
    pts += min(25.0, float(det.get("top10_pct") or 0) * 0.5)
    pts += min(15.0, float(det.get("rugcheck_score") or 0) * 0.3)
    pts += min(15.0, max(0.0, float(det.get("round_trip_loss_pct") or 0)))
    return max(0.0, min(100.0, pts))


class SafetyChecker:
    def __init__(self, cfg: SafetyConfig, rugcheck: RugCheck | None, goplus: GoPlus | None,
                 jupiter: Jupiter | None, slippage_bps: int = 1500):
        self.cfg = cfg
        self.rugcheck = rugcheck
        self.goplus = goplus
        self.jupiter = jupiter
        self.slippage_bps = slippage_bps
        self._cache: dict[str, SafetyReport] = {}

    def cached(self, token: str) -> SafetyReport | None:
        rep = self._cache.get(token)
        if rep and time.time() - rep.checked_at < self.cfg.cache_minutes * 60:
            return rep
        return None

    def check(self, snap: PairSnapshot, trade_usd: float, sol_usd: float) -> SafetyReport:
        if (rep := self.cached(snap.token)) is not None:
            return rep
        fails: list[str] = []
        warns: list[str] = []
        det: dict[str, Any] = {}

        if self.cfg.use_rugcheck and self.rugcheck:
            rc = self.rugcheck.report(snap.token)
            if rc is None:
                fails.append("RugCheck indisponível (sem dados = não compra)")
            else:
                f, w, d = evaluate_rugcheck(rc, self.cfg)
                fails += f
                warns += w
                det.update(d)

        if self.cfg.use_goplus and self.goplus and not fails:
            gp = self.goplus.solana_token(snap.token)
            if gp is None:
                warns.append("GoPlus indisponível")
            else:
                f, w, d = evaluate_goplus(gp)
                fails += f
                warns += w
                det.update(d)

        if self.cfg.check_sell_route and self.jupiter and not fails:
            lamports = max(int(trade_usd / sol_usd * LAMPORTS_PER_SOL), 1_000_000)
            buy = self.jupiter.quote(SOL_MINT, snap.token, lamports, self.slippage_bps)
            sell = (
                self.jupiter.quote(snap.token, SOL_MINT, int(buy["outAmount"]), self.slippage_bps) if buy else None
            )
            f, w, d = evaluate_round_trip(lamports, buy, sell, self.cfg)
            fails += f
            warns += w
            det.update(d)

        rep = SafetyReport(
            token=snap.token, ok=not fails, fails=fails, warnings=warns,
            risk_points=risk_points(fails, warns, det), details=det,
        )
        self._cache[snap.token] = rep
        return rep
