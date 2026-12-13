"""Base de ideias do Beanie Ponders: 150 conceitos em 5 pilares, com 10 critérios (1-10) e pontuação ponderada.

Concorrência e custo estão invertidos: 10 = pouca concorrência / barato de produzir, para todos os critérios
serem 'quanto maior, melhor'. Gera estrategia/Beanie_Ponders_ideias.xlsx com fórmulas (os pesos editam-se na folha Pesos).
"""
import json
import os
import subprocess
import sys

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

CRIT = ['Curiosidade', 'Miniatura', 'Título', 'Tamanho do público', 'Impacto emocional', 'Narrativa',
        'Facilidade de pesquisa', 'Pouca concorrência', 'Evergreen', 'Barato de produzir']
WEIGHTS = [15, 12, 10, 12, 8, 12, 8, 8, 10, 5]
PILLARS = {'A': 'Cósmico', 'B': 'Sobrevivência', 'C': 'Ciência e realidade', 'D': 'História alternativa', 'E': 'Futuro e tecnologia'}

# pilar | episódio ('' = ideia nova) | título | 10 notas
DATA = """
A|ep06|What If the Moon Disappeared?|9 8 9 9 6 8 9 3 9 8
A|ep07|What If You Lived on Mars?|8 8 8 9 6 8 9 3 9 8
A|ep10|What If the Sun Disappeared?|9 8 9 9 7 8 9 3 9 8
A|ep11|What If Earth Stopped Spinning?|9 8 9 9 7 9 9 2 9 7
A|ep12|What If You Fell Into a Black Hole?|9 9 9 9 7 8 8 2 9 7
A|ep19|What If Earth Had Rings?|8 9 8 8 5 7 8 5 9 7
A|ep20|What If You Lived on the Moon?|7 7 7 8 5 7 9 5 9 8
A|ep22|What If You Spent a Day on Every Planet?|9 8 9 9 6 9 9 3 9 6
A|ep24|What If You Traveled at the Speed of Light?|8 7 8 8 5 7 7 4 9 7
A|ep25|What If You Lived on the Space Station?|7 7 7 8 5 7 9 5 9 7
A|ep27|What If a Giant Asteroid Hit Earth?|9 9 9 9 8 9 9 2 9 7
A|ep36|What If You Went to Space Without a Spacesuit?|9 8 9 9 8 8 9 3 9 8
A|ep43|What If a Giant Solar Storm Hit Earth?|8 8 8 8 7 8 9 5 8 8
A|ep48|What If Earth Had Two Suns?|8 9 8 8 5 7 8 5 9 7
A||What If Earth Got Flung Out of the Solar System?|9 8 9 8 8 9 8 6 9 8
A||What If You Fell Into Jupiter?|9 9 9 8 7 8 8 4 9 8
A||What If the Moon Were Twice as Close?|8 9 8 8 6 8 8 6 9 8
A||What If You Landed on Titan?|8 8 7 7 5 8 8 7 9 7
A||What If a Star Exploded Near Earth?|8 8 8 8 7 8 8 5 9 7
A||What If You Fell Onto a Neutron Star?|8 8 8 7 6 7 7 5 9 7
A||What If One Side of Earth Always Faced the Sun?|8 8 7 7 6 8 8 7 9 7
A||What If We Got a Signal From Aliens Tomorrow?|9 8 9 9 8 9 7 5 8 8
A||What If the Sun Became a Red Giant Tomorrow?|8 9 8 8 7 8 8 6 9 8
A||What If You Swam in Europa's Hidden Ocean?|8 8 7 7 6 8 7 8 9 7
A||What If the Milky Way Hit Andromeda Tomorrow?|8 9 8 8 6 7 8 6 9 7
A||What If Earth Were the Size of Jupiter?|8 8 8 8 6 8 8 6 9 7
A||What If You Were Born on the Space Station?|8 7 8 8 7 8 7 8 9 8
A||What If a Rogue Black Hole Passed Through the Solar System?|9 9 8 8 8 8 7 6 9 7
A||What If Mars Still Had Its Oceans?|7 7 7 7 5 7 7 8 9 7
A||What If the Night Sky Had No Stars?|7 8 7 7 6 7 8 7 9 9
B|ep05|What If You Were the Last Person on Earth?|9 8 9 9 9 9 8 2 9 8
B|ep17|What If All of Antarctica's Ice Melted?|8 8 8 8 7 8 9 4 9 7
B|ep26|What If You Dove to the Bottom of the Ocean?|9 8 9 9 7 8 9 3 9 7
B|ep29|What If You Got Struck by Lightning?|8 8 8 8 8 8 9 5 9 8
B|ep30|What If You Climbed Mount Everest?|8 8 8 8 8 9 9 5 9 7
B|ep31|What If You Spent a Year in Antarctica?|7 7 7 7 7 8 9 7 9 7
B|ep32|What If You Fell Into a Volcano?|9 9 9 9 8 8 8 4 9 7
B|ep33|What If You Flew Into a Hurricane?|8 8 8 8 8 8 9 6 9 7
B|ep34|What If You Got Swallowed by a Whale?|9 9 9 8 8 8 8 5 9 8
B|ep35|What If You Were Stranded on a Desert Island?|8 8 8 9 7 9 9 4 9 8
B|ep37|What If You Got Lost in the Amazon Rainforest?|8 8 8 8 8 9 9 6 9 7
B|ep38|What If You Got Caught in a Tornado?|8 9 8 8 8 8 9 6 9 7
B|ep40|What If You Got Lost in the Sahara Desert?|8 8 8 8 8 9 9 6 9 7
B|ep41|What If You Fell Into Water Full of Sharks?|9 9 9 9 9 8 8 5 9 8
B|ep42|What If You Fell From a Plane Without a Parachute?|9 9 9 9 9 8 9 5 9 8
B|ep44|What If You Were Frozen Solid?|8 8 8 8 7 8 8 6 9 8
B|ep45|What If You Were Caught in a Giant Earthquake?|8 8 8 8 8 8 9 6 9 7
B|ep46|What If You Fell Into Quicksand?|8 8 8 8 7 7 9 6 9 8
B|ep47|What If You Got Caught in an Avalanche?|8 8 8 8 8 8 9 7 9 7
B||What If the Power Went Out Everywhere for a Month?|9 8 9 9 8 9 9 6 9 9
B||What If a Supervolcano Erupted Tomorrow?|9 9 9 9 8 9 9 5 9 7
B||What If You Were Stuck in an Elevator for a Week?|8 8 8 8 8 8 8 8 9 9
B||What If It Never Stopped Raining?|8 8 8 8 7 8 7 6 9 8
B||What If a Mega-Tsunami Hit the Coast?|8 9 8 8 8 8 8 5 9 7
B||What If It Never Rained Again?|8 8 8 8 8 8 8 6 9 8
B||What If You Were Lost at Sea in a Lifeboat?|8 8 8 8 9 9 8 7 9 8
B||What If You Had to Survive the Ice Age?|8 8 8 8 7 9 8 6 9 7
B||What If You Had to Live Underground for a Year?|7 7 7 7 7 8 8 8 9 8
B||What If Every Insect Disappeared?|8 8 8 8 7 8 9 5 9 8
B||What If You Got Lost in the Deepest Cave on Earth?|8 8 8 7 8 8 8 8 9 7
C|ep01|What If You Never Had to Sleep Again?|9 8 9 9 7 8 9 4 9 9
C|ep02|What If You Could Stop Time?|9 8 9 9 6 8 7 4 9 8
C|ep04|What If You Won the Lottery Tomorrow?|8 8 9 9 7 8 8 4 9 9
C|ep08|What If You Could Breathe Underwater?|8 8 8 8 6 7 8 5 9 8
C|ep09|What If You Were the Size of an Ant?|8 9 8 8 6 8 8 5 9 8
C|ep13|What If All the Bees Disappeared?|8 8 8 8 7 8 9 3 9 8
C|ep15|What If Gravity Suddenly Doubled?|8 8 8 8 6 8 8 5 9 8
C|ep16|What If You Became Invisible?|8 8 8 9 6 8 7 4 9 8
C|ep21|What If You Were 10 Times Bigger?|8 9 8 8 6 8 8 5 9 8
C|ep23|What If You Dug a Hole Through the Earth?|9 8 9 9 6 8 9 3 9 7
C|ep28|What If You Shrank and Traveled Inside Your Body?|8 8 8 8 6 8 8 5 9 7
C|ep39|What If You Lived in a Cave With No Clock?|8 7 8 7 6 8 9 8 9 8
C||What If Humans Could Photosynthesize?|8 8 8 7 5 7 8 7 9 8
C||What If You Could Hear Every Sound on Earth?|7 7 7 7 6 7 7 8 9 8
C||What If Earth Lost Its Oxygen for 5 Seconds?|9 8 9 9 7 7 7 4 9 8
C||What If You Could Run at the Speed of Sound?|8 8 8 8 6 7 8 6 9 8
C||What If Ice Sank Instead of Floating?|8 7 7 7 6 8 8 9 9 8
C||What If You Could See Heat Like a Snake?|7 7 7 7 5 7 8 8 9 8
C||What If Friction Disappeared?|8 8 8 8 6 8 8 5 9 8
C||What If You Never Stopped Growing?|8 8 8 8 6 8 8 6 9 8
C||What If Earth Were Hollow?|8 8 8 8 5 7 7 6 9 7
C||What If You Could Talk to Animals?|8 8 8 9 7 8 7 6 9 8
C||What If Every Mosquito Disappeared?|8 8 8 8 6 8 9 6 9 8
C||What If Earth's Gravity Were Cut in Half?|8 8 8 8 6 8 8 6 9 8
C||What If You Could Hold Your Breath for an Hour?|8 8 8 8 7 7 8 7 9 9
C||What If You Had a Second Heart?|7 7 7 7 6 7 7 8 9 8
C||What If Humans Could Regrow Limbs Like Axolotls?|8 8 8 8 7 8 8 7 9 8
C||What If Light Moved at 60 mph?|8 7 8 7 5 8 7 8 9 7
C||What If Earth Lost Its Magnetic Field?|8 8 8 8 7 8 9 6 9 7
C||What If All the Clouds Disappeared?|7 8 7 7 5 7 8 8 9 8
D|ep14|What If Dinosaurs Never Went Extinct?|9 9 9 9 7 9 8 3 9 7
D||What If the Library of Alexandria Never Burned?|8 7 8 8 6 8 7 7 9 7
D||What If Humans Never Discovered Fire?|8 8 8 8 6 8 7 6 9 8
D||What If the Roman Empire Never Fell?|8 8 8 9 6 8 6 3 9 6
D||What If Nobody Invented the Wheel?|8 8 8 8 5 8 7 6 9 8
D||What If Pangaea Never Broke Apart?|8 8 8 8 5 8 8 5 9 7
D||What If Neanderthals Had Survived?|9 8 8 8 7 9 7 5 9 7
D||What If the Printing Press Was Never Invented?|7 6 7 7 5 7 7 7 9 7
D||What If the Black Death Never Happened?|8 7 8 8 7 8 7 6 9 7
D||What If Columbus Never Crossed the Atlantic?|7 7 7 8 6 7 6 6 9 7
D||What If the Year Without a Summer Happened Today?|8 8 8 7 8 8 9 8 9 8
D||What If Humans Never Tamed Dogs?|8 9 8 9 8 8 8 7 9 8
D||What If Electricity Was Never Discovered?|8 7 8 8 6 8 7 6 9 8
D||What If the Space Race Never Ended?|7 7 7 7 6 8 7 7 9 7
D||What If Antibiotics Were Never Discovered?|8 7 8 8 8 8 8 6 9 8
D||What If Woolly Mammoths Never Went Extinct?|8 9 8 8 6 8 8 6 9 7
D||What If Humans Never Left Africa?|7 7 7 7 6 7 7 8 9 7
D||What If Ancient Egypt Never Fell?|8 8 8 8 6 7 6 6 9 6
D||What If the Internet Was Invented in the 1800s?|8 8 8 8 6 9 7 7 9 7
D||What If Nobody Invented Money?|8 7 8 8 6 8 7 6 9 8
D||What If Writing Was Never Invented?|7 6 7 7 5 7 7 8 9 8
D||What If the Ice Age Never Ended?|8 8 8 8 6 8 8 7 9 7
D||What If Humans Never Learned to Farm?|7 7 7 7 6 8 7 7 9 8
D||What If the Vikings Had Stayed in America?|8 8 8 8 6 8 7 6 9 7
D||What If the Great Wall Was Never Built?|7 8 7 7 5 7 6 7 9 7
D||What If Smallpox Had Never Been Wiped Out?|7 7 7 7 7 7 8 8 9 8
D||What If Pompeii Had Been Warned?|8 8 8 8 8 8 7 7 9 7
D||What If Everyone Spoke the Same Language?|8 7 8 9 6 8 7 6 9 8
D||What If the Industrial Revolution Never Happened?|7 6 7 7 5 7 7 6 9 7
D||What If Clocks Were Never Invented?|7 7 7 7 5 7 8 8 9 8
E|ep03|What If the Internet Disappeared for a Week?|9 8 9 9 7 8 9 4 8 9
E|ep18|What If You Could Live Forever?|9 8 9 9 8 8 7 4 9 8
E|ep49|What If Humans Could Hibernate?|8 8 8 8 6 8 8 7 9 8
E||What If AI Ran Every Government?|9 8 9 9 8 8 5 5 7 8
E||What If Robots Did Every Job?|9 8 9 9 8 8 6 5 7 8
E||What If You Uploaded Your Mind to a Computer?|9 8 8 8 8 8 6 6 8 8
E||What If We Built an Elevator to Space?|8 9 8 8 6 8 8 6 9 7
E||What If We Terraformed Mars?|8 9 8 8 6 9 8 4 9 7
E||What If Cars Could Fly Tomorrow?|8 8 8 8 6 7 7 6 8 7
E||What If We Could Control the Weather?|8 8 8 8 7 8 7 6 9 8
E||What If Everyone Lived to 150?|8 7 8 8 7 8 7 7 9 8
E||What If We Built a City on the Ocean Floor?|8 9 8 8 6 8 7 6 9 7
E||What If Batteries Lasted 100 Years?|7 7 7 7 5 7 7 8 8 8
E||What If We Found a Second Earth?|9 9 9 9 7 9 7 5 9 7
E||What If We Built a Dyson Sphere?|8 9 8 8 5 8 7 4 9 7
E||What If Teleportation Were Real?|9 8 9 9 7 8 6 4 9 8
E||What If Everyone Had a Brain Chip?|8 8 8 8 7 8 6 6 7 8
E||What If We Brought Back the Woolly Mammoth?|8 9 8 8 7 8 8 6 8 7
E||What If the World Stopped Using Oil Tomorrow?|8 7 8 8 7 8 7 5 8 8
E||What If Nobody Needed to Work?|8 7 8 9 7 8 6 6 8 8
E||What If You Woke Up in the Year 3000?|9 9 9 9 7 9 5 5 9 7
E||What If We Could Grow New Organs in a Lab?|7 7 7 7 7 7 8 7 8 8
E||What If We Built a Tunnel Under the Atlantic?|8 8 8 8 6 8 8 6 9 7
E||What If Nuclear Fusion Worked Tomorrow?|8 7 8 8 6 8 7 6 8 8
E||What If GPS Stopped Working?|8 8 8 8 7 8 9 8 9 9
E||What If We Mined Asteroids?|7 8 7 7 5 7 8 7 9 7
E||What If Robots Became Conscious?|8 8 8 8 7 8 5 5 9 8
E||What If You Could Delete a Memory?|8 7 8 8 8 8 6 7 9 8
E||What If Earth's Population Doubled?|7 7 7 8 6 7 8 7 9 8
E||What If Satellites Started Falling From the Sky?|9 9 8 8 7 9 9 8 9 7
"""


