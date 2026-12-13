#!/usr/bin/env python3
"""Gera a galeria (out/gallery/): versões leves dos vídeos para ver no telemóvel,
miniaturas e um data.json com os textos do upload. Incremental: só refaz o que falta."""
import glob
import shutil
import json
import os
import subprocess
import sys
import tempfile

from calendario import social_caption
from estado import hd_ready, rendering, shorts_of

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'out')
G = os.path.join(OUT, 'gallery')
M = os.path.join(G, 'media')
os.makedirs(M, exist_ok=True)


def ff(args):
    # nice: os renders do Remotion correm ao mesmo tempo e têm prioridade
    subprocess.run(['nice', '-n', '19', 'ffmpeg', '-hide_banner', '-loglevel', 'error', '-y'] + args, check=True)


def newer(src, dst):
    return not os.path.exists(dst) or os.path.getmtime(src) > os.path.getmtime(dst)


# Uso: gallery.py [ep02-stop-time,ep03-no-internet]  (só refaz os vídeos desses episódios)
ONLY = set(sys.argv[1].split(',')) if len(sys.argv) > 1 else None
BUSY = rendering()  # episódios a renderizar agora: não se mexe nos ficheiros deles
# A galeria tem um limite de 256 MiB no total: cada pré-visualização tem um orçamento fixo de bytes.
# Os ficheiros HD para publicar seguem pela conversa; aqui ficam só versões leves para ver no telemóvel.
LONG_BUDGET, LONG_CLIP = 1.35e6, 30  # vídeo longo: os primeiros 30 segundos, 960x540 (cabem ~50 episódios nos 256 MB)
SHORT_BUDGET = 1.75e6                # Short inteiro, 540x960
TOTAL_LIMIT = 256 * 2**20
QV = 'v3'                            # muda isto para refazer todas as pré-visualizações
PASSLOG = os.path.join(tempfile.gettempdir(), f'gallery-pass-{os.getpid()}')
STAMP = os.path.join(M, '.quality.json')
stamps = json.load(open(STAMP)) if os.path.exists(STAMP) else {}


def video(src, dst, w, h, budget, clip=None):
    """Pré-visualização com tamanho fixo (duas passagens). O hqdn3d tira o grão do papel, que gasta muitos bits
    e não se nota no telemóvel; as linhas e o texto ficam nítidos."""
    name = os.path.basename(dst)
    if ONLY is not None and not any(name.startswith(e) for e in ONLY):
        return
    if any(name.startswith(e) for e in BUSY):
        return
    dur = min(duration(src), clip or 1e9)
    kv = max(int((budget * 8 / max(dur, 1) - 56e3) / 1e3), 120)
    q = f'{QV} {w}x{h} {kv}k {clip or "full"}'
    if not (newer(src, dst) or stamps.get(name) != q):
        return
    cut = ['-t', str(clip)] if clip else []
    vf = f'scale={w}:{h}:flags=lanczos,hqdn3d=3:2:5:4'
    common = ['-i', src] + cut + ['-vf', vf, '-c:v', 'libx264', '-preset', 'medium', '-tune', 'animation', '-b:v', f'{kv}k',
                                  '-passlogfile', PASSLOG]
    ff(common + ['-pass', '1', '-an', '-f', 'null', '/dev/null'])
    ff(common + ['-pass', '2', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '56k', '-ac', '1', '-movflags', '+faststart', dst])
    for f in glob.glob(PASSLOG + '*'):
        os.remove(f)
    stamps[name] = q
    json.dump(stamps, open(STAMP, 'w'), indent=1)


def image(src, dst, w, q=82):
    if newer(src, dst):
        subprocess.run(['convert', src, '-resize', f'{w}x', '-quality', str(q), dst], check=True)


def duration(p):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p], capture_output=True, text=True)
    return float(r.stdout.strip() or 0)


