import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {BoilCtx, INK, RLine} from './rough';
import {SceneCtx} from './ctx';
import {PROPS} from './props';
import {Guy, guyState} from './Guy';
import type {Item, SceneData} from './types';

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
const easeInOut = (k: number) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
const backOut = (x: number) => {
  const c1 = 1.9;
  const c3 = c1 + 1;
  const p = clamp(x);
  return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
};
const bounceOut = (x: number) => {
  const n1 = 7.5625;
  const d1 = 2.75;
  let p = clamp(x);
  if (p < 1 / d1) return n1 * p * p;
  if (p < 2 / d1) return n1 * (p -= 1.5 / d1) * p + 0.75;
  if (p < 2.5 / d1) return n1 * (p -= 2.25 / d1) * p + 0.9375;
  return n1 * (p -= 2.625 / d1) * p + 0.984375;
};

export const BG: Record<string, {top: string; bottom?: string; floor?: string; stars?: boolean}> = {
  paper: {top: '#f6efe1'},
  blue: {top: '#dbe9f6'},
  green: {top: '#e3f1dc'},
  pink: {top: '#f8e1e7'},
  yellow: {top: '#fbf0c9'},
  lavender: {top: '#e8e2f4'},
  mint: {top: '#dff3ee'},
  peach: {top: '#fbe3d3'},
  room: {top: '#f3e6d3', floor: '#e2cba8'},
  bedroom: {top: '#dfe3f3', floor: '#cdb89a'},
  office: {top: '#e9eef2', floor: '#c9b59a'},
  sky: {top: '#a9d8f2', bottom: '#e8f6fd', floor: '#b5d98f'},
  dusk: {top: '#f6b98f', bottom: '#cdb2e0', floor: '#8f9a6a'},
  night: {top: '#5a679a', bottom: '#7d8abb', floor: '#46507a', stars: true},
  storm: {top: '#2e3b46', bottom: '#56687a', floor: '#3f5a3a'},
  beach: {top: '#9fc4d8', bottom: '#d6e4ea', floor: '#e3cf9a'},
  ocean: {top: '#a9d8f2', bottom: '#e8f6fd'},
  space: {top: '#252c4d', bottom: '#3b4370', stars: true},
  street: {top: '#cfe8f5', bottom: '#eef7fb', floor: '#bdbdbd'},
  wild: {top: '#bfe3c8', bottom: '#eef7e6', floor: '#8fbf6a'},
  underground: {top: '#5b5b68', bottom: '#787886', floor: '#45454f'},
  mars: {top: '#e9a27a', bottom: '#f6cfae', floor: '#c4623a'},
  bluesunset: {top: '#2f3b5e', bottom: '#9cc3e6', floor: '#6e3f2c'},
  deep: {top: '#1d4f7a', bottom: '#0c2340'},
  abyss: {top: '#0b1a33', bottom: '#050b18'},
  reef: {top: '#7cc8ee', bottom: '#2f7fb8', floor: '#e8d29a'},
  grassland: {top: '#bfe8a8', bottom: '#e8f7d8', floor: '#7cb35a'},
  tdark: {top: '#3a4374', bottom: '#232a52', floor: '#171c3a'},
  tblue: {top: '#6a9cf0', bottom: '#3f6fd1', floor: '#2f58ad'},
  tred: {top: '#f07a6a', bottom: '#d64c3c', floor: '#a83a2e'},
  tgreen: {top: '#7fd18a', bottom: '#43a35a', floor: '#2f7d43'},
  tpurple: {top: '#a58cf0', bottom: '#7356d1', floor: '#5640a8'},
  tteal: {top: '#5fd0c4', bottom: '#2f9e94', floor: '#237a72'},
  torange: {top: '#ffb562', bottom: '#f08a24', floor: '#c46a14'},
  moon: {top: '#141a30', bottom: '#262d4a', floor: '#b9b9c2', stars: true},
  mercury: {top: '#0c0f1e', bottom: '#1c2136', floor: '#8f877b', stars: true},
  venus: {top: '#b8742e', bottom: '#e8bf72', floor: '#5e4128'},
  jupiter: {top: '#e7c9a0', bottom: '#9a6a44'},
  jupiterdeep: {top: '#6b4630', bottom: '#24160f'},
  saturn: {top: '#f3e3b6', bottom: '#cfae6e'},
  uranus: {top: '#b9ecef', bottom: '#6fb7c4'},
  neptune: {top: '#2d56bd', bottom: '#11286a'},
  pluto: {top: '#0a0d1a', bottom: '#191e33', floor: '#e6d8c4', stars: true},
  mantle: {top: '#5a1f12', bottom: '#a8401c', floor: '#3b150c'},
  outercore: {top: '#b8560f', bottom: '#f09a2e'},
  innercore: {top: '#ffe7a0', bottom: '#ffc94d'},
  module: {top: '#dfe4e8', bottom: '#c3cbd2'},
  blood: {top: '#6d1414', bottom: '#a31d1d'},
  flesh: {top: '#fce4ec', bottom: '#f8bbd0'},
  gut: {top: '#ffe0d6', bottom: '#f4a9a0'},
  brain: {top: '#3b1061', bottom: '#6a1b9a'},
  snow: {top: '#b9d8ee', bottom: '#eaf3f9', floor: '#f5f9fc'},
  highalt: {top: '#12336b', bottom: '#6d9ed2', floor: '#f5f9fc'},
  snownight: {top: '#0f1938', bottom: '#2a3966', floor: '#c9d4e6', stars: true},
  jungle: {top: '#2f6b3f', bottom: '#9ccc80', floor: '#a5865a'},
  junglenight: {top: '#0d2015', bottom: '#1f3a26', floor: '#2e2416'},
  cave: {top: '#2b2420', bottom: '#4a3d33', floor: '#5d4e40'},
  cavelit: {top: '#4a3d33', bottom: '#7a6553', floor: '#8d7b68'},
  desert: {top: '#7ec8ee', bottom: '#fbe3b0', floor: '#e8b86b'},
  desertnight: {top: '#1a2348', bottom: '#3a3f6b', floor: '#8a7250', stars: true},
  greensahara: {top: '#9fd6ef', bottom: '#e9f5d6', floor: '#9ccc65'},
};

