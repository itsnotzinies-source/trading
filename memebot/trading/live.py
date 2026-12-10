"""Execução real na Solana via Jupiter. Usa DINHEIRO REAL — só é ativado com `memebot run --live`."""
from __future__ import annotations

import base64
import json
import logging
import time
from dataclasses import dataclass
from typing import Any

from ..config import ExecutionConfig, Secrets
from ..models import Fill, PairSnapshot, Position
from ..sources.http import HttpClient, HttpError
from ..sources.jupiter import LAMPORTS_PER_SOL, SOL_MINT, Jupiter
from .paper import ExecutionError

log = logging.getLogger(__name__)


def load_keypair(secret: str):
    """Aceita a chave em base58 (Phantom/Solflare) ou o array JSON do Solana CLI."""
    try:
        from solders.keypair import Keypair
    except ImportError as e:  # pragma: no cover
        raise ExecutionError("Instala o suporte live: pip install -e '.[live]'") from e
    secret = (secret or "").strip()
    if not secret:
        raise ExecutionError("SOLANA_PRIVATE_KEY não definida no .env")
    if secret.startswith("["):
        return Keypair.from_bytes(bytes(json.loads(secret)))
    return Keypair.from_base58_string(secret)


def sign_versioned_tx(tx_b64: str, keypair) -> str:
    from solders.transaction import VersionedTransaction

    raw = VersionedTransaction.from_bytes(base64.b64decode(tx_b64))
    signed = VersionedTransaction(raw.message, [keypair])
    return base64.b64encode(bytes(signed)).decode()


@dataclass
class TokenAccount:
    address: str
    program: str
    amount: int
    decimals: int


class SolanaRpc:
    def __init__(self, http: HttpClient, url: str):
        self.http = http
        self.url = url
        self._id = 0

    def call(self, method: str, params: list[Any]) -> Any:
        self._id += 1
        data = self.http.post(self.url, json={"jsonrpc": "2.0", "id": self._id, "method": method, "params": params})
        if data is None:
            raise ExecutionError(f"RPC {method}: sem resposta")
        if data.get("error"):
            raise ExecutionError(f"RPC {method}: {data['error']}")
        return data.get("result")

    def sol_balance(self, pubkey: str) -> int:
        return int(self.call("getBalance", [pubkey, {"commitment": "confirmed"}])["value"])

    def token_accounts(self, owner: str, mint: str) -> list[TokenAccount]:
        res = self.call("getTokenAccountsByOwner",
                        [owner, {"mint": mint}, {"encoding": "jsonParsed", "commitment": "confirmed"}])
        out = []
        for a in res.get("value") or []:
            info = a["account"]["data"]["parsed"]["info"]["tokenAmount"]
            out.append(TokenAccount(a["pubkey"], a["account"]["owner"], int(info["amount"]), int(info["decimals"])))
        return out

    def token_balance(self, owner: str, mint: str) -> tuple[int, int]:
        accts = self.token_accounts(owner, mint)
        return sum(a.amount for a in accts), (accts[0].decimals if accts else 0)

    def latest_blockhash(self) -> str:
        return self.call("getLatestBlockhash", [{"commitment": "confirmed"}])["value"]["blockhash"]

    def send(self, tx_b64: str, skip_preflight: bool) -> str:
        return self.call("sendTransaction", [tx_b64, {
            "encoding": "base64", "skipPreflight": skip_preflight, "maxRetries": 3,
            "preflightCommitment": "confirmed"}])

    def confirm(self, sig: str, timeout_s: float) -> None:
        deadline = time.time() + timeout_s
        while time.time() < deadline:
            st = (self.call("getSignatureStatuses", [[sig], {"searchTransactionHistory": False}])["value"] or [None])[0]
            if st:
                if st.get("err"):
                    raise ExecutionError(f"transação falhou on-chain: {st['err']}")
                if st.get("confirmationStatus") in ("confirmed", "finalized"):
                    return
            time.sleep(1.5)
        raise ExecutionError(f"transação {sig} não confirmada a tempo")


