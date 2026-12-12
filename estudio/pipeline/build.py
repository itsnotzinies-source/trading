"""Pipeline completa: episódio JSON -> voz, tempos, áudio, props e render (longo, Short, miniatura).

Uso:
    .venv-tts/bin/python pipeline/build.py episodes/ep01.json [--only long,short,thumb] [--no-render] [--qa]

Pistas de tempo aceites nos campos "at", "in" e "out":
    2.5          segundos desde o início da cena
    "@palavra"   início da primeira palavra que começa por "palavra" (sem maiúsculas/pontuação)
    "@palavra#2" segunda ocorrência;  "@palavra>" fim da palavra;  "@palavra+0.3" com desvio
    "50%"        fração da duração da cena;  "end" / "end-0.5"  fim da cena
"""
from __future__ import annotations

import argparse
import copy
import hashlib
import json
import os
import re
import subprocess
import sys
import time

import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audio as A  # noqa: E402
from shortfit import short_fit  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC = os.path.join(ROOT, 'public')
OUT = os.path.join(ROOT, 'out')
BROWSER = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell'
FPS = 30

_pipe = None


def log(*a):
    print(time.strftime('%H:%M:%S'), *a, flush=True)


# ---------------------------------------------------------------- voz
def kokoro():
    global _pipe
    if _pipe is None:
        import warnings

        warnings.filterwarnings('ignore')
        from kokoro import KPipeline

        _pipe = KPipeline(lang_code='a', repo_id='hexgrad/Kokoro-82M')
    return _pipe


PUNCT = set('.,!?;:—-…"\')(')


def synth(text: str, voice: str, speed: float):
    """Devolve (áudio 24 kHz, palavras [{w,s,e}]) com a pontuação colada às palavras."""
    p = kokoro()
    chunks = []
    words = []
    offset = 0.0
    for r in p(text, voice=voice, speed=speed, split_pattern=r'\n+'):
        a = r.audio.numpy() if hasattr(r.audio, 'numpy') else np.asarray(r.audio)
        for tk in r.tokens or []:
            txt = tk.text
            if not txt:
                continue
            if all(c in PUNCT for c in txt):
                if words:
                    words[-1]['w'] += txt
                continue
            if tk.start_ts is None or tk.end_ts is None:
                # sem tempo: cola à anterior
                if words:
                    words[-1]['w'] += (' ' if tk.whitespace or True else '') + txt
                continue
            words.append({'w': txt, 's': round(offset + tk.start_ts, 3), 'e': round(offset + tk.end_ts, 3)})
        chunks.append(a)
        offset += len(a) / 24000
    audio = np.concatenate(chunks) if chunks else np.zeros(2400, dtype=np.float32)
    return audio.astype(np.float32), words


def norm_word(w: str) -> str:
    return re.sub(r"[^a-z0-9']", '', w.lower().replace('’', "'"))


# ---------------------------------------------------------------- pistas
CUE = re.compile(r"^@([^#+<>]+?)(?:#(\d+))?(>)?([+-]\d*\.?\d+)?$")


def resolve(v, words, dur, sid):
    if v is None or isinstance(v, (int, float)):
        return v
    s = str(v).strip()
    if s.endswith('%'):
        return round(float(s[:-1]) / 100 * dur, 3)
    if s.startswith('end'):
        rest = s[3:]
        return round(dur + (float(rest) if rest else 0), 3)
    m = CUE.match(s)
    if not m:
        raise ValueError(f'[{sid}] pista inválida: {v}')
    target, nth, at_end, off = m.group(1), int(m.group(2) or 1), bool(m.group(3)), float(m.group(4) or 0)
    target = norm_word(target)
    hits = [w for w in words if norm_word(w['w']).startswith(target)]
    if len(hits) < nth:
        raise ValueError(f'[{sid}] palavra "{target}" (#{nth}) não encontrada. Palavras: {" ".join(w["w"] for w in words)}')
    w = hits[nth - 1]
    return round((w['e'] if at_end else w['s']) + off, 3)


TIME_KEYS = ('at', 'in', 'out', 'cleanAt', 'freezeAt', 'unfreezeAt', 'back', 'ringAt', 'shadowAt')