const DARK = new Set(['night', 'space', 'underground', 'tdark', 'bluesunset', 'deep', 'abyss', 'moon', 'mercury', 'jupiterdeep', 'neptune', 'pluto', 'mantle', 'outercore', 'blood', 'brain', 'storm', 'highalt', 'snownight', 'junglenight', 'cave', 'cavelit', 'desertnight']);

function hash(s: string) {
  let h = 7;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100003;
  return h;
}

function track(it: Item, t: number) {
  let x = it.x ?? 960;
  let y = it.y ?? 540;
  let s = it.s ?? 1;
  let rot = it.rot ?? 0;
  // órbita: {cx, cy, rx, ry, a0 (graus), speed (graus/s)}; sobrepõe-se a x/y
  const ob = it.orbit as {cx?: number; cy?: number; rx?: number; ry?: number; a0?: number; speed?: number} | undefined;
  if (ob) {
    const a = (((ob.a0 ?? 0) + (ob.speed ?? 30) * Math.max(0, t - (it.in ?? 0))) * Math.PI) / 180;
    return {x: (ob.cx ?? 960) + (ob.rx ?? 400) * Math.cos(a), y: (ob.cy ?? 540) - (ob.ry ?? 300) * Math.sin(a), s, rot};
  }
  const keys = it.to ?? [];
  if (keys.length) {
    const pts = [{at: it.in ?? 0, x, y, s, rot}, ...keys.map((k) => ({at: k.at, x: k.x, y: k.y, s: k.s, rot: k.rot}))];
    // propaga valores em falta
    for (let i = 1; i < pts.length; i++) {
      pts[i].x = pts[i].x ?? pts[i - 1].x;
      pts[i].y = pts[i].y ?? pts[i - 1].y;
      pts[i].s = pts[i].s ?? pts[i - 1].s;
      pts[i].rot = pts[i].rot ?? pts[i - 1].rot;
    }
    let j = 0;
    while (j < pts.length - 1 && t >= pts[j + 1].at) j++;
    if (j >= pts.length - 1) {
      const p = pts[pts.length - 1];
      return {x: p.x as number, y: p.y as number, s: p.s as number, rot: p.rot as number};
    }
    const a = pts[j];
    const b = pts[j + 1];
    const k = easeInOut(clamp((t - a.at) / Math.max(0.001, b.at - a.at)));
    x = (a.x as number) + ((b.x as number) - (a.x as number)) * k;
    y = (a.y as number) + ((b.y as number) - (a.y as number)) * k;
    s = (a.s as number) + ((b.s as number) - (a.s as number)) * k;
    rot = (a.rot as number) + ((b.rot as number) - (a.rot as number)) * k;
  }
  return {x, y, s, rot};
}

