"""Estado dos ficheiros de cada episódio: o que está a renderizar e o que já está em HD."""
import json
import os
import re
import subprocess
import datetime as dt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'out')
MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
# os Shorts renderizados a partir daqui já saem com a qualidade alta (o render HD começou às 12:2x UTC)
HD_SINCE = dt.datetime(2026, 12, 12, 12, 0, tzinfo=dt.timezone.utc).timestamp()
KIND = {'Vídeo longo': 'LONGO', 'Short 1': 'short1', 'Short 2': 'short2'}


def rendering():
    """Episódios com um render do Remotion a correr agora (lido das linhas de comando dos processos)."""
    eps = set()
    for pid in os.listdir('/proc'):
        if not pid.isdigit():
            continue
        try:
            cmd = open(f'/proc/{pid}/cmdline', 'rb').read().replace(b'\0', b' ').decode('utf-8', 'replace')
        except OSError:
            continue
        if 'remotion' in cmd and ' render ' in cmd:
            eps.update(re.findall(r'/out/(ep\d+[\w-]*)/', cmd))
    return eps


def width(path):
    r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width',
                        '-of', 'csv=p=0', path], capture_output=True, text=True)
    try:
        return int(r.stdout.strip())
    except ValueError:
        return 0


def shorts_of(eid):
    od = os.path.join(OUT, eid)
    return [p for p in (os.path.join(od, f'{eid}_short.mp4'), os.path.join(od, f'{eid}_short2.mp4')) if os.path.exists(p)]


def hd_ready(eid, busy=None):
    """HD pronto: nada a renderizar, o longo em 2560 px e os Shorts renderizados depois da mudança de qualidade."""
    busy = rendering() if busy is None else busy
    long = os.path.join(OUT, eid, f'{eid}.mp4')
    if eid in busy or not os.path.exists(long) or width(long) < 2560:
        return False
    shorts = shorts_of(eid)
    return bool(shorts) and all(os.path.getmtime(s) >= HD_SINCE for s in shorts)


def hd_name(day, date, eid, kind):
    """Nome do ficheiro HD enviado na conversa, por exemplo D01_12dez_no-sleep_LONGO_HD.mp4."""
    y, m, d = date.split('-')
    return f"D{day:02d}_{int(d)}{MES[int(m) - 1]}_{eid.split('-', 1)[1]}_{KIND[kind]}_HD.mp4"