CUE_ERRORS: list[str] = []


def resolve_tree(obj, words, dur, sid):
    if isinstance(obj, dict):
        for k, v in list(obj.items()):
            if k in TIME_KEYS:
                try:
                    obj[k] = resolve(v, words, dur, sid)
                except ValueError as e:
                    CUE_ERRORS.append(str(e))
                    obj[k] = 0
            else:
                resolve_tree(v, words, dur, sid)
    elif isinstance(obj, list):
        for v in obj:
            resolve_tree(v, words, dur, sid)


# ---------------------------------------------------------------- efeitos automáticos
AUTO = {'pop': ('pop', 0.32), 'slideL': ('whoosh', 0.28), 'slideR': ('whoosh', 0.28), 'slideU': ('swish', 0.3), 'slideD': ('swish', 0.3), 'drop': ('thud', 0.5), 'zoom': ('swish', 0.3)}


def auto_sfx(sc):
    out = []
    for it in sc['items']:
        tin = it.get('in', 0) or 0
        if it.get('sfx') is False:
            continue
        if isinstance(it.get('sfx'), str):
            out.append({'at': tin, 'name': it['sfx'], 'vol': it.get('sfxVol', 0.45), 'x': it.get('x', 960)})
            continue
        if tin <= 0.05:
            continue
        enter = it.get('enter') or ('fade' if it['type'] == 'guy' else 'pop')
        if enter in AUTO:
            name, vol = AUTO[enter]
            at = tin + (0.45 if enter == 'drop' else 0)
            out.append({'at': at, 'name': name, 'vol': vol, 'x': it.get('x', 960)})
        if it['type'] == 'bignum' and it.get('count', True) is not False:
            out.append({'at': tin + it.get('countDur', 1.1), 'name': 'ding', 'vol': 0.3, 'x': it.get('x', 960)})
        if it['type'] == 'mark' and it.get('kind') == 'check':
            out.append({'at': tin + 0.05, 'name': 'ding', 'vol': 0.3, 'x': it.get('x', 960)})
        if it['type'] == 'mark' and it.get('kind') == 'x':
            out.append({'at': tin + 0.05, 'name': 'wrong', 'vol': 0.3, 'x': it.get('x', 960)})
        if it['type'] == 'confetti':
            out.append({'at': tin, 'name': 'chime', 'vol': 0.4, 'x': 960})
    return out


# ---------------------------------------------------------------- construção
def build_timeline(ep, scenes_src, voice_dir, qa=False):
    voice = ep.get('voice', 'am_michael')
    speed = ep.get('speed', 1.0)
    scenes = []
    t = 0.0
    for raw in scenes_src:
        sc = copy.deepcopy(raw)
        sid = sc['id']
        say = sc.get('say', '').strip()
        key = hashlib.sha1(f'{voice}|{speed}|{say}'.encode()).hexdigest()[:12]
        wav = os.path.join(voice_dir, f'{sid}_{key}.wav')
        meta = wav.replace('.wav', '.json')
        if say:
            if os.path.exists(wav) and os.path.exists(meta):
                aud, _ = sf.read(wav, dtype='float32')
                words = json.load(open(meta))
            else:
                aud, words = synth(say, voice, speed)
                sf.write(wav, aud, 24000)
                json.dump(words, open(meta, 'w'))
            vdur = len(aud) / 24000
        else:
            aud, words, vdur = np.zeros(0, dtype=np.float32), [], 0.0
        pre = sc.get('pre', 0.1)
        post = sc.get('post', 0.25)
        dur = round(pre + vdur + post + sc.get('hold', 0), 3)
        if sc.get('minDur'):
            dur = max(dur, sc['minDur'])
        local_words = [{'w': w['w'], 's': round(w['s'] + pre, 3), 'e': round(w['e'] + pre, 3)} for w in words]
        for fk in ('freezeAt', 'unfreezeAt'):
            if fk in sc:
                sc[fk] = resolve(sc[fk], local_words, dur, sid)
        resolve_tree(sc.get('items', []), local_words, dur, sid)
        resolve_tree(sc.get('cam', {}), local_words, dur, sid)
        resolve_tree(sc.get('sfx', []), local_words, dur, sid)
        sc['sfx'] = (sc.get('sfx') or []) + ([] if sc.get('autoSfx') is False else auto_sfx(sc))
        scenes.append({
            'id': sid, 'start': round(t, 3), 'dur': dur, 'voiceStart': pre, 'bg': sc.get('bg', 'paper'),
            'ground': sc.get('ground', False), 'cam': sc.get('cam', {}), 'items': sc.get('items', []),
            'words': local_words, 'caption': sc.get('caption', True), 'flash': sc.get('flash', False),
            'freezeAt': sc.get('freezeAt'), 'unfreezeAt': sc.get('unfreezeAt'), 'freezeX': sc.get('freezeX', 960), 'freezeY': sc.get('freezeY', 540),
            '_audio': aud, '_sfx': sc['sfx'], '_say': say, '_wav': wav,
        })
        t += dur
    return scenes, t


