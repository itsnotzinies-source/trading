// Adereços de grutas: estalactites e estalagmites, morcego, proteu (salamandra das grutas), corda de descida
// e barraca com luz.
import React from 'react';
import {INK, REllipse, RPath} from './rough';
import type {Item} from './types';

type PropFC = React.FC<{it: Item; t: number; lt: number; k: number; accent: string; dark?: boolean}>;
const num = (v: unknown, d: number) => (typeof v === 'number' ? v : d);
const str = (v: unknown, d: string) => (typeof v === 'string' ? v : d);
const SOLID = (fill: string, extra: object = {}) => ({fill, fillStyle: 'solid' as const, ...extra});
const rnd = (i: number, seed: number) => {
  const x = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------------- teto com estalactites (e chão com estalagmites); (0,0) = canto superior esquerdo ----------------
// w largura, n número, len comprimento médio, floor: y do chão (desenha estalagmites), color
export const Stalactites: PropFC = ({it, t, k}) => {
  const w = num(it.w, 1920);
  const n = num(it.n, 9);
  const len = num(it.len, 170);
  const floor = typeof it.floor === 'number' ? (it.floor as number) : null;
  const col = str(it.color, '#8d7b68');
  const drip = it.drip !== false;
  return (
    <g>
      <RPath d={`M -20 -20 L ${w + 20} -20 L ${w + 20} 50 Q ${w * 0.75} 90 ${w / 2} 60 Q ${w * 0.25} 95 -20 55 Z`} o={SOLID('#5d4e40', {strokeWidth: 4})} k={k} />
      {Array.from({length: n}).map((_, i) => {
        const x = (i + 0.5) * (w / n) + (rnd(i, 3) - 0.5) * 60;
        const l = len * (0.5 + rnd(i, 5));
        const bw = 26 + rnd(i, 7) * 30;
        const dy = ((t * 260 + rnd(i, 9) * 900) % 900);
        return (
          <g key={i}>
            <RPath d={`M ${x - bw} 50 Q ${x - bw * 0.3} ${50 + l * 0.6} ${x} ${50 + l} Q ${x + bw * 0.3} ${50 + l * 0.6} ${x + bw} 50 Z`} o={SOLID(col, {strokeWidth: 3.5})} k={k + 1 + i} />
            {drip && i % 3 === 0 && dy < (floor ?? 900) - 60 - l && <ellipse cx={x} cy={60 + l + dy} rx={5} ry={8} fill="#b3e5fc" stroke={INK} strokeWidth={1.5} />}
          </g>
        );
      })}
      {floor !== null && Array.from({length: Math.max(3, Math.round(n * 0.6))}).map((_, i) => {
        const x = (i + 0.7) * (w / Math.max(3, Math.round(n * 0.6))) + (rnd(i, 11) - 0.5) * 80;
        const l = len * (0.4 + rnd(i, 13) * 0.8);
        const bw = 34 + rnd(i, 15) * 30;
        return <RPath key={`m${i}`} d={`M ${x - bw} ${floor} Q ${x - bw * 0.3} ${floor - l * 0.6} ${x} ${floor - l} Q ${x + bw * 0.3} ${floor - l * 0.6} ${x + bw} ${floor} Z`} o={SOLID(col, {strokeWidth: 3.5})} k={k + 40 + i} />;
      })}
    </g>
  );
};

// ---------------- morcego; (0,0) = centro. size, hang (pendurado de cabeça para baixo), fly ----------------
export const Bat: PropFC = ({it, t, k}) => {
  const s = num(it.size, 1);
  const hang = !!it.hang;
  const f = hang ? 0.15 : Math.sin(t * 14 + k);
  const wing = (side: number) => `M 0 0 Q ${side * 50} ${-30 - f * 30} ${side * 95} ${-10 - f * 40} Q ${side * 80} ${8} ${side * 70} ${12} Q ${side * 55} ${4} ${side * 45} ${16} Q ${side * 30} ${6} 0 12 Z`;
  return (
    <g transform={`scale(${s}) ${hang ? 'rotate(180)' : ''}`}>
      {hang ? (
        <g>
          <path d="M -26 -6 Q -40 30 -10 44 L 10 44 Q 40 30 26 -6 Z" fill="#37474f" stroke={INK} strokeWidth={3} />
          <path d="M -6 -10 l -4 -14 M 6 -10 l 4 -14" stroke={INK} strokeWidth={3} />
        </g>
      ) : (
        <g>
          <path d={wing(-1)} fill="#37474f" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <path d={wing(1)} fill="#37474f" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        </g>
      )}
      <ellipse cx={0} cy={8} rx={16} ry={20} fill="#455a64" stroke={INK} strokeWidth={3} />
      <path d="M -12 -6 l -6 -16 l 12 8 M 12 -6 l 6 -16 l -12 8" fill="#455a64" stroke={INK} strokeWidth={2.5} />
      <circle cx={-6} cy={2} r={3} fill="#ffeb3b" />
      <circle cx={6} cy={2} r={3} fill="#ffeb3b" />
    </g>
  );
};

// ---------------- proteu (salamandra cega das grutas); (0,0) = centro. len, swim ----------------
export const Olm: PropFC = ({it, t, k}) => {
  const len = num(it.len, 360);
  const n = 16;
  const pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    pts.push([-len / 2 + u * len, Math.sin(u * Math.PI * 2 - t * (it.swim ? 4 : 1)) * 14 * (1 - u * 0.6)]);
  }
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const [hx, hy] = pts[n];
  return (
    <g>
      <path d={d} stroke={INK} strokeWidth={len * 0.1 + 7} fill="none" strokeLinecap="round" />
      <path d={d} stroke="#f8d7d0" strokeWidth={len * 0.1} fill="none" strokeLinecap="round" />
      {[0.3, 0.7].map((u, i) => {
        const [x, y] = pts[Math.round(u * n)];
        return <path key={i} d={`M ${x} ${y + len * 0.04} l -8 22 M ${x} ${y + len * 0.04} l 8 22`} stroke={INK} strokeWidth={3} />;
      })}
      <REllipse cx={hx + len * 0.06} cy={hy} w={len * 0.2} h={len * 0.13} o={SOLID('#f8d7d0', {strokeWidth: 3.5})} k={k} />
      {[-1, 0, 1].map((j) => <path key={j} d={`M ${hx - len * 0.02} ${hy + j * 8} q -10 ${j * 14 - 4} -22 ${j * 18}`} stroke="#ef9a9a" strokeWidth={5} fill="none" strokeLinecap="round" />)}
    </g>
  );
};

// ---------------- corda de descida; (0,0) = ponto de amarração em cima. len, sway ----------------
export const Rope: PropFC = ({it, t}) => {
  const len = num(it.len, 600);
  const sw = Math.sin(t * 1.2) * num(it.sway, 10);
  return (
    <g>
      <path d={`M 0 0 Q ${sw} ${len * 0.5} ${sw * 1.6} ${len}`} stroke="#ffb300" strokeWidth={7} fill="none" strokeLinecap="round" />
      <path d={`M 0 0 Q ${sw} ${len * 0.5} ${sw * 1.6} ${len}`} stroke={INK} strokeWidth={2} fill="none" strokeDasharray="6 14" />
      <circle cx={0} cy={0} r={10} fill="#9e9e9e" stroke={INK} strokeWidth={3} />
    </g>
  );
};
