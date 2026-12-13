import json
G = lambda x, pose, face, keys=None, **kw: {'type': 'guy', 'x': x, 'y': kw.pop('y', 900), 'pose': pose, 'face': face, **({'keys': keys} if keys else {}), **kw}
K = lambda at, pose, face, **kw: {'at': at, 'pose': pose, 'face': face, **kw}
T = lambda text, x, y, size, at, **kw: {'type': 'text', 'text': text, 'font': 'title', 'size': size, 'color': kw.pop('color', '#ffffff'), **({'outline': '#1f1d1a'} if 'box' not in kw else {}), 'x': x, 'y': y, 'in': at, **kw}
S = lambda at, name, vol=0.4: {'at': at, 'name': name, 'vol': vol}
BIG = 1.85
HOUSE = lambda x, s=0.4, **kw: {'type': 'house', 'x': x, 'y': 900, 's': s, **kw}
CAR = lambda x, s=0.3, **kw: {'type': 'car', 'x': x, 'y': 900, 's': s, **kw}
TREE = lambda x, size=0.35, **kw: {'type': 'tree', 'x': x, 'y': 900, 'size': size, **kw}

scenes = [
 {'id': 'b01', 'say': "You wake up, stretch, and your head smashes right through the roof. Overnight, you've grown ten times bigger. So, what would life as a giant actually be like?",
  'bg': 'sky', 'ground': 900, 'cam': {'z0': 1.0, 'z1': 1.06, 'punch': [{'at': '@ten', 'amt': 0.08}]},
  'sfx': [S('@stretch', 'whooshup', 0.4), S('@smashes', 'thud', 0.55), S('@ten', 'boing', 0.4), S('@giant', 'magic', 0.4)],
  'items': [{'type': 'cloud', 'x': 1450, 'y': 160, 'w': 240},
    HOUSE(560, 0.75, **{'out': '@grown'}),
    {'type': 'burst', 'x': 560, 'y': 560, 'r': 120, 'color': '#ffb74d', 'in': '@smashes', 'out': '@smashes+0.8'},
    HOUSE(1500, 0.4), CAR(1250), TREE(1700),
    T('10X BIGGER', 1300, 330, 110, '@ten', box='#e53935', rot=-3),
    G(560, 'stand', 'sleepy', [K('@stretch', 'stretch', 'tired'), K('@smashes', 'shock', 'shock', s=1.25), K('@grown', 'stand', 'wow', s=BIG), K('@giant', 'think', 'think', s=BIG)])]},
 {'id': 'b02', 'say': "If you were about 175 centimeters tall, you're now around 17 and a half meters. That's about as tall as a five-story building. Cars look like toys, and houses look like dollhouses.",
  'bg': 'sky', 'ground': 900, 'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@17', 'ding', 0.4), S('@building', 'pop', 0.35), S('@toys', 'honk', 0.35), S('@dollhouses', 'pop', 0.35)],
  'items': [{'type': 'cloud', 'x': 1500, 'y': 150, 'w': 220},
    T('17.5 M', 1300, 300, 140, '@17', color='#ffd54a'),
    {'type': 'skyline', 'x': 1350, 'y': 900, 'w': 520, 'n': 3, 'in': '@building', 's': 0.9},
    CAR(1050, 0.3, **{'in': '@toys', 'moving': True}), HOUSE(1650, 0.4, **{'in': '@dollhouses'}),
    G(560, 'hips', 'proud', [K('@building', 'point', 'happy'), K('@toys', 'present', 'grin')], s=BIG)]},
 {'id': 'b03', 'say': "But here's the problem. Your height went up ten times, but your weight goes up a thousand times, because you grew in every direction: taller, wider and thicker. Instead of 70 kilos, you'd weigh about 70 tonnes. That's heavier than ten elephants.",
  'bg': 'yellow', 'ground': 900, 'cam': {'z0': 1.0, 'z1': 1.05, 'punch': [{'at': '@thousand', 'amt': 0.07}]},
  'sfx': [S('@problem', 'wrong', 0.35), S('@thousand', 'boing', 0.4), S('@tonnes', 'thud', 0.55), S('@elephants', 'pop', 0.35)],
  'items': [
    {'type': 'bignum', 'x': 1300, 'y': 380, 'prefix': 'x', 'value': 10, 'label': 'HEIGHT', 'size': 200, 'in': '@height', 'out': '@thousand'},
    {'type': 'bignum', 'x': 1300, 'y': 380, 'prefix': 'x', 'value': 1000, 'label': 'WEIGHT', 'size': 200, 'in': '@thousand', 'out': '@instead'},
    {'type': 'scale', 'x': 1300, 'y': 900, 'w': 420, 'text': '70 KG', 'in': '@instead', 'out': '@tonnes', 'exit': 'none'},
    {'type': 'scale', 'x': 1300, 'y': 900, 'w': 420, 'text': '70,000 KG', 'warn': True, 'in': '@tonnes', 'enter': 'none'},
    T('70 TONNES', 1300, 560, 130, '@tonnes', color='#e53935'),
    T('> 10 ELEPHANTS', 1300, 330, 90, '@elephants', box='#e53935', rot=-3),
    G(560, 'stand', 'neutral', [K('@problem', 'think', 'worried'), K('@thousand', 'shock', 'shock'), K('@tonnes', 'facepalm', 'dizzy')])]},
 {'id': 'b04', 'say': "And your bones? Their strength depends on how thick they are, and that only goes up a hundred times. So every bone has to carry ten times more stress than before. Galileo figured this out almost 400 years ago: make an animal much bigger without changing its shape, and its bones can't hold it up.",
  'bg': 'paper', 'ground': 900, 'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@bones', 'pop', 0.35), S('@hundred', 'ding', 0.35), S('@stress', 'scratch', 0.35), S('@galileo', 'chime', 0.4), S('@hold', 'thud', 0.5)],
  'items': [
    {'type': 'chart', 'x': 1250, 'y': 760, 'w': 760, 'h': 520, 'bars': [10, 100, 1000], 'labels': ['HEIGHT x10', 'BONES x100', 'WEIGHT x1000'], 'colors': ['#64b5f6', '#81c784', '#e57373'], 'in': '@strength', 'out': '@galileo'},
    T('10X MORE STRESS', 1250, 140, 80, '@stress', box='#e53935', rot=-2, out='@galileo'),
    {'type': 'books', 'x': 1250, 'y': 900, 'in': '@galileo'},
    T('GALILEO, 1638', 1250, 420, 90, '@galileo', color='#ffd54a'),
    {'type': 'crack', 'x': 500, 'y': 905, 'w': 260, 'in': '@hold'},
    G(500, 'stand', 'neutral', [K('@bones', 'think', 'worried'), K('@stress', 'scared', 'scared'), K('@galileo', 'present', 'think'), K('@hold', 'kneel', 'dizzy')])]},
 {'id': 'b05', 'say': "That's why real giants are built differently. The biggest dinosaurs had thick legs, like tree trunks. And the blue whale, the largest animal that has ever lived, lets the water carry its weight.",
  'bg': 'ocean', 'ground': 900, 'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@dinosaurs', 'thud', 0.45), S('@whale', 'splash', 0.4), S('@water', 'bubble', 0.4)],
  'items': [
    {'type': 'dino', 'x': 560, 'y': 900, 's': 0.8, 'in': '@dinosaurs', 'kind': 'long', 'out': '@whale'},
    T('LEGS LIKE\nTREE TRUNKS', 560, 160, 64, '@thick', color='#ffd54a', out='@whale'),
    {'type': 'sea', 'x': 960, 'y': 640, 'in': '@whale'},
    {'type': 'whale', 'x': 1400, 'y': 780, 's': 0.8, 'in': '@whale'},
    T('WATER DOES\nTHE LIFTING', 1400, 330, 70, '@carry', color='#ffffff')]},
 {'id': 'b06', 'say': "Then there's food. A body that big would burn hundreds of thousands of calories every day. That's hundreds of burgers, every single day, just to keep going.",
  'bg': 'peach', 'ground': 900, 'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@food', 'pop', 0.35), S('@hundreds', 'cash', 0.35), S('@burgers', 'boing', 0.35), S('@going', 'pop', 0.3)],
  'items': [
    {'type': 'fridge', 'x': 1350, 'y': 900, 'w': 260, 'h': 420, 'text': 'EMPTY', 'in': '@food'},
    T('300,000+\nCALORIES/DAY', 1300, 250, 80, '@calories', color='#e53935'),
    T('= HUNDREDS\nOF BURGERS', 1300, 250, 80, '@burgers', box='#43a047', rot=-3),
    G(560, 'stand', 'neutral', [K('@food', 'hips', 'happy'), K('@calories', 'shock', 'wow'), K('@burgers', 'sad', 'cry')])]},
 {'id': 'b07', 'say': "You'd also overheat. Your body makes heat with its whole volume, which went up a thousand times. But it loses heat through your skin, which only went up a hundred. That's one reason elephants have huge, flappy ears: they help them cool down.",
  'bg': 'yellow', 'ground': 900, 'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@overheat', 'alarm', 0.3), S('@thousand', 'ding', 0.35), S('@skin', 'pop', 0.35), S('@ears', 'boing', 0.35)],
  'items': [{'type': 'sun', 'x': 260, 'y': 220, 'r': 85},
    {'type': 'thermo', 'x': 1050, 'y': 650, 'from': 0.4, 'to': 0.95, 'dur': 3, 'in': '@overheat'},
    T('HEAT IN: x1000', 1450, 300, 70, '@thousand', color='#ff7043'),
    T('HEAT OUT: x100', 1450, 420, 70, '@hundred', color='#64b5f6'),
    T('TOO HOT!', 1450, 600, 100, '@ears', box='#e53935', rot=3),
    G(620, 'stand', 'neutral', [K('@overheat', 'tired', 'tired'), K('@skin', 'think', 'worried'), K('@ears', 'tired', 'dizzy')])]},
 {'id': 'b08', 'say': "Your heart would struggle too. It would have to push blood more than 15 meters up to your brain. Giraffes already need about twice our blood pressure, just to get blood up a neck two meters long.",
  'bg': 'pink', 'ground': 900, 'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@heart', 'heartbeat', 0.5), S('@15', 'whooshup', 0.4), S('@giraffes', 'pop', 0.35)],
  'items': [
    {'type': 'arrow', 'x': 760, 'y': 760, 'x2': 0, 'y2': -560, 'bend': 0, 'color': '#e53935', 'in': '@push'},
    T('15+ M UP', 1150, 360, 110, '@15', color='#e53935'),
    T('GIRAFFES:\n2X BLOOD PRESSURE', 1300, 620, 64, '@giraffes', box='#ffb74d', rot=-2),
    G(560, 'stand', 'neutral', [K('@heart', 'shock', 'worried'), K('@brain', 'tired', 'dizzy')], s=BIG)]},
 {'id': 'b09', 'say': "And never, ever trip. Falling from that high would be extremely dangerous. Meanwhile, an ant can fall from any height and just walk away, because air slows tiny things down so much that they never fall very fast.",
  'bg': 'sky', 'ground': 900, 'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@trip', 'whoosh', 0.4), S('@dangerous', 'thud', 0.55), S('@ant', 'chirp', 0.35), S('@walk', 'pop', 0.3)],
  'items': [CAR(1300), TREE(1600),
    {'type': 'quake', 'x': 700, 'y': 900, 'in': '@dangerous', 'out': '@meanwhile'},
    T('NEVER TRIP', 700, 150, 90, '@never', box='#e53935', rot=-3, out='@meanwhile'),
    {'type': 'ant', 'x': 1350, 'y': 300, 's': 1.4, 'in': '@ant', 'to': [{'at': '@ant', 'y': 300}, {'at': '@walk', 'y': 900}, {'at': 'end', 'x': 1150, 'y': 900}], 'walk': True},
    T('ANTS: TOTALLY FINE', 1350, 160, 70, '@walk', color='#43a047'),
    G(560, 'stand', 'neutral', [K('@trip', 'fall', 'scared', s=BIG), K('@dangerous', 'lie', 'dizzy', s=BIG), K('@meanwhile', 'kneel', 'sad', s=BIG)], s=BIG)]},
 {'id': 'b10', 'say': "On the bright side, the view would be amazing. You could step right over traffic, peek into rooftop pools, and see over every crowd at a concert.",
  'bg': 'sky', 'ground': 900, 'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@bright', 'sparkle', 0.4), S('@traffic', 'honk', 0.35), S('@crowd', 'cheer' if False else 'chime', 0.35)],
  'items': [{'type': 'cloud', 'x': 1500, 'y': 150, 'w': 220},
    CAR(950, 0.3, **{'moving': True, 'in': '@traffic'}), CAR(1150, 0.3, **{'color': '#43a047', 'moving': True, 'in': '@traffic'}),
    *[G(x, 'cheer', 'excited', s=0.4, **{'in': '@crowd', 'shirt': c}) for x, c in ((1380, '#e57373'), (1480, '#64b5f6'), (1580, '#81c784'))],
    T('BEST SEAT\nIN THE HOUSE', 1350, 330, 80, '@concert', color='#ffd54a'),
    G(560, 'stand', 'happy', [K('@bright', 'cheer', 'grin'), K('@traffic', 'walk', 'happy'), K('@crowd', 'dance', 'excited')], s=BIG)]},
 {'id': 'b11', 'say': "So, being a giant sounds awesome, until physics shows up. Heavy, hungry, overheating, and terrified of tripping. Maybe our size is actually just right. Would you want to be ten times bigger? Tell me in the comments.",
  'bg': 'blue', 'ground': 900, 'hold': 0.8, 'cam': {'z0': 1.06, 'z1': 1.0},
  'sfx': [S('@awesome', 'sparkle', 0.4), S('@physics', 'wrong', 0.35), S('@right', 'ding', 0.4), S('@comments', 'pop', 0.35)],
  'items': [
    T('PHYSICS\nSAYS NO', 1300, 400, 110, '@physics', box='#e53935', rot=-3, out='@right'),
    T('JUST RIGHT', 1300, 400, 120, '@right', color='#43a047'),
    G(600, 'cheer', 'excited', [K('@physics', 'shrug', 'blank', s=BIG), K('@maybe', 'stand', 'happy', s=1), K('@would', 'point', 'grin', s=1)])]},
]

