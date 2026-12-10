"""Testes do modo live SEM rede: carteira e RPC falsos para validar contabilidade e proteções."""
import base64
import json

import pytest

solders = pytest.importorskip("solders")
from solders.hash import Hash  # noqa: E402
from solders.keypair import Keypair  # noqa: E402
from solders.message import MessageV0  # noqa: E402
from solders.transaction import Transaction, VersionedTransaction  # noqa: E402

from memebot.config import ExecutionConfig, Secrets  # noqa: E402
from memebot.sources.http import HttpClient  # noqa: E402
from memebot.trading.live import LiveExecutor, TokenAccount, load_keypair, sign_versioned_tx  # noqa: E402
from memebot.trading.paper import ExecutionError  # noqa: E402

from .conftest import make_snap  # noqa: E402

MINT = "TOKEN1"
LAMPORTS = 1_000_000_000


def unsigned_tx(kp: Keypair) -> str:
    msg = MessageV0.try_compile(kp.pubkey(), [], [], Hash.default())
    tx = VersionedTransaction(msg, [kp])
    return base64.b64encode(bytes(tx)).decode()


class FakeRpc:
    """Carteira simulada: os swaps alteram saldos quando a transação é 'enviada'."""

    def __init__(self, sol: int):
        self.sol = sol
        self.tokens = 0
        self.pending = None  # (delta_sol, delta_tokens) do swap em curso
        self.sent = []
        self.fail_confirm = 0

    def sol_balance(self, pubkey):
        return self.sol

    def token_balance(self, owner, mint):
        return self.tokens, 6

    def token_accounts(self, owner, mint):
        return [TokenAccount("11111111111111111111111111111112", "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA",
                             self.tokens, 6)]

    def latest_blockhash(self):
        return str(Hash.default())

    def send(self, tx_b64, skip):
        self.sent.append(tx_b64)
        if self.pending:
            ds, dt = self.pending
            self.sol += ds
            self.tokens += dt
            self.pending = None
        return f"sig{len(self.sent)}"

    def confirm(self, sig, timeout):
        if self.fail_confirm:
            self.fail_confirm -= 1
            raise ExecutionError("timeout")


class FakeJupiter:
    def __init__(self, rpc: FakeRpc, kp: Keypair):
        self.rpc, self.kp = rpc, kp
        self.swaps = 0

    def quote(self, i, o, amount, slip):
        self.last = (i, o, amount)
        return {"outAmount": "1"}

    def swap_transaction(self, quote, user, prio, level="veryHigh"):
        i, o, amount = self.last
        if i.startswith("So111"):  # compra: gasta SOL (+taxa), recebe tokens
            self.rpc.pending = (-(amount + 5_000 + 2_039_280), 1_000 * 10**6)
        else:  # venda: entrega tokens, recebe SOL
            self.rpc.pending = (int(amount / 10**6 * 0.06 * LAMPORTS / 1_000), -amount)
        self.swaps += 1
        return unsigned_tx(self.kp)


def make_executor(sol=0.5):
    kp = Keypair()
    ex = LiveExecutor(ExecutionConfig(), Secrets(solana_private_key=str(kp)), HttpClient(), None, sol_usd=60.0)
    rpc = FakeRpc(int(sol * LAMPORTS))
    ex.rpc = rpc
    ex.jupiter = FakeJupiter(rpc, kp)
    return ex, rpc


def test_key_formats():
    kp = Keypair()
    assert load_keypair(str(kp)).pubkey() == kp.pubkey()
    assert load_keypair(json.dumps(list(bytes(kp)))).pubkey() == kp.pubkey()
    with pytest.raises(ExecutionError):
        load_keypair("")


def test_sign_versioned_tx():
    kp = Keypair()
    signed = VersionedTransaction.from_bytes(base64.b64decode(sign_versioned_tx(unsigned_tx(kp), kp)))
    assert signed.verify_with_results() == [True]


def test_live_buy_and_sell_accounting(monkeypatch):
    monkeypatch.setattr("time.sleep", lambda s: None)
    ex, rpc = make_executor()
    fill = ex.buy(make_snap(token=MINT), 3.0)  # 3$ = 0.05 SOL
    assert fill.tokens == 1_000
    assert fill.usd == pytest.approx((0.05 * LAMPORTS + 5_000 + 2_039_280) / LAMPORTS * 60)  # custo real com rent
    from memebot.models import Position
    pos = Position(token=MINT, symbol="T", pair_address="P", opened_at=0, entry_price_usd=fill.price_usd,
                   tokens=fill.tokens, tokens_bought=fill.tokens, cost_usd=fill.usd, entry_liquidity_usd=1,
                   peak_price_usd=1)
    half = ex.sell(pos, 0.5, make_snap(token=MINT))
    assert half.tokens == 500 and rpc.tokens == 500 * 10**6 and half.usd > 0
    rest = ex.sell(pos, 1.0, make_snap(token=MINT))
    assert rest.tokens == 500 and rpc.tokens == 0
    # a venda total fecha a conta do token vazia (recupera a renda): swap + close
    closing = Transaction.from_bytes(base64.b64decode(rpc.sent[-1]))
    assert bytes(closing.message.instructions[0].data) == bytes([9])


def test_no_double_buy_when_confirmation_times_out(monkeypatch):
    monkeypatch.setattr("time.sleep", lambda s: None)
    ex, rpc = make_executor()
    rpc.fail_confirm = 1  # a transação entra mas a confirmação falha
    fill = ex.buy(make_snap(token=MINT), 3.0)
    assert ex.jupiter.swaps == 1  # não repetiu a compra
    assert fill.tokens == 1_000


def test_insufficient_sol():
    ex, _ = make_executor(sol=0.01)
    with pytest.raises(ExecutionError, match="insuficiente"):
        ex.buy(make_snap(token=MINT), 3.0)
