"""Enquadramento automático das cenas nos Shorts.

No Short, o painel mostra só a faixa central da cena (cerca de x 243–1677 a
zoom 1). Aqui estima-se a largura do que está em cena (texto, números,
bonecos, adereços) e calcula-se, por cena, um afastamento extra da câmara
(fit.z <= 1) e um desvio horizontal (fit.dx) para que nada fique cortado.
"""

HALF_PANEL = 717  # meia largura visível do painel do Short, em unidades da cena, a zoom 1
MIN_Z = 0.72  # a este zoom vê-se a cena inteira na horizontal
MARGIN = 30

# meia largura aproximada (a escala s=1) dos adereços mais comuns
PROP_HALF = {
    'volcano': 460, 'ashplume': 300, 'lavabomb': 60,
    'polarbase': 380, 'southpole': 300, 'icecore': 360, 'icesheet': 760, 'greenhouse': 270, 'sauna': 190,
    'everest': 560, 'tent': 160, 'serac': 120, 'o2tank': 60, 'pot': 140, 'fossil': 200,
    'squid': 400, 'shrimp': 90, 'plasticbag': 90, 'gauge': 150, 'bathy': 170, 'vent': 200, 'telescope': 200, 'redcell': 80, 'bacteria': 150, 'mite': 170, 'alveoli': 260, 'heart': 210, 'platelet': 40, 'kidney': 190, 'liver': 300, 'streamer': 40, 'lichtenberg': 140, 'fulgurite': 60, 'tower': 130,
    'spacetoilet': 230, 'sleepbag': 100, 'treadmill': 180, 'tortilla': 110, 'bottle': 55, 'capsule': 120, 'flame': 50,
    'tub': 280, 'crater': 130, 'dome': 210, 'ball': 50, 'scale': 120, 'eye': 135, 'shirt': 110, 'frog': 150, 'penguin': 70, 'hourglass': 80, 'chart': 280, 'tree': 160, 'house': 180, 'car': 150, 'rocket': 80, 'phone': 90, 'calendar': 150, 'window': 150,
    'dog': 100, 'ant': 70, 'shoe': 250, 'whale': 350, 'fish': 80, 'angler': 220, 'jelly': 70, 'turtle': 120,
    'sub': 220, 'crowd': 250, 'tv': 150, 'desk': 200, 'bed': 220, 'flag': 60, 'owl': 60, 'deer': 120,
    'coral': 100, 'powerplant': 200, 'streetlight': 40, 'satellite': 120, 'laptop': 120, 'fridge': 100,
    'door': 80, 'trophy': 70, 'sign': 120, 'atm': 90, 'box': 90, 'money': 90, 'mug': 40, 'mark': 50,
    'thermo': 45, 'castle': 220, 'storm': 220, 'cloud': 160, 'bird': 50, 'dolphin': 140, 'plane': 160,
    'bulb': 60, 'brain': 120, 'battery': 90, 'hourglass': 70, 'wifi': 80, 'server': 90, 'podmic': 60,
    'ticket': 90, 'quake': 200, 'glass': 40, 'card': 70, 'letter': 70, 'papermap': 120, 'lamp': 60,
    'nightstand': 60, 'clock': 120, 'digital': 160, 'chair': 70, 'books': 80, 'shelf': 140, 'can': 50,
    'bolt': 60, 'trash': 60, 'leaf': 60, 'cube': 120, 'drop': 60, 'fire': 70, 'blanket': 200,
    'bee': 80, 'flower': 70, 'fruit': 75, 'dino': 340, 'station': 350,
}
# elementos de cenário que podem (e devem) sair das margens
DECOR = {'diamonds', 'wind', 'shade', 'confetti', 'stars', 'rain', 'sea', 'wave', 'road', 'skyline', 'zzz', 'burst', 'bubbles',
         'vines', 'tunnel', 'crack', 'axis', 'cable', 'frame', 'hill', 'arrow', 'grass', 'skyring', 'meteors', 'dust',
         'strata', 'warp', 'aurora', 'cabin', 'marinesnow', 'shock', 'fallen', 'villi', 'acid', 'capillary',
         'crevasse', 'prayerflags', 'snowfall', 'ridge', 'lavalake', 'pyroflow'}