class LiveExecutor:
    mode = "live"

    def __init__(self, cfg: ExecutionConfig, secrets: Secrets, http: HttpClient, jupiter: Jupiter,
                 sol_usd: float = 60.0):
        self.cfg = cfg
        self.keypair = load_keypair(secrets.solana_private_key)
        self.pubkey = str(self.keypair.pubkey())
        self.rpc = SolanaRpc(http, secrets.solana_rpc_url)
        self.jupiter = jupiter
        self.sol_usd = sol_usd
        self._last_sig: str | None = None

    def cash_usd(self) -> float:
        return self.rpc.sol_balance(self.pubkey) / LAMPORTS_PER_SOL * self.sol_usd

    def _swap(self, input_mint: str, output_mint: str, amount: int, slippage_bps: int) -> str:
        quote = self.jupiter.quote(input_mint, output_mint, amount, slippage_bps)
        if quote is None:
            raise ExecutionError("Jupiter sem rota para o swap")
        tx = self.jupiter.swap_transaction(quote, self.pubkey, self.cfg.priority_fee_max_lamports,
                                           self.cfg.priority_level)
        sig = self.rpc.send(sign_versioned_tx(tx, self.keypair), self.cfg.skip_preflight)
        self._last_sig = sig
        log.info("Transação enviada: https://solscan.io/tx/%s", sig)
        self.rpc.confirm(sig, self.cfg.confirm_timeout_s)
        return sig

    def _swap_with_retries(self, input_mint: str, output_mint: str, amount_fn, done_fn, urgent: bool) -> str:
        """Tenta até 3 vezes, subindo o slippage. Antes de repetir confirma que a tentativa
        anterior não entrou mesmo assim (para nunca comprar/vender a dobrar)."""
        slippage = self.cfg.slippage_bps * (2 if urgent else 1)
        self._last_sig = None
        last: Exception | None = None
        for attempt in range(3):
            if attempt and done_fn():
                return self._last_sig or "desconhecida"
            try:
                return self._swap(input_mint, output_mint, amount_fn(), min(slippage, self.cfg.max_slippage_bps))
            except (ExecutionError, HttpError) as e:
                last = e
                log.warning("Swap falhou (tentativa %d): %s", attempt + 1, e)
                slippage = int(slippage * 1.5)
                time.sleep(2)
        if done_fn():
            return self._last_sig or "desconhecida"
        raise ExecutionError(f"swap falhou após 3 tentativas: {last}")

    def _wait_token_change(self, mint: str, before: int, timeout_s: float = 20) -> tuple[int, int]:
        deadline = time.time() + timeout_s
        bal, dec = self.rpc.token_balance(self.pubkey, mint)
        while bal == before and time.time() < deadline:
            time.sleep(1.5)
            bal, dec = self.rpc.token_balance(self.pubkey, mint)
        return bal, dec

    def buy(self, snap: PairSnapshot, usd: float) -> Fill:
        lamports = int(usd / self.sol_usd * LAMPORTS_PER_SOL)
        sol_before = self.rpc.sol_balance(self.pubkey)
        if lamports + 10_000_000 > sol_before:  # margem para taxas e rent da conta do token
            raise ExecutionError("saldo SOL insuficiente")
        tok_before, _ = self.rpc.token_balance(self.pubkey, snap.token)
        sig = self._swap_with_retries(
            SOL_MINT, snap.token, lambda: lamports,
            done_fn=lambda: self.rpc.token_balance(self.pubkey, snap.token)[0] > tok_before, urgent=False)
        tok_after, dec = self._wait_token_change(snap.token, tok_before)
        sol_after = self.rpc.sol_balance(self.pubkey)
        tokens = (tok_after - tok_before) / 10 ** dec
        if tokens <= 0:
            raise ExecutionError(f"compra confirmada mas sem tokens recebidos (tx {sig})")
        spent = (sol_before - sol_after) / LAMPORTS_PER_SOL * self.sol_usd  # inclui taxas e rent
        return Fill(tokens=tokens, usd=spent, price_usd=spent / tokens, fee_usd=max(0.0, spent - usd), tx=sig)

    def sell(self, pos: Position, fraction: float, snap: PairSnapshot, urgent: bool = False) -> Fill:
        sol_before = self.rpc.sol_balance(self.pubkey)
        bal, dec = self.rpc.token_balance(self.pubkey, pos.token)
        if bal <= 0:
            raise ExecutionError("sem tokens na carteira para vender")
        full = fraction >= 0.999
        target = bal if full else int(bal * fraction)

        def amount() -> int:
            return min(target, self.rpc.token_balance(self.pubkey, pos.token)[0])

        sig = self._swap_with_retries(
            pos.token, SOL_MINT, amount,
            done_fn=lambda: self.rpc.token_balance(self.pubkey, pos.token)[0] < bal, urgent=urgent)
        bal_after, _ = self._wait_token_change(pos.token, bal)
        if full and bal_after == 0:
            self.close_empty_accounts(pos.token)
        sol_after = self.rpc.sol_balance(self.pubkey)
        received = (sol_after - sol_before) / LAMPORTS_PER_SOL * self.sol_usd
        sold = (bal - bal_after) / 10 ** dec
        return Fill(tokens=sold if sold > 0 else pos.tokens * min(fraction, 1.0), usd=max(received, 0.0),
                    price_usd=received / sold if sold > 0 else 0.0, tx=sig)

    def close_empty_accounts(self, mint: str) -> None:
        """Fecha contas de token vazias para recuperar a renda (~0.002 SOL cada)."""
        try:
            from solders.hash import Hash
            from solders.instruction import AccountMeta, Instruction
            from solders.message import Message
            from solders.pubkey import Pubkey
            from solders.transaction import Transaction

            owner = self.keypair.pubkey()
            ixs = [
                Instruction(Pubkey.from_string(a.program), bytes([9]), [
                    AccountMeta(Pubkey.from_string(a.address), is_signer=False, is_writable=True),
                    AccountMeta(owner, is_signer=False, is_writable=True),
                    AccountMeta(owner, is_signer=True, is_writable=False),
                ])
                for a in self.rpc.token_accounts(self.pubkey, mint) if a.amount == 0
            ]
            if not ixs:
                return
            bh = Hash.from_string(self.rpc.latest_blockhash())
            tx = Transaction([self.keypair], Message.new_with_blockhash(ixs, owner, bh), bh)
            sig = self.rpc.send(base64.b64encode(bytes(tx)).decode(), self.cfg.skip_preflight)
            self.rpc.confirm(sig, self.cfg.confirm_timeout_s)
        except Exception as e:  # recuperar a renda é opcional
            log.info("Não foi possível fechar a conta do token: %s", e)
