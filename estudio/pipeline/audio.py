"""Efeitos sonoros e música gerados por código (sem licenças de terceiros) + mistura final.

Tudo a 48 kHz. As funções de efeitos devolvem arrays mono float32 em [-1, 1].
"""
from __future__ import annotations

import math
import numpy as np
from scipy.signal import butter, lfilter, sosfilt

SR = 48000
rng0 = np.random.default_rng(1234)


def _t(d):
    return np.arange(int(d * SR)) / SR


def _norm(x, peak=0.9):
    m = np.max(np.abs(x)) + 1e-9
    return (x / m * peak).astype(np.float32)


def _bp(x, lo, hi, order=2):
    sos = butter(order, [lo, hi], btype='band', fs=SR, output='sos')
    return sosfilt(sos, x)


def _lp(x, f, order=2):
    sos = butter(order, f, btype='low', fs=SR, output='sos')
    return sosfilt(sos, x)


def _hp(x, f, order=2):
    sos = butter(order, f, btype='high', fs=SR, output='sos')
    return sosfilt(sos, x)


def _sweep(f0, f1, d, curve='exp'):
    t = _t(d)
    if curve == 'exp':
        f = f0 * (f1 / f0) ** (t / d)
    else:
        f = f0 + (f1 - f0) * t / d
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph)


def _noise(d, rng=None):
    r = rng or rng0
    return r.normal(0, 1, int(d * SR))


def _filtered_sweep_noise(d, f0, f1, q=0.6, rng=None):
    """Ruído com filtro passa-banda que varre de f0 a f1 (processado em blocos)."""
    x = _noise(d, rng)
    out = np.zeros_like(x)
    block = 512
    zi = None
    n_blocks = int(math.ceil(len(x) / block))
    for b in range(n_blocks):
        frac = b / max(1, n_blocks - 1)
        fc = f0 * (f1 / f0) ** frac
        lo = max(40, fc * (1 - q / 2))
        hi = min(SR / 2 - 100, fc * (1 + q / 2))
        bb, aa = butter(2, [lo, hi], btype='band', fs=SR)
        seg = x[b * block:(b + 1) * block]
        if zi is None or len(zi) != max(len(aa), len(bb)) - 1:
            zi = np.zeros(max(len(aa), len(bb)) - 1)
        y, zi = lfilter(bb, aa, seg, zi=zi)
        out[b * block:(b + 1) * block] = y
    return out


def env(n, a=0.005, d=0.1, s=0.0, r=0.05, hold=0.0):
    """Envelope ADSR com n amostras."""
    a_n, d_n, h_n, r_n = int(a * SR), int(d * SR), int(hold * SR), int(r * SR)
    e = np.concatenate([
        np.linspace(0, 1, max(1, a_n)),
        np.linspace(1, s, max(1, d_n)),
        np.full(max(0, h_n), s),
        np.linspace(s, 0, max(1, r_n)),
    ])
    if len(e) < n:
        e = np.concatenate([e, np.zeros(n - len(e))])
    return e[:n]


def expdec(d, tau):
    return np.exp(-_t(d) / tau)


# ---------------------------------------------------------------- efeitos
def sfx_pop():
    d = 0.12
    x = _sweep(950, 260, d) * expdec(d, 0.035)
    x[:200] += _noise(200 / SR)[:200] * 0.25 * np.linspace(1, 0, 200)
    return _norm(x, 0.8)


def sfx_whoosh(d=0.45, up=False):
    f0, f1 = (300, 3500) if up else (2600, 350)
    x = _filtered_sweep_noise(d, f0, f1, q=0.9)
    t = _t(d)
    e = np.sin(np.pi * t / d) ** 1.6
    return _norm(x * e, 0.7)


def sfx_swish():
    return sfx_whoosh(0.22, up=True)


def _bell(f, d=1.4, amp=1.0):
    t = _t(d)
    parts = [(1, 1.0, 0.9), (2.0, 0.35, 0.5), (2.76, 0.45, 0.4), (5.4, 0.2, 0.2), (8.93, 0.08, 0.12)]
    x = sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t / tau) for m, a, tau in parts)
    x *= np.minimum(1, t / 0.002)
    return x * amp


