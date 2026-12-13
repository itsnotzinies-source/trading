import json
G = lambda x, pose, face, keys=None, **kw: {'type': 'guy', 'x': x, 'y': kw.pop('y', 900), 'pose': pose, 'face': face, **({'keys': keys} if keys else {}), **kw}
K = lambda at, pose, face, **kw: {'at': at, 'pose': pose, 'face': face, **kw}
T = lambda text, x, y, size, at, **kw: {'type': 'text', 'text': text, 'font': 'title', 'size': size, 'color': kw.pop('color', '#ffffff'), 'outline': '#1f1d1a', 'x': x, 'y': y, 'in': at, **kw}
S = lambda at, name, vol=0.4: {'at': at, 'name': name, 'vol': vol}
QK = lambda at, dur=2.5, amt=16: {'at': at, 'dur': dur, 'amt': amt}
Y = '#ffd54a'; RED = '#e53935'; OR = '#ff7043'; GREEN = '#9ccc65'; BLUE = '#4fc3f7'; PURPLE = '#ce93d8'; SAND = '#e6cfa3'
WILD = {'bg': 'wild', 'ground': 900}
BEACH = {'bg': 'beach', 'ground': 900}
PAPER = {'bg': 'paper', 'ground': 900}
BLUEBG = {'bg': 'blue'}
SKY = {'bg': 'sky', 'ground': 900}
MARS = {'bg': 'mars', 'ground': 900}
STREET = {'bg': 'street', 'ground': 900}
DUSK = {'bg': 'dusk', 'ground': 900}

def QS(x, w, kind='sand', at=0, **kw):
    """Poço em duas camadas: devolve (fundo, frente). O que fica 'dentro' vai entre as duas."""
    back = {'type': 'quicksand', 'x': x, 'y': 900, 'w': w, 'kind': kind, 'in': at, **kw}
    front = {**back, 'front': True}
    return back, front

def pit(x, w, kind, inside, at=0, **kw):
    b, f = QS(x, w, kind, at, **kw)
    return [b, *inside, f]

