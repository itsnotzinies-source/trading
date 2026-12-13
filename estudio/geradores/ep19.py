import json, math
G = lambda x, pose, face, keys=None, **kw: {'type': 'guy', 'x': x, 'y': 900, 'pose': pose, 'face': face, **({'keys': keys} if keys else {}), **kw}
K = lambda at, pose, face, **kw: {'at': at, 'pose': pose, 'face': face, **kw}
T = lambda text, x, y, size, at, **kw: {'type': 'text', 'text': text, 'font': 'title', 'size': size, 'color': kw.pop('color', '#ffffff'), **({'outline': '#1f1d1a'} if 'box' not in kw else {}), 'x': x, 'y': y, 'in': at, **kw}
S = lambda at, name, vol=0.4: {'at': at, 'name': name, 'vol': vol}
STARS = {'type': 'stars', 'x': 960, 'y': 300, 'w': 1900, 'h': 560, 'n': 45}

# espiral de Fobos à volta de Marte
cues = [0, '@little', '@phobos', '@slowly', '@spiraling', '@inward', '@few', '@tens', '@millions', '@years', '@ripped']
spiral = []
for i, c in enumerate(cues):
    q = i / (len(cues) - 1)
    a = math.radians(-60 + 470 * q)
    rad = 345 - 140 * q
    spiral.append({'at': c, 'x': round(900 + math.cos(a) * rad), 'y': round(500 + math.sin(a) * rad * 0.34)})