def sfx_ding():
    return _norm(_bell(1320, 1.5), 0.6)


def sfx_chime():
    notes = [1046.5, 1318.5, 1568.0, 2093.0]
    out = np.zeros(int(1.8 * SR))
    for i, f in enumerate(notes):
        b = _bell(f, 1.2, 0.8)
        o = int(i * 0.075 * SR)
        out[o:o + len(b)] += b[:len(out) - o]
    return _norm(out, 0.6)


def sfx_sparkle():
    r = np.random.default_rng(5)
    out = np.zeros(int(1.2 * SR))
    for i in range(7):
        f = r.uniform(2200, 4200)
        b = _bell(f, 0.5, r.uniform(0.4, 1))
        o = int(i * 0.06 * SR)
        out[o:o + len(b)] += b[:len(out) - o]
    return _norm(out, 0.45)


def sfx_boing():
    d = 0.7
    t = _t(d)
    f = 180 + 260 * t / d + 60 * np.sin(2 * np.pi * 14 * t) * np.exp(-t * 3)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = (np.sin(ph) + 0.3 * np.sin(2 * ph)) * expdec(d, 0.25)
    return _norm(x, 0.75)


def sfx_thud():
    d = 0.35
    x = _sweep(95, 42, d) * expdec(d, 0.09)
    x += _lp(_noise(d), 500) * expdec(d, 0.04) * 0.6
    return _norm(x, 0.95)


def sfx_tick():
    d = 0.04
    x = np.sin(2 * np.pi * 3200 * _t(d)) * expdec(d, 0.006) + _hp(_noise(d), 3000) * expdec(d, 0.003) * 0.5
    return _norm(x, 0.6)


def sfx_tock():
    d = 0.06
    x = np.sin(2 * np.pi * 1400 * _t(d)) * expdec(d, 0.01)
    return _norm(x, 0.6)


def sfx_clock(n=6, gap=0.5):
    out = np.zeros(int((n * gap + 0.2) * SR))
    for i in range(n):
        s = sfx_tick() if i % 2 == 0 else sfx_tock()
        o = int(i * gap * SR)
        out[o:o + len(s)] += s
    return _norm(out, 0.55)


def sfx_wrong():
    d = 0.28
    t = _t(d)
    a = np.sign(np.sin(2 * np.pi * 180 * t)) * 0.5 + np.sin(2 * np.pi * 180 * t) * 0.5
    b = np.sign(np.sin(2 * np.pi * 135 * t)) * 0.5 + np.sin(2 * np.pi * 135 * t) * 0.5
    x = np.concatenate([a * env(len(t), 0.005, 0.05, 0.8, 0.05), b * env(len(t), 0.005, 0.05, 0.8, 0.12)])
    return _norm(_lp(x, 2500), 0.55)


def sfx_alarm():
    beep = np.sign(np.sin(2 * np.pi * 2100 * _t(0.07))) * env(int(0.07 * SR), 0.002, 0.0, 1, 0.01, hold=0.05)
    gap = np.zeros(int(0.06 * SR))
    unit = np.concatenate([beep, gap, beep, gap, beep, gap, beep, np.zeros(int(0.3 * SR))])
    x = np.tile(unit, 3)
    return _norm(_lp(x, 6000), 0.45)


def sfx_snore():
    d = 3.0
    t = _t(d)
    n = _lp(np.cumsum(_noise(d)) * 0.02, 380)
    breath = np.clip(np.sin(2 * np.pi * t / 1.5), 0, 1) ** 2
    hum = np.sin(2 * np.pi * 70 * t + 2 * np.sin(2 * np.pi * 3 * t)) * 0.3
    return _norm((n + hum) * breath, 0.5)


def sfx_typing(d=1.6):
    r = np.random.default_rng(9)
    out = np.zeros(int(d * SR))
    tt = 0.0
    while tt < d - 0.05:
        c = _hp(_noise(0.02, r), 1500) * expdec(0.02, 0.004) * r.uniform(0.4, 1)
        o = int(tt * SR)
        out[o:o + len(c)] += c
        tt += r.uniform(0.06, 0.16)
    return _norm(out, 0.5)