eps = []
for p in sorted(glob.glob(os.path.join(ROOT, 'episodes', '*.json'))):
    ep = json.load(open(p))
    eid = ep['id']
    od = os.path.join(OUT, eid)
    long = os.path.join(od, f'{eid}.mp4')
    if not os.path.exists(long) or (eid in BUSY and not os.path.exists(os.path.join(M, f'{eid}.mp4'))):
        continue
    meta = ep.get('meta', {})
    mp = os.path.join(OUT, eid, f'{eid}_meta.json')
    if os.path.exists(mp):
        meta = {**meta, **json.load(open(mp))}
    e = {'id': eid, 'title': ep['title'], 'dur': round(duration(long)), 'hd': hd_ready(eid, BUSY), 'titles': meta.get('titles', [ep['title']]),
         'description': meta.get('description', ''), 'tags': meta.get('tags', []), 'pinned': meta.get('pinned_comment', ''), 'shorts': []}
    video(long, os.path.join(M, f'{eid}.mp4'), 960, 540, LONG_BUDGET, LONG_CLIP)
    e['preview'] = os.path.exists(os.path.join(M, f'{eid}.mp4'))  # sem pré-visualização ainda: a página mostra a miniatura
    th = os.path.join(od, f'{eid}_thumb.png')
    if os.path.exists(th):
        image(th, os.path.join(M, f'{eid}_thumb.jpg'), 960)
        # miniatura para carregar no YouTube: 1280x720, JPG abaixo dos 2 MB que o YouTube aceita
        image(th, os.path.join(M, f'{eid}_miniatura.jpg'), 1280, 92)
        e['thumb_full'] = f'media/{eid}_miniatura.jpg'
    # transcrição em .txt: o YouTube aceita-a em Legendas → Carregar ficheiro → "Sem tempos" e acerta os tempos
    # sozinho (a galeria não serve .srt nem .zip, e o visualizador só deixa guardar certos tipos de ficheiro)
    tx = os.path.join(M, f'{eid}_transcricao.txt')
    text = '\n\n'.join(sc['say'].strip() for sc in ep['scenes']) + '\n'
    if not os.path.exists(tx) or open(tx).read() != text:
        open(tx, 'w').write(text)
    e['transcript'] = f'media/{eid}_transcricao.txt'
    shorts = [ep.get('short')] + ep.get('extra_shorts', [])
    for n, sh in enumerate(shorts):
        if not sh:
            continue
        suf = '' if n == 0 else str(n + 1)
        sp = os.path.join(od, f'{eid}_short{suf}.mp4')
        if not os.path.exists(sp):
            continue
        dst = os.path.join(M, f'{eid}_short{suf}.mp4')
        video(sp, dst, 540, 960, SHORT_BUDGET)
        poster = os.path.join(M, f'{eid}_short{suf}.jpg')
        if newer(sp, poster) and (ONLY is None or eid in ONLY):
            ff(['-ss', '1.2', '-i', sp, '-frames:v', '1', '-vf', 'scale=540:960', '-q:v', '3', poster])
        title = meta.get('short_title', '') if n == 0 else sh.get('title', '')
        desc = meta.get('short_description', '') if n == 0 else sh.get('description', '')
        e['shorts'].append({'file': f'media/{eid}_short{suf}.mp4', 'poster': f'media/{eid}_short{suf}.jpg', 'title': title, 'description': desc,
                            'preview': os.path.exists(dst) and os.path.exists(poster),
                            'social': social_caption(title, desc), 'dur': round(duration(sp))})
    eps.append(e)

for name, w in (('avatar', 400), ('banner', 1600)):
    src = os.path.join(OUT, 'channel', f'{name}.png')
    if os.path.exists(src):
        image(src, os.path.join(M, f'{name}.jpg'), w, 85)

cal_path = os.path.join(OUT, 'calendario', 'calendario.json')
cal = json.load(open(cal_path)) if os.path.exists(cal_path) else None
json.dump({'eps': eps, 'calendar': cal}, open(os.path.join(G, 'data.json'), 'w'), ensure_ascii=False, indent=1)
tot = sum(os.path.getsize(os.path.join(M, f)) for f in os.listdir(M) if not f.startswith('.'))
print(f'{len(eps)} episódios, {sum(len(e["shorts"]) for e in eps)} Shorts, media {tot / 1e6:.1f} MB '
      f'({100 * tot / TOTAL_LIMIT:.0f}% do limite de 256 MiB da galeria)')

shutil.copy(os.path.join(ROOT, "tools", "gallery_index.html"), os.path.join(G, "index.html"))
