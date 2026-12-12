#!/usr/bin/env python3
"""Gera a galeria (out/gallery/): versões leves dos vídeos para ver no telemóvel,
miniaturas e um data.json com os textos do upload. Incremental: só refaz o que falta."""
import glob
import json
import os
import subprocess
import sys

from calendario import social_caption

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'out')
G = os.path.join(OUT, 'gallery')
M = os.path.join(G, 'media')
os.makedirs(M, exist_ok=True)


def ff(args):
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y'] + args, check=True)


def newer(src, dst):
    return not os.path.exists(dst) or os.path.getmtime(src) > os.path.getmtime(dst)


# Uso: gallery.py [ep02-stop-time,ep03-no-internet]  (só refaz os vídeos desses episódios)
ONLY = set(sys.argv[1].split(',')) if len(sys.argv) > 1 else None
STAMP = os.path.join(M, '.quality.json')
stamps = json.load(open(STAMP)) if os.path.exists(STAMP) else {}


def video(src, dst, w, h, maxrate):
    """Versão para ver no telemóvel: 720p, nítida, mas abaixo dos 32 MiB por ficheiro do servidor da galeria."""
    q = f'{w}x{h} crf22 max{maxrate}'
    name = os.path.basename(dst)
    if ONLY is not None and not any(name.startswith(e) for e in ONLY):
        return
    if newer(src, dst) or stamps.get(name) != q:
        ff(['-i', src, '-vf', f'scale={w}:{h}:flags=lanczos', '-c:v', 'libx264', '-preset', 'medium', '-crf', '22',
            '-maxrate', maxrate, '-bufsize', '2M', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k',
            '-movflags', '+faststart', dst])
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
    if not os.path.exists(long):
        continue
    meta = ep.get('meta', {})
    mp = os.path.join(OUT, eid, f'{eid}_meta.json')
    if os.path.exists(mp):
        meta = {**meta, **json.load(open(mp))}
    e = {'id': eid, 'title': ep['title'], 'dur': round(duration(long)), 'titles': meta.get('titles', [ep['title']]),
         'description': meta.get('description', ''), 'tags': meta.get('tags', []), 'pinned': meta.get('pinned_comment', ''), 'shorts': []}
    video(long, os.path.join(M, f'{eid}.mp4'), 1280, 720, '1100k')
    th = os.path.join(od, f'{eid}_thumb.png')
    if os.path.exists(th):
        image(th, os.path.join(M, f'{eid}_thumb.jpg'), 960)
    shorts = [ep.get('short')] + ep.get('extra_shorts', [])
    for n, sh in enumerate(shorts):
        if not sh:
            continue
        suf = '' if n == 0 else str(n + 1)
        sp = os.path.join(od, f'{eid}_short{suf}.mp4')
        if not os.path.exists(sp):
            continue
        dst = os.path.join(M, f'{eid}_short{suf}.mp4')
        video(sp, dst, 720, 1280, '1200k')
        poster = os.path.join(M, f'{eid}_short{suf}.jpg')
        if newer(sp, poster) and (ONLY is None or eid in ONLY):
            ff(['-ss', '1.2', '-i', sp, '-frames:v', '1', '-vf', 'scale=540:960', '-q:v', '3', poster])
        title = meta.get('short_title', '') if n == 0 else sh.get('title', '')
        desc = meta.get('short_description', '') if n == 0 else sh.get('description', '')
        e['shorts'].append({'file': f'media/{eid}_short{suf}.mp4', 'poster': f'media/{eid}_short{suf}.jpg', 'title': title, 'description': desc,
                            'social': social_caption(title, desc), 'dur': round(duration(sp))})
    eps.append(e)

for name, w in (('avatar', 400), ('banner', 1600)):
    src = os.path.join(OUT, 'channel', f'{name}.png')
    if os.path.exists(src):
        image(src, os.path.join(M, f'{name}.jpg'), w, 85)

cal_path = os.path.join(OUT, 'calendario', 'calendario.json')
cal = json.load(open(cal_path)) if os.path.exists(cal_path) else None
json.dump({'eps': eps, 'calendar': cal}, open(os.path.join(G, 'data.json'), 'w'), ensure_ascii=False, indent=1)
tot = sum(os.path.getsize(os.path.join(M, f)) for f in os.listdir(M))
print(f'{len(eps)} episódios, {sum(len(e["shorts"]) for e in eps)} Shorts, media {tot / 1e6:.1f} MB')

import shutil
shutil.copy(os.path.join(ROOT, "tools", "gallery_index.html"), os.path.join(G, "index.html"))