def sfx_splash():
    d = 0.9
    x = _hp(_noise(d), 700) * expdec(d, 0.18)
    r = np.random.default_rng(3)
    for i in range(6):
        b = _sweep(r.uniform(300, 600), r.uniform(900, 1500), 0.05) * expdec(0.05, 0.02)
        o = int((0.15 + i * 0.09) * SR)
        x[o:o + len(b)] += b * 0.4
    return _norm(x, 0.6)


def sfx_bubble():
    out = np.zeros(int(0.5 * SR))
    for i in range(4):
        b = _sweep(350 + i * 80, 1000 + i * 150, 0.06) * expdec(0.06, 0.025)
        o = int(i * 0.1 * SR)
        out[o:o + len(b)] += b
    return _norm(out, 0.5)


def sfx_heartbeat():
    out = np.zeros(int(0.9 * SR))
    th = sfx_thud()
    for o in (0.0, 0.2):
        s = int(o * SR)
        out[s:s + len(th)] += th * (1 if o == 0 else 0.7)
    return _norm(out, 0.85)


def sfx_rumble():
    d = 1.6
    x = _lp(np.cumsum(_noise(d)) * 0.01, 160) * np.sin(np.pi * _t(d) / d)
    return _norm(x, 0.8)


def sfx_cash():
    out = np.zeros(int(1.2 * SR))
    tk = sfx_tick()
    out[:len(tk)] += tk
    b = _bell(2637, 1.0)
    o = int(0.08 * SR)
    out[o:o + len(b)] += b[:len(out) - o]
    return _norm(out, 0.6)


def sfx_zip():
    d = 0.14
    return _norm(_sweep(250, 2400, d) * env(int(d * SR), 0.005, 0.12, 0, 0.01), 0.45)


def sfx_magic():
    d = 1.2
    x = _filtered_sweep_noise(d, 800, 6000, q=0.5) * np.sin(np.pi * _t(d) / d) * 0.6
    sp = sfx_sparkle()
    x[:len(sp)] += sp[:len(x)]
    return _norm(x, 0.55)


def sfx_glitch():
    r = np.random.default_rng(11)
    out = np.zeros(int(0.5 * SR))
    for i in range(8):
        f = r.uniform(80, 900)
        dd = r.uniform(0.02, 0.06)
        b = np.sign(np.sin(2 * np.pi * f * _t(dd)))
        o = int(r.uniform(0, 0.42) * SR)
        out[o:o + len(b)] += b * r.uniform(0.3, 1)
    return _norm(_lp(out, 5000), 0.45)


def sfx_honk():
    d = 0.45
    t = _t(d)
    x = (np.sign(np.sin(2 * np.pi * 400 * t)) + np.sign(np.sin(2 * np.pi * 505 * t))) * env(len(t), 0.01, 0.05, 0.8, 0.08)
    return _norm(_lp(x, 3000), 0.45)


def sfx_chirp():
    out = np.zeros(int(0.6 * SR))
    for i in range(3):
        b = _sweep(2600, 4200, 0.05) * expdec(0.05, 0.02)
        o = int(i * 0.12 * SR)
        out[o:o + len(b)] += b
    return _norm(out, 0.4)


def sfx_scratch():
    d = 0.45
    t = _t(d)
    x = _filtered_sweep_noise(d, 600, 2200, q=0.4) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t))
    return _norm(x * np.sin(np.pi * t / d), 0.6)


def sfx_drumroll(d=1.4):
    r = np.random.default_rng(4)
    out = np.zeros(int((d + 0.4) * SR))
    tt = 0.0
    while tt < d:
        h = _bp(_noise(0.05, r), 180, 3500) * expdec(0.05, 0.015) * (0.4 + 0.6 * tt / d)
        o = int(tt * SR)
        out[o:o + len(h)] += h
        tt += 0.035
    c = _bp(_noise(0.4, r), 300, 6000) * expdec(0.4, 0.12)
    th = sfx_thud()[:len(c)]
    c[:len(th)] += th
    o = int(d * SR)
    out[o:o + len(c)] += c[:len(out) - o]
    return _norm(out, 0.7)