function enterFx(kind: string, p: number) {
  // devolve {dx, dy, sc, sy, op}
  switch (kind) {
    case 'pop':
      return {dx: 0, dy: 0, sc: backOut(p / 1), sy: 1, op: clamp(p * 4)};
    case 'fade':
      return {dx: 0, dy: 0, sc: 1, sy: 1, op: p};
    case 'slideL':
      return {dx: -500 * (1 - easeOut(p)), dy: 0, sc: 1, sy: 1, op: clamp(p * 2)};
    case 'slideR':
      return {dx: 500 * (1 - easeOut(p)), dy: 0, sc: 1, sy: 1, op: clamp(p * 2)};
    case 'slideU':
      return {dx: 0, dy: 380 * (1 - easeOut(p)), sc: 1, sy: 1, op: clamp(p * 2)};
    case 'slideD':
      return {dx: 0, dy: -380 * (1 - easeOut(p)), sc: 1, sy: 1, op: clamp(p * 2)};
    case 'drop':
      return {dx: 0, dy: -700 * (1 - bounceOut(p)), sc: 1, sy: 1, op: 1};
    case 'grow':
      return {dx: 0, dy: 0, sc: 1, sy: easeOut(p), op: 1};
    case 'zoom':
      return {dx: 0, dy: 0, sc: 3 - 2 * easeOut(p), sy: 1, op: p};
    default:
      return {dx: 0, dy: 0, sc: 1, sy: 1, op: 1};
  }
}

const ENTER_DUR: Record<string, number> = {pop: 0.4, fade: 0.4, slideL: 0.45, slideR: 0.45, slideU: 0.45, slideD: 0.45, drop: 0.7, grow: 0.5, zoom: 0.35};

