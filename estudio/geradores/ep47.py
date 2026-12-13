import json
G = lambda x, pose, face, keys=None, **kw: {'type': 'guy', 'x': x, 'y': kw.pop('y', 900), 'pose': pose, 'face': face, **({'keys': keys} if keys else {}), **kw}
K = lambda at, pose, face, **kw: {'at': at, 'pose': pose, 'face': face, **kw}
T = lambda text, x, y, size, at, **kw: {'type': 'text', 'text': text, 'font': 'title', 'size': size, 'color': kw.pop('color', '#ffffff'), 'outline': '#1f1d1a', 'x': x, 'y': y, 'in': at, **kw}
S = lambda at, name, vol=0.4: {'at': at, 'name': name, 'vol': vol}
QK = lambda at, dur=2.5, amt=16: {'at': at, 'dur': dur, 'amt': amt}
Y = '#ffd54a'; RED = '#e53935'; OR = '#ff7043'; GREEN = '#9ccc65'; BLUE = '#4fc3f7'; PURPLE = '#ce93d8'; ICE = '#81d4fa'
SNOW = {'bg': 'snow', 'ground': 900}
PAPER = {'bg': 'paper', 'ground': 900}
BLUEBG = {'bg': 'blue'}
SKY = {'bg': 'sky', 'ground': 900}
NIGHT = {'bg': 'snownight', 'ground': 900}
SPACE = {'bg': 'space'}

# encosta: sobe da esquerda para a direita; y da linha da encosta em x
RX, RY, RW, RH = 960, 560, 2200, 700
def sy(x): return RY + (RX - x) * RH / RW
RIDGE = {'type': 'ridge', 'x': RX, 'y': RY, 'w': RW, 'h': RH, 'in': 0}
ANG = -17

def skier(x0, face='happy', keys=None, path=None, **kw):
    """Boneco de esquis na encosta. path = [(at, x), ...] para descer a encosta."""
    to = [{'at': at, 'x': x, 'y': sy(x)} for at, x in (path or [])]
    g = G(x0, 'stand', face, keys, y=sy(x0), dir=-1, acc=['goggles'], **({'to': to} if to else {}), **kw)
    sk = {'type': 'skis', 'x': x0, 'y': sy(x0), 'angle': ANG, 'in': kw.get('in', 0), **({'to': to} if to else {})}
    return [g, sk]

def pit(x, w, inside, at=0):
    b = {'type': 'quicksand', 'kind': 'snow', 'x': x, 'y': 900, 'w': w, 'ripples': False, 'in': at}
    return [b, *inside, {**b, 'front': True}]

def buried(x, at=0, deep=True, **kw):
    """Boneco enterrado: deep=True só se veem as mãos; deep=False fica a cabeça de fora."""
    return G(x, 'cheer', 'scared', y=1270 if deep else 1180, **({'in': at} if at else {}), **kw)

