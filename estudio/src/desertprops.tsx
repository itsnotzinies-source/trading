// Adereços do deserto: dunas, dromedário, feneco, miragem, tempestade de areia, escorpião, hipopótamo
// (Sahara verde), arte rupestre e lago de oásis.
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
const SAND = '#e8b86b';

// ---------------- dunas em camadas; (0,0) = canto superior esquerdo (linha do horizonte) ----------------
// w largura, h altura da faixa, layers, color, seed
export const Dunes: PropFC = ({it, k}) => {
  const w = num(it.w, 1920);
  const h = num(it.h, 320);
  const layers = num(it.layers, 3);
  const col = str(it.color, SAND);
  const seed = num(it.seed, 1);
  const shades = ['#f3cf8c', col, '#d9a253', '#c98f42'];
  return (
    <g>
      {Array.from({length: layers}).map((_, L) => {
        const top = (L / layers) * h * 0.7;
        const n = 3 + L;
        let d = `M -40 ${top + 60}`;
        for (let i = 0; i <= n; i++) {
          const x = (i / n) * (w + 80) - 40;
          const peak = top + 10 + rnd(i + L * 7, seed) * 50;
          const cx = x - (w + 80) / n / 2;
          d += ` Q ${cx.toFixed(0)} ${(peak - 40).toFixed(0)} ${x.toFixed(0)} ${(top + 50 + rnd(i, seed + L) * 30).toFixed(0)}`;
        }
        d += ` L ${w + 40} ${h + 40} L -40 ${h + 40} Z`;
        return <RPath key={L} d={d} o={SOLID(shades[Math.min(L, shades.length - 1)], {strokeWidth: 3.5})} k={k + L} />;
      })}
    </g>
  );
};

// ---------------- dromedário; (0,0) = patas no chão, ao centro. size, dir (1 = virado à direita), walk, color ----------------
export const Camel: PropFC = ({it, t, k}) => {
  const s = num(it.size, 1);
  const dir = num(it.dir, 1);
  const col = str(it.color, '#c8955a');
  const walk = !!it.walk;
  const leg = (x: number, ph: number) => {
    const a = walk ? Math.sin(t * 6 + ph) * 12 : 0;
    return <path key={x} d={`M ${x} -150 L ${x + a * 0.5} -75 L ${x + a} 0`} stroke={INK} strokeWidth={13} strokeLinecap="round" fill="none" />;
  };
  const legC = (x: number, ph: number) => {
    const a = walk ? Math.sin(t * 6 + ph) * 12 : 0;
    return <path key={`c${x}`} d={`M ${x} -150 L ${x + a * 0.5} -75 L ${x + a} 0`} stroke={col} strokeWidth={8} strokeLinecap="round" fill="none" />;
  };
  const bob = walk ? Math.abs(Math.sin(t * 6)) * 4 : 0;
  return (
    <g transform={`scale(${dir * s}, ${s})`}>
      {[[-70, 0], [-45, Math.PI], [45, Math.PI / 2], [70, Math.PI * 1.5]].map(([x, p]) => leg(x, p))}
      {[[-70, 0], [-45, Math.PI], [45, Math.PI / 2], [70, Math.PI * 1.5]].map(([x, p]) => legC(x, p))}
      <g transform={`translate(0 ${-bob})`}>
        <RPath d="M -100 -150 Q -110 -195 -60 -205 Q -20 -290 30 -215 Q 70 -205 95 -160 Q 90 -135 50 -135 L -70 -135 Q -100 -135 -100 -150 Z" o={SOLID(col, {strokeWidth: 4})} k={k} />
        <path d="M -102 -165 Q -125 -150 -118 -125" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
        <RPath d="M 80 -175 Q 115 -200 118 -255 Q 120 -285 150 -285 Q 185 -282 188 -262 Q 186 -248 160 -250 Q 150 -230 140 -200 Q 120 -160 95 -150 Z" o={SOLID(col, {strokeWidth: 4})} k={k + 1} />
        <circle cx={160} cy={-270} r={4} fill={INK} />
        <path d="M 150 -287 l -4 -12 l 10 6" stroke={INK} strokeWidth={3} fill={col} />
        <path d="M 182 -258 q 6 2 4 8" stroke={INK} strokeWidth={2.5} fill="none" />
      </g>
    </g>
  );
};

