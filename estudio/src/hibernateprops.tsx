// Adereços de hibernação: urso (de pé ou a dormir enrolado, com barriga que engorda), esquilo-terrestre enrolado em bola,
// lémure-anão de cauda gorda, monitor cardíaco com batimentos, cápsula de hibernação para naves e toca coberta de neve.
import React from 'react';
import {INK, RCircle, REllipse, RPath, RRect} from './rough';
import type {Item} from './types';

type PropFC = React.FC<{it: Item; t: number; lt: number; k: number; accent: string; dark?: boolean}>;
const num = (v: unknown, d: number) => (typeof v === 'number' ? v : d);
const str = (v: unknown, d: string) => (typeof v === 'string' ? v : d);
const SOLID = (fill: string, extra: object = {}) => ({fill, fillStyle: 'solid' as const, ...extra});
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);

// valor que cresce de `from` até `to` em `dur` segundos (relativo à entrada)
const ramp = (it: Item, key: string, lt: number, d: number) => {
  const v = num(it[key], d);
  const from = num(it[key + 'From'], v);
  return from + (v - from) * easeOut(lt / num(it[key + 'Dur'], 2));
};

const Eye: React.FC<{x: number; y: number; r: number; shut: boolean}> = ({x, y, r, shut}) =>
  shut ? <path d={`M ${x - r} ${y} q ${r} ${r * 0.8} ${r * 2} 0`} fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
    : <circle cx={x} cy={y} r={r * 0.55} fill={INK} />;

// ---------------- urso pardo; (0,0) = chão ao centro. size, dir, sleep (bool: deitado enrolado), fat (0–1, pode crescer com fatFrom/fatDur), color ----------------
export const Bear: PropFC = ({it, t, lt, k}) => {
  const s = num(it.size, 1);
  const dir = num(it.dir, 1);
  const col = str(it.color, '#8d5a3b');
  const dark = '#6d4329';
  const fat = ramp(it, 'fat', lt, 0);
  const sleep = !!it.sleep;
  const breathe = sleep ? 1 + Math.sin(t * 1.2) * 0.025 : 1;
  if (sleep) {
    return (
      <g transform={`scale(${s * dir} ${s})`}>
        <g transform={`scale(1 ${breathe})`}>
          <REllipse cx={0} cy={-95} w={400 + fat * 80} h={190 + fat * 30} o={SOLID(col, {strokeWidth: 5})} k={k} />
          <REllipse cx={-150} cy={-30} w={110} h={50} o={SOLID(dark, {strokeWidth: 4})} k={k + 1} />
          <REllipse cx={120} cy={-28} w={120} h={50} o={SOLID(dark, {strokeWidth: 4})} k={k + 2} />
        </g>
        {/* cabeça pousada nas patas */}
        <RCircle cx={175} cy={-75} d={130} o={SOLID(col, {strokeWidth: 5})} k={k + 3} />
        <RCircle cx={150} cy={-140} d={44} o={SOLID(col, {strokeWidth: 4})} k={k + 4} />
        <REllipse cx={232} cy={-60} w={70} h={50} o={SOLID('#c49a6c', {strokeWidth: 4})} k={k + 5} />
        <circle cx={258} cy={-66} r={10} fill={INK} />
        <Eye x={188} y={-92} r={13} shut />
      </g>
    );
  }
  const walk = !!it.walk;
  const sw = walk ? Math.sin(t * 6) * 14 : 0;
  return (
    <g transform={`scale(${s * dir} ${s})`}>
      {[[-120, sw], [-60, -sw], [70, -sw], [130, sw]].map(([x, d], i) => (
        <RRect key={i} x={x - 26 + d * 0.3} y={-120} w={52} h={120} o={SOLID(i % 2 ? col : dark, {strokeWidth: 4})} k={k + 10 + i} />
      ))}
      <REllipse cx={0} cy={-180 - fat * 10} w={400 + fat * 120} h={210 + fat * 70} o={SOLID(col, {strokeWidth: 5})} k={k} />
      <RPath d="M -60 -270 q 50 -40 110 0" o={{stroke: dark, strokeWidth: 5}} k={k + 1} />
      <RCircle cx={210 + fat * 50} cy={-235} d={150} o={SOLID(col, {strokeWidth: 5})} k={k + 2} />
      <RCircle cx={175 + fat * 50} cy={-305} d={50} o={SOLID(col, {strokeWidth: 4})} k={k + 3} />
      <RCircle cx={250 + fat * 50} cy={-300} d={46} o={SOLID(col, {strokeWidth: 4})} k={k + 4} />
      <REllipse cx={275 + fat * 50} cy={-215} w={80} h={56} o={SOLID('#c49a6c', {strokeWidth: 4})} k={k + 5} />
      <circle cx={305 + fat * 50} cy={-222} r={11} fill={INK} />
      <Eye x={232 + fat * 50} y={-252} r={13} shut={false} />
    </g>
  );
};