def sfx_snap():
    d = 0.12
    x = _bp(_noise(d), 1800, 6500, order=3) * expdec(d, 0.012)
    x[:int(0.004 * SR)] *= np.linspace(0, 1, int(0.004 * SR))
    return _norm(x, 0.9)


def sfx_freeze():
    d = 1.4
    t = _t(d)
    x = _sweep(2400, 180, d) * np.exp(-t / 0.5) * 0.5
    x += _filtered_sweep_noise(d, 5000, 400, q=0.5) * np.exp(-t / 0.4) * 0.6
    x += _sweep(90, 40, d) * np.exp(-t / 0.3) * 0.8
    return _norm(x, 0.8)


def sfx_unfreeze():
    return _norm(sfx_freeze()[::-1].copy(), 0.7)


def sfx_knock(n=3, gap=0.22):
    d = gap * n + 0.3
    out = np.zeros(int(SR * d))
    rng = np.random.default_rng(7)
    for i in range(n):
        dd = 0.18
        hit = _bp(_noise(dd, rng), 120, 900) * expdec(dd, 0.025)
        hit += np.sin(2 * np.pi * 165 * _t(dd)) * expdec(dd, 0.04) * 0.8
        hit += np.sin(2 * np.pi * 330 * _t(dd)) * expdec(dd, 0.02) * 0.3
        st = int(SR * i * gap)
        out[st:st + len(hit)] += hit * (1.0 if i < n - 1 else 1.1)
    return _norm(out, 0.95)


def sfx_bark():
    out = np.zeros(int(SR * 0.7))
    for j, st in enumerate((0.0, 0.28)):
        d = 0.16
        f = _sweep(520, 300, d)
        ph = 2 * np.pi * np.cumsum(f) / SR
        x = sum(np.sin(ph * h) / h for h in range(1, 7))
        x = x * env(len(x), a=0.004, d=0.06, s=0.4, r=0.06)
        x += _bp(_noise(d), 600, 2500) * expdec(d, 0.03) * 0.5
        x = _bp(x, 250, 3000)
        i0 = int(SR * st)
        out[i0:i0 + len(x)] += x * (1.0 if j == 0 else 0.85)
    return _norm(out, 0.9)


def sfx_think():
    # três notas suaves a subir, como um "hmm?"
    out = np.zeros(int(0.9 * SR))
    for i, f in enumerate([523.3, 587.3, 698.5]):
        d = 0.28
        t = _t(d)
        b = (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t)) * np.minimum(1, t / 0.01) * np.exp(-t / 0.09)
        o = int(i * 0.16 * SR)
        out[o:o + len(b)] += b[:len(out) - o]
    return _norm(out, 0.45)


def sfx_fire():
    # chama a acender: sopro grave com estalidos
    d = 1.1
    r = np.random.default_rng(11)
    t = _t(d)
    x = _bp(_noise(d, r), 150, 1400) * np.minimum(1, t / 0.12) * np.exp(-t / 0.6)
    for _ in range(14):
        o = int(r.uniform(0.05, d - 0.06) * SR)
        c = _hp(_noise(0.012, r), 2500) * np.exp(-_t(0.012) / 0.003)
        x[o:o + len(c)] += c * r.uniform(0.6, 1.4)
    return _norm(x, 0.7)


def sfx_cheer():
    # fanfarra curta "ta-da!"
    out = np.zeros(int(1.6 * SR))
    for i, f in enumerate([523.3, 659.3, 784.0, 1046.5]):
        b = _bell(f, 1.0, 0.7) + _bell(f * 1.5, 1.0, 0.2)
        o = int((0 if i < 1 else 0.12 + (i - 1) * 0.05) * SR)
        out[o:o + len(b)] += b[:len(out) - o]
    return _norm(out, 0.6)


