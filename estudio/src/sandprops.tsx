// Adereços de "afundar": poço de areia movediça (também pântano, lama e alcatrão), dolina (buraco que se abre no chão),
// mamute e claquete de cinema.
import React from 'react';
import {INK, RCircle, REllipse, RLine, RPath, RRect} from './rough';
import type {Item} from './types';

type PropFC = React.FC<{it: Item; t: number; lt: number; k: number; accent: string; dark?: boolean}>;
const num = (v: unknown, d: number) => (typeof v === 'number' ? v : d);
const str = (v: unknown, d: string) => (typeof v === 'string' ? v : d);
const SOLID = (fill: string, extra: object = {}) => ({fill, fillStyle: 'solid' as const, ...extra});
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);

const POOL: Record<string, {fill: string; top: string}> = {
  sand: {fill: '#d4b483', top: '#e6cfa3'},
  bog: {fill: '#4e5b31', top: '#6b7a45'},
  mud: {fill: '#6d4c41', top: '#8d6e63'},
  tar: {fill: '#212121', top: '#3a3a3a'},
  snow: {fill: '#f5f9fc', top: '#ffffff'},
};

// ---------------- poço (areia movediça / pântano / lama / alcatrão); (0,0) = superfície ao centro.
// kind: sand | bog | mud | tar; w; front (bool). Usa-se duas vezes: front=false ANTES do boneco (superfície e ondulações)
// e front=true DEPOIS do boneco (tapa a parte do corpo que está "dentro"). ----------------
export const QuickSand: PropFC = ({it, t, lt, k}) => {
  const w = num(it.w, 700);
  const kind = str(it.kind, 'sand');
  const c = POOL[kind] ?? POOL.sand;
  const ry = 34;
  if (it.front) {
    const pts: string[] = [];
    for (let x = -w / 2; x <= w / 2; x += 20) {
      const e = 1 - Math.pow((2 * x) / w, 2);
      pts.push(`${x} ${Math.sqrt(Math.max(e, 0)) * ry * 0.35 + Math.sin(x / 50 + t * 1.5) * 2}`);
    }
    return (
      <g>
        <path d={`M ${pts.join(' L ')} L ${w / 2} 260 L ${-w / 2} 260 Z`} fill={c.fill} />
        <path d={`M ${pts.join(' L ')}`} fill="none" stroke={INK} strokeWidth={4} opacity={0.5} />
        {kind === 'sand' && [-0.3, 0.1, 0.35].map((f, i) => <circle key={i} cx={f * w} cy={60 + i * 30} r={4} fill="#b08d57" />)}
      </g>
    );
  }
  const rings: React.ReactNode[] = [];
  if (it.ripples !== false && kind !== 'tar')
    for (let i = 0; i < 3; i++) {
      const p = ((lt * 0.5 + i / 3) % 1);
      rings.push(<ellipse key={i} cx={0} cy={0} rx={60 + p * w * 0.4} ry={(60 + p * w * 0.4) * 0.18} fill="none" stroke="#ffffff" strokeWidth={3} opacity={0.5 * (1 - p)} />);
    }
  const bubbles: React.ReactNode[] = [];
  if (kind === 'tar' || kind === 'mud')
    for (let i = 0; i < 5; i++) {
      const ph = (t * 0.6 + i * 0.37) % 1;
      const bx = ((i * 0.23 + 0.1) % 1 - 0.5) * w * 0.8;
      bubbles.push(<circle key={i} cx={bx} cy={-4 - ph * 10} r={6 + ph * 18} fill={c.top} stroke={INK} strokeWidth={3} opacity={ph < 0.9 ? 1 : 0} />);
    }
  const reeds: React.ReactNode[] = [];
  if (kind === 'bog')
    [-0.48, -0.42, 0.44, 0.5].forEach((f, i) => {
      const x = f * w;
      const sway = Math.sin(t * 1.4 + i) * 6;
      reeds.push(
        <g key={i}>
          <path d={`M ${x} 6 Q ${x + 4} -80 ${x + sway} -170`} fill="none" stroke="#33691e" strokeWidth={6} />
          <RRect x={x + sway - 8} y={-200} w={16} h={44} o={SOLID('#6d4c41', {strokeWidth: 3})} k={k + 10 + i} />
        </g>,
      );
    });
  return (
    <g>
      {reeds}
      <REllipse cx={0} cy={0} w={w} h={ry * 2} o={SOLID(c.top, {strokeWidth: 4.5})} k={k} />
      {kind === 'tar' && <ellipse cx={-w * 0.15} cy={-8} rx={w * 0.18} ry={6} fill="#757575" opacity={0.6} />}
      {rings}
      {bubbles}
    </g>
  );
};