// ---------------- esquilo-terrestre; (0,0) = chão. size, dir, curled (bool: enrolado em bola a hibernar), frost (bool) ----------------
export const Squirrel: PropFC = ({it, t, k}) => {
  const s = num(it.size, 1);
  const dir = num(it.dir, 1);
  const col = str(it.color, '#b98a5a');
  if (it.curled) {
    const b = 1 + Math.sin(t * 0.4) * 0.01;
    return (
      <g transform={`scale(${s * dir} ${s * b})`}>
        <RCircle cx={0} cy={-60} d={120} o={SOLID(col, {strokeWidth: 5})} k={k} />
        <RPath d="M -50 -40 q -30 -60 20 -80 q 50 -10 60 30" o={SOLID('#9c7044', {strokeWidth: 4})} k={k + 1} />
        <RCircle cx={28} cy={-50} d={50} o={SOLID(col, {strokeWidth: 4})} k={k + 2} />
        <Eye x={22} y={-54} r={8} shut />
        <circle cx={46} cy={-46} r={4} fill={INK} />
        {it.frost ? [[-40, -110], [30, -118], [55, -80], [-60, -70]].map(([x, y], i) => (
          <path key={i} d={`M ${x - 8} ${y} h 16 M ${x} ${y - 8} v 16 M ${x - 6} ${y - 6} l 12 12 M ${x + 6} ${y - 6} l -12 12`} stroke="#e3f2fd" strokeWidth={3} />
        )) : null}
      </g>
    );
  }
  const sit = Math.sin(t * 3) * 3;
  return (
    <g transform={`scale(${s * dir} ${s})`}>
      <RPath d="M -30 -20 q -70 -10 -60 -80 q 5 -30 30 -20" o={{stroke: '#9c7044', strokeWidth: 16}} k={k + 3} />
      <REllipse cx={0} cy={-60} w={80} h={120} o={SOLID(col, {strokeWidth: 5})} k={k} />
      <RCircle cx={10} cy={-135 + sit} d={66} o={SOLID(col, {strokeWidth: 5})} k={k + 1} />
      <RCircle cx={-6} cy={-165 + sit} d={20} o={SOLID(col, {strokeWidth: 3})} k={k + 2} />
      <Eye x={22} y={-140 + sit} r={9} shut={false} />
      <circle cx={42} cy={-130 + sit} r={4} fill={INK} />
    </g>
  );
};

// ---------------- lémure-anão de cauda gorda, sentado; (0,0) = chão/ramo. size, dir, fat (0–1: cauda grossa; fatFrom/fatDur), sleep (bool) ----------------
export const Lemur: PropFC = ({it, lt, k}) => {
  const s = num(it.size, 1);
  const dir = num(it.dir, 1);
  const fat = ramp(it, 'fat', lt, 0.3);
  const col = '#9e8f80';
  const shut = !!it.sleep;
  return (
    <g transform={`scale(${s * dir} ${s})`}>
      <RPath d={`M -20 -30 q -90 0 -90 -90 q 0 -60 40 -60`} o={{stroke: '#8a7a6b', strokeWidth: 22 + fat * 40}} k={k + 4} />
      <REllipse cx={0} cy={-70} w={90} h={130} o={SOLID(col, {strokeWidth: 5})} k={k} />
      <REllipse cx={0} cy={-55} w={50} h={80} o={SOLID('#d7ccc8', {strokeWidth: 3})} k={k + 1} />
      <RCircle cx={8} cy={-150} d={80} o={SOLID(col, {strokeWidth: 5})} k={k + 2} />
      <circle cx={-22} cy={-182} r={14} fill={col} stroke={INK} strokeWidth={3} />
      <circle cx={34} cy={-182} r={14} fill={col} stroke={INK} strokeWidth={3} />
      {shut ? <Eye x={-6} y={-152} r={10} shut /> : <circle cx={-6} cy={-152} r={12} fill="#3e2723" stroke={INK} strokeWidth={3} />}
      {shut ? <Eye x={20} y={-152} r={10} shut /> : <circle cx={26} cy={-152} r={12} fill="#3e2723" stroke={INK} strokeWidth={3} />}
      <circle cx={10} cy={-130} r={5} fill={INK} />
      {!shut && <circle cx={-3} cy={-156} r={3} fill="#fff" />}
      {!shut && <circle cx={29} cy={-156} r={3} fill="#fff" />}
    </g>
  );
};