SFX = {
    'snap': sfx_snap, 'freeze': sfx_freeze, 'unfreeze': sfx_unfreeze,
    'pop': sfx_pop, 'whoosh': sfx_whoosh, 'swish': sfx_swish, 'ding': sfx_ding, 'chime': sfx_chime,
    'sparkle': sfx_sparkle, 'boing': sfx_boing, 'thud': sfx_thud, 'tick': sfx_tick, 'tock': sfx_tock,
    'clock': sfx_clock, 'wrong': sfx_wrong, 'alarm': sfx_alarm, 'snore': sfx_snore, 'typing': sfx_typing,
    'splash': sfx_splash, 'bubble': sfx_bubble, 'heartbeat': sfx_heartbeat, 'rumble': sfx_rumble,
    'cash': sfx_cash, 'zip': sfx_zip, 'magic': sfx_magic, 'glitch': sfx_glitch, 'honk': sfx_honk,
    'chirp': sfx_chirp, 'scratch': sfx_scratch, 'drumroll': sfx_drumroll,
    'whooshup': lambda: sfx_whoosh(0.5, up=True),
    'knock': sfx_knock, 'bark': sfx_bark,
    'think': sfx_think, 'fire': sfx_fire, 'cheer': sfx_cheer,
}

_cache: dict[str, np.ndarray] = {}


def get_sfx(name: str) -> np.ndarray:
    if name not in _cache:
        if name not in SFX:
            raise KeyError(f'efeito sonoro desconhecido: {name} (há: {", ".join(sorted(SFX))})')
        _cache[name] = SFX[name]()
    return _cache[name]


# ---------------------------------------------------------------- música
NOTE = {n: i for i, n in enumerate(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'])}


def midi_f(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def chord_notes(root_midi, quality):
    iv = {'maj': [0, 4, 7], 'min': [0, 3, 7], 'sus': [0, 5, 7], 'maj7': [0, 4, 7, 11], 'min7': [0, 3, 7, 10], 'dom7': [0, 4, 7, 10]}[quality]
    return [root_midi + i for i in iv]


def ks_pluck(f, d, bright=0.5, decay=0.996, rng=None):
    r = rng or rng0
    n = int(d * SR)
    N = max(2, int(SR / f))
    y = np.zeros(n + N)
    burst = r.uniform(-1, 1, N)
    burst = _lp(burst, 1500 + bright * 6000)
    y[:N] = burst
    for start in range(N, n + N, N):
        end = min(start + N, n + N)
        a = y[start - N:end - N]
        b = y[start - N + 1:end - N + 1]
        if len(b) < len(a):
            b = np.concatenate([b, np.zeros(len(a) - len(b))])
        y[start:end] = 0.5 * (a + b) * decay
    out = y[:n]
    out *= np.minimum(1, _t(d) / 0.002) * env(n, 0.001, d * 0.8, 0.0, d * 0.2)
    return out


def epiano(f, d, rng=None):
    t = _t(d)
    x = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.4) + 0.1 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t / 0.2)
    x *= np.exp(-t / (d * 0.6)) * (1 + 0.15 * np.sin(2 * np.pi * 4.5 * t))
    return x * np.minimum(1, t / 0.006)


def bass(f, d):
    t = _t(d)
    x = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t)
    x = np.tanh(1.5 * x) * env(len(t), 0.008, d * 0.5, 0.5, 0.06)
    return x


def kick():
    d = 0.3
    return _sweep(130, 45, d) * expdec(d, 0.08)


def clap(rng=None):
    d = 0.18
    return _bp(_noise(d, rng), 900, 5000) * expdec(d, 0.04)


def hat(rng=None, open_=False):
    d = 0.12 if open_ else 0.05
    return _hp(_noise(d, rng), 7000) * expdec(d, 0.04 if open_ else 0.012)


def shaker(rng=None):
    d = 0.08
    return _bp(_noise(d, rng), 4000, 11000) * np.sin(np.pi * _t(d) / d) ** 2


