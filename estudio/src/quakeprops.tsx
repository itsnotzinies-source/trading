// Adereços de sismos: sismógrafo, placas tectónicas a deslizar, mesa robusta (para "Drop, Cover, Hold On"),
// amortecedor de massa de um arranha-céus, prédio a afundar (liquefação), prédio sobre apoios anti-sísmicos e escombros.
import React from 'react';
import {INK, RCircle, RLine, RPath, RRect} from './rough';
import type {Item} from './types';

type PropFC = React.FC<{it: Item; t: number; lt: number; k: number; accent: string; dark?: boolean}>;
const num = (v: unknown, d: number) => (typeof v === 'number' ? v : d);
const str = (v: unknown, d: string) => (typeof v === 'string' ? v : d);
const SOLID = (fill: string, extra: object = {}) => ({fill, fillStyle: 'solid' as const, ...extra});
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
const rnd = (i: number, seed: number) => {
  const v = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
  return v - Math.floor(v);
};

// janelas de um prédio (retângulos simples, sem traço rough)
const Windows: React.FC<{w: number; h: number; top: number; cols?: number}> = ({w, h, top, cols = 4}) => {
  const rows = Math.max(1, Math.floor((h - 40) / 70));
  const cw = (w - 40) / cols;
  const out: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      out.push(<rect key={`${r}-${c}`} x={-w / 2 + 20 + c * cw + cw * 0.2} y={top + 24 + r * 70} width={cw * 0.6} height={38} fill="#e3f2fd" stroke={INK} strokeWidth={2.5} />);
  return <g>{out}</g>;
};

// ---------------- sismógrafo; (0,0) = centro. w, h, quake (seg. até ao abalo forte), amp (0..1), color, offset (seg. já passados: para imagens paradas) ----------------
// O papel corre para a esquerda e a caneta fica à direita: antes do abalo a linha quase não mexe.
export const Seismo: PropFC = ({it, lt, k}) => {
  const w = num(it.w, 720);
  const h = num(it.h, 280);
  const quake = num(it.quake, 1);
  const amp = num(it.amp, 0.9) * (h / 2 - 24);
  const col = str(it.color, '#e53935');
  const speed = 240;
  const pen = w / 2 - 70;
  const sig = (tau: number) => {
    if (tau < 0) return 0;
    const raw = Math.sin(tau * 37) + 0.6 * Math.sin(tau * 71 + 1) + 0.4 * Math.sin(tau * 113 + 2);
    const env = tau < quake ? 0.05 : Math.min(1, (tau - quake) / 0.25) * Math.exp(-(tau - quake) / 5);
    return (raw / 2) * amp * Math.max(env, 0.05);
  };
  const pts: string[] = [];
  const tt = lt + num(it.offset, 0);
  for (let x = -w / 2 + 20; x <= pen; x += 4) pts.push(`${x} ${-sig(tt - (pen - x) / speed)}`);
  const py = -sig(tt);
  return (
    <g>
      <RRect x={-w / 2} y={-h / 2} w={w} h={h} o={SOLID('#ffffff', {strokeWidth: 5})} k={k} />
      {[-0.25, 0, 0.25].map((f) => <line key={f} x1={-w / 2 + 10} y1={f * h} x2={w / 2 - 10} y2={f * h} stroke="#90caf9" strokeWidth={2} />)}
      <path d={`M ${pts.join(' L ')}`} fill="none" stroke={col} strokeWidth={4} strokeLinejoin="round" />
      <line x1={pen} y1={py} x2={w / 2 + 40} y2={py - 20} stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <circle cx={pen} cy={py} r={9} fill={INK} />
      <RRect x={w / 2 + 30} y={-60} w={60} h={120} o={SOLID('#90a4ae', {strokeWidth: 4})} k={k + 1} />
    </g>
  );
};