// ---------------- monitor cardíaco; (0,0) = centro do ecrã. w, h, bpm (pode descer com bpmFrom/bpmDur), color, label ----------------
export const HeartMonitor: PropFC = ({it, t, lt, k}) => {
  const w = num(it.w, 520), h = num(it.h, 300);
  const bpm = ramp(it, 'bpm', lt, 70);
  const col = str(it.color, '#69f0ae');
  const span = 4; // segundos visíveis no ecrã
  const pts: string[] = [];
  const N = 220;
  for (let i = 0; i <= N; i++) {
    const tt = t - span + (i / N) * span;
    const beat = 60 / Math.max(bpm, 1);
    const ph = ((tt % beat) + beat) % beat / beat;
    const pulse = ph < 0.04 ? -ph / 0.04 * 0.25 : ph < 0.08 ? (-0.25 + (ph - 0.04) / 0.04 * 1.25) : ph < 0.12 ? 1 - (ph - 0.08) / 0.04 * 1.4 : ph < 0.16 ? -0.4 + (ph - 0.12) / 0.04 * 0.4 : 0;
    const x = -w * 0.44 + (i / N) * w * 0.88;
    const y = -h * 0.05 - pulse * h * 0.3;
    pts.push(`${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return (
    <g>
      <RRect x={-w / 2 - 16} y={-h / 2 - 16} w={w + 32} h={h + 32} o={SOLID('#cfd8dc', {strokeWidth: 5})} k={k} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={10} fill="#102027" stroke={INK} strokeWidth={4} />
      {[1, 2, 3].map((i) => <line key={i} x1={-w / 2} y1={-h / 2 + (h * i) / 4} x2={w / 2} y2={-h / 2 + (h * i) / 4} stroke={col} strokeWidth={1} opacity={0.15} />)}
      <path d={pts.join(' ')} fill="none" stroke={col} strokeWidth={6} strokeLinejoin="round" />
      <text x={w / 2 - 20} y={h / 2 - 22} textAnchor="end" fontFamily="Luckiest Guy, sans-serif" fontSize={h * 0.2} fill={col}>{Math.round(bpm)} BPM</text>
      {it.label ? <text x={-w / 2 + 20} y={h / 2 - 22} fontFamily="Patrick Hand, sans-serif" fontSize={h * 0.13} fontWeight={700} fill={col}>{str(it.label, '')}</text> : null}
    </g>
  );
};

// ---------------- cápsula de hibernação, deitada; (0,0) = chão ao centro. w, front (bool: só a tampa de vidro, para pôr um boneco por dentro),
// frost (0–1), label, lit (bool) ----------------
export const TorporPod: PropFC = ({it, t, k}) => {
  const w = num(it.w, 620);
  const h = w * 0.36;
  const frost = num(it.frost, 0.3);
  const lit = it.lit !== false;
  if (it.front) {
    return (
      <g>
        <path d={`M ${-w * 0.42} ${-h * 0.62} C ${-w * 0.4} ${-h * 1.5} ${w * 0.4} ${-h * 1.5} ${w * 0.42} ${-h * 0.62} Z`} fill="#b3e5fc" opacity={0.28 + frost * 0.25} stroke={INK} strokeWidth={5} />
        <path d={`M ${-w * 0.32} ${-h * 1.0} Q ${-w * 0.2} ${-h * 1.24} ${w * 0.02} ${-h * 1.27}`} fill="none" stroke="#ffffff" strokeWidth={8} opacity={0.6} strokeLinecap="round" />
        {Array.from({length: Math.round(frost * 10)}).map((_, i) => (
          <circle key={i} cx={-w * 0.38 + ((i * 97) % 100) / 100 * w * 0.76} cy={-h * 0.66 - ((i * 41) % 30)} r={6 + (i % 3) * 3} fill="#ffffff" opacity={0.7} />
        ))}
      </g>
    );
  }
  return (
    <g>
      <RRect x={-w / 2} y={-h * 0.62} w={w} h={h * 0.5} o={SOLID('#eceff1', {strokeWidth: 5})} k={k} />
      <RRect x={-w * 0.4} y={-h * 0.12} w={w * 0.8} h={h * 0.12} o={SOLID('#90a4ae', {strokeWidth: 4})} k={k + 1} />
      <rect x={-w * 0.42} y={-h * 0.62} width={w * 0.84} height={h * 0.08} fill="#cfd8dc" />
      <RRect x={w * 0.3} y={-h * 0.5} w={w * 0.16} h={h * 0.24} o={SOLID('#263238', {strokeWidth: 3})} k={k + 2} />
      {lit && <circle cx={w * 0.34} cy={-h * 0.38} r={7} fill={Math.sin(t * 3) > 0 ? '#69f0ae' : '#1b5e20'} />}
      {lit && <rect x={w * 0.37} y={-h * 0.42} width={w * 0.07} height={8} fill="#4fc3f7" />}
      {it.label ? <text x={-w * 0.25} y={-h * 0.28} textAnchor="middle" fontFamily="Patrick Hand, sans-serif" fontSize={h * 0.16} fontWeight={700} fill="#1565c0">{str(it.label, '')}</text> : null}
    </g>
  );
};

// ---------------- toca na encosta, com neve; (0,0) = chão ao centro. w, h, snow (bool) ----------------
export const Den: PropFC = ({it, k}) => {
  const w = num(it.w, 700), h = num(it.h, 360);
  const snow = it.snow !== false;
  return (
    <g>
      <RPath d={`M ${-w / 2} 0 Q ${-w * 0.35} ${-h * 1.05} 0 ${-h} Q ${w * 0.38} ${-h * 1.02} ${w / 2} 0 Z`} o={SOLID('#8d6e63', {strokeWidth: 5})} k={k} />
      {snow && <RPath d={`M ${-w * 0.47} ${-h * 0.25} Q ${-w * 0.33} ${-h * 1.08} 0 ${-h * 1.02} Q ${w * 0.36} ${-h * 1.05} ${w * 0.47} ${-h * 0.25} Q ${w * 0.3} ${-h * 0.62} 0 ${-h * 0.7} Q ${-w * 0.3} ${-h * 0.62} ${-w * 0.47} ${-h * 0.25} Z`} o={SOLID('#ffffff', {strokeWidth: 4})} k={k + 1} />}
      <RPath d={`M ${-w * 0.2} 0 Q ${-w * 0.2} ${-h * 0.52} 0 ${-h * 0.52} Q ${w * 0.2} ${-h * 0.52} ${w * 0.2} 0 Z`} o={SOLID('#2e221c', {strokeWidth: 5})} k={k + 2} />
    </g>
  );
};

// ---------------- rato de laboratório; (0,0) = chão. size, dir, sleep (bool: enrolado de olhos fechados), color ----------------
export const Mouse: PropFC = ({it, t, k}) => {
  const s = num(it.size, 1);
  const dir = num(it.dir, 1);
  const col = str(it.color, '#e0e0e0');
  const sleep = !!it.sleep;
  const sniff = sleep ? 0 : Math.sin(t * 9) * 2;
  return (
    <g transform={`scale(${s * dir} ${s})`}>
      <path d="M -70 -20 q -60 10 -90 -20 q -20 -25 10 -30" fill="none" stroke="#f48fb1" strokeWidth={5} strokeLinecap="round" />
      <REllipse cx={-10} cy={-42} w={sleep ? 120 : 140} h={sleep ? 84 : 76} o={SOLID(col, {strokeWidth: 5})} k={k} />
      <RCircle cx={sleep ? 30 : 52} cy={-55 + sniff * 0.3} d={34} o={SOLID(col, {strokeWidth: 4})} k={k + 1} />
      <circle cx={sleep ? 30 : 52} cy={-55 + sniff * 0.3} r={9} fill="#f8bbd0" />
      <REllipse cx={sleep ? 46 : 70} cy={-34} w={50} h={36} o={SOLID(col, {strokeWidth: 4})} k={k + 2} />
      <circle cx={sleep ? 70 : 94 + sniff} cy={-34} r={6} fill="#f06292" />
      {sleep ? <path d="M 40 -42 q 6 5 12 0" fill="none" stroke={INK} strokeWidth={3} /> : <circle cx={72} cy={-42} r={5} fill={INK} />}
    </g>
  );
};