scenes = [
 # ---------- GANCHO ----------
 {'id': 'q01', **WILD, 'say': "You're hiking along a quiet riverbank when the ground under your feet suddenly turns soft. One step, and your foot sinks. Two steps, and you're in up to your knees. The more you wriggle, the deeper you go. What if you fell into quicksand?",
  'cam': {'z0': 1.1, 'z1': 1.0},
  'sfx': [S('@soft', 'swish', 0.35), S('@sinks', 'bubble', 0.45), S('@knees', 'bubble', 0.45), S('@wriggle', 'splash', 0.35), S('@quicksand', 'drumroll', 0.4)],
  'items': [{'type': 'tree', 'x': 260, 'y': 900, 'in': 0},
    *pit(1250, 760, 'sand', [
      G(420, 'walk', 'happy', [K('@soft', 'shock', 'shock'), K('@knees', 'scared', 'scared'), K('@wriggle', 'scared', 'scared')],
        to=[{'at': 0, 'x': 420, 'y': 900}, {'at': '@soft', 'x': 1180, 'y': 900}, {'at': '@sinks', 'x': 1200, 'y': 920},
            {'at': '@sinks+0.6', 'x': 1200, 'y': 960}, {'at': '@knees', 'x': 1200, 'y': 990}, {'at': '@deeper', 'x': 1200, 'y': 1010}, {'at': '@deeper+1', 'x': 1200, 'y': 1040}])]),
    T('WHAT IF YOU FELL\nINTO QUICKSAND?', 960, 210, 90, '@quicksand', color=Y)]},
 {'id': 'q02', **BLUEBG, 'say': "In this video, we'll find out what quicksand really is, whether it can actually swallow you whole, the surprising way to escape, the tar pits that trapped mammoths, the robot that got stuck on Mars, and the holes that can suddenly open up under a city.",
  'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@really', 'think', 0.4), S('@swallow', 'bubble', 0.4), S('@escape', 'ding', 0.4), S('@tar', 'thud', 0.4), S('@robot', 'glitch', 0.4), S('@holes', 'rumble', 0.45)],
  'items': [G(450, 'present', 'excited'),
    T('WHAT IS QUICKSAND?', 1300, 250, 76, '@really', color=Y, out='@swallow'),
    T('CAN IT SWALLOW YOU?', 1300, 250, 72, '@swallow', color=OR, out='@escape'),
    T('HOW TO ESCAPE', 1300, 250, 86, '@escape', color=GREEN, out='@tar'),
    T('TAR PITS', 1300, 250, 100, '@tar', color=OR, out='@robot'),
    {'type': 'mammoth', 'x': 1250, 'y': 900, 'size': 0.75, 'in': '@tar', 'out': '@robot'},
    T('STUCK ON MARS', 1300, 250, 86, '@robot', color=RED, out='@holes'),
    {'type': 'rover', 'x': 1300, 'y': 880, 'in': '@robot', 'out': '@holes'},
    T('SINKHOLES', 1300, 250, 100, '@holes', color=Y),
    {'type': 'sinkhole', 'x': 1300, 'y': 820, 'w': 560, 'in': '@holes'}]},
 # ---------- O QUE É ----------
 {'id': 'q03', **PAPER, 'say': "So what is quicksand? It's not a special kind of sand. It's ordinary sand, mixed with so much water that the grains barely touch each other. It looks solid, but it's really a fragile, sandy soup. It forms where water seeps up through sand: riverbanks, beaches, marshes, and near underground springs.",
  'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@ordinary', 'pop', 0.4), S('@water', 'bubble', 0.4), S('@solid', 'knock', 0.4), S('@soup', 'splash', 0.4), S('@riverbanks', 'ding', 0.35)],
  'items': [G(400, 'think', 'think', [K('@ordinary', 'present', 'happy'), K('@soup', 'shrug', 'wow'), K('@riverbanks', 'point', 'happy')]),
    {'type': 'quicksand', 'x': 1300, 'y': 900, 'w': 680, 'kind': 'sand', 'in': 0},
    T('ORDINARY SAND', 1300, 250, 90, '@ordinary', color=SAND, out='@water'),
    T('+ LOTS OF WATER', 1300, 250, 86, '@water', color=BLUE, out='@solid'),
    T('LOOKS SOLID...', 1300, 250, 90, '@solid', color=Y, out='@soup'),
    T("...BUT IT'S SOUP!", 1300, 250, 90, '@soup', color=OR, out='@seeps'),
    {'type': 'checklist', 'x': 1050, 'y': 200, 'w': 560, 'items': ['Riverbanks', 'Beaches', 'Marshes', 'Springs'], 'step': 1.0, 'in': '@riverbanks'}]},
 {'id': 'q04', **BLUEBG, 'say': "The name is a clue. In old English, quick meant alive, and quicksand is sand that seems to come alive. When water flows upward through it, it pushes the grains apart, and the sand loses its grip. Step on it, and it suddenly acts like a liquid.",
  'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@alive', 'magic', 0.45), S('@flows', 'bubble', 0.4), S('@pushes', 'whooshup', 0.4), S('@grip', 'wrong', 0.35), S('@Step', 'splash', 0.45)],
  'items': [{'type': 'quicksand', 'x': 960, 'y': 900, 'w': 1100, 'kind': 'sand', 'in': 0},
    {'type': 'arrow', 'x': 720, 'y': 1060, 'x2': 720, 'y2': 930, 'color': BLUE, 'in': '@flows'},
    {'type': 'arrow', 'x': 960, 'y': 1060, 'x2': 960, 'y2': 930, 'color': BLUE, 'in': '@flows+0.2'},
    {'type': 'arrow', 'x': 1200, 'y': 1060, 'x2': 1200, 'y2': 930, 'color': BLUE, 'in': '@flows+0.4'},
    T('"QUICK" = ALIVE', 960, 240, 110, '@alive', color=Y, out='@flows'),
    T('WATER PUSHES\nGRAINS APART', 960, 260, 86, '@pushes', color=BLUE, out='@Step'),
    T('IT ACTS LIKE\nA LIQUID!', 960, 260, 90, '@liquid', color=OR),
    G(1600, 'stand', 'neutral', [K('@Step', 'shock', 'shock')], y=930)]},
 {'id': 'q05', **WILD, 'say': "Here's the tricky part. When you step in, your weight shakes the mixture, it turns runny, and you sink. But then the sand grains settle back down around your legs, and pack together tightly, almost like wet concrete. The sand that let you in won't let you out.",
  'cam': {'z0': 1.0, 'z1': 1.06},
  'sfx': [S('@runny', 'splash', 0.45), S('@sink', 'bubble', 0.45), S('@settle', 'thud', 0.4), S('@pack', 'thud', 0.4), S('@won', 'wrong', 0.45)],
  'items': [*pit(1250, 760, 'sand', [
      G(1250, 'stand', 'neutral', [K('@runny', 'shock', 'shock'), K('@settle', 'scared', 'worried'), K('@won', 'scared', 'scared')],
        to=[{'at': '@sink', 'x': 1250, 'y': 900}, {'at': '@sink+1.2', 'x': 1250, 'y': 1010}])]),
    T('RUNNY!', 520, 280, 120, '@runny', color=BLUE, out='@settle'),
    T('PACKS TIGHT', 520, 280, 100, '@pack', color=OR, out='@won'),
    T("WON'T LET\nYOU OUT!", 520, 300, 96, '@won', color=RED)]},
 {'id': 'q06', **PAPER, 'say': "Scientists in the Netherlands worked out just how stuck you'd be. Yanking a trapped foot out quickly would take about as much force as lifting a car. That's why pulling hard is a terrible idea. You could hurt yourself long before the sand lets go.",
  'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@Netherlands', 'ding', 0.4), S('@Yanking', 'scratch', 0.4), S('@car', 'honk', 0.45), S('@terrible', 'wrong', 0.45)],
  'items': [*pit(520, 560, 'sand', [G(520, 'push', 'determined', [K('@terrible', 'facepalm', 'sad')], y=1000)]),
    {'type': 'car', 'x': 1380, 'y': 900, 'in': '@car'},
    {'type': 'arrow', 'x': 1380, 'y': 690, 'x2': 1380, 'y2': 440, 'color': RED, 'in': '@lifting'},
    T('= LIFTING A CAR!', 1380, 290, 86, '@car', color=OR, out='@terrible'),
    T("DON'T PULL HARD", 1300, 290, 86, '@terrible', color=RED)]},
 # ---------- AFUNDAS ATÉ AO FIM? ----------
 {'id': 'q07', **BLUEBG, 'say': "But here's the good news. Can quicksand swallow you whole, like in the movies? No! Quicksand is about twice as dense as water, and your body is roughly as dense as water. So you can't sink all the way under. You'd float, usually somewhere around your waist.",
  'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@good', 'ding', 0.4), S('@swallow', 'bubble', 0.4), S('@No', 'boing', 0.5), S('@twice', 'pop', 0.4), S('@float', 'cheer', 0.4)],
  'items': [T('SWALLOW YOU?', 600, 230, 100, '@swallow', color=Y, out='@No'),
    T('NO!', 600, 240, 160, '@No', color=GREEN, out='@twice'),
    {'type': 'chart', 'x': 600, 'y': 860, 'w': 640, 'h': 420, 'bars': [1, 1, 2], 'labels': ['WATER', 'YOU', 'QUICKSAND'], 'colors': [BLUE, '#ffcc80', SAND], 'in': '@twice', 'out': '@float'},
    T('2× AS DENSE', 600, 300, 90, '@twice', color=SAND, out='@float'),
    T('YOU FLOAT!', 600, 240, 120, '@float', color=GREEN),
    *pit(1450, 640, 'sand', [G(1450, 'scared', 'scared', [K('@No', 'cheer', 'excited'), K('@float', 'shrug', 'happy')], y=1040)])]},
 {'id': 'q08', **PAPER, 'say': "In 2005, physicist Daniel Bonn tested this with real quicksand from a salt lake in Iran. He placed beads with the same density as a human body on top, and then shook the sand. The beads sank, but only about halfway, and then they stopped. They never went under.",
  'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@physicist', 'think', 0.4), S('@beads', 'pop', 0.4), S('@shook', 'rumble', 0.4), S('@sank', 'bubble', 0.45), S('@never', 'ding', 0.45)],
  'items': [G(400, 'think', 'think', [K('@shook', 'point', 'excited'), K('@never', 'cheer', 'happy')], acc=['glasses']),
    *pit(1300, 560, 'sand', [
      {'type': 'ball', 'x': x, 'y': 862, 'd': 64, 'color': c, 'in': '@beads+%.1f' % (i * 0.2),
       'to': [{'at': '@shook', 'y': 862}, {'at': '@halfway', 'y': 900}]} for i, (x, c) in enumerate([(1180, '#ef9a9a'), (1300, '#a5d6a7'), (1420, '#90caf9')])],
      ripples=True),
    T('DANIEL BONN, 2005', 1300, 250, 80, '@physicist', color=Y, out='@beads'),
    T('HUMAN-DENSITY\nBEADS', 1300, 270, 80, '@beads', color=BLUE, out='@halfway'),
    T('ONLY HALFWAY!', 1300, 260, 96, '@halfway', color=GREEN)]},
 {'id': 'q09', **BEACH, 'say': "So that classic movie scene, where the villain slowly disappears until only a hand is left waving above the sand? That basically can't happen. And Hollywood loved that scene. One analysis found that in the 1960s, almost three percent of all films showed someone sinking in quicksand.",
  'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@classic', 'tick', 0.35), S('@hand', 'bubble', 0.45), S('@basically', 'wrong', 0.45), S('@Hollywood', 'chime', 0.4), S('@percent', 'ding', 0.45)],
  'items': [{'type': 'clapper', 'x': 480, 'y': 520, 'size': 1.2, 'text': 'SCENE 1', 'clap': 0.6, 'in': 0},
    *pit(1350, 620, 'sand', [G(1350, 'pointUp', 'scared', y=1250, in_='@villain')]),
    T("CAN'T HAPPEN!", 1350, 260, 96, '@basically', color=RED, out='@percent'),
    T('~3% OF 1960s FILMS!', 960, 230, 86, '@percent', color=Y)]},
 # ---------- COMO ESCAPAR ----------
 {'id': 'q10', **WILD, 'say': "So if you ever do get stuck, what should you do? First, stay calm and stop thrashing. Panic is your worst enemy, because every frantic kick makes the sand runnier and pulls you deeper. Then drop anything heavy, like a backpack, so you're as light as possible.",
  'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@stuck', 'bubble', 0.4), S('@calm', 'chime', 0.4), S('@Panic', 'wrong', 0.45), S('@frantic', 'splash', 0.4), S('@drop', 'thud', 0.4)],
  'items': [*pit(1250, 760, 'sand', [G(1250, 'scared', 'scared', [K('@calm', 'stand', 'determined'), K('@frantic', 'scared', 'scared'), K('@drop', 'stand', 'neutral')], y=1000)]),
    T('1. STAY CALM', 520, 280, 90, '@calm', color=GREEN, out='@Panic'),
    T('PANIC = DEEPER', 520, 280, 86, '@Panic', color=RED, out='@drop'),
    T('2. DROP HEAVY\nSTUFF', 520, 300, 80, '@drop', color=Y),
    {'type': 'box', 'x': 1000, 'y': 900, 'in': '@backpack'}]},
 {'id': 'q11', **WILD, 'say': "Next, wiggle your legs, gently, in small circles. This lets water flow back into the packed sand around you and loosens its grip. It's like working a stuck boot out of mud. Little by little, never yanking. Slow movements are the secret to beating quicksand.",
  'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@wiggle', 'swish', 0.4), S('@water', 'bubble', 0.4), S('@loosens', 'pop', 0.4), S('@boot', 'pop', 0.35), S('@movements', 'ding', 0.45)],
  'items': [*pit(1250, 760, 'sand', [G(1250, 'stand', 'determined', [K('@movements', 'cheer', 'happy')], y=1000)]),
    {'type': 'arrow', 'x': 1130, 'y': 1000, 'x2': 1180, 'y2': 950, 'bend': 40, 'color': BLUE, 'in': '@water'},
    {'type': 'arrow', 'x': 1370, 'y': 1000, 'x2': 1320, 'y2': 950, 'bend': -40, 'color': BLUE, 'in': '@water+0.2'},
    T('3. WIGGLE\nGENTLY', 520, 300, 96, '@wiggle', color=Y, out='@boot'),
    {'type': 'shoe', 'x': 520, 'y': 640, 'in': '@boot', 'out': '@movements'},
    T('LIKE A BOOT\nIN MUD', 520, 300, 86, '@boot', color=OR, out='@movements'),
    T('SLOW = SECRET', 520, 280, 90, '@movements', color=GREEN)]},
 {'id': 'q12', **WILD, 'say': "Then, lean back, as if you're lying down in a pool. Spreading your weight over a bigger area stops you sinking any further, and lets your legs slowly float up toward the surface. Remember, quicksand is denser than you are. If you let it, it will hold you up.",
  'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@lean', 'swish', 0.4), S('@Spreading', 'pop', 0.35), S('@float', 'magic', 0.4), S('@denser', 'ding', 0.4), S('@hold', 'cheer', 0.4)],
  'items': [*pit(1150, 900, 'sand', [G(1150, 'stand', 'neutral', [K('@lean', 'lie', 'neutral'), K('@hold', 'lie', 'happy')], y=1000,
        to=[{'at': '@lean', 'x': 1150, 'y': 1000}, {'at': '@lean+0.2', 'x': 1150, 'y': 1075}, {'at': '@float', 'x': 1150, 'y': 1075}, {'at': '@float+1.5', 'x': 1150, 'y': 1058}])]),
    T('4. LEAN BACK', 960, 250, 96, '@lean', color=Y, out='@denser'),
    T('DENSER THAN YOU', 960, 250, 90, '@denser', color=BLUE, out='@hold'),
    T('IT HOLDS YOU UP!', 960, 250, 96, '@hold', color=GREEN)]},
 {'id': 'q13', **WILD, 'say': "Finally, once you're floating, use your arms to paddle, and inch your way toward solid ground, like a slow-motion backstroke. It might take a while, but with patience, you can get yourself out. And if a friend is nearby, holding out a branch makes it much easier.",
  'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@paddle', 'splash', 0.35), S('@backstroke', 'swish', 0.35), S('@patience', 'clock', 0.35), S('@friend', 'ding', 0.4), S('@branch', 'cheer', 0.4)],
  'items': [*pit(1150, 900, 'sand', [G(1300, 'lie', 'determined', [K('@patience', 'lie', 'happy')], y=1058,
        to=[{'at': '@paddle', 'x': 1300, 'y': 1058}, {'at': '@friend', 'x': 900, 'y': 1058}])]),
    G(420, 'point', 'happy', hold='cane', in_='@friend'),
    T('5. PADDLE TO\nTHE EDGE', 960, 270, 86, '@paddle', color=Y, out='@patience'),
    T('PATIENCE!', 960, 250, 110, '@patience', color=GREEN, out='@friend'),
    T('A FRIEND HELPS', 1150, 250, 90, '@friend', color=Y)]},
 # ---------- O PERIGO VERDADEIRO ----------
 {'id': 'q14', **BEACH, 'say': "So quicksand on its own rarely kills anyone. The real danger is what comes next. On some beaches and river mouths, people stuck in mud or sand have been caught by the rising tide. The quicksand doesn't drown you. The sea does, if you can't get out in time.",
  'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@rarely', 'ding', 0.35), S('@danger', 'drumroll', 0.4), S('@tide', 'splash', 0.45), S('@sea', 'splash', 0.45), S('@time', 'clock', 0.4)],
  'items': [*pit(960, 700, 'mud', [G(960, 'scared', 'worried', [K('@tide', 'scared', 'scared')], y=1030)]),
    {'type': 'sea', 'x': 960, 'y': 1120, 'w': 2400, 'color': '#64b5f6', 'in': '@tide', 'to': [{'at': '@tide', 'y': 1120}, {'at': '@time', 'y': 1000}]},
    T('RARELY DEADLY', 960, 230, 96, '@rarely', color=GREEN, out='@danger'),
    T('THE REAL DANGER:', 960, 230, 90, '@danger', color=Y, out='@tide'),
    T('THE TIDE!', 960, 230, 130, '@tide', color=BLUE)]},
 {'id': 'q15', **BEACH, 'say': "One famous place for this is Morecambe Bay, in England. At low tide, it's a huge, flat plain of sand and mud, dotted with patches of quicksand. But when the tide turns, it's said to come in as fast as a galloping horse, filling channels in minutes and cutting people off.",
  'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@Morecambe', 'chime', 0.4), S('@low', 'swish', 0.35), S('@patches', 'bubble', 0.4), S('@galloping', 'drumroll', 0.45), S('@cutting', 'wrong', 0.4)],
  'items': [{'type': 'quicksand', 'x': 500, 'y': 900, 'w': 420, 'kind': 'mud', 'in': '@patches'},
    {'type': 'quicksand', 'x': 1450, 'y': 900, 'w': 520, 'kind': 'sand', 'in': '@patches+0.3'},
    {'type': 'sea', 'x': 960, 'y': 1200, 'w': 2400, 'color': '#64b5f6', 'in': '@galloping', 'to': [{'at': '@galloping', 'y': 1200}, {'at': '@cutting', 'y': 960}]},
    G(960, 'stand', 'happy', [K('@galloping', 'run', 'scared')], to=[{'at': '@galloping', 'x': 960, 'y': 900}, {'at': '@cutting', 'x': 1500, 'y': 900}]),
    T('MORECAMBE BAY,\nENGLAND', 960, 260, 86, '@Morecambe', color=Y, out='@low'),
    T('SAND + MUD + QUICKSAND', 960, 240, 70, '@low', color=SAND, out='@galloping'),
    T('FAST AS A HORSE?!', 960, 240, 90, '@galloping', color=RED)]},
 {'id': 'q16', **BEACH, 'say': "That's why, since 1548, the bay has had an official Guide to the Sands, appointed by the Crown. The guide reads the shifting sands, and leads walkers safely across the bay. Without one, even people who know the area well can get into serious trouble.",
  'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@official', 'chime', 0.4), S('@Crown', 'ding', 0.45), S('@shifting', 'swish', 0.4), S('@leads', 'pop', 0.35), S('@Without', 'wrong', 0.4)],
  'items': [G(300, 'walk', 'proud', acc=['cap'], hold='cane', to=[{'at': 0, 'x': 300}, {'at': '@Without', 'x': 1100}]),
    G(80, 'walk', 'happy', s=0.9, to=[{'at': 0, 'x': 80}, {'at': '@Without', 'x': 860}]),
    G(-120, 'walk', 'happy', s=0.9, to=[{'at': 0, 'x': -120}, {'at': '@Without', 'x': 640}]),
    {'type': 'quicksand', 'x': 1550, 'y': 900, 'w': 460, 'kind': 'sand', 'in': 0},
    T('GUIDE TO THE SANDS', 960, 230, 90, '@Guide', color=Y, out='@Crown'),
    T('SINCE 1548!', 960, 230, 110, '@Crown', color=OR, out='@Without'),
    T("DON'T GO ALONE", 960, 230, 96, '@Without', color=RED)]},
 {'id': 'q17', **BEACH, 'say': "Across the Channel, in France, the famous island abbey of Mont-Saint-Michel sits in a bay with some of the biggest tides in Europe, and patches of quicksand. Every year, thousands of visitors walk across the sand to the island, and the safe way to do it is with a trained guide.",
  'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@France', 'chime', 0.4), S('@biggest', 'splash', 0.4), S('@quicksand', 'bubble', 0.4), S('@Every', 'pop', 0.35), S('@safe', 'ding', 0.45)],
  'items': [{'type': 'castle', 'x': 1400, 'y': 900, 'in': 0},
    {'type': 'quicksand', 'x': 560, 'y': 900, 'w': 460, 'kind': 'sand', 'in': '@quicksand'},
    T('MONT-SAINT-MICHEL', 960, 220, 86, '@Mont', color=Y, out='@biggest'),
    T('HUGE TIDES', 960, 220, 110, '@biggest', color=BLUE, out='@Every'),
    T('GO WITH A GUIDE', 700, 230, 90, '@safe', color=GREEN),
    G(300, 'walk', 'happy', acc=['cap'], hold='cane', in_='@Every', to=[{'at': '@Every', 'x': 300}, {'at': '@safe+2', 'x': 900}])]},
 # ---------- AREIA SECA ----------
 {'id': 'q18', **PAPER, 'say': "Quicksand doesn't even need water. In 2004, Dutch scientists made dry quicksand in the lab, using super-fine, fluffy sand. When they dropped a ball onto it, the ball vanished, and a jet of sand shot up into the air. Some scientists think it could exist in deserts, or even on other planets.",
  'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@dry', 'swish', 0.4), S('@dropped', 'whoosh', 0.4), S('@vanished', 'pop', 0.45), S('@jet', 'whooshup', 0.5), S('@planets', 'magic', 0.4)],
  'items': [G(400, 'think', 'wow', [K('@jet', 'shock', 'shock'), K('@planets', 'pointUp', 'excited')], acc=['glasses']),
    *pit(1300, 560, 'sand', [
      {'type': 'ball', 'x': 1300, 'y': 420, 'd': 70, 'color': RED, 'in': '@dropped', 'out': '@jet+1',
       'to': [{'at': '@dropped', 'y': 420}, {'at': '@dropped+0.5', 'y': 880}, {'at': '@vanished', 'y': 980}]}]),
    {'type': 'burst', 'x': 1300, 'y': 760, 'r': 140, 'color': SAND, 'in': '@jet', 'out': '@jet+1.2'},
    T('DRY QUICKSAND!', 1300, 230, 90, '@dry', color=Y, out='@jet'),
    T('SAND JET!', 1300, 230, 110, '@jet', color=OR, out='@planets'),
    T('ON OTHER PLANETS?', 1300, 230, 80, '@planets', color=PURPLE)]},
 # ---------- MARTE ----------
 {'id': 'q19', **MARS, 'say': "And on Mars, soft sand has already claimed a victim. In 2009, NASA's Spirit rover broke through a crust of soil into soft, loose sand hiding underneath. Its wheels spun, and spun, and dug themselves in deeper. For months, engineers on Earth tried everything to drive it out.",
  'cam': {'z0': 1.0, 'z1': 1.06},
  'sfx': [S('@claimed', 'drumroll', 0.4), S('@Spirit', 'ding', 0.4), S('@broke', 'snap', 0.45), S('@spun', 'glitch', 0.4), S('@months', 'clock', 0.4)],
  'items': [*pit(960, 800, 'sand', [{'type': 'rover', 'x': 960, 'y': 900, 'spin': True, 'in': 0,
       'to': [{'at': '@broke', 'y': 900}, {'at': '@broke+0.8', 'y': 930}, {'at': '@deeper', 'y': 930}, {'at': '@deeper+1.5', 'y': 955}]}]),
    T('SPIRIT ROVER, 2009', 960, 220, 90, '@Spirit', color=Y, out='@spun'),
    T('STUCK!', 960, 220, 130, '@spun', color=RED, out='@months'),
    T('MONTHS OF TRYING', 960, 220, 90, '@months', color=OR)]},
 {'id': 'q20', **MARS, 'say': "They even built a copy of Spirit in a sandbox on Earth, to practice escape moves. Nothing worked. In 2010, NASA turned Spirit into a stationary science station, and after a long, cold Martian winter, it never called home again. A robot worth millions, stopped by sand on another planet.",
  'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@copy', 'typing', 0.35), S('@Nothing', 'wrong', 0.45), S('@stationary', 'ding', 0.4), S('@winter', 'freeze', 0.4), S('@robot', 'chime', 0.4)],
  'items': [*pit(1250, 760, 'sand', [{'type': 'rover', 'x': 1250, 'y': 955, 'in': 0}]),
    G(420, 'think', 'think', [K('@Nothing', 'facepalm', 'sad'), K('@robot', 'sad', 'sad')], acc=['headset']),
    {'type': 'zzz', 'x': 1420, 'y': 600, 'in': '@winter'},
    T('NOTHING WORKED', 960, 220, 90, '@Nothing', color=RED, out='@stationary'),
    T('A STATIONARY\nSCIENCE STATION', 960, 240, 80, '@stationary', color=Y, out='@robot'),
    T('STOPPED BY SAND', 960, 220, 96, '@robot', color=OR)]},
 # ---------- PÂNTANOS ----------
 {'id': 'q21', **WILD, 'say': "Back on Earth, there's another kind of trap: bogs. These soggy wetlands are full of wet, spongy peat that can grab your boots and make every step a struggle. And bogs have an amazing talent: they preserve things. The water is cold, acidic, and has almost no oxygen, so things barely rot.",
  'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@bogs', 'bubble', 0.45), S('@spongy', 'bubble', 0.4), S('@talent', 'magic', 0.4), S('@preserve', 'ding', 0.4), S('@cold', 'freeze', 0.4)],
  'items': [*pit(1250, 860, 'bog', [G(1250, 'stand', 'worried', [K('@preserve', 'think', 'wow')], y=960)]),
    T('BOGS', 560, 260, 140, '@bogs', color=GREEN, out='@talent'),
    T('THEY PRESERVE\nTHINGS', 560, 280, 86, '@preserve', color=Y, out='@cold'),
    T('COLD + ACIDIC\n+ NO OXYGEN', 560, 290, 80, '@cold', color=BLUE)]},
 {'id': 'q22', **WILD, 'say': "In 1950, two brothers cutting peat in Denmark found a man's face looking up at them. He looked so fresh, they thought it was a recent crime. But he'd been lying there for about two thousand four hundred years. Today, he's known as the Tollund Man.",
  'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@Denmark', 'chime', 0.4), S('@face', 'thud', 0.45), S('@fresh', 'think', 0.35), S('@thousand', 'drumroll', 0.45), S('@Tollund', 'ding', 0.45)],
  'items': [G(380, 'stand', 'neutral', [K('@face', 'shock', 'shock'), K('@thousand', 'shock', 'wow')]),
    *pit(1250, 760, 'bog', [G(1250, 'lie', 'asleep', y=1058, in_='@face')]),
    T('DENMARK, 1950', 1150, 240, 96, '@Denmark', color=Y, out='@thousand'),
    T('~2,400 YEARS OLD!', 1150, 240, 90, '@thousand', color=OR, out='@Tollund'),
    T('THE TOLLUND MAN', 1150, 240, 96, '@Tollund', color=GREEN)]},
 # ---------- ALCATRÃO ----------
 {'id': 'q23', **DUSK, 'say': "Now for the stickiest trap of all. Right in Los Angeles, natural asphalt has been oozing out of the ground for tens of thousands of years, forming the La Brea Tar Pits. Rainwater and leaves often covered the sticky surface, so to an animal, it looked like solid ground, or a nice place to drink.",
  'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@stickiest', 'drumroll', 0.4), S('@asphalt', 'bubble', 0.45), S('@Brea', 'chime', 0.4), S('@Rainwater', 'splash', 0.35), S('@drink', 'pop', 0.4)],
  'items': [{'type': 'quicksand', 'x': 1150, 'y': 900, 'w': 1000, 'kind': 'tar', 'in': 0, 'out': '@Rainwater', 'exit': 'none'},
    {'type': 'quicksand', 'x': 1150, 'y': 900, 'w': 1000, 'kind': 'bog', 'in': '@Rainwater', 'enter': 'none'},
    *[{'type': 'leaf', 'x': x, 'y': 905, 'in': '@leaves+%.1f' % (i * 0.15)} for i, x in enumerate([820, 1000, 1180, 1360, 1500])],
    T('LA BREA TAR PITS', 960, 230, 96, '@Brea', color=Y, out='@Rainwater'),
    T('LOOKS LIKE GROUND...', 960, 230, 86, '@solid', color=GREEN, out='@drink'),
    T('...OR WATER!', 960, 230, 100, '@drink', color=BLUE),
    {'type': 'deer', 'x': 300, 'y': 900, 'in': '@animal'}]},
 {'id': 'q24', **DUSK, 'say': "A thirsty mammoth wades in, and gets stuck. Its cries attract hungry predators, like dire wolves and saber-toothed cats, who rush in for an easy meal, and get stuck too. That's why the tar pits are packed with predators. Scientists have pulled out more than three and a half million fossils.",
  'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@mammoth', 'thud', 0.45), S('@stuck', 'bubble', 0.45), S('@cries', 'honk', 0.4), S('@dire', 'bark', 0.4), S('@rush', 'whoosh', 0.4), S('@million', 'ding', 0.45)],
  'items': [*pit(1250, 900, 'tar', [
      {'type': 'mammoth', 'x': 1300, 'y': 900, 'size': 0.9, 'in': 0, 'to': [{'at': '@stuck', 'y': 900}, {'at': '@stuck+1.2', 'y': 960}]},
      {'type': 'dog', 'x': 150, 'y': 900, 'color': '#8d8d8d', 'walk': True, 'in': '@dire',
       'to': [{'at': '@dire', 'x': 150, 'y': 900}, {'at': '@rush', 'x': 600, 'y': 900}, {'at': '@too', 'x': 900, 'y': 945}]},
      {'type': 'jaguar', 'x': -100, 'y': 900, 'color': '#c8a165', 'size': 0.8, 'walk': True, 'in': '@saber',
       'to': [{'at': '@saber', 'x': -100, 'y': 900}, {'at': '@too', 'x': 420, 'y': 900}]}]),
    T('STUCK!', 960, 220, 130, '@stuck', color=RED, out='@predators'),
    T('PREDATORS GET\nSTUCK TOO', 960, 250, 86, '@too', color=OR, out='@million'),
    T('3.5 MILLION+\nFOSSILS!', 960, 250, 96, '@million', color=Y)]},
 # ---------- DOLINAS ----------
 {'id': 'q25', **STREET, 'say': "Sometimes, the ground itself just disappears. In 2010, a giant sinkhole opened up in Guatemala City, about twenty meters wide and deeper than a ten-story building. It swallowed a three-story building, and left a hole so round it looked like someone had punched straight down into the Earth.",
  'cam': {'z0': 1.0, 'z1': 1.06, 'shake': [QK('@swallowed', 2.0, 16)]},
  'sfx': [S('@disappears', 'rumble', 0.45), S('@sinkhole', 'rumble', 0.5), S('@twenty', 'ding', 0.4), S('@swallowed', 'thud', 0.55), S('@punched', 'snap', 0.45)],
  'items': [{'type': 'house', 'x': 960, 'y': 900, 'in': 0, 'out': '@swallowed', 'exit': 'none'},
    {'type': 'sinkhole', 'x': 960, 'y': 900, 'w': 640, 'grow': 1.5, 'in': '@swallowed'},
    {'type': 'burst', 'x': 960, 'y': 820, 'r': 160, 'color': '#a1887f', 'in': '@swallowed', 'out': '@swallowed+1'},
    {'type': 'car', 'x': 1600, 'y': 900, 'in': 0},
    T('GUATEMALA CITY, 2010', 960, 220, 80, '@Guatemala', color=Y, out='@twenty'),
    T('~20 M WIDE', 960, 220, 110, '@twenty', color=OR, out='@swallowed'),
    T('GONE!', 960, 220, 140, '@swallowed', color=RED)]},
 {'id': 'q26', **{'bg': 'cavelit'}, 'say': "Most sinkholes form where the ground is made of limestone. Rainwater is slightly acidic, and over thousands of years it slowly dissolves the rock, carving out hidden caves. When the roof of a cave gets too thin, it collapses. Florida is built on limestone, and it has more sinkholes than any other US state.",
  'cam': {'z0': 1.0, 'z1': 1.05, 'shake': [QK('@collapses', 1.8, 18)]},
  'sfx': [S('@limestone', 'knock', 0.4), S('@acidic', 'bubble', 0.4), S('@dissolves', 'sparkle', 0.35), S('@collapses', 'rumble', 0.55), S('@Florida', 'chime', 0.4)],
  'items': [{'type': 'stalactites', 'x': 960, 'y': 0, 'w': 1920, 'in': 0},
    {'type': 'rain', 'x': 960, 'y': 140, 'w': 1200, 'n': 30, 'color': BLUE, 'in': '@Rainwater', 'out': '@collapses'},
    {'type': 'rubble', 'x': 960, 'y': 900, 'w': 700, 'in': '@collapses'},
    T('LIMESTONE', 960, 300, 110, '@limestone', color=Y, out='@acidic'),
    T('ACID RAIN\nDISSOLVES ROCK', 960, 320, 86, '@acidic', color=BLUE, out='@collapses'),
    T('COLLAPSE!', 960, 300, 130, '@collapses', color=RED, out='@Florida'),
    T('FLORIDA:\nSINKHOLE STATE', 960, 320, 90, '@Florida', color=OR)]},
 {'id': 'q27', **WILD, 'say': "And in Indonesia, in 2006, the ground near a gas drilling site started erupting mud. The mud volcano, nicknamed Lusi, kept gushing for years. It buried whole villages under a lake of hot mud, and forced tens of thousands of people to leave their homes.",
  'cam': {'z0': 1.0, 'z1': 1.05, 'shake': [QK('@erupting', 2.0, 12)]},
  'sfx': [S('@Indonesia', 'chime', 0.4), S('@erupting', 'rumble', 0.5), S('@Lusi', 'bubble', 0.45), S('@buried', 'thud', 0.45), S('@tens', 'wrong', 0.4)],
  'items': [*pit(960, 1500, 'mud', [
      {'type': 'house', 'x': x, 'y': 900, 'in': 0, 'to': [{'at': '@buried', 'y': 900}, {'at': '@buried+2', 'y': 1010}]} for x in (520, 1400)]),
    {'type': 'burst', 'x': 960, 'y': 840, 'r': 130, 'color': '#8d6e63', 'in': '@erupting', 'out': '@Lusi+1'},
    T('LUSI MUD VOLCANO', 960, 220, 90, '@Lusi', color=OR, out='@buried'),
    T('VILLAGES BURIED', 960, 220, 96, '@buried', color=RED, out='@tens'),
    T('TENS OF THOUSANDS\nHAD TO LEAVE', 960, 250, 80, '@tens', color=Y)]},
 {'id': 'q28', **{'bg': 'grassland', 'ground': 900}, 'say': "There's even quick clay, found in places like Norway, Sweden and Canada. It's clay that formed under the sea long ago. It can sit firm for centuries, but when it's disturbed, it can suddenly turn to liquid, and whole hillsides can flow away like a river.",
  'cam': {'z0': 1.0, 'z1': 1.05, 'shake': [QK('@disturbed', 2.5, 14)]},
  'sfx': [S('@clay', 'pop', 0.4), S('@sea', 'splash', 0.35), S('@firm', 'knock', 0.4), S('@disturbed', 'rumble', 0.5), S('@river', 'splash', 0.45)],
  'items': [*[{'type': 'tree', 'x': x, 'y': 900, 'in': 0, 'to': [{'at': '@hillsides', 'x': x}, {'at': '@river', 'x': x - 420}]} for x in (1200, 1650)],
    {'type': 'house', 'x': 1450, 'y': 900, 'in': 0, 'to': [{'at': '@hillsides', 'x': 1450}, {'at': '@river', 'x': 1030}]},
    G(380, 'stand', 'neutral', [K('@disturbed', 'shock', 'shock'), K('@hillsides', 'scared', 'scared')]),
    T('QUICK CLAY', 960, 230, 120, '@clay', color=Y, out='@firm'),
    T('FIRM FOR CENTURIES...', 960, 230, 86, '@firm', color=GREEN, out='@liquid'),
    T('...THEN LIQUID!', 960, 230, 100, '@liquid', color=RED)]},
 # ---------- DICAS ----------
 {'id': 'q29', **PAPER, 'say': "So how do you avoid all this in the first place? Watch out for ground that looks wet and smooth, or ripples when you step. Carry a walking stick to test the ground ahead. Check tide times before exploring beaches and mudflats. And never go out alone.",
  'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@avoid', 'think', 0.4), S('@Watch', 'pop', 0.35), S('@Carry', 'pop', 0.35), S('@tide', 'pop', 0.35), S('@never', 'ding', 0.45)],
  'items': [G(420, 'present', 'determined', [K('@never', 'point', 'determined')], hold='cane'),
    {'type': 'checklist', 'x': 1250, 'y': 250, 'w': 700, 'items': ['Wet, smooth ground?', 'Test with a stick', 'Check tide times', 'Never go alone'], 'step': 3.0, 'in': '@Watch'}]},
 # ---------- ENTÃO? ----------
 {'id': 'q30', **WILD, 'say': "So what would happen if you fell into quicksand? You'd sink, maybe up to your waist, and you'd feel very stuck. But you wouldn't vanish beneath the surface. Stay calm, lean back, float, and wiggle your way out slowly. The sand isn't the enemy. Panic is.",
  'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@happen', 'drumroll', 0.4), S('@waist', 'bubble', 0.4), S('@vanish', 'wrong', 0.35), S('@calm', 'chime', 0.4), S('@enemy', 'cheer', 0.45)],
  'items': [*pit(1250, 800, 'sand', [G(1250, 'scared', 'scared', [K('@calm', 'stand', 'determined'), K('@lean', 'lie', 'neutral'), K('@enemy', 'cheer', 'proud')], y=1040,
        to=[{'at': '@lean', 'x': 1250, 'y': 1040}, {'at': '@lean+0.2', 'x': 1250, 'y': 1058}, {'at': '@enemy', 'x': 1250, 'y': 1058}, {'at': '@enemy+0.6', 'x': 1760, 'y': 900}])]),
    T('WAIST-DEEP,\nNOT GONE', 560, 260, 86, '@waist', color=Y, out='@calm'),
    T('CALM · LEAN\nFLOAT · WIGGLE', 560, 270, 76, '@calm', color=GREEN, out='@enemy'),
    T('PANIC IS\nTHE ENEMY', 560, 270, 96, '@enemy', color=RED)]},
 {'id': 'q31', **SKY, 'say': "Would you know what to do if you got stuck in quicksand? Tell me in the comments. And if you enjoyed this, subscribe for more what-ifs. See you in the next one!",
  'hold': 0.8,
  'sfx': [S('@stuck', 'bubble', 0.35), S('@comments', 'pop', 0.4), S('@subscribe', 'ding', 0.45)],
  'items': [G(1350, 'wave', 'happy'),
    T('WOULD YOU\nKNOW WHAT TO DO?', 620, 330, 80, '@stuck', color=Y),
    T('SUBSCRIBE!', 620, 600, 110, '@subscribe', color=RED)]},
]