// ---------------- dolina (buraco que se abre no chão); (0,0) = chão ao centro. w, grow (seg.), depth (px do poço visível) ----------------
export const Sinkhole: PropFC = ({it, t, lt, k}) => {
  const w0 = num(it.w, 620);
  const grow = num(it.grow, 1.4);
  const p = grow > 0 ? easeOut(lt / grow) : 1;
  const w = w0 * Math.max(p, 0.02);
  const h = w * 0.28;
  const depth = num(it.depth, 160);
  const rim: string[] = [];
  for (let i = 0; i <= 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const j = 1 + Math.sin(i * 2.7) * 0.05;
    rim.push(`${Math.cos(a) * (w / 2) * j} ${Math.sin(a) * (h / 2) * j}`);
  }
  const bits: React.ReactNode[] = [];
  if (p < 1 || lt < grow + 1.5)
    for (let i = 0; i < 6; i++) {
      const ph = (lt * 0.9 + i / 6) % 1;
      bits.push(<rect key={i} x={((i * 0.37) % 1 - 0.5) * w * 0.7} y={-h * 0.2 + ph * depth} width={14} height={12} fill="#8d6e63" stroke={INK} strokeWidth={2} opacity={1 - ph} />);
    }
  return (
    <g>
      <path d={`M ${rim.join(' L ')} Z`} fill="#3e2723" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M ${-w / 2 * 0.92} 0 Q 0 ${h * 0.9} ${w / 2 * 0.92} 0 L ${w / 2 * 0.9} ${-h * 0.05} Q 0 ${-h * 0.45} ${-w / 2 * 0.9} ${-h * 0.05} Z`} fill="#1b0f0b" opacity={0.85} />
      <path d={`M ${-w / 2} 0 Q ${-w / 2 + 10} ${h * 0.3} ${-w * 0.42} ${h * 0.45}`} fill="none" stroke="#6d4c41" strokeWidth={6} />
      <path d={`M ${w / 2} 0 Q ${w / 2 - 10} ${h * 0.3} ${w * 0.42} ${h * 0.45}`} fill="none" stroke="#6d4c41" strokeWidth={6} />
      {[-0.7, -0.2, 0.3, 0.75].map((f, i) => (
        <RLine key={i} x1={f * w * 0.5} y1={(i % 2 ? 1 : -1) * h * 0.45} x2={f * w * 0.75} y2={(i % 2 ? 1 : -1) * h * 0.8} o={{strokeWidth: 3.5}} k={k + i} />
      ))}
      {bits}
    </g>
  );
};

// ---------------- mamute; (0,0) = patas no chão ao centro, virado para a direita. size, dir, color ----------------
export const Mammoth: PropFC = ({it, t, k}) => {
  const s = num(it.size, 1);
  const dir = num(it.dir, 1) < 0 ? -1 : 1;
  const col = str(it.color, '#8d5a3b');
  const trunk = Math.sin(t * 1.5) * 8;
  return (
    <g transform={`scale(${s * dir} ${s})`}>
      {[-150, -80, 70, 140].map((x, i) => (
        <RRect key={i} x={x - 30} y={-170} w={62} h={170} o={SOLID(col, {strokeWidth: 5})} k={k + i} />
      ))}
      <RPath d="M -220 -150 Q -240 -330 -60 -360 Q 90 -390 170 -320 Q 230 -270 210 -170 Q 120 -130 0 -140 Q -150 -130 -220 -150 Z" o={SOLID(col, {strokeWidth: 6})} k={k + 5} />
      <RPath d="M 140 -330 Q 200 -420 270 -360 Q 310 -320 300 -250 Q 290 -200 250 -180 L 200 -200 Q 170 -260 140 -330 Z" o={SOLID(col, {strokeWidth: 5.5})} k={k + 6} />
      <path d={`M 290 -240 Q 330 -170 ${310 + trunk} -90 Q ${300 + trunk} -60 ${280 + trunk} -70`} fill="none" stroke={INK} strokeWidth={42} strokeLinecap="round" />
      <path d={`M 290 -240 Q 330 -170 ${310 + trunk} -90 Q ${300 + trunk} -60 ${280 + trunk} -70`} fill="none" stroke={col} strokeWidth={32} strokeLinecap="round" />
      <path d="M 275 -215 Q 380 -170 360 -80 Q 350 -60 335 -70" fill="none" stroke={INK} strokeWidth={22} strokeLinecap="round" />
      <path d="M 275 -215 Q 380 -170 360 -80 Q 350 -60 335 -70" fill="none" stroke="#fffde7" strokeWidth={14} strokeLinecap="round" />
      <circle cx={255} cy={-300} r={8} fill={INK} />
      <RPath d="M 190 -320 Q 165 -290 185 -255 Q 210 -270 205 -310 Z" o={SOLID('#6d4c41', {strokeWidth: 4})} k={k + 7} />
      {[-180, -130, -80, -30, 20, 70, 120].map((x, i) => (
        <path key={i} d={`M ${x} -150 q ${-6 + (i % 2) * 12} 30 ${-2} 52`} fill="none" stroke="#5d3a24" strokeWidth={4} strokeLinecap="round" />
      ))}
      <path d="M -220 -160 q -30 40 -16 90" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    </g>
  );
};

// ---------------- claquete de cinema; (0,0) = centro. size, text, clap (seg. até bater) ----------------
export const Clapper: PropFC = ({it, lt, k}) => {
  const s = num(it.size, 1);
  const clapAt = num(it.clap, 0.5);
  const open = lt < clapAt ? 28 : Math.max(0, 28 - (lt - clapAt) * 300);
  const text = str(it.text, 'TAKE 1');
  const stripes = (y: number) =>
    [0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${-150 + i * 64} ${y} l 32 0 l -20 40 l -32 0 Z`} fill="#ffffff" />);
  return (
    <g transform={`scale(${s})`}>
      <RRect x={-160} y={-40} w={320} h={220} o={SOLID('#263238', {strokeWidth: 5})} k={k} />
      <text x={0} y={90} fontFamily="Kalam" fontWeight={700} fontSize={44} textAnchor="middle" fill="#ffffff">{text}</text>
      <g transform={`rotate(${-open} -160 -40)`}>
        <RRect x={-160} y={-84} w={320} h={44} o={SOLID('#263238', {strokeWidth: 5})} k={k + 1} />
        {stripes(-82)}
      </g>
      <RCircle cx={-150} cy={-40} d={18} o={SOLID('#90a4ae', {strokeWidth: 3})} k={k + 2} />
    </g>
  );
};

