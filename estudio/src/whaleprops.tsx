// Adereços de baleias: cachalote (com maxilar que abre), baleia-de-bossas a engolir (bolsa da garganta que incha),
// jato de água, enxame de krill, barbas (baleen) e um estômago com câmaras.
import React from 'react';
import {INK, RPath, RRect} from './rough';
import type {Item} from './types';

type PropFC = React.FC<{it: Item; t: number; lt: number; k: number; accent: string; dark?: boolean}>;
const num = (v: unknown, d: number) => (typeof v === 'number' ? v : d);
const str = (v: unknown, d: string) => (typeof v === 'string' ? v : d);
const SOLID = (fill: string, extra: object = {}) => ({fill, fillStyle: 'solid' as const, ...extra});
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const easeInOut = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);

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

// abertura animada: `open` é o valor final; `openAt` (s, relativo à entrada) e `openDur` controlam quando abre.
// `closeAt` (s) volta a fechar.
const openness = (it: Item, lt: number) => {
  const o = num(it.open, 0);
  const at = num(it.openAt, 0);
  const dur = num(it.openDur, 0.8);
  let f = o * easeInOut(clamp((lt - at) / dur));
  if (typeof it.closeAt === 'number') f *= 1 - easeInOut(clamp((lt - (it.closeAt as number)) / dur));
  return f;
};

const Flukes: React.FC<{x: number; t: number; col: string; k: number}> = ({x, t, col, k}) => {
  const w = Math.sin(t * 1.6) * 14;
  return <RPath d={`M ${x + 30} -4 L ${x - 70} ${-80 + w} L ${x - 50} ${-6 + w * 0.5} L ${x - 80} ${66 + w} Z`} o={SOLID(col, {strokeWidth: 5})} k={k} />;
};

// ---------------- cachalote, de lado, a olhar para a direita; (0,0) = centro do corpo ----------------
export const SpermWhale: PropFC = ({it, t, lt, k}) => {
  const col = str(it.color, '#5f6b7a');
  const f = openness(it, lt);
  const bob = Math.sin(t * 0.8) * 8;
  return (
    <g transform={`translate(0 ${bob})`}>
      <Flukes x={-450} t={t} col={col} k={k} />
      {f > 0.05 && <path d={`M 112 90 L 420 86 L ${110 + 300 * Math.cos((f * 32 * Math.PI) / 180)} ${92 + 300 * Math.sin((f * 32 * Math.PI) / 180)} Z`} fill="#6d2a35" stroke={INK} strokeWidth={3} />}
      {/* maxilar inferior estreito, com dentes, roda em torno da dobradiça (110, 92) */}
      <g transform={`rotate(${f * 32} 110 92)`}>
        {[150, 192, 234, 276, 318, 360, 396].map((x, i) => (
          <path key={i} d={`M ${x - 10} 90 L ${x} 64 L ${x + 10} 90 Z`} fill="#fffaf0" stroke={INK} strokeWidth={3} />
        ))}
        <RPath d="M 110 82 L 404 88 Q 424 96 404 108 L 110 112 Z" o={SOLID('#d7dde3', {strokeWidth: 4})} k={k + 1} />
      </g>
      <RPath d="M 455 -125 L 455 60 Q 448 86 400 88 L 120 90 Q -60 100 -250 70 Q -380 40 -440 6 L -460 -4 Q -330 -60 -100 -100 Q 150 -150 420 -146 Q 455 -144 455 -125 Z" o={SOLID(col, {strokeWidth: 5.5})} k={k + 2} />
      {[-300, -200, -100, 0].map((x, i) => (
        <path key={i} d={`M ${x} -60 q 18 30 0 70`} stroke={INK} strokeWidth={2.5} fill="none" opacity={0.35} />
      ))}
      <circle cx={170} cy={30} r={8} fill={INK} />
      <RPath d="M 120 70 Q 160 150 90 170 Q 110 120 80 82 Z" o={SOLID(col, {strokeWidth: 4})} k={k + 3} />
    </g>
  );
};

