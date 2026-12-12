// Adereços para cenas na Lua: crateras no chão, cúpula de base lunar, pó a flutuar.
import React from 'react';
import {INK, REllipse, RPath, RLine} from './rough';
import type {Item} from './types';

type PropFC = React.FC<{it: Item; t: number; lt: number; k: number; accent: string; dark?: boolean}>;
const num = (v: unknown, d: number) => (typeof v === 'number' ? v : d);
const str = (v: unknown, d: string) => (typeof v === 'string' ? v : d);
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));

// cratera vista de lado, assente no chão (origem: centro, à altura do chão)
export const Crater: PropFC = ({it, k}) => {
  const w = num(it.w, 260);
  const h = w * 0.22;
  const ice = Boolean(it.ice);
  return (
    <g>
      <REllipse cx={0} cy={0} w={w} h={h} o={{fill: '#7d7d86', fillStyle: 'solid', strokeWidth: 4}} k={k} />
      <REllipse cx={0} cy={h * 0.12} w={w * 0.74} h={h * 0.6} o={{fill: ice ? '#d8f1ff' : '#5f5f69', fillStyle: 'solid', strokeWidth: 3}} k={k + 1} />
      {ice ? <path d={`M ${-w * 0.12} ${h * 0.05} l ${w * 0.05} ${-h * 0.12} l ${w * 0.05} ${h * 0.12}`} stroke="#ffffff" strokeWidth={4} fill="none" /> : null}
    </g>
  );
};

// cúpula de base lunar (origem: base ao centro)
export const Dome: PropFC = ({it, t, k}) => {
  const w = num(it.w, 420);
  const r = w / 2;
  const lit = it.lit !== false;
  const blink = Math.sin(t * 3) > 0;
  return (
    <g>
      <RPath d={`M ${-r} 0 A ${r} ${r * 0.8} 0 0 1 ${r} 0 Z`} o={{fill: str(it.color, '#e3eef7'), fillStyle: 'solid', strokeWidth: 6}} k={k} />
      {[-0.5, 0, 0.5].map((f, i) => (
        <RLine key={i} x1={f * r} y1={-Math.sqrt(1 - f * f) * r * 0.8} x2={f * r * 1.02} y2={0} o={{strokeWidth: 3, stroke: '#90a4ae'}} k={k + 2 + i} />
      ))}
      <path d={`M ${-r * 0.16} 0 L ${-r * 0.16} ${-r * 0.32} A ${r * 0.16} ${r * 0.16} 0 0 1 ${r * 0.16} ${-r * 0.32} L ${r * 0.16} 0 Z`} fill={lit ? '#ffe082' : '#90a4ae'} stroke={INK} strokeWidth={4} />
      <line x1={r * 0.45} y1={-r * 0.62} x2={r * 0.55} y2={-r * 1.0} stroke={INK} strokeWidth={4} />
      <circle cx={r * 0.55} cy={-r * 1.0} r={8} fill={blink ? '#ef5350' : '#7f1d1d'} stroke={INK} strokeWidth={2} />
    </g>
  );
};

// pó a pairar à volta de um ponto
export const Dust: PropFC = ({it, t, lt}) => {
  const n = num(it.n, 18);
  const w = num(it.w, 260);
  const grow = clamp(lt / 0.6);
  return (
    <g opacity={0.85 * grow}>
      {Array.from({length: n}).map((_, i) => {
        const a = i * 2.39996;
        const rr = ((i * 37) % 100) / 100;
        const x = Math.cos(a + t * 0.3) * w * 0.5 * rr;
        const y = Math.sin(a * 1.3 + t * 0.4) * w * 0.25 * rr - w * 0.15;
        return <circle key={i} cx={x} cy={y} r={3 + (i % 4)} fill={str(it.color, '#9e9e9e')} />;
      })}
    </g>
  );
};