scenes = [
 {'id': 'r01', 'say': "Look up at the night sky. Now imagine a giant glowing band stretching all the way across it, from one side of the horizon to the other. What if Earth had rings, just like Saturn?",
  'bg': 'night', 'ground': 900, 'cam': {'z0': 1.0, 'z1': 1.06, 'punch': [{'at': '@rings', 'amt': 0.07}]},
  'sfx': [S('@imagine', 'whooshup', 0.4), S('@glowing', 'sparkle', 0.45), S('@rings', 'magic', 0.45)],
  'items': [STARS,
    {'type': 'skyring', 'x': 1060, 'y': 900, 'w': 1500, 'h': 640, 'thick': 95, 'draw': 1.8, 'in': '@imagine'},
    T('WHAT IF EARTH\nHAD RINGS?', 1060, 640, 96, '@rings', color='#ffd54a'),
    G(470, 'stand', 'happy', [K('@look', 'pointUp', 'neutral'), K('@glowing', 'shock', 'wow'), K('@rings', 'cheer', 'excited')], s=0.9)]},
 {'id': 'r02', 'say': "And this might not be pure fantasy. In 2024, scientists looked at 21 craters from a strange period, around 466 million years ago, when lots of space rocks hit Earth. Every single one formed close to the equator. Their explanation? Back then, Earth may have actually had a ring.",
  'bg': 'night', 'ground': 900, 'cam': {'z0': 1.0, 'z1': 1.05, 'punch': [{'at': '@ring', 'amt': 0.07}]},
  'sfx': [S('@craters', 'thud', 0.4), S('@rocks', 'thud', 0.35), S('@every', 'ding', 0.4), S('@ring', 'magic', 0.45)],
  'items': [
    {'type': 'ringglobe', 'x': 1250, 'y': 430, 'r': 185, 'craters': True, 'equator': True, 'ringAt': '@ring', 'in': '@craters'},
    T('466 MILLION YEARS AGO', 1250, 790, 62, '@466', color='#ffd54a', out='@every'),
    T('ALL NEAR THE EQUATOR', 1250, 790, 62, '@every', box='#e53935', rot=-2),
    G(450, 'think', 'think', [K('@scientists', 'present', 'happy'), K('@every', 'shock', 'wow'), K('@ring', 'cheer', 'excited')])]},
 {'id': 'r03', 'say': "So how do you even get rings? Get too close to a planet, into a kind of danger zone, and its gravity pulls so much harder on your near side than your far side that you get torn to pieces. A passing asteroid or a moon gets shredded into billions of bits, which spread out into a flat, spinning disk.",
  'bg': 'space', 'cam': {'z0': 1.02, 'z1': 1.06},
  'sfx': [S('@close', 'whoosh', 0.4), S('@danger', 'alarm', 0.25), S('@torn', 'thud', 0.5), S('@shredded', 'scratch', 0.35), S('@spread', 'magic', 0.45)],
  'items': [
    {'type': 'ringglobe', 'x': 760, 'y': 520, 'r': 160, 'zone': True, 'ringAt': '@spread', 'tilt': -10},
    T('ROCHE LIMIT', 760, 120, 64, '@danger', box='#e53935'),
    {'type': 'rock', 'x': 1700, 'y': 220, 's': 0.6, 'in': '@close', 'out': '@torn', 'to': [{'at': '@close', 'x': 1700, 'y': 220}, {'at': '@torn', 'x': 1040, 'y': 440}]},
    {'type': 'burst', 'x': 1040, 'y': 420, 'r': 120, 'color': '#ffd54a', 'in': '@torn', 'out': '@torn+0.9'},
    T('BILLIONS\nOF BITS', 1480, 760, 80, '@billions', color='#ffd54a')]},
 {'id': 'r04', 'say': "And this is actually going to happen to Mars. Its little moon, Phobos, is slowly spiraling inward. In a few tens of millions of years, it should get ripped apart and turn into a ring.",
  'bg': 'space', 'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@mars', 'ding', 0.35), S('@spiraling', 'whoosh', 0.3), S('@ripped', 'thud', 0.45), S('@ring', 'magic', 0.45)],
  'items': [
    {'type': 'ringglobe', 'x': 900, 'y': 500, 'r': 150, 'sea': '#d9653b', 'land': '#b84f2b', 'ringColor': '#d8c7a8', 'ringAt': '@ring', 'ringDur': 0.8, 'tilt': -8, 'speed': 12},
    T('MARS', 900, 120, 80, '@mars', color='#ffb74d'),
    {'type': 'ball', 'd': 58, 'color': '#d6d6d6', 'x': spiral[0]['x'], 'y': spiral[0]['y'], 'in': '@phobos', 'out': '@ripped+0.15', 'to': spiral},
    T('PHOBOS', 1480, 300, 64, '@phobos', out='@ripped'),
    {'type': 'burst', 'x': spiral[-1]['x'], 'y': spiral[-1]['y'], 'r': 90, 'color': '#ffd54a', 'in': '@ripped', 'out': '@ripped+0.8'},
    T('TENS OF MILLIONS\nOF YEARS', 1460, 860, 60, '@tens', color='#ffd54a')]},
 {'id': 'r05', 'say': "What you'd see would depend on where you live. Standing on the equator, you'd see the rings edge-on: just a thin, bright line slicing straight up through the sky.",
  'bg': 'night', 'ground': 900, 'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@equator', 'pop', 0.35), S('@line', 'whooshup', 0.45)],
  'items': [STARS,
    {'type': 'sign', 'x': 820, 'y': 900, 'text': 'EQUATOR', 'in': '@equator'},
    {'type': 'skyring', 'view': 'line', 'x': 1250, 'y': 900, 'h': 760, 'draw': 1.2, 'in': '@thin'},
    T('A THIN\nLINE', 1560, 420, 80, '@line', color='#ffd54a'),
    G(520, 'stand', 'neutral', [K('@equator', 'hips', 'happy'), K('@thin', 'pointUp', 'wow')])]},
 {'id': 'r06', 'say': "But travel north, and that line opens up into a huge glowing arch across the southern sky. From places like Europe or the US, it would be the biggest thing up there.",
  'bg': 'night', 'ground': 900, 'cam': {'z0': 1.0, 'z1': 1.06, 'punch': [{'at': '@biggest', 'amt': 0.06}]},
  'sfx': [S('@travel', 'swish', 0.35), S('@opens', 'whooshup', 0.45), S('@biggest', 'sparkle', 0.45)],
  'items': [STARS,
    {'type': 'skyring', 'x': 960, 'y': 900, 'w': 1600, 'h': 620, 'thick': 100, 'draw': 1.6, 'in': '@opens'},
    T('THE SOUTHERN SKY', 960, 560, 72, '@southern', color='#ffd54a'),
    T('EUROPE / USA', 960, 680, 56, '@europe'),
    G(260, 'walk', 'happy', [K('@opens', 'shock', 'wow'), K('@biggest', 'cheer', 'excited')], to=[{'at': 0, 'x': 260}, {'at': '@opens', 'x': 470}])]},
 {'id': 'r07', 'say': "Head far enough toward the poles, and the rings would sink below the horizon. Up there, you might not see them at all.",
  'bg': 'night', 'ground': 900, 'cam': {'z0': 1.0, 'z1': 1.04},
  'sfx': [S('@sink', 'whoosh', 0.35), S('@all', 'wrong', 0.3)],
  'items': [STARS,
    {'type': 'skyring', 'x': 1150, 'y': 900, 'w': 1100, 'h': 300, 'thick': 60, 'to': [{'at': '@sink', 's': 1}, {'at': '@horizon+0.6', 's': 0.05}]},
    {'type': 'penguin', 'x': 1500, 'y': 900, 'wave': True, 'in': '@poles'},
    T('NO RINGS?!', 1150, 380, 90, '@all', box='#e53935', rot=-3),
    G(550, 'pointUp', 'happy', [K('@sink', 'pointUp', 'worried'), K('@all', 'shrug', 'blank')], acc='beanie')]},
 {'id': 'r08', 'say': "If the rings were made of ice, like Saturn's, they'd reflect sunlight all night long. Nights would be much brighter, almost like extra moonlight every single night. Great for late-night walks. Terrible for stargazing.",
  'bg': 'night', 'ground': 900, 'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@reflect', 'sparkle', 0.4), S('@brighter', 'chime', 0.4), S('@terrible', 'wrong', 0.35)],
  'items': [STARS,
    {'type': 'skyring', 'x': 960, 'y': 900, 'w': 1600, 'h': 620, 'thick': 100},
    {'type': 'shade', 'x': 960, 'y': 540, 'color': '#fff3c4', 'opacity': 0.47, 'in': '@brighter'},
    T('BRIGHTER\nNIGHTS', 1100, 560, 90, '@brighter', color='#ffd54a', out='@terrible'),
    T('STARGAZING:\nRUINED', 1150, 560, 72, '@terrible', box='#e53935', rot=3),
    G(280, 'walk', 'happy', [K('@great', 'walk', 'grin'), K('@terrible', 'facepalm', 'sad')], to=[{'at': 0, 'x': 280}, {'at': '@terrible', 'x': 600}])]},
 {'id': 'r09', 'say': "The rings would also cast a huge shadow on the planet. In winter, that shadow falls across your half of the world and blocks part of the sunlight. So winters would get even colder.",
  'bg': 'night', 'ground': 900, 'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@shadow', 'whoosh', 0.35), S('@colder', 'freeze', 0.45)],
  'items': [
    {'type': 'sun', 'x': 230, 'y': 230, 'r': 80},
    {'type': 'ringglobe', 'x': 900, 'y': 450, 'r': 190, 'shadowAt': '@shadow', 'tilt': -6},
    T('RING SHADOW', 900, 820, 60, '@shadow', color='#ffd54a'),
    T('COLDER\nWINTERS', 1560, 300, 80, '@colder', box='#1e88e5', rot=-3),
    {'type': 'thermo', 'x': 1700, 'y': 700, 'from': 0.6, 'to': 0.12, 'dur': 2, 'in': '@colder'},
    G(1450, 'stand', 'neutral', [K('@winter', 'hips', 'worried'), K('@colder', 'shiver', 'scared')], acc='beanie')]},
 {'id': 'r10', 'say': "Some places might even watch the Sun disappear behind the rings in the middle of the day. Scientists suggest that the ancient ring's shadow may even have helped push Earth into an ice age.",
  'bg': 'sky', 'ground': 900, 'cam': {'z0': 1.0, 'z1': 1.05, 'punch': [{'at': '@ice', 'amt': 0.07}]},
  'sfx': [S('@disappear', 'whoosh', 0.35), S('@ice', 'freeze', 0.5)],
  'items': [
    {'type': 'sun', 'x': 640, 'y': 200, 'r': 60, 'to': [{'at': 0, 'x': 640, 'y': 200}, {'at': '@middle', 'x': 960, 'y': 370}]},
    {'type': 'skyring', 'x': 960, 'y': 900, 'w': 1600, 'h': 600, 'thick': 140, 'glow': False},
    T('ICE AGE?', 960, 560, 110, '@ice', box='#1e88e5', rot=-3),
    {'type': 'rain', 'x': 960, 'y': 400, 'w': 1900, 'n': 40, 'color': '#ffffff', 'in': '@ice'},
    G(420, 'pointUp', 'wow', [K('@scientists', 'think', 'think'), K('@ice', 'shiver', 'scared')], acc='beanie')]},
 {'id': 'r11', 'say': "Now the bad news. The rings would sit right where many of our satellites orbit. Anything crossing them would get sandblasted by bits of rock and ice, moving many times faster than a bullet. Space travel would get a lot more complicated.",
  'bg': 'space', 'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@bad', 'wrong', 0.35), S('@sandblasted', 'glitch', 0.45), S('@faster', 'whoosh', 0.4), S('@complicated', 'boing', 0.3)],
  'items': [
    {'type': 'ringglobe', 'x': 800, 'y': 560, 'r': 170},
    {'type': 'satellite', 'x': 1450, 'y': 260, 'in': '@satellites', 'out': '@sandblasted+0.3', 'to': [{'at': '@satellites', 'x': 1450, 'y': 260}, {'at': '@sandblasted', 'x': 1180, 'y': 470}]},
    {'type': 'burst', 'x': 1180, 'y': 470, 'r': 110, 'color': '#ffd54a', 'in': '@sandblasted', 'out': '@sandblasted+1'},
    T('FASTER THAN\nA BULLET', 1450, 800, 72, '@faster', color='#ffd54a'),
    T('BAD NEWS', 800, 140, 80, '@bad', box='#e53935', rot=-3, out='@satellites')]},
 {'id': 'r12', 'say': "And rings don't last forever. Bits slowly fall out of them and rain down as shooting stars, mostly near the equator. You'd get a meteor show every night, plus the occasional rock hitting the ground. Which is exactly the kind of clue those ancient craters left behind.",
  'bg': 'night', 'ground': 900, 'cam': {'z0': 1.0, 'z1': 1.05, 'punch': [{'at': '@clue', 'amt': 0.07}]},
  'sfx': [S('@shooting', 'sparkle', 0.45), S('@meteor', 'whoosh', 0.35), S('@ground', 'thud', 0.55), S('@clue', 'ding', 0.45)],
  'items': [STARS,
    {'type': 'skyring', 'x': 960, 'y': 900, 'w': 1600, 'h': 620, 'thick': 100},
    {'type': 'meteors', 'x': 1050, 'y': 330, 'w': 1300, 'h': 300, 'n': 7, 'every': 1.4, 'in': '@shooting'},
    T('METEOR SHOW\nEVERY NIGHT', 960, 560, 80, '@meteor', color='#ffd54a', out='@rock'),
    {'type': 'rock', 'x': 1600, 'y': 150, 's': 0.5, 'in': '@rock', 'to': [{'at': '@rock', 'x': 1600, 'y': 150}, {'at': '@ground', 'x': 1350, 'y': 900}]},
    {'type': 'burst', 'x': 1350, 'y': 860, 'r': 110, 'color': '#ffb74d', 'in': '@ground', 'out': '@ground+0.8'},
    {'type': 'crack', 'x': 1350, 'y': 905, 'w': 300, 'in': '@ground'},
    T('CLUE!', 1350, 600, 100, '@clue', box='#e53935', rot=4),
    G(480, 'pointUp', 'wow', [K('@meteor', 'cheer', 'excited'), K('@rock', 'scared', 'shock'), K('@clue', 'point', 'smirk')])]},
 {'id': 'r13', 'say': "Still, humans would have loved them. Every culture would tell stories about the rings. And travelers could even work out how far north or south they were, just by checking how high the rings sat in the sky.",
  'bg': 'dusk', 'ground': 900, 'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@loved', 'chime', 0.4), S('@stories', 'magic', 0.35), S('@travelers', 'swish', 0.35), S('@high', 'ding', 0.4)],
  'items': [
    {'type': 'skyring', 'x': 960, 'y': 900, 'w': 1600, 'h': 560, 'thick': 90, 'glow': False},
    T('A RING-SHAPED\nCOMPASS', 1450, 300, 70, '@travelers', box='#43a047', rot=-3),
    {'type': 'books', 'x': 1350, 'y': 900, 'in': '@stories', 'out': '@travelers'},
    G(600, 'cheer', 'love', [K('@stories', 'present', 'happy'), K('@travelers', 'hold', 'think', hold='map'), K('@high', 'pointUp', 'grin')])]},
 {'id': 'r14', 'say': "So, would rings be worth it? Colder winters, tricky space travel, and the odd falling rock, in exchange for the most beautiful sky in the solar system. Honestly? I'd take that deal. Would you? Tell me in the comments.",
  'bg': 'night', 'ground': 900, 'hold': 0.8, 'cam': {'z0': 1.06, 'z1': 1.0},
  'sfx': [S('@worth', 'pop', 0.35), S('@beautiful', 'sparkle', 0.5), S('@deal', 'ding', 0.4), S('@comments', 'pop', 0.35)],
  'items': [STARS,
    {'type': 'skyring', 'x': 960, 'y': 900, 'w': 1600, 'h': 620, 'thick': 100},
    {'type': 'meteors', 'x': 1050, 'y': 330, 'w': 1300, 'h': 300, 'n': 4, 'every': 2.2},
    T('WORTH IT?', 960, 560, 110, '@worth', color='#ffd54a', out='@exchange'),
    T('THE MOST BEAUTIFUL\nSKY EVER', 1060, 560, 80, '@beautiful', color='#ffd54a'),
    G(430, 'shrug', 'smirk', [K('@exchange', 'present', 'happy'), K('@honestly', 'cheer', 'grin'), K('@would#2', 'point', 'happy')])]},
]

