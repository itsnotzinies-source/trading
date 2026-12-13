import json
G = lambda x, pose, face, keys=None, **kw: {'type': 'guy', 'x': x, 'y': kw.pop('y', 900), 'pose': pose, 'face': face, **({'keys': keys} if keys else {}), **kw}
K = lambda at, pose, face, **kw: {'at': at, 'pose': pose, 'face': face, **kw}
T = lambda text, x, y, size, at, **kw: {'type': 'text', 'text': text, 'font': 'title', 'size': size, 'color': kw.pop('color', '#ffffff'), **({'outline': '#1f1d1a'} if 'box' not in kw else {}), 'x': x, 'y': y, 'in': at, **kw}
S = lambda at, name, vol=0.4: {'at': at, 'name': name, 'vol': vol}
Y = '#ffd54a'
RED = '#e53935'
OR = '#ff7043'
GREEN = '#66bb6a'
BLUE = '#4fc3f7'
ISLAND = lambda x=960, y=760, w=1500, **kw: {'type': 'island', 'x': x, 'y': y, 'w': w, 'h': 150, 'palms': kw.pop('palms', 2), **kw}
SEA = lambda y=760, **kw: {'type': 'sea', 'x': 960, 'y': y, 'w': 2400, 'color': '#2f9ed8', **kw}
PALM = lambda x, **kw: {'type': 'palm', 'x': x, 'y': 900, **kw}
RAG = {'shirt': '#90a4ae'}