def mix(ep, scenes, total, music_cfg, path):
    n = int((total + 0.5) * A.SR)
    voice = np.zeros(n)
    speech_mask = np.zeros(n)
    for sc in scenes:
        if len(sc['_audio']):
            v = resample_poly(sc['_audio'], 2, 1)  # 24k -> 48k
            rms = np.sqrt(np.mean(v ** 2)) + 1e-9
            v = v * (0.11 / rms)
            o = int((sc['start'] + sc['voiceStart']) * A.SR)
            voice[o:o + len(v)] += v[: n - o]
            for w in sc['words']:
                a = int((sc['start'] + w['s'] - 0.05) * A.SR)
                b = int((sc['start'] + w['e'] + 0.12) * A.SR)
                speech_mask[max(0, a):min(n, b)] = 1
    sfx = np.zeros((n, 2))
    for sc in scenes:
        for e in sc['_sfx']:
            x = A.get_sfx(e['name'])
            pan = max(-0.6, min(0.6, ((e.get('x') or 960) - 960) / 1200))
            A._place(sfx, x, sc['start'] + max(0, e['at'] or 0), e.get('vol', 0.45), pan)
    out = np.stack([voice, voice], axis=1) + sfx * 0.6
    if music_cfg is not False:
        mc = music_cfg or {}
        mus = A.make_music(total + 0.5, mc.get('mood', 'curious'), mc.get('seed', 1))
        duck = A.onepole_smooth(speech_mask, 0.06, 0.4)
        g = (1 - 0.55 * duck)[:, None]
        out[: len(mus)] += mus[: n] * g[: len(mus)] * mc.get('vol', 0.09)
    out, L = A.loudnorm(out, -14.0)
    sf.write(path, out.astype(np.float32), A.SR, subtype='PCM_16')
    return L


def public_scenes(scenes):
    return [{k: v for k, v in sc.items() if not k.startswith('_')} for sc in scenes]