outro = lambda sid, say: {'id': sid, 'say': say, 'bg': 'blue', 'ground': 900, 'hold': 0.6,
  'items': [G(600, 'shrug', 'smirk', [K('@full', 'pointUp', 'excited')]),
            T('FULL VIDEO\nON THE CHANNEL', 1250, 450, 96, '@full', color='#2f7fb8')]}

ep = {
 'id': 'ep19-earth-rings', 'title': 'What If Earth Had Rings?', 'voice': 'am_michael', 'speed': 1.05, 'accent': '#ffd54a', 'captions': 'long',
 'music': {'mood': 'wonder', 'seed': 151, 'vol': 0.08},
 'scenes': scenes,
 'short': {'header': 'What if Earth had rings?', 'scenes': ['r01', 'r05', 'r06', 'r08', outro('ro1', 'And there is a dark side too. Full video on the channel.')]},
 'extra_shorts': [{
   'header': 'Mars is going to get rings', 'title': 'Mars is going to get rings 🪐 #whatif #space',
   'description': 'How planets get rings, and why Mars will probably have one in a few tens of millions of years. Full video on the channel! #whatif #space #mars #animation',
   'scenes': [
     {'id': 'rx1', 'say': "Did you know Mars is probably going to get rings?", 'bg': 'space', 'cam': {'z0': 1.06, 'z1': 1.0},
      'sfx': [S('@mars', 'magic', 0.45)],
      'items': [{'type': 'ringglobe', 'x': 960, 'y': 520, 'r': 170, 'sea': '#d9653b', 'land': '#b84f2b', 'ringColor': '#d8c7a8', 'speed': 12, 'tilt': -8},
                T('MARS\nWITH RINGS?', 960, 150, 90, '@mars', color='#ffb74d')]},
     'r03', 'r04', 'r12',
     outro('rx2', 'Want to see what Earth would look like? Full video on the channel.')]}],
 'thumb': {'bg': 'tdark', 'ground': 1000, 'items': [
   {'type': 'stars', 'x': 960, 'y': 400, 'w': 1900, 'h': 800, 'n': 50},
   {'type': 'ringglobe', 'x': 1330, 'y': 500, 'r': 250, 'tilt': -14},
   {'type': 'guy', 'x': 380, 'y': 1000, 's': 1.2, 'pose': 'shock', 'face': 'wow'},
   {'type': 'text', 'text': 'EARTH\nRINGS?!', 'font': 'title', 'size': 178, 'color': '#ffd54a', 'outline': '#1f1d1a', 'x': 580, 'y': 290}]},
 'meta': {
   'titles': ['What If Earth Had Rings Like Saturn?', 'What If Earth Had Rings?', 'Earth May Have Had Rings. What Would That Look Like?'],
   'description': "What if Earth had rings, just like Saturn?\n\nIn this animated what-if, we look at how planets get rings, what the sky would look like from the equator, from Europe and the US, and from near the poles, brighter nights, colder winters, trouble for satellites and a meteor show every night.\n\nIt might not be pure fantasy: a 2024 study found that 21 craters from about 466 million years ago all formed close to the equator, and suggested Earth may have had a ring back then. And Mars is expected to get rings when its moon Phobos breaks apart, in a few tens of millions of years.\n\nWould you want rings? Tell me in the comments!\n\n#whatif #animation #space #earth #saturn #science #hypothetical",
   'tags': ['what if', 'what if earth had rings', 'earth rings', 'rings like saturn', 'saturn', 'phobos', 'mars rings', 'roche limit', 'space', 'science', 'animation', 'stick figure animation', 'hypothetical'],
   'short_title': 'What if Earth had rings? 🪐 #whatif #animation',
   'short_description': "The sky would look incredible. But there's a catch. Full video on the channel! #whatif #space #animation",
   'pinned_comment': 'Rings: worth the colder winters? 🪐'}}
json.dump(ep, open('/home/user/trading/estudio/episodes/ep19-earth-rings.json', 'w'), indent=1, ensure_ascii=False)
print('ok', len(scenes), 'scenes')