MOODS = {
    'curious': dict(bpm=104, key='F', prog=[(0, 'maj'), (9, 'min'), (5, 'maj'), (7, 'maj')], inst='pluck', drums='light', mel=True),
    'chill': dict(bpm=84, key='D', prog=[(0, 'maj7'), (4, 'min7'), (9, 'min7'), (5, 'maj7')], inst='epiano', drums='lofi', mel=True),
    'tense': dict(bpm=92, key='A', prog=[(0, 'min'), (8, 'maj'), (3, 'maj'), (10, 'maj')], inst='pulse', drums='tick', mel=False, minor=True),
    'upbeat': dict(bpm=116, key='G', prog=[(0, 'maj'), (7, 'maj'), (9, 'min'), (5, 'maj')], inst='pluck', drums='full', mel=True),
    'wonder': dict(bpm=90, key='C', prog=[(0, 'maj'), (7, 'sus'), (9, 'min'), (5, 'maj')], inst='epiano', drums='light', mel=True),
    'lonely': dict(bpm=76, key='E', prog=[(0, 'min'), (8, 'maj'), (3, 'maj'), (10, 'maj')], inst='epiano', drums='lofi', mel=True, minor=True),
    'space': dict(bpm=80, key='D', prog=[(0, 'maj7'), (5, 'maj7'), (9, 'min7'), (7, 'sus')], inst='epiano', drums='light', mel=True),
    'quirky': dict(bpm=110, key='C', prog=[(0, 'maj'), (5, 'maj'), (7, 'dom7'), (0, 'maj')], inst='pluck', drums='full', mel=True),
}


def _place(buf, x, at, gain=1.0, pan=0.0):
    o = int(at * SR)
    if o >= buf.shape[0]:
        return
    n = min(len(x), buf.shape[0] - o)
    l = math.cos((pan + 1) * math.pi / 4)
    r = math.sin((pan + 1) * math.pi / 4)
    buf[o:o + n, 0] += x[:n] * gain * l
    buf[o:o + n, 1] += x[:n] * gain * r


def make_section(mood: str, seed: int, bars=8, melody=True):
    m = MOODS[mood]
    rng = np.random.default_rng(seed)
    beat = 60 / m['bpm']
    bar = beat * 4
    L = bars * bar
    buf = np.zeros((int((L + 3) * SR), 2))
    root = 60 + NOTE[m['key']] - 12  # C4-ish
    scale = [0, 2, 3, 5, 7, 8, 10] if m.get('minor') else [0, 2, 4, 5, 7, 9, 11]
    for b in range(bars):
        deg, q = m['prog'][b % len(m['prog'])]
        notes = chord_notes(root + deg, q)
        t0 = b * bar
        # acompanhamento
        if m['inst'] == 'pluck':
            pattern = [0, 1, 2, 1, 3 if len(notes) > 3 else 2, 1, 2, 1]
            for i, p in enumerate(pattern):
                nn = notes[p % len(notes)] + (12 if p >= 2 else 0)
                _place(buf, ks_pluck(midi_f(nn), beat * 1.6, 0.4, 0.995, rng), t0 + i * beat / 2, 0.22, pan=(-0.25 if i % 2 else 0.25))
        elif m['inst'] == 'epiano':
            for i in (0, 2.5):
                for nn in notes:
                    _place(buf, epiano(midi_f(nn + 12), beat * 2.4), t0 + i * beat + rng.uniform(0, 0.012), 0.11, pan=rng.uniform(-0.3, 0.3))
        elif m['inst'] == 'pulse':
            for i in range(8):
                nn = notes[0] + (12 if i % 4 == 3 else 0)
                x = np.sign(np.sin(2 * np.pi * midi_f(nn) * _t(beat / 2))) * env(int(beat / 2 * SR), 0.005, beat / 3, 0.2, 0.03)
                _place(buf, _lp(x, 1200), t0 + i * beat / 2, 0.07)
            for nn in notes:
                _place(buf, epiano(midi_f(nn + 12), bar), t0, 0.06)
        # baixo
        _place(buf, bass(midi_f(notes[0] - 12), beat * 1.8), t0, 0.32)
        _place(buf, bass(midi_f(notes[0] - 12 + (7 if b % 2 else 0)), beat * 1.4), t0 + beat * 2.5, 0.26)
        # bateria
        dr = m['drums']
        for i in range(8):
            tt = t0 + i * beat / 2
            if dr in ('full', 'lofi', 'light') and i in (0, 4):
                _place(buf, kick(), tt, 0.5 if dr != 'light' else 0.35)
            if dr in ('full', 'lofi') and i in (2, 6):
                _place(buf, clap(rng), tt + (0.02 if dr == 'lofi' else 0), 0.18)
            if dr == 'light' and i in (2, 6):
                _place(buf, shaker(rng), tt, 0.12)
            if dr in ('full', 'light', 'lofi'):
                sw = 0.06 if (dr == 'lofi' and i % 2) else 0
                _place(buf, hat(rng), tt + sw, 0.06 if i % 2 else 0.09, pan=0.3)
            if dr == 'tick':
                _place(buf, hat(rng), tt, 0.07, pan=-0.2)
                if i in (0, 4):
                    _place(buf, kick(), tt, 0.3)
        # melodia (glockenspiel) — notas do acorde e da escala, ritmo esparso
        if melody and m['mel']:
            slots = [0, 1.5, 2, 3, 3.5]
            for s in slots:
                if rng.random() < 0.55:
                    pool = notes + [root + deg + scale[(i) % 7] for i in (1, 3)]
                    nn = int(rng.choice(pool)) + 24
                    _place(buf, _bell(midi_f(nn), 1.0, 1.0), t0 + s * beat, 0.07, pan=rng.uniform(-0.4, 0.4))
    # dobra a cauda para o início (loop sem emenda)
    n = int(L * SR)
    tail = buf[n:]
    buf = buf[:n].copy()
    buf[:len(tail)] += tail
    return buf


