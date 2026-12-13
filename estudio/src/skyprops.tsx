// Adereços de quedas e céu: paraquedas, rede de aterragem, pinheiro com neve e telhado de vidro a partir-se.
import React from 'react';
import {INK, RPath} from './rough';
import type {Item} from './types';

type PropFC = React.FC<{it: Item; t: number; lt: number; k: number; accent: string; dark?: boolean}>;
const num = (v: unknown, d: number) => (typeof v === 'number' ? v : d);
const str = (v: unknown, d: string) => (typeof v === 'string' ? v : d);
const SOLID = (fill: string, extra: object = {}) => ({fill, fillStyle: 'solid' as const, ...extra});

// ---------------- paraquedas; (0,0) = ponto do arnês (põe o boneco por baixo). w, color, open (0..1) ----------------
export const Parachute: PropFC = ({it, lt, t, k}) => {
  const w = num(it.w, 420);
  const col = str(it.color, '#ef5350');
  const open = it.open === undefined ? Math.min(1, lt / 0.8) : num(it.open, 1);
  const cw = w * (0.25 + 0.75 * open);
  const top = -300;
  const sway = Math.sin(t * 1.4) * 4;
  const cells = 5;
  return (
    <g transform={`rotate(${sway} 0 0)`}>
      {[-1, -0.5, 0.5, 1].map((u, i) => <line key={i} x1={0} y1={0} x2={u * cw / 2} y2={top + 40} stroke={INK} strokeWidth={2.5} />)}
      <RPath d={`M ${-cw / 2} ${top + 40} Q ${-cw / 2} ${top - 70 * open} 0 ${top - 80 * open} Q ${cw / 2} ${top - 70 * open} ${cw / 2} ${top + 40} Q ${cw / 4} ${top + 20} 0 ${top + 40} Q ${-cw / 4} ${top + 20} ${-cw / 2} ${top + 40} Z`} o={SOLID(col, {strokeWidth: 4.5})} k={k} />
      {Array.from({length: cells - 1}).map((_, i) => {
        const x = -cw / 2 + ((i + 1) / cells) * cw;
        return <path key={`c${i}`} d={`M ${x} ${top + 32} Q ${x * 0.9} ${top - 40 * open} ${x * 0.6} ${top - 70 * open}`} stroke="#ffffff" strokeWidth={4} fill="none" opacity={0.7} />;
      })}
    </g>
  );
};

// ---------------- rede de aterragem; (0,0) = centro da rede, à altura dos postes. w, sag ----------------
export const Net: PropFC = ({it, k}) => {
  const w = num(it.w, 700);
  const sag = num(it.sag, 60);
  const h = num(it.h, 200);
  const n = 10;
  const yAt = (x: number) => sag * (1 - Math.pow((2 * x) / w, 2));
  return (
    <g>
      {[-1, 1].map((s) => <RPath key={s} d={`M ${s * w / 2 - 8} -10 L ${s * w / 2 + 8} -10 L ${s * w / 2 + 8} ${h} L ${s * w / 2 - 8} ${h} Z`} o={SOLID('#9e9e9e', {strokeWidth: 3.5})} k={k + (s > 0 ? 1 : 0)} />)}
      {Array.from({length: n + 1}).map((_, i) => {
        const x = -w / 2 + (i / n) * w;
        return <line key={`v${i}`} x1={x} y1={yAt(x) - 6} x2={x} y2={yAt(x) + 26} stroke="#455a64" strokeWidth={2.5} />;
      })}
      {[0, 1, 2].map((r) => {
        let d = '';
        for (let i = 0; i <= 20; i++) {
          const x = -w / 2 + (i / 20) * w;
          d += `${i ? 'L' : 'M'} ${x.toFixed(0)} ${(yAt(x) + r * 14 - 6).toFixed(1)} `;
        }
        return <path key={`h${r}`} d={d} stroke={r === 0 ? INK : '#455a64'} strokeWidth={r === 0 ? 4 : 2.5} fill="none" />;
      })}
    </g>
  );
};

// ---------------- pinheiro (com neve opcional); (0,0) = base do tronco. h, snow, color ----------------
export const Pine: PropFC = ({it, k}) => {
  const h = num(it.h, 360);
  const col = str(it.color, '#2e7d32');
  const snow = !!it.snow;
  const tiers = 3;
  return (
    <g>
      <rect x={-14} y={-h * 0.18} width={28} height={h * 0.18} fill="#795548" stroke={INK} strokeWidth={3} />
      {Array.from({length: tiers}).map((_, i) => {
        const base = -h * 0.15 - i * h * 0.25;
        const bw = h * (0.42 - i * 0.1);
        const tip = base - h * 0.4;
        return (
          <g key={i}>
            <RPath d={`M ${-bw} ${base} L 0 ${tip} L ${bw} ${base} Z`} o={SOLID(col, {strokeWidth: 3.5})} k={k + i} />
            {snow && <path d={`M ${-bw * 0.45} ${tip + (base - tip) * 0.45} L 0 ${tip} L ${bw * 0.45} ${tip + (base - tip) * 0.45} Q 0 ${tip + (base - tip) * 0.6} ${-bw * 0.45} ${tip + (base - tip) * 0.45} Z`} fill="#ffffff" stroke={INK} strokeWidth={2} />}
          </g>
        );
      })}
    </g>
  );
};

