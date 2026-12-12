// Adereços do episódio do fato espacial: régua de altitude com marcas, cabo de segurança (tether) e detritos em órbita.
import React from 'react';
import {INK, RLine} from './rough';
import type {Item} from './types';

type PropFC = React.FC<{it: Item; t: number; lt: number; k: number; accent: string; dark?: boolean}>;
const num = (v: unknown, d: number) => (typeof v === 'number' ? v : d);
const str = (v: unknown, d: string) => (typeof v === 'string' ? v : d);
const clamp = (x: number) => Math.max(0, Math.min(1, x));

const rand = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let x = a;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
};

// ---------------- régua de altitude; (0,0) = chão, à esquerda; marks: [[texto, km, cor], ...]; step: s entre marcas ----------------
export const AltChart: PropFC = ({it, lt, k}) => {
  const h = num(it.h, 800);
  const w = num(it.w, 1200);
  const max = num(it.max, 120);
  const step = num(it.step, 1.2);
  const marks = (it.marks as [string, number, string][]) ?? [];
  const g = clamp(lt / 0.6);
  return (
    <g>
      <RLine x1={0} y1={0} x2={0} y2={-h * g} o={{strokeWidth: 7}} k={k} />
      {Array.from({length: 7}).map((_, i) => {
        const y = (-h * i) / 6;
        return g * h >= -y ? <line key={i} x1={-16} y1={y} x2={16} y2={y} stroke={INK} strokeWidth={4} /> : null;
      })}
      {marks.map(([label, km, col], i) => {
        const p = clamp((lt - 0.4 - i * step) / 0.5);
        if (p <= 0) return null;
        const y = -h * Math.min(1, km / max);
        return (
          <g key={i} opacity={p}>
            <line x1={0} y1={y} x2={w * p} y2={y} stroke={col || '#ffffff'} strokeWidth={5} strokeDasharray="22 14" />
            <circle cx={0} cy={y} r={11} fill={col || '#ffffff'} stroke={INK} strokeWidth={3} />
            <text x={-30} y={y + 14} textAnchor="end" fontFamily="Luckiest Guy" fontSize={40} fill="#ffffff" stroke={INK} strokeWidth={7} paintOrder="stroke">
              {`${km} KM`}
            </text>
            <text x={w + 20} y={y + 14} textAnchor="start" fontFamily="Luckiest Guy" fontSize={44} fill={col || '#ffffff'} stroke={INK} strokeWidth={8} paintOrder="stroke">
              {label}
            </text>
          </g>
        );
      })}
    </g>
  );
};

// ---------------- cabo de segurança de (0,0) até (dx, dy), com folga a ondular ----------------
export const Tether: PropFC = ({it, t}) => {
  const dx = num(it.dx, 600);
  const dy = num(it.dy, 0);
  const sag = num(it.sag, 120) + Math.sin(t * 1.4) * 20;
  return (
    <g>
      <path d={`M 0 0 Q ${dx / 2} ${dy / 2 + sag} ${dx} ${dy}`} stroke={str(it.color, '#ffd54a')} strokeWidth={8} fill="none" strokeLinecap="round" />
      <path d={`M 0 0 Q ${dx / 2} ${dy / 2 + sag} ${dx} ${dy}`} stroke={INK} strokeWidth={2} fill="none" strokeDasharray="10 16" opacity={0.6} />
    </g>
  );
};

// ---------------- detritos rápidos: riscos que atravessam o ecrã; (0,0) = centro ----------------
export const Debris: PropFC = ({it, lt}) => {
  const n = num(it.n, 10);
  const w = num(it.w, 2200);
  const h = num(it.h, 900);
  const speed = num(it.speed, 2400);
  const r = rand(num(it.seed, 5));
  const pts = Array.from({length: n}).map(() => [r(), r() * 2 - 1, 0.4 + r() * 0.8] as const);
  return (
    <g>
      {pts.map(([ph, v, sz], i) => {
        const x = ((ph * w + lt * speed * (0.7 + sz * 0.5)) % (w + 400)) - w / 2 - 200;
        const y = v * h * 0.5;
        return (
          <g key={i}>
            <line x1={x - 160 * sz} y1={y + 20 * sz} x2={x} y2={y} stroke="#ffcc80" strokeWidth={5 * sz} strokeLinecap="round" opacity={0.7} />
            <circle cx={x} cy={y} r={7 * sz} fill="#bdbdbd" stroke={INK} strokeWidth={2} />
          </g>
        );
      })}
    </g>
  );
};