// ---------------- feneco (raposa do deserto); (0,0) = patas no chão. size, dir, walk ----------------
export const Fennec: PropFC = ({it, t, k}) => {
  const s = num(it.size, 1);
  const dir = num(it.dir, 1);
  const col = '#f1d3a0';
  const w = it.walk ? Math.sin(t * 9) * 8 : 0;
  return (
    <g transform={`scale(${dir * s}, ${s})`}>
      {[-30, -15, 22, 36].map((x, i) => <path key={i} d={`M ${x} -40 L ${x + (i % 2 ? w : -w)} 0`} stroke={INK} strokeWidth={7} strokeLinecap="round" />)}
      <RPath d="M -60 -55 Q -105 -70 -120 -40 Q -100 -45 -62 -38 Z" o={SOLID(col, {strokeWidth: 3})} k={k} />
      <path d="M -120 -40 q 6 -6 14 -4" stroke={INK} strokeWidth={2} fill="#fff" />
      <REllipse cx={0} cy={-52} w={110} h={46} o={SOLID(col, {strokeWidth: 3.5})} k={k + 1} />
      <RPath d="M 38 -70 L 20 -150 L 62 -86 Z" o={SOLID(col, {strokeWidth: 3.5})} k={k + 2} />
      <RPath d="M 62 -78 L 92 -152 L 82 -76 Z" o={SOLID(col, {strokeWidth: 3.5})} k={k + 3} />
      <path d="M 30 -84 L 26 -128 L 52 -88 Z M 68 -80 L 86 -132 L 78 -82 Z" fill="#f8bbd0" />
      <REllipse cx={60} cy={-64} w={56} h={40} o={SOLID(col, {strokeWidth: 3.5})} k={k + 4} />
      <path d="M 84 -62 L 100 -58 L 86 -52" fill={col} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <circle cx={100} cy={-58} r={4} fill={INK} />
      <circle cx={66} cy={-70} r={4} fill={INK} />
    </g>
  );
};

// ---------------- miragem: faixa de "água" a tremer no horizonte; (0,0) = centro. w, h ----------------
export const Mirage: PropFC = ({it, t}) => {
  const w = num(it.w, 700);
  const h = num(it.h, 60);
  const rows = 4;
  return (
    <g opacity={0.85}>
      <ellipse cx={0} cy={0} rx={w / 2} ry={h / 2} fill="#90caf9" opacity={0.55} />
      {Array.from({length: rows}).map((_, r) => {
        const y = -h / 2 + ((r + 0.5) / rows) * h;
        const ww = (w / 2) * Math.sqrt(1 - Math.pow((y / (h / 2)), 2));
        let d = `M ${-ww} ${y}`;
        for (let x = -ww; x <= ww; x += 20) d += ` L ${x.toFixed(0)} ${(y + Math.sin(x * 0.05 + t * 6 + r) * 3).toFixed(1)}`;
        return <path key={r} d={d} stroke="#e3f2fd" strokeWidth={3} fill="none" strokeLinecap="round" />;
      })}
    </g>
  );
};

// ---------------- tempestade de areia (parede de poeira); (0,0) = base à esquerda. w, h, color ----------------
export const Sandstorm: PropFC = ({it, t}) => {
  const w = num(it.w, 900);
  const h = num(it.h, 600);
  const col = str(it.color, '#c98f42');
  const n = 9;
  return (
    <g>
      <rect x={0} y={-h * 0.75} width={w} height={h * 0.75} fill={col} opacity={0.85} />
      {Array.from({length: n}).map((_, i) => {
        const x = (i / (n - 1)) * w;
        const r = h * (0.22 + rnd(i, 4) * 0.12);
        const y = -h * 0.7 - rnd(i, 6) * h * 0.2 + Math.sin(t * 1.5 + i) * 8;
        return <circle key={i} cx={x + Math.sin(t + i) * 10} cy={y} r={r} fill={col} stroke={INK} strokeWidth={3.5} />;
      })}
      <rect x={-2} y={-h * 0.75} width={w + 4} height={h * 0.75 + 2} fill={col} />
      {Array.from({length: 5}).map((_, i) => {
        const y = -h * 0.12 - i * h * 0.15;
        const r = h * (0.13 + rnd(i, 12) * 0.05);
        return <circle key={`e${i}`} cx={r * 0.3 + Math.sin(t * 2 + i) * 6} cy={y} r={r} fill={col} stroke={INK} strokeWidth={3.5} />;
      })}
      <rect x={h * 0.06} y={-h * 0.75} width={w - h * 0.06 + 2} height={h * 0.75 + 2} fill={col} />
      {Array.from({length: 14}).map((_, i) => {
        const y = -rnd(i, 8) * h * 0.7;
        const x = ((rnd(i, 9) * w + t * 300) % (w + 200)) - 100;
        return <path key={`s${i}`} d={`M ${x} ${y} l 90 0`} stroke="#f3cf8c" strokeWidth={4} strokeLinecap="round" opacity={0.7} />;
      })}
    </g>
  );
};