export const ItemView: React.FC<{it: Item; t: number; idx: number; sceneId: string; accent: string; dark?: boolean}> = ({it, t, idx, sceneId, accent, dark}) => {
  const tin = it.in ?? 0;
  if (t < tin) return null;
  const enter = it.enter ?? (tin <= 0.05 ? 'none' : it.type === 'guy' ? 'fade' : 'pop');
  const pe = clamp((t - tin) / (ENTER_DUR[enter] ?? 0.4));
  let fx = enterFx(enter, pe);
  if (it.out !== undefined && it.out !== null && t >= it.out) {
    if (it.exit === 'none') return null;
    const px = clamp((t - it.out) / 0.3);
    if (px >= 1) return null;
    const ex = it.exit ?? 'fade';
    const back = enterFx(ex === 'fade' ? 'fade' : ex, 1 - px);
    fx = {...back, sc: ex === 'pop' ? 1 - easeOut(px) : back.sc};
  }
  const k = hash(`${sceneId}:${idx}:${it.type}`);
  const lt = t - tin;
  if (it.type === 'guy') {
    const st = guyState(it, t);
    // esticar ("esparguete") e desvanecer: {at, dur, amt, dir} / {at, dur}
    const sp = it.stretch as {at?: number; dur?: number; amt?: number; dir?: string; feet?: boolean} | undefined;
    let ssx = 1;
    let ssy = 1;
    if (sp) {
      const a = 1 + ((sp.amt ?? 2.5) - 1) * easeInOut(clamp((t - (sp.at ?? 0)) / (sp.dur ?? 1.5)));
      if (sp.dir === 'y') {
        ssy = a;
        ssx = 1 / Math.sqrt(a);
      } else {
        ssx = a;
        ssy = 1 / Math.sqrt(a);
      }
    }
    const fd = it.fade as {at?: number; dur?: number; min?: number; back?: number} | undefined;
    let fop = 1;
    if (fd) {
      const lo = fd.min ?? 0;
      fop = 1 - (1 - lo) * easeInOut(clamp((t - (fd.at ?? 0)) / (fd.dur ?? 2)));
      if (fd.back !== undefined) fop = Math.max(fop, lo + (1 - lo) * easeInOut(clamp((t - fd.back) / 0.6)));
    }
    const py = sp?.feet ? st.y : st.y - 200 * st.s;
    const piv = `translate(${st.x} ${py}) scale(${fx.sc * ssx} ${fx.sc * fx.sy * ssy}) translate(${-st.x} ${-py})`;
    return (
      <g opacity={fx.op * fop} transform={`translate(${fx.dx} ${fx.dy}) ${piv}`} filter={it.halo !== false || dark ? 'url(#halo)' : undefined}>
        <Guy it={it} t={t} seed={k % 97} />
      </g>
    );
  }
  const P = PROPS[it.type];
  if (!P) return null;
  const tr = track(it, t);
  const fl = it.float ? Math.sin(t * 2 + idx) * it.float : 0;
  const rot = tr.rot + (it.spin ? it.spin * t : 0);
  return (
    <g opacity={fx.op * ((it.opacity as number) ?? 1)} transform={`translate(${tr.x + fx.dx} ${tr.y + fx.dy + fl}) rotate(${rot}) scale(${tr.s * fx.sc * (it.flip ? -1 : 1)} ${tr.s * fx.sc * fx.sy})`}>
      <P it={it} t={t} lt={lt} k={k} accent={accent} dark={dark} />
    </g>
  );
};

function camera(sc: SceneData, t: number) {
  const c = sc.cam ?? {};
  const p = easeInOut(clamp(t / Math.max(0.1, sc.dur)));
  let z = (c.z0 ?? 1) + ((c.z1 ?? c.z0 ?? 1.04) - (c.z0 ?? 1)) * p;
  const fx = (c.x0 ?? 960) + ((c.x1 ?? c.x0 ?? 960) - (c.x0 ?? 960)) * p;
  const fy = (c.y0 ?? 540) + ((c.y1 ?? c.y0 ?? 540) - (c.y0 ?? 540)) * p;
  for (const pu of c.punch ?? []) {
    const d = t - pu.at;
    if (d >= 0 && d < 0.6) z *= 1 + (pu.amt ?? 0.08) * Math.sin(clamp(d / 0.12) * Math.PI * 0.5) * (d < 0.12 ? 1 : Math.exp(-(d - 0.12) * 6));
  }
  let sx = 0;
  let sy = 0;
  for (const sh of c.shake ?? []) {
    const d = t - sh.at;
    if (d >= 0 && d < (sh.dur ?? 0.5)) {
      const a = (sh.amt ?? 14) * (1 - d / (sh.dur ?? 0.5));
      sx += Math.sin(d * 83) * a;
      sy += Math.cos(d * 71) * a;
    }
  }
  // nos Shorts, sc.fit afasta e desloca a câmara para nada ficar fora do painel
  const fz = sc.fit?.z ?? 1;
  const fdx = sc.fit?.dx ?? 0;
  return `translate(${960 + sx} ${540 + sy}) scale(${z * fz}) translate(${-(fx + fdx)} ${-fy})`;
}