// ---------------- baleia-de-bossas, de lado, a olhar para a direita; open 0-1 abre a boca e incha a garganta ----------------
export const Humpback: PropFC = ({it, t, lt, k}) => {
  const col = str(it.color, '#3f4c5e');
  const f = openness(it, lt);
  const P = f * 150; // bolsa da garganta
  const a = -f * 26; // graus do maxilar superior
  const hx = 40;
  const hy = -12;
  const rad = (a * Math.PI) / 180;
  const tip = [hx + 360 * Math.cos(rad), hy + 360 * Math.sin(rad)];
  const bob = Math.sin(t * 0.8) * 8;
  return (
    <g transform={`translate(0 ${bob})`}>
      <Flukes x={-450} t={t} col={col} k={k} />
      {/* interior da boca e barbas */}
      {f > 0.04 && (
        <g>
          <path d={`M ${hx} ${hy} L ${tip[0]} ${tip[1]} L 400 -4 Z`} fill="#6d2a35" stroke={INK} strokeWidth={3} />
          {Array.from({length: 14}).map((_, i) => {
            const u = 0.15 + (i / 13) * 0.8;
            const x0 = hx + (tip[0] - hx) * u;
            const y0 = hy + (tip[1] - hy) * u;
            return <line key={i} x1={x0} y1={y0} x2={x0 + 4} y2={y0 + 40 * f * u + 10} stroke="#3e2c23" strokeWidth={5} strokeLinecap="round" />;
          })}
        </g>
      )}
      {/* corpo + maxilar inferior + bolsa */}
      <RPath
        d={`M -460 -4 Q -300 -75 -40 -96 L ${hx} ${hy} L 400 -4 Q 380 ${34 + P} 200 ${62 + P} Q 0 ${84 + P * 0.5} -200 62 Q -350 40 -460 -4 Z`}
        o={SOLID(col, {strokeWidth: 5.5})}
        k={k + 1}
      />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M ${370 - i * 6} ${4 + i * 9} Q 200 ${44 + P * 0.92 + i * 4} ${-20 - i * 20} ${56 + P * 0.42 + i * 2}`} stroke="#dbe5ee" strokeWidth={4} fill="none" strokeLinecap="round" />
      ))}
      <circle cx={10} cy={-40} r={8} fill={INK} />
      {/* maxilar superior, roda em torno da dobradiça */}
      <g transform={`rotate(${a} ${hx} ${hy})`}>
        <RPath d={`M -40 -96 Q 200 -112 390 -40 Q 418 -22 400 -4 L ${hx} ${hy} Z`} o={SOLID(col, {strokeWidth: 5})} k={k + 2} />
        {[120, 190, 260, 330].map((x, i) => (
          <circle key={i} cx={x} cy={-86 + i * 13} r={7} fill="#2c3644" />
        ))}
      </g>
      {/* barbatana peitoral comprida e branca */}
      <RPath d="M 30 50 Q -40 150 -260 190 Q -150 120 -60 50 Z" o={SOLID('#eef3f7', {strokeWidth: 4})} k={k + 3} />
    </g>
  );
};

// ---------------- jato de água do espiráculo; (0,0) = espiráculo ----------------
export const Spout: PropFC = ({it, t, lt}) => {
  const h = num(it.h, 260);
  const g = clamp(lt / 0.5);
  const r = rand(7);
  const puffs = Array.from({length: 9}).map((_, i) => [i / 8, r() * 2 - 1, r()] as const);
  const drops = Array.from({length: 22}).map(() => [r() * 2 - 1, r(), r()] as const);
  return (
    <g opacity={g} transform={`scale(1 ${0.3 + 0.7 * g})`}>
      {puffs.map(([u, j, ph], i) => {
        const y = -u * h;
        const rr = 18 + u * h * 0.2 + Math.sin(t * 6 + ph * 6) * 4;
        return <circle key={`o${i}`} cx={j * u * h * 0.08} cy={y} r={rr + 4} fill={INK} />;
      })}
      {puffs.map(([u, j, ph], i) => {
        const y = -u * h;
        const rr = 18 + u * h * 0.2 + Math.sin(t * 6 + ph * 6) * 4;
        return <circle key={`i${i}`} cx={j * u * h * 0.08} cy={y} r={rr} fill="#f1f8fd" />;
      })}
      {drops.map(([dx, ph, sz], i) => {
        const p = (lt * 0.9 + ph) % 1;
        return <circle key={`d${i}`} cx={dx * (0.25 + p) * h * 0.4} cy={-h * (0.8 + p * 0.3) + p * p * h * 0.5} r={4 + sz * 5} fill="#e3f2fd" opacity={1 - p} />;
      })}
    </g>
  );
};

// ---------------- enxame de krill; (0,0) = centro ----------------
export const Krill: PropFC = ({it, t}) => {
  const w = num(it.w, 700);
  const h = num(it.h, 300);
  const n = num(it.n, 70);
  const col = str(it.color, '#ff8a65');
  const r = rand(num(it.seed, 3));
  const pts = Array.from({length: n}).map(() => [r() * 2 - 1, r() * 2 - 1, r() * 6.28, 0.6 + r() * 0.8] as const);
  return (
    <g>
      {pts.map(([u, v, ph, sp], i) => {
        const x = u * w * 0.5 + Math.sin(t * sp + ph) * 18;
        const y = v * h * 0.5 + Math.cos(t * sp * 1.3 + ph) * 12;
        const dir = Math.cos(t * sp + ph) > 0 ? 1 : -1;
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${dir} 1)`}>
            <path d="M -12 0 Q 0 -8 12 0 Q 0 6 -12 0 Z" fill={col} stroke={INK} strokeWidth={1.8} />
            <circle cx={9} cy={-1} r={1.8} fill={INK} />
          </g>
        );
      })}
    </g>
  );
};