scenes = [
 # ---------- GANCHO ----------
 {'id': 'i01', 'say': "You wake up face down on warm, white sand. Your boat is gone. Behind you there's a tiny island with a few palm trees, and in every direction, nothing but ocean. No phone signal. No people. No plan. What would really happen if you were stranded on a desert island?",
  'bg': 'beach', 'ground': 900, 'cam': {'z0': 1.08, 'z1': 1.0},
  'sfx': [S('@wake', 'snore', 0.35), S('@gone', 'wrong', 0.4), S('@palm', 'swish', 0.35), S('@ocean', 'splash', 0.4), S('@signal', 'glitch', 0.4), S('@plan', 'drumroll', 0.35), S('@island#2', 'thud', 0.45)],
  'items': [PALM(1500, h=430, lean=-60, **{'in': 0}), PALM(1720, h=360, lean=50, **{'in': 0}),
    G(700, 'lie', 'asleep', [K('@gone', 'stand', 'shock'), K('@ocean', 'stand', 'worried'), K('@signal', 'phone', 'sad'), K('@plan', 'shrug', 'worried')], **RAG),
    T('BOAT: GONE', 700, 300, 80, '@gone', color=RED, out='@ocean'),
    T('NO SIGNAL', 700, 300, 90, '@signal', color='#ffffff', out='@plan'),
    T('STRANDED?', 960, 230, 130, '@stranded', color=Y)]},
 {'id': 'i02', 'say': "Survival experts have a simple rule of thumb called the rule of threes. You can survive about three minutes without air, about three days without water, and about three weeks without food. So your first job isn't finding food. It's finding water.",
  'bg': 'yellow', 'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@rule', 'ding', 0.4), S('@minutes', 'pop', 0.4), S('@days', 'pop', 0.4), S('@weeks', 'pop', 0.4), S('@food#2', 'wrong', 0.4), S('@water#2', 'splash', 0.45)],
  'items': [T('THE RULE OF 3', 960, 160, 110, '@rule', color=OR),
    {'type': 'checklist', 'x': 960, 'y': 360, 'w': 760, 'items': ['3 minutes without AIR', '3 days without WATER', '3 weeks without FOOD'], 'step': 2.6, 'in': '@minutes'},
    T('#1: WATER', 960, 860, 110, '@water#2', color=BLUE)]},
 # ---------- ÁGUA ----------
 {'id': 'i03', 'say': "You're surrounded by water, but you can't drink any of it. Seawater is about three times saltier than your blood. Your kidneys can't make urine that salty, so to get rid of all that salt, your body uses up even more water than you drank. The more seawater you drink, the thirstier you get.",
  'bg': 'beach', 'ground': 900, 'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@surrounded', 'splash', 0.4), S('@drink', 'wrong', 0.45), S('@three', 'ding', 0.4), S('@kidneys', 'pop', 0.4), S('@more', 'whoosh', 0.35), S('@thirstier', 'wrong', 0.45)],
  'items': [SEA(800, **{'in': 0}),
    G(600, 'stand', 'happy', [K('@drink', 'stand', 'disgust'), K('@thirstier', 'tired', 'sad')], **RAG),
    T("DON'T DRINK IT!", 1300, 200, 90, '@drink', color=RED, out='@three'),
    T('~3× SALTIER\nTHAN BLOOD', 1300, 220, 80, '@three', color=Y, out='@kidneys'),
    {'type': 'kidney', 'x': 1300, 'y': 500, 's': 0.9, 'in': '@kidneys', 'out': '@thirstier'},
    T('MORE THIRST', 1300, 200, 100, '@thirstier', color=OR)]},
 {'id': 'i04', 'say': "So where do you find fresh water? The best source is rain. Catch it with big leaves, a tarp, or anything that can hold water. Green coconuts are another gift. Each one holds a cup or two of clean, slightly sweet water, and the white meat inside is full of energy.",
  'bg': 'beach', 'ground': 900, 'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@fresh', 'think', 0.4), S('@rain', 'splash', 0.45), S('@leaves', 'swish', 0.35), S('@coconuts', 'knock', 0.45), S('@cup', 'pop', 0.4), S('@meat', 'ding', 0.4)],
  'items': [{'type': 'rain', 'x': 600, 'y': 380, 'w': 900, 'n': 30, 'color': '#b3e5fc', 'in': '@rain', 'out': '@coconuts'},
    {'type': 'storm', 'x': 600, 'y': 150, 's': 1.0, 'rain': False, 'in': '@rain', 'out': '@coconuts'},
    G(600, 'holdUp', 'happy', **RAG, **{'in': 0}),
    T('RAIN!', 1350, 200, 110, '@rain', color=BLUE, out='@coconuts'),
    PALM(1450, h=420, lean=-40, nuts=4, **{'in': '@coconuts'}),
    {'type': 'coconut', 'x': 1150, 'y': 830, 'r': 60, 'in': '@coconuts', 'out': '@cup'},
    {'type': 'coconut', 'x': 1150, 'y': 830, 'r': 60, 'open': True, 'in': '@cup'},
    T('A CUP OR TWO\nOF WATER', 1100, 260, 80, '@cup', color=Y)]},
 {'id': 'i05', 'say': "If it doesn't rain, you can build a solar still. Dig a hole in damp sand, put a cup in the middle, and cover the hole with plastic, with a small stone on top. The sun evaporates water from the sand, it drips off the plastic into the cup, and the salt stays behind. It's slow, but every drop counts.",
  'bg': 'beach', 'ground': 600, 'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@solar', 'ding', 0.45), S('@Dig', 'scratch', 0.45), S('@cup', 'pop', 0.4), S('@plastic', 'swish', 0.4), S('@stone', 'knock', 0.4), S('@drips', 'bubble', 0.45), S('@slow', 'clock', 0.35)],
  'items': [{'type': 'sun', 'x': 1650, 'y': 150, 'in': 0},
    {'type': 'solarstill', 'x': 960, 'y': 600, 'w': 700, 'd': 300, 'fillDur': 14, 'in': '@Dig'},
    T('SOLAR STILL', 600, 160, 100, '@solar', color=Y, out='@drips'),
    T('WATER RISES, SALT STAYS', 760, 160, 80, '@drips', color=BLUE, out='@slow'),
    T('SLOW... BUT IT WORKS', 760, 160, 80, '@slow', color=GREEN)]},
 # ---------- ABRIGO ----------
 {'id': 'i06', 'say': "Next, shelter. On a tropical island, the sun can be just as dangerous as the cold. Sunburn and heat can drain your water fast. So build your camp in the shade, well above the high tide line, and not right under a palm tree, because coconuts are heavy, and they do fall.",
  'bg': 'beach', 'ground': 900, 'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@shelter', 'ding', 0.4), S('@sun', 'fire', 0.4), S('@Sunburn', 'wrong', 0.4), S('@shade', 'swish', 0.35), S('@tide', 'splash', 0.4), S('@coconuts', 'boing', 0.4), S('@fall', 'thud', 0.5)],
  'items': [{'type': 'sun', 'x': 300, 'y': 160, 'in': 0},
    SEA(980, **{'in': 0}),
    G(760, 'tired', 'tired', [K('@shade', 'walk', 'neutral'), K('@fall', 'scared', 'shock')], **RAG, **{'to': [{'at': '@shade', 'x': 760}, {'at': '@tide', 'x': 1300}]}),
    T('SUN = DANGER', 760, 250, 90, '@sun', color=OR, out='@shade'),
    T('ABOVE HIGH TIDE', 900, 250, 80, '@tide', color=BLUE, out='@coconuts'),
    PALM(1500, h=440, lean=-50, nuts=4, **{'in': '@coconuts'}),
    {'type': 'coconut', 'x': 1460, 'y': 470, 'r': 34, 'in': '@fall', 'to': [{'at': '@fall', 'y': 470}, {'at': '@fall+0.6', 'y': 860}]},
    T('NOT UNDER THE PALM!', 900, 250, 80, '@coconuts', color=RED)]},
 {'id': 'i07', 'say': "A simple lean-to works well. Lean branches against a fallen tree or between two trunks, and pile palm fronds on top to block the sun and rain. If you can, build a raised bed too, so you're off the sand, away from crabs and insects, and not losing body heat to the ground.",
  'bg': 'beach', 'ground': 900, 'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@lean', 'knock', 0.4), S('@branches', 'snap', 0.4), S('@fronds', 'swish', 0.45), S('@raised', 'knock', 0.4), S('@crabs', 'pop', 0.45), S('@heat', 'ding', 0.35)],
  'items': [{'type': 'shelter', 'x': 960, 'y': 900, 'w': 560, 'h': 320, 'bed': False, 'in': '@lean', 'out': '@raised'},
    {'type': 'shelter', 'x': 960, 'y': 900, 'w': 560, 'h': 320, 'in': '@raised'},
    T('A LEAN-TO', 960, 200, 100, '@lean', color=Y, out='@raised'),
    T('RAISED BED', 960, 200, 100, '@raised', color=GREEN),
    {'type': 'crab', 'x': 1500, 'y': 900, 'in': '@crabs', 'to': [{'at': '@crabs', 'x': 1500}, {'at': 'end', 'x': 1700}]},
    G(500, 'point', 'grin', **RAG, **{'in': '@lean'})]},
 {'id': 'i08', 'say': "And here's something people don't expect. Even in the tropics, nights can feel cold, especially if you're wet, tired and sitting in the wind. That's one more reason you need the next thing on the list.",
  'bg': 'night', 'ground': 900, 'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@expect', 'think', 0.4), S('@cold', 'freeze', 0.45), S('@wet', 'splash', 0.35), S('@wind', 'whoosh', 0.45), S('@next', 'drumroll', 0.35)],
  'items': [{'type': 'shelter', 'x': 1300, 'y': 900, 'w': 520, 'h': 300, 'in': 0},
    G(700, 'shiver', 'worried', **RAG),
    {'type': 'wind', 'x': 960, 'y': 520, 'w': 1900, 'h': 700, 'n': 14, 'speed': 2.4, 'color': '#c5cae9', 'in': '@wind'},
    T('COLD NIGHTS?!', 700, 250, 100, '@cold', color=BLUE),
    T('NEXT: FIRE', 700, 400, 80, '@next', color=OR)]},
 # ---------- FOGO ----------
 {'id': 'i09', 'say': "Fire. It keeps you warm, lets you boil water and cook food, keeps bugs away, and at night, it's a beacon that ships and planes can see from far away. And honestly, sitting next to a fire just makes everything feel a little less hopeless.",
  'bg': 'night', 'ground': 900, 'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@Fire', 'fire', 0.5), S('@warm', 'ding', 0.35), S('@boil', 'bubble', 0.4), S('@bugs', 'pop', 0.35), S('@beacon', 'sparkle', 0.45), S('@hopeless', 'chime', 0.4)],
  'items': [{'type': 'fire', 'x': 960, 'y': 900, 's': 1.4, 'in': '@Fire'},
    G(640, 'sit', 'neutral', [K('@hopeless', 'sit', 'happy')], **RAG),
    {'type': 'checklist', 'x': 1420, 'y': 300, 'w': 520, 'items': ['Warmth', 'Boil water', 'Cook food', 'No bugs', 'A signal'], 'step': 1.1, 'in': '@warm'},
    T('FEELS LIKE HOME', 960, 160, 80, '@hopeless', color=Y)]},
 {'id': 'i10', 'say': "Starting one without matches is hard. Rubbing sticks together really can work, but it takes skill, dry wood and a lot of patience. An easier trick is to focus sunlight with a lens. Glasses can work, and so can a clear plastic bottle filled with water, or even a clear plastic bag of water.",
  'bg': 'beach', 'ground': 900, 'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@matches', 'wrong', 0.4), S('@Rubbing', 'scratch', 0.5), S('@patience', 'clock', 0.4), S('@focus', 'ding', 0.45), S('@Glasses', 'pop', 0.4), S('@bottle', 'pop', 0.4), S('@bag', 'pop', 0.4)],
  'items': [G(600, 'kneel', 'determined', [K('@patience', 'kneel', 'tired'), K('@focus', 'hold', 'grin')], **RAG),
    T('NO MATCHES', 1300, 200, 90, '@matches', color=RED, out='@Rubbing'),
    T('FRICTION = HARD', 1300, 200, 90, '@Rubbing', color=OR, out='@focus'),
    {'type': 'sun', 'x': 1650, 'y': 140, 'in': '@focus'},
    {'type': 'arrow', 'x': 1580, 'y': 230, 'x2': 1100, 'y2': 700, 'color': Y, 'in': '@focus'},
    T('USE A LENS', 1250, 320, 90, '@focus', color=Y),
    {'type': 'checklist', 'x': 1250, 'y': 460, 'w': 520, 'items': ['Glasses', 'Bottle of water', 'Bag of water'], 'step': 1.2, 'in': '@Glasses'}]},
 # ---------- COMIDA ----------
 {'id': 'i11', 'say': "Now, food. You won't starve quickly, but without food you'll get weak, slow and grumpy. Coconuts are your best friend. At low tide, look for crabs, clams and snails among the rocks. And with a sharpened stick, some patience, and a lot of misses, you might spear a fish.",
  'bg': 'beach', 'ground': 900, 'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@food', 'ding', 0.4), S('@grumpy', 'wrong', 0.4), S('@Coconuts', 'knock', 0.45), S('@crabs', 'pop', 0.4), S('@clams', 'pop', 0.35), S('@spear', 'whoosh', 0.45), S('@fish', 'splash', 0.45)],
  'items': [SEA(1000, **{'in': 0}),
    G(600, 'stand', 'tired', [K('@Coconuts', 'hold', 'happy'), K('@spear', 'push', 'determined')], **RAG),
    T('WEAK · SLOW · GRUMPY', 1300, 200, 70, '@weak', color=OR, out='@Coconuts'),
    {'type': 'coconut', 'x': 1300, 'y': 480, 'r': 70, 'in': '@Coconuts', 'out': '@crabs'},
    {'type': 'crab', 'x': 1200, 'y': 900, 'in': '@crabs'},
    {'type': 'crab', 'x': 1450, 'y': 900, 's': 0.7, 'in': '@clams'},
    {'type': 'fish', 'x': 1350, 'y': 500, 's': 0.8, 'in': '@fish'},
    T('LOW TIDE = DINNER', 1300, 200, 80, '@tide', color=Y)]},
 {'id': 'i11b', 'say': "On some Pacific and Indian Ocean islands, you might meet the coconut crab, the largest crab that lives on land. Its legs can span about a meter, and its claws are strong enough to crack open a coconut. It's an incredible animal to see, but keep your fingers well away from those claws.",
  'bg': 'beach', 'ground': 900, 'cam': {'z0': 1.0, 'z1': 1.08},
  'sfx': [S('@coconut', 'pop', 0.45), S('@largest', 'boing', 0.45), S('@meter', 'ding', 0.45), S('@crack', 'knock', 0.5), S('@fingers', 'wrong', 0.4)],
  'items': [{'type': 'palm', 'x': 1550, 'y': 900, 'in': 0},
    {'type': 'crab', 'x': 900, 'y': 900, 's': 2.6, 'color': '#c0392b', 'walk': True, 'in': '@coconut'},
    T('COCONUT CRAB', 960, 220, 100, '@coconut', color=OR, out='@meter'),
    T('~1 M LEG SPAN', 960, 220, 100, '@meter', color=Y, out='@crack'),
    {'type': 'coconut', 'x': 1250, 'y': 860, 'r': 50, 'in': '@crack'},
    T('CRACKS COCONUTS', 960, 220, 100, '@crack', color=Y, out='@fingers'),
    T('MIND YOUR FINGERS!', 960, 220, 90, '@fingers', color=RED),
    G(420, 'stand', 'wow', [K('@fingers', 'scared', 'scared')], **RAG)]},
 {'id': 'i12', 'say': "But be careful what you eat. Some tropical reef fish carry a toxin called ciguatera that cooking doesn't destroy. Pretty cone shells can hide a venomous snail. And never eat plants or berries you don't recognize. On a desert island, food poisoning could be the end of you.",
  'bg': 'reef', 'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@careful', 'alarm', 0.35), S('@toxin', 'wrong', 0.45), S('@cooking', 'fire', 0.35), S('@cone', 'pop', 0.4), S('@venomous', 'wrong', 0.45), S('@berries', 'pop', 0.4), S('@end', 'thud', 0.45)],
  'items': [{'type': 'fish', 'x': 600, 'y': 420, 's': 1.1, 'color': '#ffb74d', 'in': '@reef'},
    T('CIGUATERA', 600, 200, 90, '@ciguatera', color=RED),
    T("COOKING WON'T HELP", 600, 650, 64, '@cooking', color='#ffffff'),
    {'type': 'rock', 'x': 1400, 'y': 480, 'w': 140, 'h': 200, 'color': '#d7a86e', 'in': '@cone'},
    T('CONE SNAIL: VENOM', 1400, 200, 80, '@venomous', color=OR),
    T('UNKNOWN BERRIES? NO.', 960, 880, 80, '@berries', color=Y)]},
 # ---------- SER RESGATADO ----------
 {'id': 'i13', 'say': "Of course, the real goal is getting rescued. Write a giant S O S on the beach with rocks, logs or seaweed. It needs to be huge, with each letter several meters tall, so a pilot can spot it from the air.",
  'bg': 'beach', 'ground': 900, 'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@rescued', 'ding', 0.45), S('@giant', 'whoosh', 0.4), S('@rocks', 'knock', 0.4), S('@logs', 'knock', 0.4), S('@huge', 'boing', 0.4), S('@pilot', 'whoosh', 0.45)],
  'items': [T('S O S', 960, 820, 260, '@giant', color='#8d6e63'),
    G(400, 'point', 'determined', **RAG),
    T('MAKE IT HUGE', 960, 220, 100, '@huge', color=Y),
    {'type': 'plane', 'x': -200, 'y': 220, 's': 0.6, 'in': '@pilot', 'to': [{'at': '@pilot', 'x': -200}, {'at': 'end', 'x': 2200}]}]},
 {'id': 'i14', 'say': "Fire helps too. Three fires in a triangle is a recognized distress signal. During the day, throw green leaves on the flames to make thick white smoke. And a mirror, or anything shiny, can flash sunlight at a ship or plane many kilometers away.",
  'bg': 'beach', 'ground': 900, 'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@Three', 'fire', 0.45), S('@distress', 'alarm', 0.35), S('@green', 'swish', 0.35), S('@smoke', 'whoosh', 0.45), S('@mirror', 'sparkle', 0.5), S('@kilometers', 'ding', 0.4)],
  'items': [{'type': 'fire', 'x': 500, 'y': 900, 's': 0.8, 'in': '@Three'},
    {'type': 'fire', 'x': 760, 'y': 900, 's': 0.8, 'in': '@Three+0.3'},
    {'type': 'fire', 'x': 630, 'y': 780, 's': 0.8, 'in': '@Three+0.6'},
    T('3 FIRES = HELP', 630, 260, 90, '@distress', color=OR, out='@mirror'),
    {'type': 'cloud', 'x': 630, 'y': 520, 'w': 320, 'color': '#eceff1', 'in': '@smoke', 'out': '@mirror', 'to': [{'at': '@smoke', 'y': 600}, {'at': '@mirror', 'y': 400}]},
    G(1250, 'holdUp', 'determined', **RAG, **{'in': '@mirror'}),
    {'type': 'burst', 'x': 1300, 'y': 560, 'r': 90, 'color': '#fff59d', 'in': '@mirror'},
    {'type': 'arrow', 'x': 1320, 'y': 540, 'x2': 1800, 'y2': 250, 'color': '#fff59d', 'in': '@mirror'},
    T('FLASH!', 1500, 200, 110, '@mirror', color=Y)]},
 {'id': 'i15', 'say': "What about a message in a bottle? It's a terrible rescue plan. Bottles drift wherever the currents take them, and the oldest message in a bottle ever found had been floating around, or buried in sand, for more than a hundred and thirty years.",
  'bg': 'ocean', 'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@message', 'pop', 0.4), S('@terrible', 'wrong', 0.45), S('@drift', 'splash', 0.35), S('@oldest', 'drumroll', 0.35), S('@thirty', 'thud', 0.45)],
  'items': [SEA(620, **{'in': 0}),
    {'type': 'msgbottle', 'x': 760, 'y': 620, 'float': True, 'in': '@message', 'to': [{'at': '@drift', 'x': 760}, {'at': 'end', 'x': 1100}]},
    T('TERRIBLE PLAN', 960, 200, 100, '@terrible', color=RED, out='@oldest'),
    T('130+ YEARS', 960, 200, 110, '@thirty', color=Y)]},
 # ---------- NÁUFRAGOS REAIS ----------
 {'id': 'i16', 'say': "People have survived this for real. In 1704, a Scottish sailor named Alexander Selkirk argued with his captain and ended up alone on an island off the coast of Chile. He stayed there for more than four years, hunting wild goats and dressing in their skins.",
  'bg': 'grassland', 'ground': 900, 'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@real', 'ding', 0.4), S('@1704', 'pop', 0.4), S('@argued', 'wrong', 0.4), S('@alone', 'chime', 0.35), S('@four', 'clock', 0.4), S('@goats', 'boing', 0.45)],
  'items': [T('1704', 600, 180, 110, '@1704', color=Y),
    G(600, 'stand', 'angry', [K('@alone', 'stand', 'sad'), K('@goats', 'run', 'determined')], shirt='#a1887f', **{'in': '@Selkirk', 'to': [{'at': '@goats', 'x': 600}, {'at': 'end', 'x': 900}]}),
    T('ALEXANDER SELKIRK', 1300, 180, 70, '@Selkirk', color='#ffffff'),
    T('4+ YEARS ALONE', 1300, 300, 80, '@four', color=OR),
    {'type': 'goat', 'x': 1350, 'y': 900, 'in': '@goats', 'to': [{'at': '@goats', 'x': 1350}, {'at': 'end', 'x': 1650}]}]},
 {'id': 'i17', 'say': "When a ship finally rescued him in 1709, the crew found a wild-looking man who could barely speak at first, because he hadn't talked to anyone in years. His story is believed to have helped inspire the famous novel Robinson Crusoe.",
  'bg': 'beach', 'ground': 900, 'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@rescued', 'cheer', 0.35), S('@1709', 'ding', 0.4), S('@wild', 'boing', 0.4), S('@speak', 'wrong', 0.35), S('@novel', 'magic', 0.45)],
  'items': [SEA(820, **{'in': 0}),
    {'type': 'boat', 'x': 1500, 'y': 820, 's': 1.0, 'in': '@ship', 'to': [{'at': '@ship', 'x': 2100}, {'at': '@rescued', 'x': 1500}]},
    T('RESCUED, 1709', 700, 180, 90, '@1709', color=GREEN),
    G(700, 'wave', 'wow', [K('@speak', 'shrug', 'blank')], shirt='#a1887f', acc=['beard']),
    {'type': 'books', 'x': 1100, 'y': 560, 'in': '@novel'},
    T('ROBINSON CRUSOE', 1100, 380, 80, '@Robinson', color=Y)]},
 {'id': 'i18', 'say': "Then there's the true story of six teenage boys from Tonga. In 1965, they set off in a borrowed boat, got caught in a storm, and drifted for days until they reached an uninhabited island. They lived there for fifteen months before a passing fisherman found them.",
  'bg': 'ocean', 'cam': {'z0': 1.0, 'z1': 1.05, 'shake': [{'at': '@storm', 'dur': 1.2, 'amt': 10}]},
  'sfx': [S('@six', 'pop', 0.4), S('@1965', 'ding', 0.4), S('@storm', 'rumble', 0.5), S('@drifted', 'splash', 0.4), S('@island', 'cheer', 0.3), S('@fifteen', 'clock', 0.45), S('@fisherman', 'ding', 0.4)],
  'items': [SEA(720, **{'in': 0}),
    T('TONGA, 1965', 960, 160, 100, '@1965', color=Y, out='@storm'),
    {'type': 'storm', 'x': 960, 'y': 200, 's': 1.4, 'rain': True, 'in': '@storm', 'out': '@island'},
    {'type': 'boat', 'x': 700, 'y': 720, 's': 0.6, 'in': '@set', 'out': '@island'},
    ISLAND(1350, 720, 900, palms=2, **{'in': '@island'}),
    T('15 MONTHS', 600, 260, 110, '@fifteen', color=OR)]},
 {'id': 'i19', 'say': "And they didn't fall apart. They made rules, took turns cooking, gardening and keeping watch, and kept a fire burning the whole time. When one boy broke his leg, the others set it with sticks. They settled fights by cooling off on opposite ends of the island, then making up.",
  'bg': 'beach', 'ground': 900, 'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@rules', 'ding', 0.4), S('@cooking', 'pop', 0.35), S('@gardening', 'pop', 0.35), S('@watch', 'pop', 0.35), S('@fire', 'fire', 0.45), S('@broke', 'snap', 0.45), S('@fights', 'wrong', 0.35), S('@making', 'cheer', 0.35)],
  'items': [{'type': 'fire', 'x': 960, 'y': 900, 's': 1.1, 'in': '@fire'},
    G(500, 'stand', 'happy', [K('@fights', 'hips', 'angry'), K('@making', 'cheer', 'happy')], s=0.85),
    G(700, 'point', 'grin', [K('@fights', 'hips', 'angry'), K('@making', 'cheer', 'happy')], s=0.8, shirt='#4fc3f7'),
    G(1250, 'stand', 'neutral', [K('@broke', 'sad', 'cry'), K('@making', 'cheer', 'happy')], s=0.85, shirt='#ef5350'),
    G(1450, 'think', 'think', [K('@making', 'cheer', 'happy')], s=0.8, shirt='#66bb6a'),
    {'type': 'checklist', 'x': 960, 'y': 220, 'w': 640, 'items': ['Rules', 'Shifts', 'Fire always on'], 'step': 1.4, 'in': '@rules', 'out': '@broke'},
    T('TEAMWORK', 960, 220, 110, '@broke', color=GREEN)]},
 {'id': 'i20', 'say': "And sometimes the ocean itself is the island. In 2012, a fisherman named José Salvador Alvarenga drifted across the Pacific in a small boat for more than a year, catching fish, turtles and birds with his bare hands and drinking rainwater, until he washed up in the Marshall Islands.",
  'bg': 'ocean', 'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@ocean', 'splash', 0.4), S('@2012', 'ding', 0.4), S('@drifted', 'whoosh', 0.35), S('@year', 'clock', 0.45), S('@fish#2', 'pop', 0.35), S('@turtles', 'pop', 0.35), S('@birds', 'chirp', 0.4), S('@Marshall', 'cheer', 0.35)],
  'items': [SEA(700, **{'in': 0}),
    {'type': 'boat', 'x': 960, 'y': 700, 's': 0.8, 'in': 0},
    T('2012', 960, 160, 110, '@2012', color=Y, out='@year'),
    T('MORE THAN A YEAR\nAT SEA', 960, 180, 80, '@year', color=OR, out='@Marshall'),
    {'type': 'fish', 'x': 500, 'y': 850, 's': 0.6, 'in': '@fish#2'},
    {'type': 'turtle', 'x': 1400, 'y': 870, 's': 0.6, 'in': '@turtles'},
    {'type': 'bird', 'x': 1500, 'y': 420, 's': 0.6, 'in': '@birds'},
    T('MARSHALL ISLANDS', 960, 180, 80, '@Marshall', color=GREEN)]},
 # ---------- A CABEÇA ----------
 {'id': 'i21', 'say': "Survivors often say the hardest part isn't hunger. It's the loneliness, and the waiting. What helps is a routine. Get up with the sun, fetch water, fix the shelter, add a scratch to your calendar, and give yourself small goals for every single day.",
  'bg': 'dusk', 'ground': 900, 'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@hardest', 'think', 0.4), S('@loneliness', 'chime', 0.4), S('@routine', 'ding', 0.45), S('@water', 'splash', 0.35), S('@shelter', 'knock', 0.35), S('@scratch', 'scratch', 0.45), S('@goals', 'sparkle', 0.4)],
  'items': [PALM(1500, h=420, lean=-40, **{'in': 0}),
    G(700, 'sitSad', 'sad', [K('@routine', 'stand', 'determined'), K('@goals', 'cheer', 'happy')], **RAG),
    T('LONELINESS', 700, 250, 100, '@loneliness', color='#ffffff', out='@routine'),
    {'type': 'checklist', 'x': 1150, 'y': 220, 'w': 520, 'items': ['Water', 'Shelter', 'Calendar', 'Small goals'], 'step': 1.4, 'in': '@water'},
    T('|||| |||| ||', 1500, 760, 70, '@scratch', color='#5d4037')]},
 # ---------- O QUE É MAIS PERIGOSO ----------
 {'id': 'i22', 'say': "So what's most likely to get you? Probably not sharks. The biggest dangers are dehydration, sunburn, and small injuries. A tiny scrape from sharp coral can get badly infected in the heat, and with no doctor around, keeping cuts clean really matters.",
  'bg': 'reef', 'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@likely', 'think', 0.4), S('@sharks', 'wrong', 0.35), S('@dehydration', 'pop', 0.4), S('@sunburn', 'fire', 0.4), S('@injuries', 'pop', 0.4), S('@coral', 'snap', 0.45), S('@clean', 'sparkle', 0.4)],
  'items': [T('SHARKS?', 960, 180, 100, '@sharks', color='#ffffff', out='@dehydration'),
    {'type': 'checklist', 'x': 960, 'y': 220, 'w': 640, 'items': ['Dehydration', 'Sunburn', 'Small injuries'], 'step': 1.2, 'in': '@dehydration', 'out': '@coral'},
    {'type': 'coral', 'x': 700, 'y': 900, 'in': '@coral'},
    G(1150, 'stand', 'worried', [K('@clean', 'point', 'determined')], **RAG, **{'in': '@coral'}),
    T('A TINY SCRAPE', 960, 200, 90, '@coral', color=OR, out='@clean'),
    T('KEEP CUTS CLEAN', 960, 200, 90, '@clean', color=GREEN)]},
 {'id': 'i23', 'say': "And keep an eye on the weather. Tropical storms can bring huge waves and flooding, and a low, flat island has nowhere to hide. If a storm is coming, move to the highest ground you can find and tie down anything you can't afford to lose.",
  'bg': 'storm', 'cam': {'z0': 1.0, 'z1': 1.06, 'shake': [{'at': '@waves', 'dur': 1.5, 'amt': 10}]},
  'sfx': [S('@weather', 'think', 0.35), S('@storms', 'rumble', 0.5), S('@waves', 'splash', 0.5), S('@flat', 'wrong', 0.4), S('@highest', 'whooshup', 0.4), S('@tie', 'zip', 0.4)],
  'items': [ISLAND(960, 760, 1400, palms=2, **{'in': 0}),
    {'type': 'wave', 'x': 960, 'y': 780, 'amp': 70, 'period': 1.8, 'color': '#2f7fb8', 'in': '@waves'},
    {'type': 'rain', 'x': 960, 'y': 400, 'w': 2000, 'n': 50, 'color': '#b3e5fc', 'in': '@storms'},
    T('NOWHERE TO HIDE', 960, 200, 90, '@flat', color=RED, out='@highest'),
    T('GO HIGH, TIE IT DOWN', 960, 200, 80, '@highest', color=Y)]},
 # ---------- FICAR PARA SEMPRE? ----------
 {'id': 'i24', 'say': "Could you actually live like this for years? Some people have chosen to. A New Zealander named Tom Neale spent many years living alone on a tiny atoll in the Cook Islands, fishing, gardening and fixing up an old hut, and wrote a whole book about it.",
  'bg': 'beach', 'ground': 900, 'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@years', 'think', 0.4), S('@chosen', 'ding', 0.45), S('@Neale', 'pop', 0.4), S('@atoll', 'splash', 0.35), S('@fishing', 'pop', 0.35), S('@book', 'magic', 0.45)],
  'items': [SEA(980, **{'in': 0}),
    {'type': 'shelter', 'x': 1350, 'y': 900, 'w': 520, 'h': 300, 'in': 0},
    G(700, 'stand', 'happy', [K('@book', 'read', 'happy')], acc=['beard'], **{'in': 0}),
    T('BY CHOICE!', 700, 230, 100, '@chosen', color=GREEN, out='@Neale'),
    T('TOM NEALE', 700, 230, 90, '@Neale', color=Y),
    T('YEARS ALONE ON AN ATOLL', 960, 360, 70, '@atoll', color='#ffffff')]},
 {'id': 'i25', 'say': "Today, your chances would be much better than Selkirk's. Satellite phones and emergency beacons can send your exact position to rescuers in minutes. That's why sailors are told to always carry one. The best survival tool is the one that means you never have to survive at all.",
  'bg': 'space', 'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@chances', 'ding', 0.4), S('@Satellite', 'tick', 0.45), S('@beacons', 'alarm', 0.35), S('@minutes', 'ding', 0.4), S('@carry', 'pop', 0.4), S('@never', 'sparkle', 0.45)],
  'items': [{'type': 'globe', 'x': 960, 'y': 1100, 'r': 640, 'speed': 6, 'in': 0},
    {'type': 'satellite', 'x': 1400, 'y': 260, 's': 0.8, 'float': True, 'in': '@Satellite'},
    {'type': 'wifi', 'x': 1250, 'y': 380, 'in': '@beacons'},
    T('RESCUE IN MINUTES', 700, 220, 90, '@minutes', color=GREEN),
    T('ALWAYS CARRY A BEACON', 700, 340, 64, '@carry', color=Y)]},
 # ---------- FECHO ----------
 {'id': 'i26', 'say': "So, if you were stranded on a desert island, your first days would be all about water, shade and fire. Then food, signals, and keeping your spirits up. With a bit of luck, a lot of patience, and a giant S O S on the beach, you'd have a real shot at making it home.",
  'bg': 'beach', 'ground': 900, 'cam': {'z0': 1.0, 'z1': 1.05},
  'sfx': [S('@water', 'splash', 0.4), S('@shade', 'swish', 0.35), S('@fire', 'fire', 0.4), S('@signals', 'sparkle', 0.4), S('@spirits', 'chime', 0.35), S('@home', 'cheer', 0.4)],
  'items': [PALM(1600, h=420, lean=-50, **{'in': 0}),
    {'type': 'fire', 'x': 1300, 'y': 900, 's': 0.8, 'in': '@fire'},
    G(600, 'stand', 'neutral', [K('@home', 'cheer', 'happy')], **RAG),
    T('WATER', 1000, 150, 64, '@water', color=BLUE),
    T('SHADE', 1000, 230, 64, '@shade', color=GREEN),
    T('FIRE', 1000, 310, 64, '@fire', color=OR),
    T('SIGNALS', 1000, 390, 64, '@signals', color=Y),
    T('HOPE', 1000, 470, 64, '@spirits', color='#ffffff')]},
 {'id': 'i27', 'say': "If you could bring just one item to a desert island, what would it be? Tell me in the comments. And if you like what-ifs like this, subscribe, so you don't miss the next one.",
  'bg': 'beach', 'ground': 900, 'hold': 0.6, 'cam': {'z0': 1.0, 'z1': 1.04},
  'sfx': [S('@one', 'pop', 0.4), S('@comments', 'ding', 0.45), S('@subscribe', 'sparkle', 0.45)],
  'items': [PALM(1550, h=440, lean=-60, **{'in': 0}),
    G(560, 'wave', 'happy', [K('@comments', 'point', 'grin')], **RAG),
    T('ONE ITEM?', 1050, 230, 110, '@one', color=Y),
    T('TELL ME IN THE COMMENTS', 1050, 370, 60, '@comments', color='#ffffff')]},
]