// ---------------- escorpião; (0,0) = centro no chão. size, dir, color ----------------
export const Scorpion: PropFC = ({it, t, k}) => {
  const s = num(it.size, 1);
  const dir = num(it.dir, 1);
  const col = str(it.color, '#e0b84f');
  const sw = Math.sin(t * 3) * 6;
  return (
    <g transform={`scale(${dir * s}, ${s})`}>
      {[-1, 1].map((side) => [0, 1, 2, 3].map((i) => (
        <path key={`${side}${i}`} d={`M ${-20 + i * 14} -14 q ${side * 4} ${side * 20} ${side * 12 - 10 + i * 6} ${side > 0 ? 14 : 14}`} stroke={INK} strokeWidth={4} fill="none" />
      )))}
      <REllipse cx={0} cy={-20} w={80} h={34} o={SOLID(col, {strokeWidth: 3.5})} k={k} />
      <path d={`M -38 -22 Q -80 -30 -88 -70 Q -90 -110 ${-55 + sw} -112`} stroke={INK} strokeWidth={16} fill="none" strokeLinecap="round" />
      <path d={`M -38 -22 Q -80 -30 -88 -70 Q -90 -110 ${-55 + sw} -112`} stroke={col} strokeWidth={10} fill="none" strokeLinecap="round" />
      <path d={`M ${-55 + sw} -112 l 16 6 l -12 8`} fill="#5d4037" stroke={INK} strokeWidth={3} />
      <path d="M 36 -24 q 30 -8 40 -30" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
      <path d="M 70 -60 q 26 -6 22 14 q -12 -4 -22 4 Z" fill={col} stroke={INK} strokeWidth={3} />
      <circle cx={28} cy={-26} r={3} fill={INK} />
    </g>
  );
};

// ---------------- hipopótamo; (0,0) = patas no chão. size, dir, color ----------------
export const Hippo: PropFC = ({it, k}) => {
  const s = num(it.size, 1);
  const dir = num(it.dir, 1);
  const col = str(it.color, '#9e8fa6');
  return (
    <g transform={`scale(${dir * s}, ${s})`}>
      {[-70, -40, 40, 70].map((x, i) => <rect key={i} x={x - 14} y={-50} width={28} height={50} rx={8} fill={col} stroke={INK} strokeWidth={3.5} />)}
      <REllipse cx={0} cy={-85} w={230} h={120} o={SOLID(col, {strokeWidth: 4})} k={k} />
      <RPath d="M 90 -120 Q 150 -135 175 -95 Q 185 -55 140 -50 Q 100 -50 90 -70 Z" o={SOLID(col, {strokeWidth: 4})} k={k + 1} />
      <circle cx={122} cy={-118} r={5} fill={INK} />
      <path d="M 100 -136 l -6 -12 l 14 6" fill={col} stroke={INK} strokeWidth={3} />
      <circle cx={168} cy={-98} r={3.5} fill={INK} />
      <path d="M 140 -62 q 18 4 32 -4" stroke={INK} strokeWidth={3} fill="none" />
    </g>
  );
};

// ---------------- arte rupestre (pedra com figuras gravadas); (0,0) = centro. w, h ----------------
export const RockArt: PropFC = ({it, k}) => {
  const w = num(it.w, 520);
  const h = num(it.h, 320);
  const P = '#8d3b1f';
  return (
    <g>
      <RPath d={`M ${-w / 2} ${h / 2} L ${-w / 2 + 20} ${-h / 2 + 30} Q 0 ${-h / 2 - 20} ${w / 2 - 30} ${-h / 2 + 20} L ${w / 2} ${h / 2} Z`} o={SOLID('#c58b5a', {strokeWidth: 4})} k={k} />
      <g stroke={P} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round">
        {/* girafa */}
        <path d={`M ${-w * 0.3} ${h * 0.25} L ${-w * 0.29} 0 L ${-w * 0.15} 0 L ${-w * 0.14} ${h * 0.25} M ${-w * 0.26} 0 L ${-w * 0.25} ${h * 0.25} M ${-w * 0.18} 0 L ${-w * 0.17} ${h * 0.25} M ${-w * 0.15} 0 L ${-w * 0.08} ${-h * 0.34} L ${-w * 0.03} ${-h * 0.3} M ${-w * 0.29} 0 l -14 22`} />
        {/* vaca */}
        <path d={`M ${w * 0.02} ${h * 0.25} L ${w * 0.03} ${h * 0.05} L ${w * 0.22} ${h * 0.05} L ${w * 0.23} ${h * 0.25} M ${w * 0.22} ${h * 0.05} L ${w * 0.27} ${-h * 0.05} M ${w * 0.25} ${-h * 0.08} q 6 -14 16 -10`} />
        {/* pessoas */}
        {[0.05, 0.15].map((u, i) => (
          <path key={i} d={`M ${w * u} ${-h * 0.12} l 0 -40 m -14 14 l 28 0 m -14 26 l -10 18 m 10 -18 l 10 18`} />
        ))}
        <circle cx={w * 0.05} cy={-h * 0.12 - 50} r={8} />
        <circle cx={w * 0.15} cy={-h * 0.12 - 50} r={8} />
      </g>
    </g>
  );
};

// ---------------- lago de oásis; (0,0) = centro. w, h ----------------
export const Pool: PropFC = ({it, t, k}) => {
  const w = num(it.w, 420);
  const h = num(it.h, 90);
  return (
    <g>
      <REllipse cx={0} cy={0} w={w} h={h} o={SOLID('#4fc3f7', {strokeWidth: 4})} k={k} />
      {[-0.2, 0.15].map((u, i) => <path key={i} d={`M ${u * w - 40 + Math.sin(t * 2 + i) * 6} ${-h * 0.1 + i * 16} l 60 0`} stroke="#e1f5fe" strokeWidth={4} strokeLinecap="round" />)}
    </g>
  );
};
