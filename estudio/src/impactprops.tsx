// Adereços para o impacto de um asteroide: asteroide (com rasto de fogo na entrada),
// telescópio, megatsunami, ondas de choque, árvores derrubadas e bola de fogo.
import React from 'react';
import {INK, RCircle, RPath, RRect} from './rough';
import type {Item} from './types';

type PropFC = React.FC<{it: Item; t: number; lt: number; k: number; accent: string; dark?: boolean}>;
const num = (v: unknown, d: number) => (typeof v === 'number' ? v : d);
const str = (v: unknown, d: string) => (typeof v === 'string' ? v : d);
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const SOLID = (fill: string, extra: object = {}) => ({fill, fillStyle: 'solid' as const, ...extra});

// asteroide (origem: centro). r = raio; entry = rasto de fogo (ângulo de onde vem, em graus; 0 = da direita)
export const Asteroid: PropFC = ({it, t, k}) => {
  const r = num(it.r, 120);
  const spin = (t * num(it.spin, 12)) % 360;
  const pts: string[] = [];
  const n = 18;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const w = 1 + 0.13 * Math.sin(a * 3 + 1) + 0.08 * Math.sin(a * 5 + 2);
    pts.push(`${Math.cos(a) * r * w * 1.12},${Math.sin(a) * r * w * 0.92}`);
  }
  const entry = it.entry !== undefined ? num(it.entry, 30) : null;
  const fl = 1 + Math.sin(t * 16) * 0.06;
  return (
    <g>
      {entry !== null && (
        <g transform={`rotate(${-entry}) scale(${fl} 1)`}>
          <path d={`M 0 ${-r * 1.15} Q ${r * 4} ${-r * 0.9} ${r * 7} 0 Q ${r * 4} ${r * 0.9} 0 ${r * 1.15} Z`} fill="#ff6d00" opacity={0.85} />
          <path d={`M 0 ${-r * 0.8} Q ${r * 3} ${-r * 0.55} ${r * 4.8} 0 Q ${r * 3} ${r * 0.55} 0 ${r * 0.8} Z`} fill="#ffd54f" opacity={0.95} />
          <circle cx={0} cy={0} r={r * 1.35} fill="#ffab40" opacity={0.45} />
        </g>
      )}
      <g transform={`rotate(${spin})`}>
        <polygon points={pts.join(' ')} fill={str(it.color, '#8d8478')} stroke={INK} strokeWidth={Math.max(4, r * 0.05)} />
        {[[-0.35, -0.2, 0.22], [0.3, 0.25, 0.18], [0.25, -0.35, 0.12], [-0.2, 0.4, 0.1]].map(([x, y, cr], i) => (
          <circle key={i} cx={x * r} cy={y * r} r={cr * r} fill="#6d655b" stroke={INK} strokeWidth={Math.max(2, r * 0.025)} />
        ))}
      </g>
    </g>
  );
};

// telescópio num tripé (origem: base). angle = inclinação do tubo
export const Telescope: PropFC = ({it, k}) => {
  const ang = num(it.angle, -35);
  return (
    <g>
      <line x1={0} y1={-170} x2={-90} y2={0} stroke={INK} strokeWidth={8} />
      <line x1={0} y1={-170} x2={90} y2={0} stroke={INK} strokeWidth={8} />
      <line x1={0} y1={-170} x2={0} y2={0} stroke={INK} strokeWidth={8} />
      <g transform={`translate(0 -180) rotate(${ang})`}>
        <RRect x={-120} y={-34} w={300} h={68} o={SOLID(str(it.color, '#eceff1'), {strokeWidth: 5})} k={k} />
        <rect x={170} y={-44} width={40} height={88} rx={8} fill="#90a4ae" stroke={INK} strokeWidth={4} />
        <rect x={-150} y={-16} width={34} height={32} fill="#455a64" stroke={INK} strokeWidth={3} />
      </g>
    </g>
  );
};