def make_music(duration: float, mood='curious', seed=1, fade_out=3.0):
    A = make_section(mood, seed, melody=True)
    B = make_section(mood, seed + 101, melody=False)
    C = make_section(mood, seed + 202, melody=True)
    order = [A, A, B, C, A, B, C, C]
    parts = []
    total = 0
    i = 0
    while total < duration * SR + SR:
        sec = order[i % len(order)]
        parts.append(sec)
        total += len(sec)
        i += 1
    out = np.concatenate(parts)[: int(duration * SR)]
    # entrada suave e saída
    fi = int(0.8 * SR)
    out[:fi] *= np.linspace(0, 1, fi)[:, None]
    fo = int(fade_out * SR)
    out[-fo:] *= np.linspace(1, 0, fo)[:, None]
    m = np.max(np.abs(out)) + 1e-9
    return (out / m * 0.8).astype(np.float32)


# ---------------------------------------------------------------- mistura
def onepole_smooth(x, attack, release):
    y = np.zeros_like(x)
    a_a = math.exp(-1 / (attack * SR))
    a_r = math.exp(-1 / (release * SR))
    prev = 0.0
    # processa a 1 kHz para ser rápido e depois interpola
    step = SR // 1000
    xs = x[::step]
    ys = np.zeros_like(xs)
    a_a = math.exp(-1 / (attack * 1000))
    a_r = math.exp(-1 / (release * 1000))
    for i, v in enumerate(xs):
        a = a_a if v > prev else a_r
        prev = a * prev + (1 - a) * v
        ys[i] = prev
    y = np.interp(np.arange(len(x)), np.arange(len(xs)) * step, ys)
    return y


def soft_limit(x, thr=0.85):
    y = x.copy()
    over = np.abs(y) > thr
    s = np.sign(y[over])
    a = np.abs(y[over])
    y[over] = s * (thr + (1 - thr) * np.tanh((a - thr) / (1 - thr)))
    return y * 0.98


def loudnorm(x, target=-14.0):
    import pyloudnorm as pyln

    meter = pyln.Meter(SR)
    L = meter.integrated_loudness(x)
    g = 10 ** ((target - L) / 20)
    y = soft_limit(x * g)
    return y, L