outro = lambda sid, say: {'id': sid, 'say': say, 'bg': 'blue', 'ground': 900, 'hold': 0.6,
  'items': [G(600, 'shrug', 'smirk', [K('@full', 'pointUp', 'excited')]), T('FULL VIDEO\nON THE CHANNEL', 1250, 450, 96, '@full', color='#e53935')]}

ep = {
 'id': 'ep21-giant', 'title': 'What If You Were 10 Times Bigger?', 'voice': 'am_michael', 'speed': 1.05, 'accent': '#e53935', 'captions': 'long',
 'music': {'mood': 'quirky', 'seed': 163, 'vol': 0.08},
 'scenes': scenes,
 'short': {'header': 'What if you were 10 times bigger?', 'scenes': ['b01', 'b03', 'b04', outro('bo1', 'And it gets worse. Full video on the channel.')]},
 'extra_shorts': [{
   'header': 'Why real giants can\'t exist', 'title': 'Why giants can\'t exist 🦴 #whatif #science',
   'description': 'Galileo worked it out almost 400 years ago: bigger isn\'t always better. Full video on the channel! #whatif #science #physics #animation',
   'scenes': [
     {'id': 'bx1', 'say': "Why can't giants exist? Blame physics.", 'bg': 'paper', 'ground': 900, 'cam': {'z0': 1.06, 'z1': 1.0},
      'sfx': [S('@physics', 'wrong', 0.4)],
      'items': [T('BLAME\nPHYSICS', 1300, 400, 120, '@blame', box='#e53935', rot=-3), G(560, 'shrug', 'smirk', [K('@physics', 'facepalm', 'blank', s=BIG)], s=BIG)]},
     'b04', 'b05', 'b09',
     outro('bx2', 'So, would you still want to be a giant? Full video on the channel.')]}],
 'thumb': {'bg': 'tred', 'ground': 1000, 'items': [
   {'type': 'house', 'x': 1250, 'y': 1000, 's': 0.45}, {'type': 'car', 'x': 1520, 'y': 1000, 's': 0.35}, {'type': 'tree', 'x': 1750, 'y': 1000, 'size': 0.4},
   {'type': 'guy', 'x': 620, 'y': 1000, 's': 2.25, 'pose': 'shock', 'face': 'wow'},
   {'type': 'text', 'text': '10X\nBIGGER?', 'font': 'title', 'size': 170, 'color': '#ffd54a', 'outline': '#1f1d1a', 'x': 1400, 'y': 330}]},
 'meta': {
   'titles': ['What If You Were 10 Times Bigger?', 'What If You Grew 10 Times Taller Overnight?', 'Why Real Giants Can\'t Exist'],
   'description': "What if you woke up ten times bigger?\n\nIn this animated what-if, we look at what happens to your weight (a thousand times more), your bones (only a hundred times stronger), your food, your body heat, your heart and the very real danger of tripping. It's the square-cube law, which Galileo described almost 400 years ago, and it's why real giants like dinosaurs and blue whales are built the way they are.\n\nNumbers are rounded estimates.\n\nWould you want to be a giant? Tell me in the comments!\n\n#whatif #animation #science #physics #giant #hypothetical",
   'tags': ['what if', 'what if you were 10 times bigger', 'giant', 'square cube law', 'galileo', 'physics', 'biology', 'blue whale', 'dinosaurs', 'science', 'animation', 'stick figure animation', 'hypothetical'],
   'short_title': 'What if you were 10 times bigger? 🦶 #whatif #animation',
   'short_description': "Being a giant sounds great, until physics shows up. Full video on the channel! #whatif #science #animation",
   'pinned_comment': 'Giant for a day: yes or no? 🦶'}}
json.dump(ep, open('/home/user/trading/estudio/episodes/ep21-giant.json', 'w'), indent=1, ensure_ascii=False)
print('ok', len(scenes), 'scenes')
