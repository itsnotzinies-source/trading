// Adereços de tubarões: tubarão (branco, tigre, baleia, gronelandês pelas cores e manchas), barbatana à tona,
// foca, prancha de surf, fila de dentes e campo elétrico (ampolas de Lorenzini).
import React from 'react';
import {INK, REllipse, RPath} from './rough';
import type {Item} from './types';

type PropFC = React.FC<{it: Item; t: number; lt: number; k: number; accent: string; dark?: boolean}>;
const num = (v: unknown, d: number) => (typeof v === 'number' ? v : d);
const str = (v: unknown, d: string) => (typeof v === 'string' ? v : d);
const SOLID = (fill: string, extra: object = {}) => ({fill, fillStyle: 'solid' as const, ...extra});

// ---------------- tubarão; (0,0) = centro do corpo, virado à direita ----------------
// size, dir, color, belly, bite (0..1, boca aberta), swim, spots (tubarão-baleia), stripes (tubarão-tigre)
export const Shark: PropFC = ({it, t, k}) => {
  const s = num(it.size, 1);
  const dir = num(it.dir, 1);
  const col = str(it.color, '#78909c');
  const belly = str(it.belly, '#eceff1');
  const bite = Math.max(0, Math.min(1, num(it.bite, 0)));
  const wag = it.swim === false ? 0 : Math.sin(t * 5 + k) * 10;
  const jaw = bite * 26;
  return (
    <g transform={`scale(${dir * s}, ${s})`}>
      {/* cauda */}
      <g transform={`rotate(${wag} -200 0)`}>
        <RPath d="M -195 -18 Q -250 -70 -300 -125 Q -280 -50 -262 0 Q -285 40 -295 72 Q -245 40 -195 14 Z" o={SOLID(col, {strokeWidth: 4.5})} k={k} />
      </g>
      {/* barbatana dorsal */}
      <RPath d="M 40 -56 Q 0 -110 -50 -160 Q -50 -100 -80 -52 Z" o={SOLID(col, {strokeWidth: 4.5})} k={k + 1} />
      {/* maxilar inferior (desce quando morde) */}
      <g transform={`rotate(${jaw} 120 22)`}>
        <path d="M 120 22 Q 190 40 236 18 L 226 30 Q 180 56 120 40 Z" fill={belly} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        {bite > 0.1 && [140, 162, 184, 206].map((x, i) => <path key={i} d={`M ${x} ${24 + i * 0.5} l 7 -14 l 7 14`} fill="#fff" stroke={INK} strokeWidth={2} />)}
      </g>
      {bite > 0.1 && <path d="M 120 18 Q 180 28 240 10 L 230 26 Q 180 46 120 34 Z" fill="#6d2a35" />}
      {/* corpo */}
      <RPath d="M 250 2 Q 236 -40 150 -58 Q 20 -76 -120 -48 Q -180 -32 -205 -12 L -205 12 Q -120 40 0 46 Q 110 44 160 24 Q 226 22 250 2 Z" o={SOLID(col, {strokeWidth: 5})} k={k + 2} />
      <path d="M -200 8 Q -120 34 0 40 Q 110 38 160 20 Q 220 18 244 8 Q 200 0 130 6 Q 0 18 -200 8 Z" fill={belly} />
      {bite > 0.1 && [150, 172, 194, 216].map((x, i) => <path key={`u${i}`} d={`M ${x} ${10 - i * 1.2} l 7 14 l 7 -14`} fill="#fff" stroke={INK} strokeWidth={2} />)}
      {/* guelras, olho, focinho */}
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${118 - i * 14} -24 q -8 18 0 34`} stroke={INK} strokeWidth={3} fill="none" />)}
      <circle cx={190} cy={-16} r={7} fill={INK} />
      <circle cx={192} cy={-18} r={2} fill="#fff" />
      {/* manchas / riscas */}
      {it.spots ? Array.from({length: 18}).map((_, i) => <circle key={`s${i}`} cx={-170 + (i % 9) * 40 + (i > 8 ? 20 : 0)} cy={i > 8 ? -10 : -36} r={6} fill="#ffffff" opacity={0.85} />) : null}
      {it.stripes ? [-150, -110, -70, -30, 10].map((x, i) => <path key={`r${i}`} d={`M ${x} -50 q 8 18 0 34`} stroke="#37474f" strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.6} />) : null}
      {/* barbatana peitoral */}
      <RPath d="M 60 30 Q 10 90 -40 120 Q -20 70 0 34 Z" o={SOLID(col, {strokeWidth: 4})} k={k + 3} />
    </g>
  );
};

// ---------------- barbatana à tona; (0,0) = linha da água. size, dir, move (distância percorrida por segundo) ----------------
export const Fin: PropFC = ({it, t, k}) => {
  const s = num(it.size, 1);
  const dir = num(it.dir, 1);
  const col = str(it.color, '#78909c');
  const bob = Math.sin(t * 2) * 4;
  return (
    <g transform={`translate(0 ${bob}) scale(${dir * s}, ${s})`}>
      <RPath d="M 40 4 Q 0 -60 -40 -110 Q -40 -50 -60 4 Z" o={SOLID(col, {strokeWidth: 4.5})} k={k} />
      <path d="M -90 8 q 20 -10 40 0 M 50 8 q 20 -10 40 0" stroke="#e3f2fd" strokeWidth={4} fill="none" strokeLinecap="round" />
    </g>
  );
};

// ---------------- foca; (0,0) = centro. size, dir, swim ----------------
export const Seal: PropFC = ({it, t, k}) => {
  const s = num(it.size, 1);
  const dir = num(it.dir, 1);
  const col = str(it.color, '#6d6258');
  const f = it.swim ? Math.sin(t * 6) * 8 : 0;
  return (
    <g transform={`scale(${dir * s}, ${s})`}>
      <path d={`M -120 0 l -40 ${-20 + f} l 6 ${26} l -6 ${22 - f} Z`} fill={col} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
      <REllipse cx={0} cy={0} w={250} h={80} o={SOLID(col, {strokeWidth: 4})} k={k} />
      <REllipse cx={115} cy={-14} w={80} h={62} o={SOLID(col, {strokeWidth: 4})} k={k + 1} />
      <path d="M 10 30 q -10 30 -40 36 q 12 -24 10 -36" fill={col} stroke={INK} strokeWidth={3} />
      <circle cx={128} cy={-24} r={6} fill={INK} />
      <circle cx={152} cy={-12} r={4} fill={INK} />
      <path d="M 150 -4 l 24 -6 M 150 0 l 24 4" stroke={INK} strokeWidth={2} />
    </g>
  );
};

// ---------------- prancha de surf; (0,0) = centro. w, color ----------------
export const Surfboard: PropFC = ({it, k}) => {
  const w = num(it.w, 300);
  const col = str(it.color, '#ffb74d');
  return (
    <g>
      <RPath d={`M ${-w / 2} 0 Q ${-w / 2} -16 ${-w / 2 + 30} -18 L ${w / 2 - 50} -18 Q ${w / 2} -14 ${w / 2} 0 Q ${w / 2} 14 ${w / 2 - 50} 18 L ${-w / 2 + 30} 18 Q ${-w / 2} 16 ${-w / 2} 0 Z`} o={SOLID(col, {strokeWidth: 4})} k={k} />
      <path d={`M ${-w / 2 + 20} 0 L ${w / 2 - 20} 0`} stroke="#e65100" strokeWidth={4} />
    </g>
  );
};

// ---------------- fila de dentes (vão sendo substituídos); (0,0) = centro. n, w, rows ----------------
export const Teeth: PropFC = ({it, t}) => {
  const n = num(it.n, 7);
  const w = num(it.w, 520);
  const rows = num(it.rows, 3);
  const tw = w / n;
  return (
    <g>
      <rect x={-w / 2 - 20} y={-10} width={w + 40} height={rows * 50 + 30} rx={30} fill="#f48fb1" stroke={INK} strokeWidth={4} />
      {Array.from({length: rows}).map((_, r) => Array.from({length: n}).map((__, i) => {
        const x = -w / 2 + i * tw;
        const lift = r === 0 ? 0 : Math.max(0, Math.sin(t * 1.5 - i * 0.4)) * 6;
        const sc = 1 - r * 0.22;
        return <path key={`${r}-${i}`} d={`M ${x + tw * 0.1} ${r * 50 + 14 - lift} L ${x + tw / 2} ${r * 50 + 14 - lift - 60 * sc} L ${x + tw * 0.9} ${r * 50 + 14 - lift} Z`} fill={r === 0 ? '#ffffff' : '#f5f5f5'} stroke={INK} strokeWidth={3} strokeLinejoin="round" opacity={1 - r * 0.15} />;
      }))}
    </g>
  );
};

// ---------------- campo elétrico (arcos que pulsam à volta de um ponto); (0,0) = fonte. r, n, color ----------------
export const Efield: PropFC = ({it, t}) => {
  const r = num(it.r, 200);
  const n = num(it.n, 4);
  const col = str(it.color, '#ffeb3b');
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const u = ((t * 0.6 + i / n) % 1);
        return <circle key={i} cx={0} cy={0} r={20 + u * r} fill="none" stroke={col} strokeWidth={5} strokeDasharray="14 12" opacity={1 - u} />;
      })}
      <circle cx={0} cy={0} r={12} fill={col} stroke={INK} strokeWidth={3} />
    </g>
  );
};