def rows():
    out = []
    for line in DATA.strip().splitlines():
        p, ep, title, s = line.split('|')
        sc = [int(x) for x in s.split()]
        assert len(sc) == 10 and all(1 <= x <= 10 for x in sc), line
        out.append({'pillar': p, 'ep': ep, 'title': title, 'scores': sc,
                    'score': round(sum(a * b for a, b in zip(sc, WEIGHTS)) / 100, 2)})
    return out


def main(path):
    R = rows()
    assert len(R) == 150, len(R)
    assert len({r['title'] for r in R}) == 150
    for p in PILLARS:
        assert sum(r['pillar'] == p for r in R) == 30, p
    wb = Workbook()
    ws = wb.active
    ws.title = 'Ideias'
    head = ['#', 'Pilar', 'Estado', 'Episódio', 'Título'] + CRIT + ['Pontuação']
    ws.append(head)
    bold = Font(bold=True)
    for c in ws[1]:
        c.font = bold
        c.alignment = Alignment(wrap_text=True, vertical='top')
        c.fill = PatternFill('solid', fgColor='F2A541')
    status = DataValidation(type='list', formula1='"Ideia,Guião,Produzido,Publicado,Descartado"', allow_blank=True)
    ws.add_data_validation(status)
    for i, r in enumerate(R, start=2):
        st = 'Ideia' if not r['ep'] else ('Produzido' if int(r['ep'][2:]) <= 36 else 'Guião')
        ws.append([i - 1, PILLARS[r['pillar']], st, r['ep'], r['title']] + r['scores'] + [None])
        first, last = get_column_letter(6), get_column_letter(15)
        ws.cell(row=i, column=16, value=f'=ROUND(SUMPRODUCT({first}{i}:{last}{i},Pesos!$B$2:$K$2)/SUM(Pesos!$B$2:$K$2),2)')
        status.add(ws.cell(row=i, column=3))
    widths = [5, 20, 11, 9, 52] + [11] * 10 + [11]
    for j, w in enumerate(widths, start=1):
        ws.column_dimensions[get_column_letter(j)].width = w
    ws.freeze_panes = 'F2'
    ws.auto_filter.ref = f'A1:P{len(R) + 1}'
    pw = wb.create_sheet('Pesos')
    pw.append(['Critério'] + CRIT)
    pw.append(['Peso (%)'] + WEIGHTS)
    pw.append([])
    pw.append(['Notas de 1 a 10. "Pouca concorrência" e "Barato de produzir": 10 = melhor. Mude os pesos na linha 2; a pontuação na folha Ideias recalcula.'])
    for c in pw[1]:
        c.font = bold
    pw.column_dimensions['A'].width = 14
    for j in range(2, 12):
        pw.column_dimensions[get_column_letter(j)].width = 13
    wb.save(path)
    return R


if __name__ == '__main__':
    out = sys.argv[1]
    R = main(out)
    subprocess.run(['soffice', '--headless', '--convert-to', 'xlsx', '--outdir', os.path.dirname(out) + '/recalc', out],
                   check=True, capture_output=True)
    os.replace(os.path.dirname(out) + '/recalc/' + os.path.basename(out), out)
    os.rmdir(os.path.dirname(out) + '/recalc')
    json.dump(R, open(out.replace('.xlsx', '.json'), 'w'), ensure_ascii=False, indent=0)
    new = sorted([r for r in R if not r['ep']], key=lambda r: -r['score'])
    for k, r in enumerate(new[:25], 1):
        print(k, r['score'], r['pillar'], r['title'])
    for p in PILLARS:
        s = [r['score'] for r in R if r['pillar'] == p]
        print(p, PILLARS[p], 'média', round(sum(s) / len(s), 2))
