#!/usr/bin/env python3
"""Calendário de publicação: um vídeo longo a cada dois dias e um Short por dia.

Gera out/calendario/calendario.json (usado pela galeria) e
out/calendario/Beanie_Ponders_calendario.xlsx (folha para agendar).
Na folha, a data de início está na célula B1: mudá-la muda todas as datas.

Uso: python3 tools/calendario.py [AAAA-MM-DD]
"""
import datetime as dt
import glob
import json
import os
import re
import sys

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter

from estado import hd_name, hd_ready, rendering, shorts_of

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'out', 'calendario')
CHANNEL = 'Beanie Ponders'
START = dt.date(2026, 12, 12)  # dia 1: o longo e o Short 1 do episódio 1 saíram neste dia
LONG_TIME = '18:00'   # hora de Portugal; 13:00 em Nova Iorque
SHORT_TIME = '20:00'  # 15:00 em Nova Iorque; depois do longo
# tema parecido com um texto conhecido: vai mais para o fim, mas fica fixo depois do ep26
# (os ficheiros HD dele já foram entregues como D51/D52; os episódios novos vão para depois)
AFTER = {'ep05-last-person': 'ep26-deep-dive'}
WEEKDAYS = ['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo']

HASHTAG = re.compile(r'#\w+')
FULL = re.compile(r'Full (video|story) on the channel!')


def social_caption(title, desc):
    """Legenda para TikTok e Instagram: título e descrição do Short, sem repetir hashtags."""
    tags = []
    for t in HASHTAG.findall(title + ' ' + desc):
        if t.lower() not in [x.lower() for x in tags]:
            tags.append(t)
    head = HASHTAG.sub('', title).strip()
    body = FULL.sub(f'Full video on YouTube: {CHANNEL} 🎬', HASHTAG.sub('', desc)).strip()
    return f'{head}\n\n{body}\n\n' + ' '.join(tags)


def load():
    eps = []
    busy = rendering()
    for p in sorted(glob.glob(os.path.join(ROOT, 'episodes', '*.json'))):
        ep = json.load(open(p))
        # um episódio novo entra quando o longo existe; se ainda está a renderizar, só quando já tem um Short
        if os.path.exists(os.path.join(ROOT, 'out', ep['id'], f"{ep['id']}.mp4")) and (ep['id'] not in busy or shorts_of(ep['id'])):
            ep['hd'] = hd_ready(ep['id'], busy)
            # a descrição final (com capítulos) é escrita pelo build em out/<id>/<id>_meta.json
            mp = os.path.join(ROOT, 'out', ep['id'], f"{ep['id']}_meta.json")
            if os.path.exists(mp):
                ep['meta'] = {**ep.get('meta', {}), **json.load(open(mp))}
            eps.append(ep)
    for eid, anchor in AFTER.items():
        moved = [e for e in eps if e['id'] == eid]
        ids = [e['id'] for e in eps]
        if moved and anchor in ids:
            eps.remove(moved[0])
            eps.insert([e['id'] for e in eps].index(anchor) + 1, moved[0])
    return eps


def build(eps, start=START):
    days = []
    for i, ep in enumerate(eps):
        eid, m = ep['id'], ep.get('meta', {})
        shorts = [(m.get('short_title', ''), m.get('short_description', ''))]
        shorts += [(s.get('title', ''), s.get('description', '')) for s in ep.get('extra_shorts', [])]
        for k, (st, sd) in enumerate(shorts[:2]):
            posts = []
            if k == 0:
                posts.append({'time': LONG_TIME, 'where': 'YouTube', 'kind': 'Vídeo longo', 'ep': eid,
                              'file': f'{eid}.mp4', 'title': m.get('titles', [ep['title']])[0],
                              'text': m.get('description', ''), 'tags': ', '.join(m.get('tags', [])),
                              'pinned': m.get('pinned_comment', ''), 'thumb': f'{eid}_thumb.png', 'srt': f'{eid}.srt'})
            f = f"{eid}_short{'' if k == 0 else k + 1}.mp4"
            posts.append({'time': SHORT_TIME, 'where': 'YouTube Shorts', 'kind': f'Short {k + 1}', 'ep': eid,
                          'file': f, 'title': st, 'text': sd, 'tags': '', 'pinned': '', 'thumb': '', 'srt': ''})
            posts.append({'time': SHORT_TIME, 'where': 'TikTok + Instagram', 'kind': f'Short {k + 1}', 'ep': eid,
                          'file': f, 'title': '', 'text': social_caption(st, sd), 'tags': '', 'pinned': '', 'thumb': '', 'srt': ''})
            posts.sort(key=lambda p: p['time'])
            date = start + dt.timedelta(days=len(days))
            for p in posts:
                p['hd_file'] = hd_name(len(days) + 1, date.isoformat(), eid, p['kind'])
            days.append({'day': len(days) + 1, 'date': date.isoformat(), 'weekday': WEEKDAYS[date.weekday()],
                         'episode': ep['title'], 'hd': ep.get('hd', False), 'posts': posts})
    return days