# 'in_' é atalho para 'in' em bonecos (G usa 'in' como palavra reservada do Python)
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
 'id': 'ep46-quicksand', 'title': 'What If You Fell Into Quicksand?', 'voice': 'am_michael', 'speed': 1.05, 'accent': '#e6cfa3', 'captions': 'long',
 'music': {'mood': 'quirky', 'seed': 346, 'vol': 0.07},
 'scenes': scenes,
 'chapters': [['q01', 'The ground turns soft'], ['q03', 'What quicksand really is'], ['q05', 'Why you get stuck'], ['q07', 'Can it swallow you?'],
              ['q09', 'The Hollywood myth'], ['q10', 'How to escape'], ['q14', 'The real danger: tides'], ['q15', 'Morecambe Bay'],
              ['q17', 'Mont-Saint-Michel'], ['q18', 'Dry quicksand'], ['q19', 'Stuck on Mars'], ['q21', 'Bogs and the Tollund Man'],
              ['q23', 'The La Brea Tar Pits'], ['q25', 'Sinkholes'], ['q27', 'A mud volcano'], ['q28', 'Quick clay'], ['q29', 'How to stay safe'],
              ['q30', 'So what would happen?']],
 'short': {'header': 'Can quicksand swallow you? 🏖️', 'scenes': [
   {'id': 'qx1', **WILD, 'say': "Hollywood got quicksand completely wrong. Here's what really happens.", 'cam': {'z0': 1.06, 'z1': 1.0},
    'sfx': [S('@Hollywood', 'chime', 0.4), S('@wrong', 'wrong', 0.45)],
    'items': [*pit(960, 700, 'sand', [{**G(960, 'pointUp', 'scared', y=1250), 'in': 0}]), T('HOLLYWOOD\nGOT IT WRONG', 960, 300, 100, '@wrong', color=Y)]},
   'q07', 'q08', outro('qo1', 'Full video on the channel.')]},
 'extra_shorts': [{
   'header': 'The sticky trap that caught mammoths 🦣', 'title': 'This sticky trap in Los Angeles caught mammoths 🦣 #whatif #science',
   'description': "For tens of thousands of years, natural asphalt at the La Brea Tar Pits trapped mammoths, dire wolves and saber-toothed cats. Full video on the channel! #whatif #science #fossils #animation",
   'scenes': [
     {'id': 'qx2', **DUSK, 'say': "There's a sticky trap in the middle of Los Angeles that caught mammoths.", 'cam': {'z0': 1.06, 'z1': 1.0},
      'sfx': [S('@sticky', 'bubble', 0.45), S('@mammoths', 'thud', 0.45)],
      'items': [*pit(960, 900, 'tar', [{'type': 'mammoth', 'x': 960, 'y': 960, 'size': 0.9, 'in': 0}]), T('A TRAP FOR\nMAMMOTHS?!', 960, 260, 100, '@mammoths', color=Y)]},
     'q23', 'q24', outro('qo2', 'Full video on the channel.')]}],
 'thumb': {'bg': 'wild', 'items': [
   {'type': 'tree', 'x': 230, 'y': 900},
   {'type': 'quicksand', 'x': 1000, 'y': 900, 'w': 1100, 'kind': 'sand'},
   {'type': 'guy', 'x': 1000, 'y': 1075, 'pose': 'scared', 'face': 'scared'},
   {'type': 'quicksand', 'x': 1000, 'y': 900, 'w': 1100, 'kind': 'sand', 'front': True},
   {'type': 'text', 'text': 'STUCK IN\nQUICKSAND!', 'font': 'title', 'size': 150, 'color': '#ffd54a', 'outline': '#1f1d1a', 'x': 960, 'y': 250}]},
 'meta': {
  'titles': ['What If You Fell Into Quicksand?', 'Can Quicksand Really Swallow You? (Animated)', 'How to Escape Quicksand, Explained'],
  'description': ("What would really happen if you fell into quicksand?\n\n"
                  "In this animated what-if, we find out what quicksand actually is, why it grips your legs so tightly, whether it can swallow you whole, "
                  "and the surprising, slow way to escape. Then we visit the real dangers: racing tides at Morecambe Bay and Mont-Saint-Michel, "
                  "dry quicksand made in a lab, the Mars rover that got stuck in soft sand, the 2,400-year-old Tollund Man, the La Brea Tar Pits, "
                  "giant sinkholes, a mud volcano and quick clay.\n\n"
                  "Chapters\n0:00 The ground turns soft\n"
                  "This is entertainment, not official safety advice. Follow local guidance near beaches, mudflats and tides. Numbers are rounded estimates.\n\n"
                  "Would you know what to do if you got stuck in quicksand? Tell me in the comments!\n\n"
                  "#whatif #quicksand #science #animation"),
  'tags': ['what if', 'quicksand', 'how to escape quicksand', 'can quicksand kill you', 'tar pits', 'la brea', 'sinkhole', 'spirit rover', 'tollund man',
           'bog', 'morecambe bay', 'mont saint michel', 'survival', 'stick figure animation', 'hypothetical'],
  'short_title': "Hollywood got quicksand completely wrong 🏖️ #whatif #science",
  'short_description': "Quicksand is about twice as dense as your body, so it can't swallow you whole. You'd float around your waist. Full video on the channel! #whatif #quicksand #science #animation",
  'pinned_comment': "Fun fact: in the 1960s, almost 3% of all films showed someone sinking in quicksand. Would you know what to do if you got stuck? 🏖️👇"},
}
json.dump(ep, open('/home/user/trading/estudio/episodes/ep46-quicksand.json', 'w'), indent=1, ensure_ascii=False)
print('scenes', len(scenes), 'words', sum(len(s['say'].split()) for s in scenes))
for s in scenes: print(s['id'], len(s['say'].split()), end='  ')
print()