// ---------------- placas tectónicas em corte; (0,0) = superfície ao centro (as placas vão de 0 a h para baixo).
// w, h, slip (seg. até deslizarem), arrows (bool). Ao deslizar, a placa da direita salta e saem ondas do foco. ----------------
export const Plates: PropFC = ({it, lt, k}) => {
  const w = num(it.w, 1400);
  const h = num(it.h, 380);
  const slip = num(it.slip, 2);
  const dt = lt - slip;
  const p = dt > 0 ? easeOut(dt / 0.25) : 0;
  const jit = dt > 0 && dt < 1.4 ? Math.sin(lt * 80) * 7 * (1 - dt / 1.4) : 0;
  const strain = dt < 0 ? clamp(lt / Math.max(slip, 0.1)) : 0;
  const fx0 = -30, fx1 = 70;
  const fy = h * 0.6;
  const fxF = fx0 + (fx1 - fx0) * 0.6;
  const rings: React.ReactNode[] = [];
  if (dt > 0)
    for (let i = 0; i < 4; i++) {
      const r = dt * 420 - i * 140;
      if (r > 0 && r < 1100) rings.push(<circle key={i} cx={fxF} cy={fy} r={r} fill="none" stroke="#ffd54a" strokeWidth={6} opacity={Math.max(0, 1 - r / 1100)} />);
    }
  const arrows = it.arrows !== false;
  return (
    <g transform={`translate(${jit} 0)`}>
      <RPath d={`M ${-w / 2} 0 L ${fx0} ${strain * 10} L ${fx1} ${h} L ${-w / 2} ${h} Z`} o={SOLID('#8d6e63', {strokeWidth: 5})} k={k} />
      <g transform={`translate(0 ${-34 * p})`}>
        <RPath d={`M ${fx0} 0 L ${w / 2} 0 L ${w / 2} ${h} L ${fx1} ${h} Z`} o={SOLID('#bcaaa4', {strokeWidth: 5})} k={k + 1} />
        <line x1={fx0 + 40} y1={0} x2={w / 2 - 10} y2={0} stroke="#7cb342" strokeWidth={10} />
      </g>
      <line x1={-w / 2 + 10} y1={0} x2={fx0 - 10} y2={strain * 9} stroke="#7cb342" strokeWidth={10} />
      {[0.3, 0.55, 0.8].map((f, i) => (
        <path key={i} d={`M ${-w / 2 + 20} ${h * f} Q ${-w / 4} ${h * f + strain * 18} ${fx0 + (fx1 - fx0) * f - 20} ${h * f}`} fill="none" stroke="#5d4037" strokeWidth={3} opacity={0.6} />
      ))}
      {arrows && dt < 0 && (
        <g>
          <RLine x1={-w / 2 + 120} y1={h / 2} x2={-w / 2 + 320} y2={h / 2} o={{strokeWidth: 9, stroke: '#ffffff'}} k={k + 2} />
          <path d={`M ${-w / 2 + 340} ${h / 2} l -40 -26 l 0 52 Z`} fill="#ffffff" stroke={INK} strokeWidth={4} />
          <RLine x1={w / 2 - 120} y1={h / 2} x2={w / 2 - 320} y2={h / 2} o={{strokeWidth: 9, stroke: '#ffffff'}} k={k + 3} />
          <path d={`M ${w / 2 - 340} ${h / 2} l 40 -26 l 0 52 Z`} fill="#ffffff" stroke={INK} strokeWidth={4} />
        </g>
      )}
      {rings}
      {dt > 0 && <path d={`M ${fxF} ${fy - 40} l 14 28 l 30 -8 l -18 26 l 26 18 l -32 2 l 2 32 l -22 -22 l -22 22 l 2 -32 l -32 -2 l 26 -18 l -18 -26 l 30 8 Z`} fill="#ffd54a" stroke={INK} strokeWidth={4} />}
    </g>
  );
};

// ---------------- mesa robusta; (0,0) = chão ao centro. w, h (altura do tampo: 420 deixa o boneco ajoelhado caber por baixo), color, shake (bool) ----------------
export const Table: PropFC = ({it, t, k}) => {
  const w = num(it.w, 600);
  const h = num(it.h, 420);
  const col = str(it.color, '#a1887f');
  const jx = it.shake ? Math.sin(t * 40) * 6 : 0;
  return (
    <g transform={`translate(${jx} 0)`}>
      <RRect x={-w / 2 + 24} y={-h + 30} w={30} h={h - 30} o={SOLID(col, {strokeWidth: 4.5})} k={k} />
      <RRect x={w / 2 - 54} y={-h + 30} w={30} h={h - 30} o={SOLID(col, {strokeWidth: 4.5})} k={k + 1} />
      <RRect x={-w / 2} y={-h} w={w} h={38} o={SOLID(col, {strokeWidth: 5})} k={k + 2} />
    </g>
  );
};