def xlsx(days, path, start=START):
    wb = Workbook()
    ws = wb.active
    ws.title = 'Calendário'
    yellow = PatternFill('solid', fgColor='FFE08A')
    head = PatternFill('solid', fgColor='F2A541')
    ws['A1'] = 'Data de início'
    ws['A1'].font = Font(bold=True)
    ws['B1'] = start
    ws['B1'].number_format = 'dd/mm/yyyy'
    ws['B1'].fill = yellow
    ws['C1'] = 'Muda esta data e todas as outras acompanham. Horas de Portugal.'
    cols = ['Dia', 'Data', 'Dia da semana', 'Hora', 'Onde', 'O quê', 'Episódio', 'Ficheiro HD (enviado na conversa)', 'HD pronto?',
            'Título', 'Descrição / legenda', 'Tags', 'Comentário fixado', 'Miniatura', 'Legendas', 'Agendado?']
    widths = [6, 12, 13, 7, 18, 12, 40, 44, 11, 44, 70, 40, 40, 26, 22, 11]
    for c, (name, w) in enumerate(zip(cols, widths), 1):
        cell = ws.cell(row=3, column=c, value=name)
        cell.font = Font(bold=True)
        cell.fill = head
        ws.column_dimensions[get_column_letter(c)].width = w
    r = 4
    for d in days:
        for p in d['posts']:
            vals = [d['day'], f'=$B$1+A{r}-1',
                    f'=CHOOSE(WEEKDAY(B{r},2),"segunda","terça","quarta","quinta","sexta","sábado","domingo")',
                    p['time'], p['where'], p['kind'], d['episode'], p['hd_file'], 'sim' if d['hd'] else 'a caminho', p['title'], p['text'],
                    p['tags'], p['pinned'], p['thumb'], p['srt'], '']
            for c, v in enumerate(vals, 1):
                cell = ws.cell(row=r, column=c, value=v)
                cell.alignment = Alignment(wrap_text=True, vertical='top')
            ws.cell(row=r, column=2).number_format = 'dd/mm/yyyy'
            if p['where'] == 'YouTube':
                for c in range(1, len(cols) + 1):
                    ws.cell(row=r, column=c).fill = PatternFill('solid', fgColor='FDF1D6')
            r += 1
    ws.freeze_panes = 'E4'
    ws.auto_filter.ref = f'A3:{get_column_letter(len(cols))}{r - 1}'
    wb.save(path)


def main():
    start = dt.date.fromisoformat(sys.argv[1]) if len(sys.argv) > 1 else START
    os.makedirs(OUT, exist_ok=True)
    days = build(load(), start)
    cal = {'channel': CHANNEL, 'start': start.isoformat(), 'long_time': LONG_TIME, 'short_time': SHORT_TIME, 'days': days}
    json.dump(cal, open(os.path.join(OUT, 'calendario.json'), 'w'), ensure_ascii=False, indent=1)
    xlsx(days, os.path.join(OUT, 'Beanie_Ponders_calendario.xlsx'), start)
    n = sum(len(d['posts']) for d in days)
    hd = sum(1 for d in days if d['hd'])
    print(f"{len(days)} dias, de {days[0]['date']} a {days[-1]['date']}, {n} publicações, {hd} dias com HD pronto")


if __name__ == '__main__':
    main()