scenes = [
 # ---------- GANCHO ----------
 {'id': 'a01', **SNOW, 'say': "You're skiing down a perfect, untouched slope. Fresh powder, blue sky, total silence. Then you hear a deep, hollow whumpf. A crack shoots across the snow above you, and the whole mountainside starts to slide. What if you got caught in an avalanche?",
  'cam': {'z0': 1.1, 'z1': 1.0, 'shake': [QK('@whumpf', 0.6, 10), QK('@slide', 4.0, 14)]},
  'sfx': [S('@powder', 'swish', 0.35), S('@silence', 'chime', 0.3), S('@whumpf', 'thud', 0.55), S('@crack', 'snap', 0.55), S('@slide', 'rumble', 0.55), S('@avalanche', 'drumroll', 0.4)],
  'items': [RIDGE,
    *skier(1350, 'happy', [K('@whumpf', 'shock', 'shock'), K('@slide', 'scared', 'scared')], path=[(0, 1350), ('@whumpf', 980), ('@slide', 900), ('@avalanche', 520)]),
    {'type': 'crack', 'x': 1500, 'y': sy(1500) - 40, 'w': 600, 'in': '@crack'},
    {'type': 'avalanche', 'x': 1900, 'y': sy(1900) + 40, 'dir': -1, 'in': '@slide', 'to': [{'at': '@slide', 'x': 1900, 'y': sy(1900) + 40}, {'at': '@avalanche+1', 'x': 1250, 'y': sy(1250) + 40}]},
    T('WHAT IF YOU GOT CAUGHT\nIN AN AVALANCHE?', 760, 200, 84, '@avalanche', color=OR)]},
 {'id': 'a02', **BLUEBG, 'say': "In this video, we'll find out what makes a mountain of snow suddenly let go, how fast an avalanche can move, why being buried is so dangerous, the clever gadgets that save lives, the dogs that sniff people out, and exactly what you should do if the snow starts moving.",
  'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@suddenly', 'snap', 0.4), S('@fast', 'whoosh', 0.45), S('@buried', 'thud', 0.4), S('@gadgets', 'ding', 0.4), S('@dogs', 'bark', 0.45), S('@exactly', 'drumroll', 0.4)],
  'items': [G(450, 'present', 'excited'),
    T('WHY SNOW LETS GO', 1300, 250, 80, '@suddenly', color=Y, out='@fast'),
    {'type': 'snowlayers', 'x': 1300, 'y': 420, 'w': 640, 'h': 280, 'tilt': -12, 'slide': 0.8, 'in': '@suddenly', 'out': '@fast'},
    T('HOW FAST?', 1300, 250, 110, '@fast', color=OR, out='@buried'),
    {'type': 'avalanche', 'x': 1150, 'y': 860, 'dir': -1, 'size': 0.6, 'in': '@fast', 'out': '@buried'},
    T('BURIED!', 1300, 250, 120, '@buried', color=RED, out='@gadgets'),
    T('LIFE-SAVING GADGETS', 1300, 250, 72, '@gadgets', color=GREEN, out='@dogs'),
    {'type': 'beacon', 'x': 1300, 'y': 600, 'text': '3 m', 'in': '@gadgets', 'out': '@dogs'},
    T('RESCUE DOGS', 1300, 250, 96, '@dogs', color=Y, out='@exactly'),
    {'type': 'dog', 'x': 1300, 'y': 860, 'happy': True, 'in': '@dogs', 'out': '@exactly'},
    T('WHAT TO DO', 1300, 250, 110, '@exactly', color=Y)]},
 # ---------- O QUE É ----------
 {'id': 'a03', **PAPER, 'say': "An avalanche is simply a huge mass of snow sliding down a slope. Small ones, called sluffs, happen all the time and are mostly harmless. The big killers are slab avalanches, where a whole sheet of snow, sometimes hundreds of meters wide, breaks free at once and slides as one piece.",
  'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@mass', 'rumble', 0.35), S('@sluffs', 'swish', 0.35), S('@harmless', 'pop', 0.35), S('@slab', 'thud', 0.45), S('@breaks', 'snap', 0.5), S('@piece', 'rumble', 0.45)],
  'items': [{'type': 'snowlayers', 'x': 1050, 'y': 420, 'w': 1100, 'h': 420, 'tilt': -14, 'weak': 2, 'slide': -1, 'in': 0, 'out': '@breaks', 'exit': 'none'},
    {'type': 'snowlayers', 'x': 1050, 'y': 420, 'w': 1100, 'h': 420, 'tilt': -14, 'weak': 2, 'slide': 0, 'in': '@breaks', 'enter': 'none'},
    T('SLUFFS: SMALL', 960, 180, 86, '@sluffs', color=GREEN, out='@slab'),
    T('SLAB AVALANCHE', 960, 180, 96, '@slab', color=RED, out='@hundreds'),
    T('100s OF METERS WIDE', 960, 180, 86, '@hundreds', color=OR)]},
 {'id': 'a04', **PAPER, 'say': "Snow falls in layers, storm after storm, all winter long. Some layers are strong and sticky. But others are weak, like a layer of tiny ice beads, or fragile, sugary crystals. When a heavy slab of new snow sits on top of a weak layer, it's like a stack of books resting on marbles.",
  'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@layers', 'pop', 0.35), S('@strong', 'knock', 0.4), S('@weak', 'wrong', 0.45), S('@beads', 'sparkle', 0.35), S('@heavy', 'thud', 0.4), S('@marbles', 'boing', 0.45)],
  'items': [{'type': 'snowlayers', 'x': 760, 'y': 400, 'w': 900, 'h': 420, 'tilt': 0, 'weak': 2, 'in': 0},
    T('STRONG', 1500, 330, 80, '@strong', color=GREEN),
    {'type': 'arrow', 'x': 1330, 'y': 330, 'x2': -100, 'y2': 110, 'color': GREEN, 'in': '@strong'},
    T('WEAK LAYER!', 1520, 620, 84, '@weak', color=RED),
    {'type': 'arrow', 'x': 1320, 'y': 620, 'x2': -90, 'y2': -10, 'color': RED, 'in': '@weak'},
    T('BOOKS ON MARBLES', 960, 160, 90, '@marbles', color=Y)]},
 {'id': 'a05', **SNOW, 'say': "All it takes is a trigger. Sometimes it's a fresh storm, strong wind, or a sudden warm spell. But most of the time, it's people. In around nine out of ten avalanche accidents, the victim, or someone in their group, triggered the slide themselves. Usually a skier, snowboarder, or snowmobiler.",
  'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@trigger', 'drumroll', 0.4), S('@storm', 'whoosh', 0.35), S('@warm', 'sparkle', 0.35), S('@people', 'ding', 0.45), S('@nine', 'thud', 0.45), S('@skier', 'swish', 0.35)],
  'items': [RIDGE,
    {'type': 'snowfall', 'x': 960, 'y': 540, 'n': 50, 'in': '@storm', 'out': '@people'},
    {'type': 'sun', 'x': 1700, 'y': 160, 'r': 90, 'in': '@warm', 'out': '@people'},
    *skier(1100, 'happy', [K('@nine', 'shock', 'worried')]),
    T('A TRIGGER', 600, 220, 100, '@trigger', color=Y, out='@people'),
    T('MOSTLY... PEOPLE', 600, 220, 90, '@people', color=OR, out='@nine'),
    T('~9 IN 10', 600, 230, 130, '@nine', color=RED)]},
 {'id': 'a06', **SNOW, 'say': "And the most dangerous slopes aren't the steepest cliffs. Snow can't pile up much on those. The sweet spot for avalanches is between about thirty and forty-five degrees, the same angle that makes for great skiing. That's exactly why so many skiers get caught.",
  'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@steepest', 'pop', 0.35), S('@pile', 'swish', 0.35), S('@sweet', 'ding', 0.45), S('@thirty', 'drumroll', 0.4), S('@skiing', 'swish', 0.35), S('@caught', 'wrong', 0.4)],
  'items': [{'type': 'ridge', 'x': 380, 'y': 840, 'w': 480, 'h': 120, 'in': 0},
    {'type': 'ridge', 'x': 960, 'y': 710, 'w': 480, 'h': 380, 'in': 0},
    {'type': 'ridge', 'x': 1540, 'y': 520, 'w': 480, 'h': 760, 'in': 0},
    T('TOO GENTLE', 380, 300, 60, '@pile', color=GREEN),
    T('TOO STEEP', 1460, 200, 60, '@steepest', color=BLUE),
    T('30°–45°\nDANGER ZONE', 960, 280, 76, '@sweet', color=RED),
    {'type': 'mark', 'kind': 'star', 'x': 960, 'y': 640, 'in': '@sweet'}]},
 # ---------- VELOCIDADE ----------
 {'id': 'a07', **SNOW, 'say': "Once a slab breaks, it speeds up incredibly fast. Within about five seconds, it can be racing downhill at around a hundred and thirty kilometers per hour. Big powder avalanches, which throw up giant clouds of snow, can reach speeds of over three hundred. You can't outrun that.",
  'cam': {'z0': 1.0, 'z1': 1.06, 'shake': [QK('@racing', 4.0, 10)]},
  'sfx': [S('@breaks', 'snap', 0.45), S('@five', 'tick', 0.4), S('@racing', 'whoosh', 0.5), S('@powder', 'rumble', 0.5), S('@outrun', 'wrong', 0.45)],
  'items': [{'type': 'avalanche', 'x': 2300, 'y': 900, 'dir': -1, 'size': 0.9, 'in': '@breaks', 'to': [{'at': '@breaks', 'x': 2300}, {'at': '@outrun', 'x': 1350}]},
    G(1100, 'stand', 'neutral', [K('@racing', 'run', 'scared')], dir=-1, to=[{'at': '@racing', 'x': 1100}, {'at': '@outrun+1', 'x': 500}]),
    {'type': 'bignum', 'x': 560, 'y': 260, 'prefix': '~', 'value': 130, 'suffix': ' km/h', 'size': 120, 'color': Y, 'label': 'IN ~5 SECONDS', 'in': '@racing', 'out': '@powder'},
    {'type': 'bignum', 'x': 560, 'y': 260, 'value': 300, 'suffix': '+ km/h', 'size': 120, 'color': RED, 'label': 'POWDER AVALANCHES', 'in': '@powder', 'out': '@outrun'},
    T("YOU CAN'T OUTRUN IT", 760, 240, 86, '@outrun', color=RED)]},
 {'id': 'a08', **SNOW, 'say': "And it's not just the snow. The biggest avalanches push a wall of air ahead of them, a blast strong enough to snap trees and flatten buildings, sometimes before the snow even arrives. That's why avalanche paths often look like giant stripes cut through the forest.",
  'cam': {'z0': 1.0, 'z1': 1.05, 'shake': [QK('@blast', 2.5, 14)]},
  'sfx': [S('@wall', 'whoosh', 0.45), S('@blast', 'whoosh', 0.55), S('@snap', 'snap', 0.5), S('@flatten', 'thud', 0.5), S('@stripes', 'swish', 0.35)],
  'items': [*[{'type': 'pine', 'x': x, 'y': 900, 'snow': True, 'in': 0, 'to': [{'at': '@snap', 'rot': 0}, {'at': '@snap+0.4', 'rot': -78}]} for x in (420, 640, 860)],
    {'type': 'house', 'x': 1150, 'y': 900, 'in': 0, 'out': '@flatten', 'exit': 'none'},
    {'type': 'rubble', 'x': 1150, 'y': 900, 'w': 360, 'in': '@flatten', 'enter': 'none'},
    {'type': 'wind', 'x': 1000, 'y': 600, 'w': 1400, 'h': 500, 'in': '@wall', 'out': '@stripes'},
    {'type': 'avalanche', 'x': 2300, 'y': 900, 'dir': -1, 'in': '@flatten', 'to': [{'at': '@flatten', 'x': 2300}, {'at': '@stripes+2', 'x': 1700}]},
    T('AIR BLAST!', 960, 200, 120, '@blast', color=RED, out='@stripes'),
    T('PATHS CUT THROUGH FORESTS', 960, 200, 72, '@stripes', color=Y)]},
 # ---------- APANHADO ----------
 {'id': 'a09', **SNOW, 'say': "If you're caught, it's like being inside a giant washing machine full of snow and ice. You're tumbled over and over, with no idea which way is up. Snow forces its way into your mouth and nose. And it's usually all over in less than a minute.",
  'cam': {'z0': 1.05, 'z1': 1.1, 'shake': [QK('@tumbled', 4.0, 12)]},
  'sfx': [S('@washing', 'rumble', 0.5), S('@tumbled', 'whoosh', 0.45), S('@idea', 'think', 0.35), S('@mouth', 'wrong', 0.4), S('@minute', 'clock', 0.4)],
  'items': [{'type': 'avalanche', 'x': 700, 'y': 960, 'dir': 1, 'size': 1.3, 'powder': False, 'in': 0},
    G(330, 'fall', 'scared', [K('@tumbled', 'fly', 'dizzy'), K('@mouth', 'fall', 'scared')], s=0.65, y=700,
      to=[{'at': '@tumbled', 'x': 330, 'y': 700}, {'at': '@tumbled+0.8', 'x': 520, 'y': 560}, {'at': '@tumbled+1.6', 'x': 300, 'y': 640}, {'at': '@idea', 'x': 480, 'y': 760}, {'at': '@mouth', 'x': 360, 'y': 650}]),
    T('A WASHING\nMACHINE OF SNOW', 1380, 300, 86, '@washing', color=Y, out='@minute'),
    T('UNDER 1 MINUTE', 1380, 280, 90, '@minute', color=OR)]},
 {'id': 'a10', **SNOW, 'say': "Then the avalanche stops, and something terrifying happens. The churned-up snow packs together and sets almost like concrete. A single cubic meter of it can weigh as much as a horse. Even buried under just thirty centimeters, you might not be able to move your arms, or dig yourself out.",
  'cam': {'z0': 1.0, 'z1': 1.06},
  'sfx': [S('@stops', 'thud', 0.5), S('@terrifying', 'drumroll', 0.4), S('@concrete', 'knock', 0.5), S('@horse', 'thud', 0.4), S('@thirty', 'ding', 0.4), S('@arms', 'wrong', 0.4)],
  'items': [*pit(1200, 820, [buried(1200, deep=False, keys=[K('@arms', 'cheer', 'worried')])]),
    T('SETS LIKE\nCONCRETE', 560, 300, 100, '@concrete', color=RED, out='@horse'),
    T('1 M³ ≈ A HORSE', 560, 280, 90, '@horse', color=OR, out='@thirty'),
    T("30 CM = STUCK", 560, 280, 100, '@thirty', color=Y)]},
 {'id': 'a11', **BLUEBG, 'say': "And now the clock is ticking. Rescue statistics show that if you're dug out within fifteen minutes, your chances of survival are over ninety percent. But after about thirty-five minutes, they drop to around a third. Most victims die because they can't breathe, not from their injuries.",
  'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@clock', 'tick', 0.45), S('@fifteen', 'ding', 0.45), S('@ninety', 'cheer', 0.35), S('@drop', 'wrong', 0.45), S('@breathe', 'heartbeat', 0.45)],
  'items': [{'type': 'clock', 'x': 480, 'y': 520, 'r': 200, 'spin': True, 'in': 0},
    {'type': 'chart', 'x': 1300, 'y': 820, 'w': 620, 'h': 420, 'bars': [92, 34], 'labels': ['15 MIN', '35 MIN'], 'colors': [GREEN, RED], 'in': '@ninety'},
    T('>90% SURVIVE', 1300, 240, 90, '@ninety', color=GREEN, out='@drop'),
    T('~1 IN 3', 1300, 240, 110, '@drop', color=RED, out='@breathe'),
    T("IT'S THE AIR", 1300, 240, 100, '@breathe', color=Y)]},
 {'id': 'a12', **SNOW, 'say': "Why so fast? Fresh snow is mostly air. But your warm breath melts the snow right around your face, which then refreezes into a thin sheet of ice, an ice mask. It seals off the air, while the carbon dioxide you breathe out builds up around you.",
  'cam': {'z0': 1.15, 'z1': 1.25},
  'sfx': [S('@mostly', 'pop', 0.35), S('@warm', 'sparkle', 0.35), S('@refreezes', 'freeze', 0.5), S('@mask', 'freeze', 0.45), S('@carbon', 'wrong', 0.4)],
  'items': [*pit(960, 900, [buried(960, deep=False, keys=[K('@mask', 'cheer', 'tired')])]),
    {'type': 'iceblock', 'x': 960, 'y': 790, 'w': 220, 'h': 170, 'in': '@mask'},
    T('SNOW = MOSTLY AIR', 960, 260, 80, '@mostly', color=BLUE, out='@mask'),
    T('ICE MASK', 960, 260, 110, '@mask', color=ICE, out='@carbon'),
    T('CO₂ BUILDS UP', 960, 260, 100, '@carbon', color=RED)]},
 # ---------- O QUE FAZER ----------
 {'id': 'a13', **SNOW, 'say': "So what should you do if the snow starts moving? First, try to get off the slab. Ski or ride hard to the side, away from the main flow, because the edges move slower. And if you can't escape, grab onto a tree or a rock if there's one close by.",
  'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@moving', 'rumble', 0.45), S('@side', 'swish', 0.45), S('@edges', 'ding', 0.4), S('@grab', 'pop', 0.45), S('@rock', 'knock', 0.35)],
  'items': [{'type': 'pine', 'x': 330, 'y': 900, 'snow': True, 'in': 0},
    {'type': 'avalanche', 'x': 2200, 'y': 900, 'dir': -1, 'size': 0.8, 'in': '@moving', 'to': [{'at': '@moving', 'x': 2200}, {'at': '@rock+1', 'x': 1500}]},
    G(1100, 'stand', 'shock', [K('@side', 'run', 'determined'), K('@grab', 'hold', 'scared')], dir=-1, acc=['goggles'], to=[{'at': '@side', 'x': 1100}, {'at': '@grab', 'x': 420}]),
    {'type': 'skis', 'x': 1100, 'y': 900, 'in': 0, 'to': [{'at': '@side', 'x': 1100}, {'at': '@grab', 'x': 420}]},
    T('1. GET TO THE SIDE', 960, 220, 84, '@side', color=Y, out='@grab'),
    T('2. GRAB A TREE', 960, 220, 90, '@grab', color=GREEN)]},
 {'id': 'a14', **SNOW, 'say': "If you're swept away, fight like crazy to stay on top. Kick, and use swimming motions, and try to roll onto your back with your feet pointing downhill. The closer you are to the surface when it stops, the faster you'll be found, and the easier you'll be to dig out.",
  'cam': {'z0': 1.0, 'z1': 1.06, 'shake': [QK('@swept', 3.0, 10)]},
  'sfx': [S('@swept', 'whoosh', 0.45), S('@fight', 'drumroll', 0.4), S('@swimming', 'splash', 0.4), S('@back', 'swish', 0.35), S('@surface', 'ding', 0.45)],
  'items': [{'type': 'avalanche', 'x': 1700, 'y': 960, 'dir': -1, 'size': 1.2, 'powder': False, 'in': 0},
    G(1500, 'fly', 'determined', [K('@swimming', 'float', 'determined'), K('@back', 'lie', 'determined'), K('@surface', 'cheer', 'happy')], dir=-1, s=0.75, y=620,
      to=[{'at': '@swept', 'x': 1500, 'y': 620}, {'at': '@back', 'x': 1350, 'y': 560}, {'at': '@surface', 'x': 1300, 'y': 520}]),
    T('3. SWIM TO\nSTAY ON TOP', 560, 280, 90, '@fight', color=Y, out='@surface'),
    T('CLOSER TO THE\nSURFACE = SAFER', 560, 290, 80, '@surface', color=GREEN)]},
 {'id': 'a15', **SNOW, 'say': "And here's the most important trick. As the avalanche slows down, push one hand up toward the surface, and cup the other in front of your face to make an air pocket. A hand sticking out of the snow can be spotted. And that little pocket of air can buy you precious minutes.",
  'cam': {'z0': 1.0, 'z1': 1.08},
  'sfx': [S('@trick', 'ding', 0.45), S('@slows', 'thud', 0.4), S('@hand', 'pop', 0.45), S('@pocket', 'magic', 0.45), S('@spotted', 'chime', 0.4), S('@minutes', 'clock', 0.4)],
  'items': [*pit(1200, 820, [buried(1200, deep=True, keys=[K('@hand', 'cheer', 'determined')])]),
    {'type': 'arrow', 'x': 1480, 'y': 600, 'x2': -190, 'y2': 170, 'color': Y, 'in': '@spotted'},
    T('4. ONE HAND UP', 560, 270, 90, '@hand', color=Y, out='@pocket'),
    T('5. AIR POCKET\nIN FRONT OF\nYOUR FACE', 560, 320, 80, '@pocket', color=ICE, out='@minutes'),
    T('PRECIOUS\nMINUTES', 560, 300, 100, '@minutes', color=GREEN)]},
 {'id': 'a16', **PAPER, 'say': "Once you stop, try to stay as calm as you can, because panicking burns through your air much faster. Some experts suggest letting a little spit dribble out of your mouth. Gravity pulls it down, so you'll know which way is up, and which way to dig.",
  'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@calm', 'chime', 0.4), S('@panicking', 'heartbeat', 0.45), S('@spit', 'bubble', 0.45), S('@Gravity', 'whoosh', 0.35), S('@dig', 'pop', 0.4)],
  'items': [G(700, 'stand', 'neutral', [K('@panicking', 'scared', 'scared'), K('@spit', 'think', 'think'), K('@dig', 'point', 'determined')], s=1.3, y=980),
    {'type': 'drop', 'x': 735, 'y': 520, 'r': 18, 'in': '@spit', 'to': [{'at': '@Gravity', 'y': 520}, {'at': '@Gravity+1.2', 'y': 900}]},
    {'type': 'arrow', 'x': 1000, 'y': 520, 'x2': 0, 'y2': 300, 'bend': 0, 'color': BLUE, 'in': '@Gravity'},
    T('STAY CALM', 1380, 280, 110, '@calm', color=GREEN, out='@spit'),
    T('SPIT TEST', 1380, 280, 110, '@spit', color=BLUE, out='@dig'),
    T('DIG THE\nOTHER WAY', 1380, 300, 96, '@dig', color=Y)]},
 # ---------- EQUIPAMENTO ----------
 {'id': 'a17', **SNOW, 'say': "Backcountry skiers carry three pieces of gear. The first is an avalanche transceiver, worn under the jacket. It constantly sends out a radio signal. If someone gets buried, everyone else switches to search mode, and their transceiver beeps louder and shows the distance as they get closer.",
  'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@three', 'ding', 0.4), S('@transceiver', 'chime', 0.45), S('@signal', 'glitch', 0.35), S('@search', 'tick', 0.4), S('@louder', 'alarm', 0.35), S('@closer', 'ding', 0.45)],
  'items': [*pit(560, 600, [buried(560, deep=True)]),
    {'type': 'beacon', 'x': 560, 'y': 600, 'size': 0.6, 'in': '@signal', 'out': '@search'},
    G(1450, 'stand', 'neutral', [K('@search', 'hold', 'determined'), K('@closer', 'point', 'excited')], dir=-1, acc=['goggles'], to=[{'at': '@search', 'x': 1450}, {'at': '@closer+1', 'x': 1000}]),
    {'type': 'beacon', 'x': 1300, 'y': 560, 'send': False, 'text': '24 m', 'in': '@search', 'out': '@closer', 'exit': 'none', 'to': [{'at': '@search', 'x': 1300}, {'at': '@closer', 'x': 1100}]},
    {'type': 'beacon', 'x': 1100, 'y': 560, 'send': False, 'text': '2 m', 'in': '@closer', 'enter': 'none', 'to': [{'at': '@closer', 'x': 1100}, {'at': '@closer+1', 'x': 850}]},
    T('1. TRANSCEIVER', 960, 200, 96, '@transceiver', color=Y)]},
 {'id': 'a18', **SNOW, 'say': "The second is a probe, a long folding pole you push into the snow to find exactly where the person is, and how deep. The third is a shovel, because digging through avalanche snow is brutally hard. Rescuers dig in teams, passing the snow back like a conveyor belt.",
  'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@probe', 'ding', 0.4), S('@push', 'knock', 0.45), S('@deep', 'pop', 0.4), S('@shovel', 'ding', 0.4), S('@brutally', 'thud', 0.4), S('@conveyor', 'swish', 0.4)],
  'items': [*pit(700, 700, [buried(700, deep=True)]),
    {'type': 'probe', 'x': 860, 'y': 380, 'len': 520, 'in': '@probe', 'to': [{'at': '@push', 'y': 380}, {'at': '@push+0.8', 'y': 520}]},
    {'type': 'shovel', 'x': 1250, 'y': 520, 'dig': True, 'in': '@shovel'},
    G(1150, 'kneel', 'determined', [K('@conveyor', 'push', 'determined')], dir=-1, in_='@shovel'),
    G(1450, 'push', 'determined', dir=-1, in_='@conveyor'),
    T('2. PROBE', 960, 200, 110, '@probe', color=Y, out='@shovel'),
    T('3. SHOVEL', 960, 200, 110, '@shovel', color=OR, out='@conveyor'),
    T('DIG AS A TEAM', 960, 200, 100, '@conveyor', color=GREEN)]},
 {'id': 'a19', **SNOW, 'say': "Here's the hard truth. Professional rescue teams usually take much longer than fifteen minutes to arrive. So the people most likely to save you are your own friends, right there on the mountain. That's why you should never ski avalanche terrain alone.",
  'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@hard', 'drumroll', 0.4), S('@longer', 'clock', 0.4), S('@friends', 'cheer', 0.4), S('@never', 'ding', 0.45)],
  'items': [{'type': 'clock', 'x': 400, 'y': 480, 'r': 150, 'spin': True, 'in': '@longer', 'out': '@friends'},
    *[G(x, 'stand', 'happy', [K('@never', 'point', 'determined')] if i == 1 else None, acc=['goggles'], in_='@friends+%.1f' % (i * 0.2)) for i, x in enumerate((760, 1060, 1360))],
    T('RESCUE TAKES TIME', 960, 220, 86, '@longer', color=RED, out='@friends'),
    T('YOUR FRIENDS\nARE THE RESCUE', 960, 240, 90, '@friends', color=GREEN, out='@never'),
    T('NEVER GO ALONE', 960, 220, 100, '@never', color=Y)]},
 {'id': 'a20', **SNOW, 'say': "Some skiers also wear avalanche airbag backpacks. Pull a handle, and a big balloon inflates in seconds. In a tumbling avalanche, bigger objects tend to rise to the top, like the biggest nuts in a shaken bag. Studies suggest airbags can roughly halve the risk of dying.",
  'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@airbag', 'ding', 0.4), S('@handle', 'pop', 0.45), S('@inflates', 'whooshup', 0.5), S('@nuts', 'boing', 0.4), S('@halve', 'cheer', 0.4)],
  'items': [G(700, 'stand', 'neutral', [K('@handle', 'shock', 'shock'), K('@halve', 'cheer', 'happy')], acc=['goggles']),
    {'type': 'airbag', 'x': 700, 'y': 650, 'inflate': -1, 'in': 0, 'out': '@handle', 'exit': 'none'},
    {'type': 'airbag', 'x': 700, 'y': 650, 'inflate': 0, 'in': '@handle', 'enter': 'none'},
    T('AIRBAG PACK', 1350, 250, 96, '@airbag', color=Y, out='@tumbling'),
    T('BIG THINGS RISE\nTO THE TOP', 1350, 270, 80, '@tumbling', color=BLUE, out='@halve'),
    T('~HALF THE RISK', 1350, 250, 96, '@halve', color=GREEN)]},
 {'id': 'a21', **SNOW, 'say': "And then there are the heroes with four legs. Avalanche rescue dogs can smell a person buried deep under the snow. A trained dog can search an area the size of a football field in about half an hour. Doing the same with probes could take a team of twenty people several hours.",
  'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@heroes', 'cheer', 0.4), S('@smell', 'sparkle', 0.4), S('@football', 'whoosh', 0.4), S('@half', 'clock', 0.4), S('@twenty', 'ding', 0.45)],
  'items': [*pit(1350, 640, [buried(1350, deep=True, in_='@smell')]),
    {'type': 'dog', 'x': 300, 'y': 900, 'walk': True, 'happy': True, 'in': '@heroes', 'to': [{'at': '@heroes', 'x': 300}, {'at': '@smell+1.5', 'x': 1020}]},
    T('RESCUE DOGS', 760, 220, 100, '@heroes', color=Y, out='@football'),
    T('A FIELD IN\n~30 MINUTES', 760, 250, 86, '@football', color=GREEN, out='@twenty'),
    T('1 DOG ≈ 20 PEOPLE', 760, 220, 90, '@twenty', color=OR)]},
 # ---------- HISTÓRIA E PROTEÇÃO ----------
 {'id': 'a22', **NIGHT, 'say': "Avalanches have shaped history, too. During World War One, armies fought high in the Alps, and avalanches became one of their deadliest enemies. On a single day in December 1916, later known as White Friday, avalanches buried thousands of soldiers.",
  'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@history', 'chime', 0.4), S('@Alps', 'whoosh', 0.35), S('@deadliest', 'drumroll', 0.4), S('@White', 'rumble', 0.5), S('@thousands', 'thud', 0.45)],
  'items': [RIDGE,
    *[{'type': 'tent', 'x': x, 'y': sy(x), 'w': 200, 'in': 0} for x in (700, 1000)],
    {'type': 'avalanche', 'x': 2200, 'y': sy(2200) + 60, 'dir': -1, 'in': '@White', 'to': [{'at': '@White', 'x': 2200, 'y': sy(2200) + 60}, {'at': '@thousands+1', 'x': 1350, 'y': sy(1350) + 60}]},
    T('WORLD WAR ONE', 600, 220, 96, '@World', color=Y, out='@White'),
    T('"WHITE FRIDAY"\nDECEMBER 1916', 600, 250, 86, '@White', color='#ffffff')]},
 {'id': 'a23', **SNOW, 'say': "Today, ski resorts fight back. Before the slopes open, ski patrollers often throw explosives onto risky slopes, or fire them from special cannons, to trigger small, controlled avalanches on purpose, while nobody is around. It sounds wild, but it keeps the pistes much safer.",
  'cam': {'z0': 1.0, 'z1': 1.05, 'shake': [QK('@explosives', 1.2, 16)]},
  'sfx': [S('@fight', 'drumroll', 0.4), S('@explosives', 'thud', 0.6), S('@cannons', 'thud', 0.55), S('@controlled', 'rumble', 0.45), S('@safer', 'cheer', 0.4)],
  'items': [RIDGE,
    {'type': 'burst', 'x': 1500, 'y': sy(1500) - 40, 'r': 150, 'color': OR, 'in': '@explosives', 'out': '@explosives+1'},
    {'type': 'burst', 'x': 1700, 'y': sy(1700) - 40, 'r': 130, 'color': OR, 'in': '@cannons', 'out': '@cannons+1'},
    {'type': 'avalanche', 'x': 1800, 'y': sy(1800) + 40, 'dir': -1, 'size': 0.5, 'in': '@controlled', 'to': [{'at': '@controlled', 'x': 1800, 'y': sy(1800) + 40}, {'at': '@safer', 'x': 1300, 'y': sy(1300) + 40}]},
    G(380, 'point', 'determined', [K('@safer', 'cheer', 'happy')], acc=['helmet'], y=sy(380)),
    T('BOOM!', 1500, 200, 130, '@explosives', color=OR, out='@controlled'),
    T('ON PURPOSE', 960, 200, 110, '@controlled', color=Y, out='@safer'),
    T('SAFER SLOPES', 960, 200, 110, '@safer', color=GREEN)]},
 {'id': 'a24', **SNOW, 'say': "In the Alps, many villages are protected by rows of steel fences high on the mountainsides that hold the snow in place, by walls that steer avalanches away, and by forests. In Switzerland, some forests are protected by law, because they stop avalanches from reaching the towns below.",
  'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@protected', 'ding', 0.4), S('@fences', 'knock', 0.4), S('@walls', 'thud', 0.4), S('@forests', 'swish', 0.35), S('@law', 'chime', 0.4)],
  'items': [RIDGE,
    *[{'type': 'net', 'x': x, 'y': sy(x) - 60, 'w': 160, 'h': 90, 'in': '@fences+%.1f' % (i * 0.2)} for i, x in enumerate((1450, 1650, 1850))],
    *[{'type': 'pine', 'x': x, 'y': sy(x), 'snow': True, 'h': 200, 'in': '@forests+%.1f' % (i * 0.15)} for i, x in enumerate((900, 1000, 1100, 1200))],
    *[{'type': 'house', 'x': x, 'y': sy(x) + 30, 'in': 0} for x in (260, 520)],
    T('FENCES · WALLS · FORESTS', 960, 160, 76, '@fences', color=Y, out='@law'),
    T('PROTECTED BY LAW', 960, 160, 90, '@law', color=GREEN)]},
 # ---------- PREVISÃO E SINAIS ----------
 {'id': 'a25', **PAPER, 'say': "Before heading out, experts check the avalanche forecast. In Europe and North America, it uses a danger scale from one to five. Surprisingly, most deadly accidents don't happen at level five. They often happen at level three, considerable, when conditions seem okay, but the snow is quietly unstable.",
  'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@forecast', 'chime', 0.4), S('@scale', 'pop', 0.4), S('@Surprisingly', 'think', 0.4), S('@three', 'ding', 0.5), S('@unstable', 'wrong', 0.4)],
  'items': [{'type': 'dangerscale', 'x': 960, 'y': 460, 'w': 1300, 'level': 0, 'in': '@scale', 'out': '@three', 'exit': 'none'},
    {'type': 'dangerscale', 'x': 960, 'y': 460, 'w': 1300, 'level': 3, 'in': '@three', 'enter': 'none'},
    T('AVALANCHE FORECAST', 960, 200, 90, '@forecast', color=Y, out='@Surprisingly'),
    T('NOT LEVEL 5...', 960, 200, 96, '@Surprisingly', color=PURPLE, out='@three'),
    T('LEVEL 3!', 960, 200, 120, '@three', color=OR)]},
 {'id': 'a26', **SNOW, 'say': "The mountain often gives warnings. Recent avalanches nearby. Cracks shooting out across the snow from your skis. That hollow whumpf sound, which is a weak layer collapsing under you. Heavy snow or rain in the last day or two, or a sudden warm-up. If you notice any of these, turn around.",
  'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@warnings', 'ding', 0.4), S('@Cracks', 'snap', 0.4), S('@whumpf', 'thud', 0.5), S('@Heavy', 'pop', 0.35), S('@turn', 'whoosh', 0.45)],
  'items': [G(420, 'present', 'determined', [K('@turn', 'walk', 'determined')], acc=['goggles'], to=[{'at': '@turn', 'x': 420}, {'at': '@turn+2', 'x': 120}], dir=-1),
    {'type': 'checklist', 'x': 1250, 'y': 220, 'w': 760, 'items': ['Recent avalanches', 'Shooting cracks', '"Whumpf" sounds', 'Heavy snow or rain', 'Sudden warm-up'], 'step': 2.6, 'in': '@Recent'},
    T('TURN AROUND', 1250, 800, 90, '@turn', color=RED)]},
 {'id': 'a27', **SPACE, 'say': "Avalanches even happen on other planets. In 2008, a NASA spacecraft orbiting Mars photographed clouds of ice and dust tumbling down a steep cliff near the Martian north pole. It was the first time anyone had caught an avalanche in action on another world.",
  'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@planets', 'magic', 0.4), S('@spacecraft', 'chime', 0.4), S('@photographed', 'pop', 0.45), S('@tumbling', 'rumble', 0.45), S('@first', 'ding', 0.45)],
  'items': [{'type': 'planet', 'x': 600, 'y': 620, 'r': 300, 'color': '#e57345', 'in': 0},
    {'type': 'satellite', 'x': 1350, 'y': 380, 'in': '@spacecraft', 'orbit': {'cx': 1350, 'cy': 380, 'rx': 40, 'ry': 20, 'speed': 40}},
    {'type': 'avalanche', 'x': 560, 'y': 420, 'dir': -1, 'size': 0.35, 'in': '@tumbling'},
    T('MARS, 2008', 1350, 600, 100, '@photographed', color=OR, out='@first'),
    T('FIRST AVALANCHE\nCAUGHT IN ACTION', 1350, 640, 76, '@first', color=Y)]},
 # ---------- ENTÃO? ----------
 {'id': 'a28', **SNOW, 'say': "So what would happen if you got caught in an avalanche? It would be fast, violent, and over in under a minute. But if you fight to stay on top, make an air pocket, and carry the right gear with friends who know how to use it, your chances of making it out are actually pretty good.",
  'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@caught', 'drumroll', 0.4), S('@violent', 'rumble', 0.45), S('@fight', 'whoosh', 0.4), S('@pocket', 'magic', 0.4), S('@gear', 'ding', 0.4), S('@chances', 'cheer', 0.45)],
  'items': [*pit(1250, 760, [buried(1250, deep=False, keys=[K('@chances', 'cheer', 'happy')], to=[{'at': '@chances', 'x': 1250, 'y': 1180}, {'at': '@chances+0.8', 'x': 1250, 'y': 900}])]),
    T('FAST + VIOLENT', 560, 260, 90, '@violent', color=RED, out='@fight'),
    T('SWIM · AIR POCKET\n· GEAR · FRIENDS', 560, 280, 70, '@fight', color=Y, out='@chances'),
    T('YOU CAN\nMAKE IT!', 560, 280, 100, '@chances', color=GREEN)]},
 {'id': 'a29', **SNOW, 'say': "But the best way to survive an avalanche is to never be in one. Check the forecast, take an avalanche safety course, watch for the warning signs, and when in doubt, choose the safer slope. The mountain will still be there tomorrow.",
  'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@never', 'ding', 0.4), S('@forecast', 'pop', 0.35), S('@course', 'pop', 0.35), S('@doubt', 'think', 0.4), S('@tomorrow', 'chime', 0.45)],
  'items': [RIDGE, *skier(420, 'happy', [K('@doubt', 'think', 'think'), K('@tomorrow', 'wave', 'happy')]),
    {'type': 'checklist', 'x': 1060, 'y': 520, 'w': 700, 'items': ['Check the forecast', 'Take a course', 'Watch for signs', 'When in doubt, back off'], 'step': 2.0, 'in': '@forecast'}]},
 {'id': 'a30', **SKY, 'say': "Have you ever seen an avalanche, or skied through deep powder? Tell me in the comments. And if you enjoyed this, subscribe for more what-ifs. See you in the next one!",
  'hold': 0.8,
  'sfx': [S('@avalanche', 'rumble', 0.35), S('@comments', 'pop', 0.4), S('@subscribe', 'ding', 0.45)],
  'items': [G(1350, 'wave', 'happy', acc=['goggles']),
    T('EVER SEEN AN\nAVALANCHE?', 620, 330, 90, '@avalanche', color=Y),
    T('SUBSCRIBE!', 620, 600, 110, '@subscribe', color=RED)]},
]