// ---------------- amortecedor de massa (bola gigante suspensa); (0,0) = viga de cima ao centro.
// r, len (comprimento dos cabos), swing (px), speed ----------------
export const Damper: PropFC = ({it, t, k}) => {
  const r = num(it.r, 120);
  const len = num(it.len, 280);
  const dx = num(it.swing, 50) * Math.sin(t * num(it.speed, 1.6));
  return (
    <g>
      <RRect x={-r * 1.8} y={-26} w={r * 3.6} h={26} o={SOLID('#78909c', {strokeWidth: 4.5})} k={k} />
      {[-0.55, -0.2, 0.2, 0.55].map((f, i) => (
        <line key={i} x1={f * r * 2} y1={0} x2={dx + f * r * 1.2} y2={len - r * 0.8} stroke={INK} strokeWidth={5} />
      ))}
      <RCircle cx={dx} cy={len} d={r * 2} o={SOLID('#ffc107', {strokeWidth: 6})} k={k + 1} />
      <path d={`M ${dx - r * 0.55} ${len - r * 0.35} Q ${dx - r * 0.45} ${len - r * 0.7} ${dx - r * 0.1} ${len - r * 0.75}`} fill="none" stroke="#fff8e1" strokeWidth={10} strokeLinecap="round" />
      <line x1={dx - r} y1={len} x2={dx + r} y2={len} stroke="#ff8f00" strokeWidth={4} opacity={0.7} />
    </g>
  );
};

// ---------------- prédio a afundar e a inclinar (liquefação); (0,0) = chão ao centro.
// w, h, tilt (graus no fim), sink (px), start (seg.), dur (seg.), color ----------------
export const SinkBuilding: PropFC = ({it, t, lt, k}) => {
  const w = num(it.w, 260);
  const h = num(it.h, 520);
  const p = easeOut((lt - num(it.start, 0.6)) / num(it.dur, 2.5));
  const tilt = num(it.tilt, 24) * p;
  const sink = num(it.sink, 90) * p;
  const col = str(it.color, '#b0bec5');
  const ripple = (x: number) => (p > 0 && p < 1 ? Math.sin(x / 30 + t * 8) * 8 * (1 - p) : Math.sin(x / 40) * 3);
  const mud: string[] = [];
  for (let x = -w * 1.1; x <= w * 1.1; x += 20) mud.push(`${x} ${ripple(x) - 6}`);
  return (
    <g>
      <g transform={`translate(0 ${sink}) rotate(${tilt} ${w / 2} 0)`}>
        <RRect x={-w / 2} y={-h} w={w} h={h} o={SOLID(col, {strokeWidth: 5})} k={k} />
        <Windows w={w} h={h} top={-h} cols={3} />
      </g>
      <path d={`M ${mud.join(' L ')} L ${w * 1.1} 70 L ${-w * 1.1} 70 Z`} fill="#8d6e63" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {p > 0.05 && [-0.7, 0.1, 0.8].map((f, i) => <circle key={i} cx={f * w} cy={16 + (i % 2) * 18} r={7} fill="#bcaaa4" opacity={0.9} />)}
    </g>
  );
};

// ---------------- prédio sobre apoios anti-sísmicos; (0,0) = chão ao centro.
// w, h, shake (bool): o chão abana muito e o prédio quase não se mexe ----------------
export const IsoBuilding: PropFC = ({it, t, k}) => {
  const w = num(it.w, 300);
  const h = num(it.h, 480);
  const col = str(it.color, '#90caf9');
  const shake = it.shake !== false;
  const gx = shake ? Math.sin(t * 16) * 26 + Math.sin(t * 27) * 10 : 0;
  const bx = gx * 0.12;
  const pads = [-0.35, 0, 0.35];
  return (
    <g>
      <g transform={`translate(${gx} 0)`}>
        <RRect x={-w / 2 - 70} y={-14} w={w + 140} h={40} o={SOLID('#78909c', {strokeWidth: 4.5})} k={k} />
      </g>
      {pads.map((f, i) => {
        const x0 = f * w + gx, x1 = f * w + bx;
        return (
          <g key={i}>
            <path d={`M ${x0 - 30} -14 L ${x1 - 30} -54 L ${x1 + 30} -54 L ${x0 + 30} -14 Z`} fill="#37474f" stroke={INK} strokeWidth={4} />
            {[0.33, 0.66].map((s) => (
              <line key={s} x1={x0 + (x1 - x0) * s - 30} y1={-14 - 40 * s} x2={x0 + (x1 - x0) * s + 30} y2={-14 - 40 * s} stroke="#b0bec5" strokeWidth={3} />
            ))}
          </g>
        );
      })}
      <g transform={`translate(${bx} 0)`}>
        <RRect x={-w / 2} y={-54 - h} w={w} h={h} o={SOLID(col, {strokeWidth: 5})} k={k + 1} />
        <Windows w={w} h={h} top={-54 - h} cols={4} />
      </g>
    </g>
  );
};