export const SceneView: React.FC<{sc: SceneData; accent: string; frameOverride?: number; vb?: number[]; children?: React.ReactNode}> = ({sc, accent, frameOverride, vb, children}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = frameOverride ?? frame;
  const t = f / fps;
  const bg = BG[sc.bg ?? 'paper'] ?? BG.paper;
  const groundY = sc.ground === undefined || sc.ground === false ? null : sc.ground === true ? 900 : sc.ground;
  const boil = Math.floor(f / 3);
  const flash = sc.flash ? clamp(1 - t / 0.25) : 0;
  const freezeOn = sc.freezeAt !== undefined && sc.freezeAt !== null && t >= sc.freezeAt && (sc.unfreezeAt === undefined || sc.unfreezeAt === null || t < sc.unfreezeAt);
  const ring = freezeOn ? clamp((t - (sc.freezeAt as number)) / 0.7) : 1;
  return (
    <SceneCtx.Provider value={{t, words: sc.words, dur: sc.dur, fps, accent}}>
      <BoilCtx.Provider value={boil}>
        <AbsoluteFill style={{background: bg.bottom ? `linear-gradient(${bg.top}, ${bg.bottom})` : bg.top, overflow: 'hidden'}}>
          <svg viewBox={(vb ?? [0, 0, 1920, 1080]).join(' ')} width="100%" height="100%" style={{position: 'absolute', inset: 0}}>
            <defs>
              <filter id="halo" x="-20%" y="-20%" width="140%" height="140%">
                <feMorphology in="SourceAlpha" operator="dilate" radius="5" result="d" />
                <feFlood floodColor="#fffaf0" result="w" />
                <feComposite in="w" in2="d" operator="in" result="o" />
                <feMerge>
                  <feMergeNode in="o" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <g transform={camera(sc, t)}>
              {bg.stars ? <StarsBg t={t} /> : null}
              {groundY !== null ? (
                <g>
                  <rect x={-800} y={groundY} width={3520} height={900} fill={bg.floor ?? '#e2cba8'} />
                  <RLine x1={-800} y1={groundY} x2={2720} y2={groundY} o={{strokeWidth: 6, roughness: 0.5, bowing: 0.2, disableMultiStroke: true}} k={3} />
                </g>
              ) : null}
              {sc.items.map((it, i) => {
                const frozen = sc.freezeAt !== undefined && sc.freezeAt !== null && t >= sc.freezeAt && !it.live && (sc.unfreezeAt === undefined || sc.unfreezeAt === null || t < sc.unfreezeAt);
                const ti = frozen ? (sc.freezeAt as number) : t;
                const view = <ItemView key={i} it={it} t={ti} idx={i} sceneId={sc.id} accent={accent} dark={DARK.has(sc.bg ?? 'paper')} />;
                return frozen ? (
                  <BoilCtx.Provider key={i} value={Math.floor(((sc.freezeAt as number) * fps) / 3)}>
                    {view}
                  </BoilCtx.Provider>
                ) : (
                  view
                );
              })}
            </g>
          </svg>
          <Img src={staticFile('paper.png')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', mixBlendMode: 'multiply', opacity: 0.5}} />
          <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 62%, rgba(60,40,20,0.16) 100%)'}} />
          {freezeOn ? (
            <>
              <AbsoluteFill style={{background: 'rgba(90,150,255,0.13)', mixBlendMode: 'multiply'}} />
              {ring < 1 ? (
                <AbsoluteFill style={{pointerEvents: 'none'}}>
                  <svg viewBox="0 0 1920 1080" width="100%" height="100%">
                    <circle cx={sc.freezeX ?? 960} cy={sc.freezeY ?? 540} r={ring * 2200} fill="none" stroke="#bfe0ff" strokeWidth={40 * (1 - ring)} opacity={1 - ring} />
                  </svg>
                </AbsoluteFill>
              ) : null}
            </>
          ) : null}
          {children}
          {flash > 0 ? <AbsoluteFill style={{background: '#fff', opacity: flash}} /> : null}
        </AbsoluteFill>
      </BoilCtx.Provider>
    </SceneCtx.Provider>
  );
};

const StarsBg: React.FC<{t: number}> = ({t}) => {
  const out: React.ReactNode[] = [];
  let s = 12345;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 70; i++) {
    const x = r() * 2400 - 240;
    const y = r() * 700 - 60;
    const ph = r() * 6;
    out.push(<circle key={i} cx={x} cy={y} r={2 + r() * 2.5 + Math.sin(t * 2 + ph)} fill="#fff8d6" opacity={0.85} />);
  }
  return <g>{out}</g>;
};

export {INK};