// ---------------- barbas (baleen) vistas de frente: uma fila de placas que deixa passar a água; (0,0) = centro ----------------
export const Baleen: PropFC = ({it, t, k}) => {
  const w = num(it.w, 900);
  const h = num(it.h, 360);
  const n = 22;
  return (
    <g>
      <RRect x={-w / 2 - 20} y={-h / 2 - 40} w={w + 40} h={50} o={SOLID('#3f4c5e', {strokeWidth: 5})} k={k} />
      {Array.from({length: n}).map((_, i) => {
        const x = -w / 2 + (i + 0.5) * (w / n);
        const hh = h * (0.75 + 0.25 * Math.sin((i / (n - 1)) * Math.PI));
        return <RPath key={i} d={`M ${x - 12} ${-h / 2} L ${x + 12} ${-h / 2} L ${x + 4} ${-h / 2 + hh} L ${x - 4} ${-h / 2 + hh} Z`} o={SOLID('#5d4037', {strokeWidth: 2.5})} k={k + 1 + i} />;
      })}
      {it.water !== false &&
        [0, 1, 2].map((i) => {
          const y = -h / 4 + i * (h / 4);
          const p = (t * 0.8 + i * 0.33) % 1;
          return <path key={i} d={`M ${-w * 0.25} ${y} L ${w * 0.25} ${y}`} stroke="#4fc3f7" strokeWidth={8} strokeDasharray="30 22" strokeDashoffset={-p * 104} opacity={0.8} fill="none" />;
        })}
    </g>
  );
};

// ---------------- estômago com câmaras (corte); (0,0) = centro; squeeze anima as paredes ----------------
export const Stomach: PropFC = ({it, t, k}) => {
  const n = num(it.n, 3);
  const w = num(it.w, 1200);
  const h = num(it.h, 420);
  const cw = w / n;
  const sq = it.squeeze === false ? 0 : 1;
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const cx = -w / 2 + cw * (i + 0.5);
        const p = 1 + Math.sin(t * 2.2 - i * 0.9) * 0.06 * sq;
        const rx = cw * 0.48 * p;
        const ry = h * 0.5 * (2 - p) * (1 - i * 0.08);
        return (
          <g key={i}>
            <ellipse cx={cx} cy={0} rx={rx + 6} ry={ry + 6} fill={INK} />
            <ellipse cx={cx} cy={0} rx={rx} ry={ry} fill={str(it.color, '#e57373')} />
            <ellipse cx={cx} cy={0} rx={rx * 0.78} ry={ry * 0.7} fill={str(it.inner, '#8e2a3a')} />
          </g>
        );
      })}
      {Array.from({length: n - 1}).map((_, i) => (
        <RRect key={`p${i}`} x={-w / 2 + cw * (i + 1) - 30} y={-28} w={60} h={56} o={SOLID('#8e2a3a', {strokeWidth: 0, stroke: 'none'})} k={k + i} />
      ))}
    </g>
  );
};

// ---------------- barco de pesca pequeno, de lado; (0,0) = linha de água ao centro ----------------
export const Boat: PropFC = ({it, t, k}) => {
  const col = str(it.color, '#e53935');
  const rock = Math.sin(t * 1.4) * 3;
  return (
    <g transform={`rotate(${rock}) translate(0 ${Math.sin(t * 1.4) * 4})`}>
      <RPath d="M -220 -60 L 230 -60 Q 210 10 160 30 L -170 30 Q -210 0 -220 -60 Z" o={SOLID(col, {strokeWidth: 5})} k={k} />
      <RPath d="M -214 -40 L 226 -40" o={{stroke: '#fffaf0', strokeWidth: 8}} k={k + 1} />
      <RRect x={-60} y={-160} w={130} h={100} o={SOLID('#fffaf0', {strokeWidth: 4.5})} k={k + 2} />
      <RRect x={-40} y={-140} w={40} h={34} o={SOLID('#90caf9', {strokeWidth: 3})} k={k + 3} />
      <RRect x={14} y={-140} w={40} h={34} o={SOLID('#90caf9', {strokeWidth: 3})} k={k + 4} />
      <RPath d="M 120 -60 L 120 -230 M 120 -220 L 200 -120" o={{strokeWidth: 5}} k={k + 5} />
    </g>
  );
};

// ---------------- caiaque com remo; (0,0) = linha de água ao centro; com `guy` sentado por cima noutra camada ----------------
export const Kayak: PropFC = ({it, t, k}) => {
  const col = str(it.color, '#ffb300');
  const a = Math.sin(t * 2.4) * 20;
  return (
    <g transform={`translate(0 ${Math.sin(t * 1.6) * 4})`}>
      <RPath d="M -230 -10 Q 0 -40 230 -10 Q 0 30 -230 -10 Z" o={SOLID(col, {strokeWidth: 5})} k={k} />
      <g transform={`rotate(${a} 0 -60)`}>
        <RPath d="M -150 -60 L 150 -60" o={{strokeWidth: 6}} k={k + 1} />
        <RPath d="M -180 -72 L -140 -72 L -140 -48 L -180 -48 Z" o={SOLID('#4fc3f7', {strokeWidth: 3})} k={k + 2} />
        <RPath d="M 140 -72 L 180 -72 L 180 -48 L 140 -48 Z" o={SOLID('#4fc3f7', {strokeWidth: 3})} k={k + 3} />
      </g>
    </g>
  );
};