outro = lambda sid, say: {'id': sid, 'say': say, 'bg': 'blue', 'ground': 900, 'hold': 0.6,
                          'items': [G(960, 'wave', 'happy'), T('FOLLOW FOR MORE\nWHAT-IFS', 960, 300, 90, 0, color=Y)]}

ep = {
 'id': 'ep35-desert-island', 'title': 'What If You Were Stranded on a Desert Island?', 'voice': 'am_michael', 'speed': 1.05, 'accent': '#ffb300', 'captions': 'long',
 'music': {'mood': 'chill', 'seed': 335, 'vol': 0.07},
 'scenes': scenes,
 'chapters': [['i01', 'Stranded'], ['i02', 'The rule of threes'], ['i03', 'Water'], ['i06', 'Shelter'], ['i09', 'Fire'], ['i11', 'Food'],
              ['i13', 'Getting rescued'], ['i16', 'Real castaways'], ['i21', 'Staying sane'], ['i22', 'The real dangers'], ['i24', 'Could you stay forever?'],
              ['i26', 'So what would happen?']],
 'short': {'header': 'What if you were stranded on an island?', 'scenes': [
   {'id': 'ix1', 'say': "Stranded on a desert island? Here's the one thing you must never do.", 'bg': 'beach', 'ground': 900, 'cam': {'z0': 1.06, 'z1': 1.0},
    'sfx': [S('@Stranded', 'splash', 0.4), S('@never', 'alarm', 0.4)],
    'items': [PALM(1500, h=430, lean=-60, **{'in': 0}), G(700, 'stand', 'worried', **RAG), T('NEVER DO THIS', 960, 230, 120, '@never', color=RED)]},
   'i03', 'i04', outro('io1', 'Full video on the channel.')]},
 'extra_shorts': [{
   'header': '6 boys, 15 months on an island 🏝️', 'title': '6 boys stranded on an island for 15 months 🏝️ #whatif #survival',
   'description': "In 1965, six teenage boys from Tonga were stranded on an uninhabited island for 15 months, and they made it, together. Full video on the channel! #whatif #survival #truestory #animation",
   'scenes': ['i18', 'i19', outro('io2', 'Full video on the channel.')]}],
 'thumb': {'bg': 'beach', 'ground': 900, 'items': [
   {'type': 'sea', 'x': 960, 'y': 960, 'w': 2400, 'color': '#2f9ed8'},
   {'type': 'palm', 'x': 1500, 'y': 900, 'h': 520, 'lean': -80, 'nuts': 4},
   {'type': 'palm', 'x': 1750, 'y': 900, 'h': 420, 'lean': 60},
   {'type': 'text', 'text': 'S O S', 'font': 'title', 'size': 200, 'color': '#8d6e63', 'outline': '#1f1d1a', 'x': 1350, 'y': 830},
   {'type': 'guy', 'x': 430, 'y': 900, 's': 1.05, 'pose': 'shrug', 'face': 'worried', 'shirt': '#90a4ae'},
   {'type': 'text', 'text': 'STRANDED', 'font': 'title', 'size': 150, 'color': '#ffd54a', 'outline': '#1f1d1a', 'x': 760, 'y': 220},
   {'type': 'text', 'text': 'COULD YOU SURVIVE?', 'font': 'title', 'size': 70, 'color': '#ffffff', 'outline': '#1f1d1a', 'x': 760, 'y': 370}]},
 'meta': {
  'titles': ['What If You Were Stranded on a Desert Island?', 'How to Survive on a Desert Island (Animated)', 'Stranded on a Desert Island: Could You Make It Home?'],
  'description': ("What would really happen if you were stranded on a desert island?\n\n"
                  "In this animated what-if, we follow the rule of threes: finding fresh water (and why seawater makes it worse), building shelter, starting a fire without matches, "
                  "finding safe food, and getting rescued. Plus the true stories of Alexander Selkirk, the six Tongan boys who survived 15 months together, "
                  "and a fisherman who drifted across the Pacific for over a year.\n\n"
                  "Chapters\n0:00 Stranded\n"
                  "This is entertainment, not a survival course. Numbers are rounded estimates.\n\n"
                  "If you could bring one item to a desert island, what would it be? Tell me in the comments!\n\n"
                  "#whatif #survival #desertisland #science #animation"),
  'tags': ['what if', 'desert island', 'stranded on a desert island', 'survival', 'how to survive', 'castaway', 'rule of threes', 'solar still',
           'alexander selkirk', 'robinson crusoe', 'tongan boys', 'real lord of the flies', 'stick figure animation', 'hypothetical'],
  'short_title': "Never do this on a desert island 🏝️ #whatif #survival",
  'short_description': "Stranded on a desert island? Here's the one thing you must never do, and where to find water instead. Full video on the channel! #whatif #survival #animation",
  'pinned_comment': "Fun fact: the six Tongan boys kept their fire burning for 15 months straight. What ONE item would you bring to a desert island? 🏝️👇"},
}