// ---------------- escombros; (0,0) = chão ao centro. w, h, seed, dust (bool: pó a assentar nos primeiros segundos) ----------------
export const Rubble: PropFC = ({it, lt, k}) => {
  const w = num(it.w, 520);
  const h = num(it.h, 170);
  const seed = num(it.seed, 3);
  const cols = ['#9e9e9e', '#bdbdbd', '#a1887f', '#8d6e63', '#cfd8dc'];
  const pieces: React.ReactNode[] = [];
  const n = 16;
  for (let i = 0; i < n; i++) {
    const fx = (rnd(i, seed) - 0.5) * 0.9;
    const top = h * (1 - Math.abs(fx) * 1.8);
    const cy = -rnd(i + 50, seed) * Math.max(top - 30, 10) - 20;
    const cx = fx * w;
    const pw = 60 + rnd(i + 100, seed) * 90;
    const ph = 30 + rnd(i + 150, seed) * 40;
    const a = (rnd(i + 200, seed) - 0.5) * 70;
    pieces.push(
      <g key={i} transform={`translate(${cx} ${cy}) rotate(${a})`}>
        <RRect x={-pw / 2} y={-ph / 2} w={pw} h={ph} o={SOLID(cols[i % cols.length], {strokeWidth: 4})} k={k + i} />
      </g>,
    );
  }
  const dust = it.dust !== false ? clamp(1 - lt / 3) : 0;
  return (
    <g>
      <RPath d={`M ${-w / 2 - 40} 0 Q ${-w / 4} ${-h * 0.7} 0 ${-h * 0.75} Q ${w / 4} ${-h * 0.7} ${w / 2 + 40} 0 Z`} o={SOLID('#757575', {strokeWidth: 4.5})} k={k + 40} />
      {pieces}
      <RLine x1={-w * 0.15} y1={-h * 0.4} x2={-w * 0.05} y2={-h * 1.05} o={{strokeWidth: 5, stroke: '#5d4037'}} k={k + 41} />
      <RLine x1={w * 0.18} y1={-h * 0.35} x2={w * 0.3} y2={-h * 0.95} o={{strokeWidth: 5, stroke: '#5d4037'}} k={k + 42} />
      {dust > 0 && [0, 1, 2, 3, 4].map((i) => (
        <circle key={`d${i}`} cx={(i - 2) * w * 0.22} cy={-h * 0.6 - (1 - dust) * 90} r={70 + (1 - dust) * 60} fill="#d7ccc8" opacity={0.55 * dust} />
      ))}
    </g>
  );
};

// ---------------- ondas sísmicas; (0,0) = centro da faixa. kind: p (compressões: riscas que se juntam e afastam),
// s (linha aos ziguezagues), r (ondas de superfície: ondulação larga). w, amp, len (comprimento de onda), speed (px/s), color ----------------
export const SeisWave: PropFC = ({it, t}) => {
  const w = num(it.w, 1200);
  const kind = str(it.kind, 's');
  const col = str(it.color, '#4fc3f7');
  const speed = num(it.speed, kind === 'p' ? 420 : kind === 's' ? 260 : 160);
  const len = num(it.len, kind === 'p' ? 160 : kind === 's' ? 120 : 360);
  const amp = num(it.amp, kind === 'p' ? 70 : kind === 's' ? 50 : 80);
  if (kind === 'p') {
    const lines: React.ReactNode[] = [];
    const n = Math.floor(w / 28);
    for (let i = 0; i <= n; i++) {
      const x0 = -w / 2 + i * 28;
      const x = x0 + Math.sin(((x0 - t * speed) / len) * Math.PI * 2) * 11;
      lines.push(<line key={i} x1={x} y1={-amp} x2={x} y2={amp} stroke={col} strokeWidth={6} strokeLinecap="round" />);
    }
    return <g>{lines}</g>;
  }
  const pts: string[] = [];
  for (let x = -w / 2; x <= w / 2; x += 8) pts.push(`${x} ${Math.sin(((x - t * speed) / len) * Math.PI * 2) * amp}`);
  return (
    <g>
      <path d={`M ${pts.join(' L ')}`} fill="none" stroke={INK} strokeWidth={14} strokeLinejoin="round" strokeLinecap="round" />
      <path d={`M ${pts.join(' L ')}`} fill="none" stroke={col} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
    </g>
  );
};