def srt(scenes, path):
    def ts(x):
        h = int(x // 3600)
        m = int(x % 3600 // 60)
        s = x % 60
        return f'{h:02d}:{m:02d}:{s:06.3f}'.replace('.', ',')

    lines = []
    idx = 1
    for sc in scenes:
        cur = []
        for w in sc['words']:
            cur.append(w)
            if len(cur) >= 7 or re.search(r'[.!?]$', w['w']):
                lines.append(f"{idx}\n{ts(sc['start'] + cur[0]['s'])} --> {ts(sc['start'] + cur[-1]['e'] + 0.2)}\n{' '.join(c['w'] for c in cur)}\n")
                idx += 1
                cur = []
        if cur:
            lines.append(f"{idx}\n{ts(sc['start'] + cur[0]['s'])} --> {ts(sc['start'] + cur[-1]['e'] + 0.2)}\n{' '.join(c['w'] for c in cur)}\n")
            idx += 1
    open(path, 'w').write('\n'.join(lines))


def run_qa(scenes):
    """Transcreve cada cena com Whisper e compara com o guião (eu não consigo ouvir o áudio)."""
    from faster_whisper import WhisperModel
    import difflib

    m = WhisperModel('base.en', device='cpu', compute_type='int8')
    bad = []
    for sc in scenes:
        if not len(sc['_audio']):
            continue
        a16 = resample_poly(sc['_audio'], 2, 3).astype(np.float32)
        segs, _ = m.transcribe(a16, beam_size=1, language='en')
        heard = ' '.join(s.text for s in segs)
        def expand(text):
            from num2words import num2words

            text = re.sub(r'\[([^\]]+)\]\(/[^)]*/\)', r'\1', text)  # [palavra](/fonemas/)
            text = re.sub(r'(\d),(\d)', r'\1\2', text)
            text = re.sub(r'(\d+(?:\.\d+)?)', lambda m: ' ' + num2words(float(m.group(1)) if '.' in m.group(1) else int(m.group(1))) + ' ', text)
            return [norm_word(w) for w in re.split(r'[\s-]+', text) if norm_word(w)]

        ref = expand(sc['_say'])
        hyp = expand(heard)
        ratio = difflib.SequenceMatcher(None, ref, hyp).ratio()
        flag = ratio < 0.85
        if flag:
            bad.append(sc['id'])
        log(f"QA {sc['id']}: {ratio:.2f}{'  <-- VERIFICAR' if flag else ''}")
        if flag:
            log('   guião :', ' '.join(ref))
            log('   ouvido:', ' '.join(hyp))
    return bad


def render(comp, props_path, out_path, still=False, frame=None):
    cmd = ['npx', 'remotion', 'still' if still else 'render', 'src/index.ts', comp, out_path, f'--props={props_path}', f'--browser-executable={BROWSER}', '--log=error']
    if still:
        if frame is not None:
            cmd.append(f'--frame={frame}')
    else:
        # Qualidade de upload: frames JPEG 100, CRF 16, cor bt709 em gama limitada.
        # O longo sai em 2560x1440: o desenho é vetorial, por isso as linhas ficam mais nítidas,
        # e o YouTube dá um codec melhor a vídeos 1440p, o que melhora também a reprodução em 1080p.
        cmd += ['--codec=h264', '--crf=16', '--audio-bitrate=192k', '--x264-preset=fast', '--concurrency=4',
                '--image-format=jpeg', '--jpeg-quality=100', '--pixel-format=yuv420p', '--color-space=bt709']
        if comp == 'Episode':
            cmd.append('--scale=1.3333333333333333')
    t0 = time.time()
    # O Remotion copia public/ (todo o áudio) para um bundle em os.tmpdir() a cada render, e
    # não o apaga: com dezenas de renders o disco enche. Cada render usa a sua pasta temporária,
    # apagada no fim.
    import shutil
    import tempfile

    tmp = tempfile.mkdtemp(prefix='remotion-run-', dir='/tmp')
    try:
        r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, env={**os.environ, 'TMPDIR': tmp})
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    if r.returncode != 0:
        print(r.stdout[-3000:], r.stderr[-3000:])
        raise SystemExit(f'render falhou: {comp}')
    log(f'render {comp} -> {os.path.relpath(out_path, ROOT)} ({time.time() - t0:.0f}s)')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('episode')
    ap.add_argument('--only', default='long,shorts,thumb')
    ap.add_argument('--no-render', action='store_true')
    ap.add_argument('--qa', action='store_true')
    args = ap.parse_args()

    ep = json.load(open(args.episode))
    eid = ep['id']
    epdir = os.path.join(PUBLIC, 'ep', eid)
    voice_dir = os.path.join(epdir, 'voice')
    outdir = os.path.join(OUT, eid)
    os.makedirs(voice_dir, exist_ok=True)
    os.makedirs(outdir, exist_ok=True)
    only = set(args.only.split(','))

    log(f'episódio {eid}: {len(ep["scenes"])} cenas')
    scenes, total = build_timeline(ep, ep['scenes'], voice_dir)
    if CUE_ERRORS:
        for e in dict.fromkeys(CUE_ERRORS):
            log('ERRO', e)
        raise SystemExit('corrige as pistas acima')
    log(f'duração: {total:.1f}s')
    if args.qa:
        bad = run_qa(scenes)
        if bad:
            log('cenas a verificar:', ', '.join(bad))

    accent = ep.get('accent', '#f2a541')
    base = {'id': eid, 'title': ep['title'], 'fps': FPS, 'accent': accent, 'captions': ep.get('captions', 'long'), 'thumb': ep.get('thumb')}

    if 'long' in only:
        L = mix(ep, scenes, total, ep.get('music', {}), os.path.join(epdir, 'mix.wav'))
        log(f'mistura longa: {L:.1f} LUFS -> -14')
        props = {**base, 'audio': f'ep/{eid}/mix.wav', 'scenes': public_scenes(scenes)}
        pp = os.path.join(epdir, 'props.json')
        json.dump(props, open(pp, 'w'))
        srt(scenes, os.path.join(outdir, f'{eid}.srt'))
        if not args.no_render:
            render('Episode', pp, os.path.join(outdir, f'{eid}.mp4'))

    shorts = ([ep['short']] if ep.get('short') else []) + ep.get('extra_shorts', [])
    for n, sh in enumerate(shorts):
        suf = '' if n == 0 else str(n + 1)
        if not ({'short' + suf, 'shorts'} & only):
            continue
        by_id = {s['id']: s for s in ep['scenes']}
        src = []
        for s in sh['scenes']:
            src.append(by_id[s] if isinstance(s, str) else s)
        sscenes, stotal = build_timeline(ep, src, voice_dir)
        if CUE_ERRORS:
            for e in dict.fromkeys(CUE_ERRORS):
                log('ERRO', e)
            raise SystemExit('corrige as pistas acima')
        L = mix(ep, sscenes, stotal, ep.get('music', {}), os.path.join(epdir, f'short{suf}_mix.wav'))
        log(f'Short{suf}: {stotal:.1f}s, {L:.1f} LUFS -> -14')
        pub = public_scenes(sscenes)
        for sc in pub:
            sc['fit'] = short_fit(sc)
        props = {**base, 'audio': f'ep/{eid}/short{suf}_mix.wav', 'scenes': pub, 'header': sh.get('header', ep['title'])}
        pp = os.path.join(epdir, f'short{suf}_props.json')
        json.dump(props, open(pp, 'w'))
        if not args.no_render:
            render('Short', pp, os.path.join(outdir, f'{eid}_short{suf}.mp4'))

    if 'thumb' in only and ep.get('thumb'):
        props = {**base, 'audio': '', 'scenes': []}
        pp = os.path.join(epdir, 'thumb_props.json')
        json.dump(props, open(pp, 'w'))
        if not args.no_render:
            render('Thumb', pp, os.path.join(outdir, f'{eid}_thumb.png'), still=True)

    # metadados para o upload
    md = dict(ep.get('meta', {}))
    if ep.get('chapters') and 'description' in md:
        # capítulos do YouTube: [[id da cena, título], ...] com os tempos reais do vídeo longo
        st = {s['id']: s['start'] for s in scenes}
        lines = []
        for sid, name in ep['chapters']:
            t = 0 if not lines else st[sid]
            lines.append(f'{int(t // 60)}:{int(t % 60):02d} {name}')
        md['description'] = re.sub(r'Chapters\n(?:\d+:\d\d [^\n]*\n)+', lambda m: 'Chapters\n' + '\n'.join(lines) + '\n\n', md['description'])
    if md:
        json.dump(md, open(os.path.join(outdir, f'{eid}_meta.json'), 'w'), ensure_ascii=False, indent=1)
        with open(os.path.join(outdir, f'{eid}_upload.md'), 'w') as f:
            f.write(f"# {ep['title']}\n\n**Duração:** {int(total // 60)}:{int(total % 60):02d}\n\n")
            for k in ('titles', 'description', 'tags', 'short_title', 'short_description', 'pinned_comment'):
                if k in md:
                    v = md[k]
                    f.write(f"## {k}\n\n{chr(10).join('- ' + x for x in v) if isinstance(v, list) else v}\n\n")
            for n, sh in enumerate(ep.get('extra_shorts', [])):
                f.write(f"## short{n + 2}\n\n**Título:** {sh.get('title', '')}\n\n**Descrição:** {sh.get('description', '')}\n\n")
    log('feito.')


if __name__ == '__main__':
    main()