def fix_arrows(o):
    # o adereço 'arrow' usa x2/y2 relativos à origem; aqui escrevemos coordenadas absolutas
    if isinstance(o, dict):
        if o.get('type') == 'arrow' and 'x2' in o and not o.get('_rel'):
            o['x2'] = o['x2'] - o['x']; o['y2'] = o.get('y2', o['y']) - o['y']; o['_rel'] = True
            if o['x2'] == 0 or o['y2'] == 0: o.setdefault('bend', 0)
        for v in o.values(): fix_arrows(v)
    elif isinstance(o, list):
        for v in o: fix_arrows(v)
fix_arrows(ep)


# Correções de sobreposição vistas na folha de contacto
FIX = {
 ('i09', 'text', 'FEELS LIKE HOME'): {'x': 650},
 ('i10', 'checklist', None): {'y': 580},
 ('i12', 'text', 'UNKNOWN BERRIES? NO.'): {'y': 760},
 ('i13', 'plane', None): {'y': 100},
}
def fix_items(o):
    if isinstance(o, dict):
        if 'say' in o and 'items' in o:
            for it in o['items']:
                k = (o.get('id'), it.get('type'), it.get('text'))
                if k in FIX:
                    it.update(FIX.pop(k))
        for v in o.values(): fix_items(v)
    elif isinstance(o, list):
        for v in o: fix_items(v)
fix_items(ep)
assert not FIX, FIX
json.dump(ep, open('/home/user/trading/estudio/episodes/ep35-desert-island.json', 'w'), indent=1, ensure_ascii=False)
print('scenes', len(scenes), 'words', sum(len(s['say'].split()) for s in scenes))