// ---------------- rover de Marte (6 rodas, mastro com câmara, painel solar); (0,0) = chão ao centro.
// size, dir, sink (px que as rodas estão enterradas), spin (rodas a girar, bool) ----------------
export const Rover: PropFC = ({it, t, k}) => {
  const s = num(it.size, 1);
  const dir = num(it.dir, 1) < 0 ? -1 : 1;
  const sink = num(it.sink, 0);
  const spin = it.spin ? t * 400 : 0;
  const wheel = (x: number, i: number) => (
    <g key={i} transform={`translate(${x} ${-38 + sink})`}>
      <RCircle cx={0} cy={0} d={76} o={SOLID('#455a64', {strokeWidth: 5})} k={k + i} />
      <g transform={`rotate(${spin})`}>
        {[0, 60, 120].map((a) => (
          <line key={a} x1={0} y1={0} x2={30 * Math.cos((a * Math.PI) / 180)} y2={30 * Math.sin((a * Math.PI) / 180)} stroke="#b0bec5" strokeWidth={5} />
        ))}
      </g>
      <circle cx={0} cy={0} r={8} fill="#b0bec5" />
    </g>
  );
  return (
    <g transform={`scale(${s * dir} ${s})`}>
      <path d={`M -150 ${-38 + sink} L -60 ${-110 + sink} L 0 ${-38 + sink} M -60 ${-110 + sink} L 60 ${-110 + sink} L 150 ${-38 + sink}`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
      {[-150, 0, 150].map((x, i) => wheel(x, i))}
      <RRect x={-130} y={-190 + sink} w={260} h={80} o={SOLID('#eceff1', {strokeWidth: 5})} k={k + 4} />
      <RRect x={-190} y={-210 + sink} w={300} h={22} o={SOLID('#3949ab', {strokeWidth: 4})} k={k + 5} />
      {[-150, -90, -30, 30, 90].map((x) => (
        <line key={x} x1={x} y1={-209 + sink} x2={x} y2={-189 + sink} stroke="#c5cae9" strokeWidth={3} />
      ))}
      <path d={`M 90 ${-190 + sink} L 90 ${-300 + sink}`} stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <RRect x={60} y={-345 + sink} w={80} h={46} o={SOLID('#cfd8dc', {strokeWidth: 4.5})} k={k + 6} />
      <circle cx={122} cy={-322 + sink} r={11} fill={INK} />
      <circle cx={126} cy={-326 + sink} r={4} fill="#ffffff" />
      <path d={`M -100 ${-190 + sink} L -110 ${-270 + sink}`} stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <circle cx={-110} cy={-276 + sink} r={8} fill="#ffd54a" stroke={INK} strokeWidth={3} />
    </g>
  );
};