// ---------------- telhado de vidro a estilhaçar; (0,0) = centro do telhado. w, broken (bool) ----------------
export const GlassRoof: PropFC = ({it, lt, k}) => {
  const w = num(it.w, 700);
  const broken = !!it.broken;
  const n = 7;
  return (
    <g>
      <RPath d={`M ${-w / 2} 60 L 0 -60 L ${w / 2} 60 Z`} o={SOLID('#b3e5fc', {strokeWidth: 4, fillStyle: 'solid'})} k={k} />
      {Array.from({length: n}).map((_, i) => {
        const x = -w / 2 + ((i + 1) / (n + 1)) * w;
        const y = x < 0 ? 60 - ((x + w / 2) / (w / 2)) * 120 : -60 + (x / (w / 2)) * 120;
        return <line key={i} x1={x} y1={y} x2={x} y2={60} stroke="#78909c" strokeWidth={3} />;
      })}
      {broken && (
        <g>
          <path d="M -70 -20 L -40 -48 L -12 -30 L 6 -58 L 34 -34 L 66 -40 L 52 -8 L 78 22 L 30 18 L 4 40 L -24 14 L -66 20 Z" fill="#37474f" stroke={INK} strokeWidth={3} />
          {[[-70, -20, -150, 10], [66, -40, 140, -10], [78, 22, 170, 50], [-66, 20, -170, 52], [6, -58, -10, -60]].map(([x1, y1, x2, y2], i) => (
            <line key={`c${i}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth={2} />
          ))}
        </g>
      )}
      {broken && Array.from({length: 12}).map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        const d = 30 + lt * 260;
        return <path key={`g${i}`} d={`M ${Math.cos(a) * d} ${Math.sin(a) * d * 0.6 + lt * lt * 300} l 16 -10 l 6 18 Z`} fill="#e1f5fe" stroke={INK} strokeWidth={2} opacity={Math.max(0, 1 - lt / 1.5)} />;
      })}
    </g>
  );
};

// ---------------- gato; (0,0) = pés (de pé) ou centro do corpo (spread = a cair de patas abertas). size, dir, color, spread ----------------
export const Cat: PropFC = ({it, t, k}) => {
  const s = num(it.size, 1);
  const dir = num(it.dir, 1) < 0 ? -1 : 1;
  const col = str(it.color, '#ffb74d');
  const spread = !!it.spread;
  const by = spread ? 0 : -70;
  const wag = Math.sin(t * 3) * 10;
  const legs: [number, number, number, number][] = spread
    ? [[50, by + 20, 120, by + 70], [30, by + 25, 70, by + 95], [-50, by + 20, -120, by + 70], [-30, by + 25, -70, by + 95]]
    : [[50, by + 25, 55, 0], [30, by + 28, 28, 0], [-45, by + 25, -50, 0], [-25, by + 28, -22, 0]];
  return (
    <g transform={`scale(${s * dir} ${s})`}>
      <path d={`M -75 ${by - 5} Q -130 ${by - 40} ${-115 + wag} ${by - 110}`} fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <path d={`M -75 ${by - 5} Q -130 ${by - 40} ${-115 + wag} ${by - 110}`} fill="none" stroke={col} strokeWidth={8} strokeLinecap="round" />
      {legs.map(([x1, y1, x2, y2], i) => (
        <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth={9} strokeLinecap="round" />
      ))}
      <RPath d={`M -85 ${by} A 85 40 0 1 0 85 ${by} A 85 40 0 1 0 -85 ${by} Z`} o={SOLID(col, {strokeWidth: 4.5})} k={k} />
      <RPath d={`M 64 ${by - 62} L 74 ${by - 104} L 92 ${by - 72} Z`} o={SOLID(col, {strokeWidth: 4})} k={k + 1} />
      <RPath d={`M 104 ${by - 72} L 124 ${by - 104} L 128 ${by - 60} Z`} o={SOLID(col, {strokeWidth: 4})} k={k + 2} />
      <RPath d={`M 58 ${by - 40} A 38 34 0 1 0 134 ${by - 40} A 38 34 0 1 0 58 ${by - 40} Z`} o={SOLID(col, {strokeWidth: 4.5})} k={k + 3} />
      {spread ? (
        <>
          <circle cx={88} cy={by - 46} r={7} fill="#fff" stroke={INK} strokeWidth={2.5} />
          <circle cx={112} cy={by - 46} r={7} fill="#fff" stroke={INK} strokeWidth={2.5} />
          <circle cx={100} cy={by - 26} r={6} fill={INK} />
        </>
      ) : (
        <>
          <circle cx={90} cy={by - 46} r={4} fill={INK} />
          <circle cx={112} cy={by - 46} r={4} fill={INK} />
          <path d={`M 98 ${by - 34} q 3 4 6 0`} fill="none" stroke={INK} strokeWidth={2.5} />
        </>
      )}
      {[[-8, -2], [0, 0], [8, 2]].map(([dy, d2], i) => (
        <g key={`w${i}`}>
          <line x1={84} y1={by - 32 + dy} x2={50} y2={by - 34 + dy * 2 + d2} stroke={INK} strokeWidth={2} />
          <line x1={116} y1={by - 32 + dy} x2={150} y2={by - 34 + dy * 2 + d2} stroke={INK} strokeWidth={2} />
        </g>
      ))}
    </g>
  );
};