def item_half(it):
    t = it.get('type')
    s = float(it.get('s', 1) or 1)
    if t in DECOR:
        return None
    if t == 'text':
        lines = str(it.get('text', '')).split('\n')
        n = max(len(l) for l in lines) if lines else 0
        f = 0.56 if it.get('font', 'title') == 'title' else 0.44
        return float(it.get('size', 60)) * f * n / 2 + (25 if it.get('box') or it.get('marker') else 0)
    if t == 'bignum':
        txt = f"{it.get('prefix', '')}{it.get('value', '')}{it.get('suffix', '')}"
        size = float(it.get('size', 230))
        label = str(it.get('label', ''))
        ls = float(it.get('labelSize', min(size * 0.3, 1500 / max(8, len(label) or 1))))
        w1 = size * 0.58 * len(txt) / 2
        w2 = ls * 0.62 * len(label) / 2  # Kalam em maiúsculas é largo
        return max(w1, w2)
    if t == 'guy':
        return 75 * s
    if t == 'bubble':
        n = max((len(l) for l in str(it.get('text', '')).split('\n')), default=0)
        return float(it.get('w', min(n, 26) * 14 + 70)) / 2
    if t in ('sun',):
        r = float(it.get('r', 90))
        return None if r > 300 else r * 1.65
    if t == 'blackhole':
        r = float(it.get('r', 110))
        return None if r > 300 else r * 2.4
    if t == 'whitecell':
        return float(it.get('r', 120)) * 1.15 * s
    if t == 'virus':
        return float(it.get('r', 60)) * 1.5 * s
    if t == 'neuron':
        return None
    if t == 'lightning':
        return None
    if t == 'eyeball':
        return None if it.get('rays') else float(it.get('r', 230)) * 1.1 * s
    if t == 'asteroid':
        r = float(it.get('r', 120))
        return None if r > 400 or it.get('entry') is not None else r * 1.2 * s
    if t == 'fireball':
        r = float(it.get('r', 400))
        return None if r > 300 else r * 1.25
    if t == 'tsunami':
        return None
    if t == 'depthchart':
        return float(it.get('w', 520)) / 2 + 280
    if t == 'cupola':
        r = float(it.get('r', 380))
        return None if r > 450 else r * s
    if t == 'blob':
        return float(it.get('r', 60)) * 1.1 * s
    if t == 'bone':
        return float(it.get('w', 420)) / 2 * s
    if t == 'earthcut':
        r = float(it.get('r', 300))
        return None if r > 450 else r * (2.1 if it.get('labels') else 1.08)
    if t == 'magfield':
        r = float(it.get('r', 200))
        return None if r > 200 else r * (1.6 + 0.75 * float(it.get('n', 4)))
    if t == 'galaxy':
        return float(it.get('r', 220)) * 1.1
    if t in ('fullmoon', 'planet', 'globe', 'moon', 'ringglobe', 'gasgiant', 'pluto'):
        r = float(it.get('r', 100))
        ringed = it.get('ring') or t == 'ringglobe' or (t == 'gasgiant' and it.get('kind') in ('saturn', 'uranus') and it.get('ring') is not False)
        return None if r > 300 else r * (2.2 if ringed else 1.15)
    if 'w' in it:
        try:
            return float(it['w']) * s / 2
        except (TypeError, ValueError):
            pass
    if t == 'tree':
        return 160 * float(it.get('size', 1) or 1)
    return PROP_HALF.get(t, 90) * s


def content_extent(sc):
    lo, hi = None, None
    for it in sc.get('items', []):
        h = item_half(it)
        if h is None or h > 750:
            continue
        xs = [it.get('x', 960)]
        ob = it.get('orbit')
        if isinstance(ob, dict):
            xs = [ob.get('cx', 960) - ob.get('rx', 400), ob.get('cx', 960) + ob.get('rx', 400)]
        tos = it.get('to') if isinstance(it.get('to'), list) else []  # no thermo, 'to' é o nível
        kys = it.get('keys') if isinstance(it.get('keys'), list) else []
        for k in tos + kys:
            if isinstance(k, dict) and 'x' in k:
                xs.append(k['x'])
        for x in xs:
            try:
                x = float(x)
            except (TypeError, ValueError):
                continue
            if x < 0 or x > 1920:  # sai de cena de propósito
                continue
            a, b = x - h, x + h
            lo = a if lo is None else min(lo, a)
            hi = b if hi is None else max(hi, b)
    return lo, hi


def short_fit(sc):
    lo, hi = content_extent(sc)
    if lo is None:
        return None
    c = sc.get('cam') or {}
    z0 = float(c.get('z0', 1))
    z1 = float(c.get('z1', c.get('z0', 1.04)))
    x0 = float(c.get('x0', 960))
    x1 = float(c.get('x1', c.get('x0', 960)))
    ends = [(z0, x0), (z1, x1)]
    A, B = lo - MARGIN, hi + MARGIN

    def feasible(f):
        dlo, dhi = -1e9, 1e9
        for z, fx in ends:
            hw = HALF_PANEL / (z * f)
            dlo = max(dlo, B - fx - hw)
            dhi = min(dhi, A - fx + hw)
        return (dlo, dhi) if dlo <= dhi else None

    def edge_range(f):
        elo, ehi = -1e9, 1e9
        for z, fx in ends:
            hw = HALF_PANEL / (z * f)
            elo = max(elo, -40 - fx + hw)
            ehi = min(ehi, 1960 - fx - hw)
        return elo, ehi

    f, r = 1.0, None
    while f >= MIN_Z - 1e-9:
        r = feasible(f)
        if r:
            break
        f = round(f - 0.01, 2)
    if r:
        lo_, hi_ = r
        elo, ehi = edge_range(f)
        if max(lo_, elo) <= min(hi_, ehi):  # cabe sem mostrar as bordas da cena
            lo_, hi_ = max(lo_, elo), min(hi_, ehi)
        dx = min(max(0.0, lo_), hi_)
    else:
        f = MIN_Z
        dx = (A + B) / 2 - (x0 + x1) / 2
    if f >= 0.995 and abs(dx) < 1:
        return None
    return {'z': round(f, 3), 'dx': round(dx, 1)}