def fix(o):
    if isinstance(o, dict):
        if 'in_' in o: o['in'] = o.pop('in_')
        if o.get('type') == 'guy' and 'in' not in o: o['in'] = 0
        for v in o.values(): fix(v)
    elif isinstance(o, list):
        for v in o: fix(v)
fix(scenes)

outro = lambda sid, say: {'id': sid, 'say': say, 'bg': 'sky', 'ground': 900, 'hold': 0.6,
                          'items': [{**G(960, 'wave', 'happy'), 'in': 0}, T('FOLLOW FOR MORE\nWHAT-IFS', 960, 300, 90, 0, color=Y)]}

ep = {
 'id': 'ep47-avalanche', 'title': 'What If You Got Caught in an Avalanche?', 'voice': 'am_michael', 'speed': 1.05, 'accent': ICE, 'captions': 'long',
 'music': {'mood': 'tense', 'seed': 347, 'vol': 0.07},
 'scenes': scenes,
 'chapters': [['a01', 'The mountain starts to slide'], ['a03', 'What an avalanche is'], ['a04', 'Weak layers'], ['a05', 'What triggers them'], ['a06', 'The deadliest slopes'],
              ['a07', 'How fast they move'], ['a09', 'What being caught feels like'], ['a10', 'Buried in snow'], ['a11', 'The 15-minute rule'], ['a13', 'What to do'],
              ['a17', 'Life-saving gear'], ['a19', 'Your friends are the rescue'], ['a20', 'Airbags'], ['a21', 'Rescue dogs'], ['a22', 'White Friday, 1916'],
              ['a23', 'Fighting avalanches'], ['a25', 'The danger scale'], ['a26', 'Warning signs'], ['a27', 'Avalanches on Mars'], ['a28', 'So what would happen?']],
 'short': {'header': 'The trick that can save you in an avalanche ❄️', 'scenes': [
   {'id': 'ax1', **SNOW, 'say': "If an avalanche ever buries you, this one trick could save your life.", 'cam': {'z0': 1.06, 'z1': 1.0},
    'sfx': [S('@buries', 'rumble', 0.45), S('@trick', 'ding', 0.45)],
    'items': [*pit(960, 700, [{**buried(960, deep=True), 'in': 0}]), T('ONE TRICK', 960, 300, 120, '@trick', color=Y)]},
   'a14', 'a15', outro('ao1', 'Full video on the channel.')]},
 'extra_shorts': [{
   'header': 'Why avalanche victims have 15 minutes ⏱️', 'title': 'Why avalanche victims only have about 15 minutes ⏱️ #whatif #science',
   'description': "Avalanche snow sets almost like concrete. Dug out within 15 minutes, over 90% survive. After 35 minutes, it's about a third. Full video on the channel! #whatif #avalanche #science #animation",
   'scenes': [
     {'id': 'ax2', **SNOW, 'say': "Why do people buried by an avalanche only have about fifteen minutes?", 'cam': {'z0': 1.06, 'z1': 1.0},
      'sfx': [S('@buried', 'thud', 0.45), S('@fifteen', 'tick', 0.45)],
      'items': [{'type': 'clock', 'x': 960, 'y': 560, 'r': 200, 'spin': True, 'in': 0}, T('15 MINUTES?', 960, 260, 110, '@fifteen', color=Y)]},
     'a10', 'a11', outro('ao2', 'Full video on the channel.')]}],
 'thumb': {'bg': 'snow', 'items': [
   RIDGE,
   {'type': 'avalanche', 'x': 1080, 'y': sy(1080) + 50, 'dir': -1, 'size': 1.35},
   {'type': 'guy', 'x': 640, 'y': sy(640), 'pose': 'scared', 'face': 'scared', 'dir': -1, 'acc': ['goggles'], 's': 1.1},
   {'type': 'skis', 'x': 640, 'y': sy(640), 'angle': ANG},
   {'type': 'text', 'text': 'AVALANCHE!', 'font': 'title', 'size': 150, 'color': '#ff7043', 'outline': '#1f1d1a', 'x': 620, 'y': 190},
   {'type': 'text', 'text': 'COULD YOU SURVIVE?', 'font': 'title', 'size': 64, 'color': '#ffffff', 'outline': '#1f1d1a', 'x': 620, 'y': 320}]},
 'meta': {
  'titles': ['What If You Got Caught in an Avalanche?', 'How to Survive an Avalanche (Animated)', 'Buried by an Avalanche: The 15-Minute Rule'],
  'description': ("What would really happen if you got caught in an avalanche?\n\n"
                  "In this animated what-if, we find out why snowpacks suddenly collapse, what triggers most avalanches, how fast they move, "
                  "why buried snow sets like concrete, the 15-minute rule, and exactly what to do if the snow starts moving. Then we look at transceivers, "
                  "probes, shovels, airbags and rescue dogs, White Friday in 1916, how ski resorts set off avalanches on purpose, the danger scale, "
                  "the warning signs, and an avalanche caught in action on Mars.\n\n"
                  "Chapters\n0:00 The mountain starts to slide\n"
                  "This is entertainment, not official safety advice. If you go into avalanche terrain, take a proper avalanche safety course and follow your local avalanche forecast. Numbers are rounded estimates.\n\n"
                  "Have you ever seen an avalanche? Tell me in the comments!\n\n"
                  "#whatif #avalanche #science #animation"),
  'tags': ['what if', 'avalanche', 'how to survive an avalanche', 'avalanche survival', 'snow', 'skiing', 'backcountry', 'avalanche transceiver',
           'avalanche airbag', 'rescue dogs', 'white friday', 'avalanche danger scale', 'survival', 'stick figure animation', 'hypothetical'],
  'short_title': "This trick could save you in an avalanche ❄️ #whatif #science",
  'short_description': "Stay on top, push one hand up, and make an air pocket in front of your face. Full video on the channel! #whatif #avalanche #science #animation",
  'pinned_comment': "Fun fact: avalanche snow can set almost like concrete, and a single cubic meter can weigh as much as a horse. Have you ever seen an avalanche? ❄️👇"},
}
json.dump(ep, open('/home/user/trading/estudio/episodes/ep47-avalanche.json', 'w'), indent=1, ensure_ascii=False)
print('scenes', len(scenes), 'words', sum(len(s['say'].split()) for s in scenes))
for s in scenes: print(s['id'], len(s['say'].split()), end='  ')
print()