// megatsunami: parede de água a crescer (origem: base, ao centro). h = altura final; grow = segundos
export const Tsunami: PropFC = ({it, lt, t, k}) => {
  const w = num(it.w, 1400);
  const h = num(it.h, 700) * clamp(lt / num(it.grow, 1.5));
  const curl = h * 0.35;
  const d = `M ${-w / 2} 0 L ${-w / 2} ${-h * 0.35} Q ${-w * 0.1} ${-h * 0.5} ${w * 0.18} ${-h} Q ${w * 0.32} ${-h - curl * 0.4} ${w * 0.36} ${-h + curl * 0.5} Q ${w * 0.3} ${-h + curl * 0.2} ${w * 0.27} ${-h * 0.8} Q ${w * 0.38} ${-h * 0.3} ${w / 2} 0 Z`;
  const foam: React.ReactNode[] = [];
  for (let i = 0; i < 6; i++) {
    const p = (t * 0.8 + i / 6) % 1;
    foam.push(<circle key={i} cx={w * 0.18 + p * w * 0.2} cy={-h - curl * 0.2 + Math.sin(p * 6) * 10} r={10 + (i % 3) * 5} fill="#ffffff" opacity={0.9 * (1 - p)} />);
  }
  return (
    <g>
      <RPath d={d} o={SOLID(str(it.color, '#1e88e5'), {strokeWidth: 5})} k={k} />
      <path d={`M ${-w * 0.3} ${-h * 0.42} Q ${w * 0.05} ${-h * 0.6} ${w * 0.16} ${-h * 0.92}`} fill="none" stroke="#bbdefb" strokeWidth={6} opacity={0.8} />
      {foam}
    </g>
  );
};

// ondas de choque: anéis a expandir (origem: centro). every = segundos entre anéis; max = raio máximo
export const Shock: PropFC = ({it, lt}) => {
  const every = num(it.every, 0.8);
  const max = num(it.max, 700);
  const col = str(it.color, '#ffffff');
  const rings: React.ReactNode[] = [];
  for (let i = 0; i < 4; i++) {
    const p = ((lt / every + i / 4) % 1);
    if (lt < (i / 4) * every) continue;
    rings.push(<ellipse key={i} cx={0} cy={0} rx={p * max} ry={p * max * num(it.flat, 1)} fill="none" stroke={col} strokeWidth={10 * (1 - p) + 2} opacity={1 - p} />);
  }
  return <g>{rings}</g>;
};

// árvores derrubadas, todas a apontar para fora do centro (origem: centro da explosão, no chão)
export const Fallen: PropFC = ({it, k}) => {
  const w = num(it.w, 1400);
  const n = num(it.n, 12);
  const trees: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + (i + 0.5) * (w / n);
    if (Math.abs(x) < 60) continue;
    const dir = x < 0 ? -1 : 1;
    trees.push(
      <g key={i} transform={`translate(${x} ${-8 - (i % 3) * 10}) rotate(${dir * 80})`}>
        <line x1={0} y1={0} x2={0} y2={-210} stroke={INK} strokeWidth={20} strokeLinecap="round" />
        <line x1={0} y1={0} x2={0} y2={-210} stroke="#8d6e63" strokeWidth={13} strokeLinecap="round" />
        <line x1={0} y1={-70} x2={-40} y2={-120} stroke="#6d4c41" strokeWidth={8} strokeLinecap="round" />
        <line x1={0} y1={-120} x2={36} y2={-168} stroke="#6d4c41" strokeWidth={8} strokeLinecap="round" />
      </g>,
    );
  }
  return <g>{trees}<RCircle cx={0} cy={-6} d={30} o={SOLID('#5d4037', {strokeWidth: 3})} k={k} /></g>;
};

// bola de fogo da explosão (origem: centro). r = raio final; grow = segundos
export const Fireball: PropFC = ({it, lt, t}) => {
  const r = num(it.r, 400) * clamp(lt / num(it.grow, 0.8)) ** 0.6;
  const fl = 1 + Math.sin(t * 13) * 0.04;
  return (
    <g transform={`scale(${fl})`}>
      <circle cx={0} cy={0} r={r * 1.25} fill="#ff6d00" opacity={0.5} />
      <circle cx={0} cy={0} r={r} fill="#ff9100" opacity={0.85} />
      <circle cx={0} cy={0} r={r * 0.7} fill="#ffd54f" />
      <circle cx={0} cy={0} r={r * 0.4} fill="#fffde7" />
    </g>
  );
};
