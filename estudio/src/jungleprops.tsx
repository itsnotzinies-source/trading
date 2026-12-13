// Adereços de selva (Amazónia): árvore gigante com raízes de contraforte, copa contínua, rio, piranha, jaguar,
// anaconda, enguia elétrica, rede de dormir, nuvem de mosquitos, arara e ouriço de castanha-do-pará.
import React from 'react';
import {INK, REllipse, RLine, RPath, RRect} from './rough';
import type {Item} from './types';

type PropFC = React.FC<{it: Item; t: number; lt: number; k: number; accent: string; dark?: boolean}>;
const num = (v: unknown, d: number) => (typeof v === 'number' ? v : d);
const str = (v: unknown, d: string) => (typeof v === 'string' ? v : d);
const SOLID = (fill: string, extra: object = {}) => ({fill, fillStyle: 'solid' as const, ...extra});

const LEAF = '#3f8f46';
const LEAF2 = '#2e7d32';
const LEAF3 = '#66bb6a';
const BARK = '#8d6e63';

// pseudo-aleatório determinístico
const rnd = (i: number, seed: number) => {
  const x = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------------- árvore da selva; (0,0) = pé do tronco no chão. h altura, w largura da copa, vines lianas ----------------
export const JungleTree: PropFC = ({it, t, k}) => {
  const h = num(it.h, 700);
  const w = num(it.w, 520);
  const vines = num(it.vines, 4);
  const col = str(it.color, LEAF);
  const tw = Math.max(34, w * 0.09);
  const sway = Math.sin(t * 0.8 + k) * 4;
  const top = -h;
  const blobs = [
    [-0.32, 0.02, 0.36], [0.3, 0.04, 0.34], [0, -0.1, 0.42], [-0.12, 0.1, 0.3], [0.16, 0.12, 0.3],
  ];
  return (
    <g>
      {/* tronco com raízes de contraforte */}
      <RPath d={`M ${-tw * 2.6} 0 Q ${-tw * 1.1} ${-h * 0.05} ${-tw * 0.55} ${-h * 0.22} L ${-tw * 0.45 + sway} ${top + 40} L ${tw * 0.45 + sway} ${top + 40} L ${tw * 0.55} ${-h * 0.22} Q ${tw * 1.1} ${-h * 0.05} ${tw * 2.6} 0 Z`}
        o={SOLID(BARK, {strokeWidth: 5})} k={k} />
      <path d={`M ${-tw * 0.2} -10 Q ${-tw * 0.5} ${-h * 0.12} ${-tw * 0.25} ${-h * 0.2}`} stroke={INK} strokeWidth={3} fill="none" />
      <path d={`M ${tw * 0.25} -10 Q ${tw * 0.6} ${-h * 0.1} ${tw * 0.3} ${-h * 0.2}`} stroke={INK} strokeWidth={3} fill="none" />
      {/* copa */}
      {blobs.map(([x, y, r], i) => (
        <REllipse key={i} cx={sway + x * w} cy={top + y * w} w={r * w * 1.9} h={r * w * 1.1} o={SOLID(i % 2 ? col : LEAF2, {strokeWidth: 4.5})} k={k + 1 + i} />
      ))}
      {/* lianas */}
      {Array.from({length: vines}).map((_, i) => {
        const x = sway + (-0.38 + (i / Math.max(1, vines - 1)) * 0.76) * w;
        const len = h * (0.35 + rnd(i, k) * 0.35);
        const sw = Math.sin(t * 1.1 + i * 1.7) * 10;
        return (
          <g key={`v${i}`}>
            <path d={`M ${x} ${top + w * 0.12} Q ${x + sw + 18} ${top + w * 0.12 + len * 0.5} ${x + sw} ${top + w * 0.12 + len}`} stroke="#2e5e2a" strokeWidth={6} fill="none" strokeLinecap="round" />
            {[0.3, 0.55, 0.8].map((u, j) => (
              <ellipse key={j} cx={x + sw * u + 9} cy={top + w * 0.12 + len * u} rx={11} ry={6} fill={LEAF3} stroke={INK} strokeWidth={2} transform={`rotate(${j % 2 ? 30 : -30} ${x + sw * u + 9} ${top + w * 0.12 + len * u})`} />
            ))}
          </g>
        );
      })}
    </g>
  );
};

// ---------------- copa contínua no topo do ecrã, com raios de luz; (0,0) = canto superior esquerdo. w, h, rays ----------------
export const Canopy: PropFC = ({it, t, k}) => {
  const w = num(it.w, 1920);
  const h = num(it.h, 300);
  const rays = num(it.rays, 3);
  const n = Math.ceil(w / 170) + 1;
  return (
    <g>
      {Array.from({length: rays}).map((_, i) => {
        const x = w * (0.2 + 0.6 * (rays === 1 ? 0.5 : i / (rays - 1)));
        return <path key={`r${i}`} d={`M ${x - 30} ${h * 0.7} L ${x + 30} ${h * 0.7} L ${x + 160} ${h * 3.4} L ${x - 40} ${h * 3.4} Z`} fill="#fff59d" opacity={0.16 + Math.sin(t * 0.7 + i) * 0.04} />;
      })}
      <rect x={-20} y={-40} width={w + 40} height={h * 0.55 + 40} fill={LEAF2} />
      {Array.from({length: n}).map((_, i) => {
        const x = i * 170 - 40 + rnd(i, 3) * 40;
        const r = 120 + rnd(i, 7) * 60;
        return <REllipse key={i} cx={x} cy={h * 0.55 + rnd(i, 11) * 40} w={r * 1.8} h={r} o={SOLID(i % 3 === 0 ? LEAF3 : i % 3 === 1 ? LEAF : LEAF2, {strokeWidth: 4})} k={k + i} />;
      })}
    </g>
  );
};

// ---------------- rio visto de lado (faixa); (0,0) = centro da superfície. w largura, h profundidade, color, dir sentido ----------------
export const River: PropFC = ({it, t, k}) => {
  const w = num(it.w, 2000);
  const h = num(it.h, 160);
  const col = str(it.color, '#8d7b4a');
  const dir = num(it.dir, 1);
  const ripples = Math.ceil(w / 160);
  return (
    <g>
      <RRect x={-w / 2} y={0} w={w} h={h} o={SOLID(col, {strokeWidth: 4, roughness: 0.6})} k={k} />
      {Array.from({length: ripples}).map((_, i) => {
        const span = w + 200;
        const x = ((i * 160 + t * 70 * dir) % span + span) % span - w / 2 - 100;
        const y = 22 + (i % 3) * (h / 3.5);
        return <path key={i} d={`M ${x} ${y} q 20 -10 40 0 q 20 10 40 0`} stroke="#ffffff" strokeWidth={4} fill="none" opacity={0.55} />;
      })}
    </g>
  );
};

// ---------------- piranha; (0,0) = centro. bite: mexe a mandíbula; dir 1 = virada para a direita ----------------
export const Piranha: PropFC = ({it, t, k}) => {
  const s = num(it.size, 1);
  const dir = num(it.dir, 1);
  const col = str(it.color, '#90a4ae');
  const bite = it.bite ? Math.max(0, Math.sin(t * 9)) : 0.3;
  const wig = Math.sin(t * 6 + k) * 6;
  return (
    <g transform={`scale(${s * dir} ${s})`}>
      <RPath d={`M -70 0 L -110 ${-34 + wig} L -104 ${34 + wig} Z`} o={SOLID(col, {strokeWidth: 4})} k={k} />
      <RPath d="M -80 0 Q -40 -62 30 -50 Q 70 -36 80 -8 L 30 -2 Z" o={SOLID(col, {strokeWidth: 4.5})} k={k + 1} />
      <g transform={`rotate(${bite * 16} 30 2)`}>
        <RPath d="M -80 0 Q -40 58 30 46 Q 72 34 82 8 L 30 2 Z" o={SOLID('#ef5350', {strokeWidth: 4.5})} k={k + 2} />
        {[40, 52, 64, 74].map((x, i) => <path key={i} d={`M ${x} ${9 + i * -0.5} l 5 -10 l 5 10 Z`} fill="#ffffff" stroke={INK} strokeWidth={1.5} />)}
      </g>
      {[40, 52, 64, 74].map((x, i) => <path key={i} d={`M ${x} -7 l 5 10 l 5 -10 Z`} fill="#ffffff" stroke={INK} strokeWidth={1.5} />)}
      <circle cx={46} cy={-24} r={9} fill="#fff" stroke={INK} strokeWidth={3} />
      <circle cx={48} cy={-24} r={4} fill={INK} />
      <path d="M -10 -46 L 0 -66 L 14 -48" fill={col} stroke={INK} strokeWidth={3} />
    </g>
  );
};

// ---------------- jaguar a andar; (0,0) = chão ao centro, virado para a direita. walk: anima as patas; dir ----------------
export const Jaguar: PropFC = ({it, t, k}) => {
  const s = num(it.size, 1);
  const dir = num(it.dir, 1);
  const col = str(it.color, '#f2a93b');
  const walk = it.walk ? t * 6 : 0;
  const leg = (ph: number) => Math.sin(walk + ph) * 14;
  const tail = Math.sin(t * 2 + k) * 14;
  const spots = [[-80, -110], [-40, -125], [0, -112], [40, -125], [-60, -85], [-15, -88], [30, -90], [70, -105]];
  return (
    <g transform={`scale(${s * dir} ${s})`}>
      {[[-90, 0], [-60, Math.PI], [60, Math.PI / 2], [90, Math.PI * 1.5]].map(([x, ph], i) => (
        <RRect key={i} x={x - 12 + leg(ph)} y={-70} w={24} h={70} o={SOLID(col, {strokeWidth: 4})} k={k + i} />
      ))}
      <path d={`M -120 -110 Q -190 ${-150 + tail} -200 ${-80 + tail}`} stroke={INK} strokeWidth={22} fill="none" strokeLinecap="round" />
      <path d={`M -120 -110 Q -190 ${-150 + tail} -200 ${-80 + tail}`} stroke={col} strokeWidth={14} fill="none" strokeLinecap="round" />
      <REllipse cx={0} cy={-105} w={260} h={95} o={SOLID(col, {strokeWidth: 5})} k={k + 5} />
      {spots.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={8} fill="none" stroke="#4e342e" strokeWidth={5} />)}
      <REllipse cx={140} cy={-140} w={92} h={80} o={SOLID(col, {strokeWidth: 5})} k={k + 6} />
      <path d="M 112 -176 l 6 -20 l 14 16 Z M 150 -180 l 10 -18 l 8 20 Z" fill={col} stroke={INK} strokeWidth={3.5} />
      <circle cx={158} cy={-148} r={6} fill={INK} />
      <path d="M 176 -128 q 8 4 10 -4" stroke={INK} strokeWidth={3} fill="none" />
      <circle cx={184} cy={-134} r={5} fill="#4e342e" />
    </g>
  );
};

// ---------------- anaconda ondulante; (0,0) = centro. len comprimento, thick grossura, color ----------------
export const Anaconda: PropFC = ({it, t, k}) => {
  const len = num(it.len, 700);
  const th = num(it.thick, 46);
  const col = str(it.color, '#6b8e23');
  const n = 24;
  const pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    pts.push([-len / 2 + u * len, Math.sin(u * Math.PI * 2.2 - t * 2.2) * 50]);
  }
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const [hx, hy] = pts[n];
  return (
    <g>
      <path d={d} stroke={INK} strokeWidth={th + 8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke={col} strokeWidth={th} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {pts.filter((_, i) => i % 2 === 1 && i < n - 1).map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={th * 0.28} ry={th * 0.2} fill="#33401a" />)}
      <REllipse cx={hx + th * 0.5} cy={hy} w={th * 2.1} h={th * 1.3} o={SOLID(col, {strokeWidth: 4.5})} k={k} />
      <circle cx={hx + th * 0.8} cy={hy - th * 0.25} r={th * 0.14} fill="#ffeb3b" stroke={INK} strokeWidth={2.5} />
      <path d={`M ${hx + th * 1.5} ${hy + 4} l ${th * 0.5} -6 m -${th * 0.5} 6 l ${th * 0.5} 6`} stroke="#e53935" strokeWidth={3} opacity={Math.sin(t * 5) > 0 ? 1 : 0} />
    </g>
  );
};

// ---------------- enguia elétrica; (0,0) = centro. len, zap: faíscas à volta ----------------
export const Eel: PropFC = ({it, t, k}) => {
  const len = num(it.len, 520);
  const col = str(it.color, '#5f6b45');
  const n = 18;
  const pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    pts.push([-len / 2 + u * len, Math.sin(u * Math.PI * 1.6 - t * 3) * 26 * u]);
  }
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const [hx, hy] = pts[0];
  const zap = !!it.zap;
  return (
    <g>
      {zap && Array.from({length: 7}).map((_, i) => {
        const x = -len / 2 + (i + 0.5) * (len / 7);
        const up = (i + Math.floor(t * 8)) % 2 ? -1 : 1;
        return <path key={i} d={`M ${x} ${up * 30} l 12 ${up * 22} l -14 ${up * 6} l 14 ${up * 26}`} stroke="#ffeb3b" strokeWidth={6} fill="none" strokeLinejoin="round" />;
      })}
      <path d={d} stroke={INK} strokeWidth={44} fill="none" strokeLinecap="round" />
      <path d={d} stroke={col} strokeWidth={36} fill="none" strokeLinecap="round" />
      <path d={pts.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${(y + 12).toFixed(1)}`).join(' ')} stroke="#ffb74d" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.8} />
      <circle cx={hx - 2} cy={hy - 6} r={8} fill="#ffffff" stroke={INK} strokeWidth={2.5} />
      <circle cx={hx - 4} cy={hy - 6} r={4} fill={INK} />
      <RLine x1={hx - 18} y1={hy + 8} x2={hx - 2} y2={hy + 10} o={{strokeWidth: 3}} k={k} />
    </g>
  );
};

// ---------------- rede de dormir entre dois pontos; (0,0) = ponto de amarração esquerdo. w distância, sag ----------------
export const Hammock: PropFC = ({it, t, k}) => {
  const w = num(it.w, 420);
  const sag = num(it.sag, 120);
  const col = str(it.color, '#ef6c00');
  const sw = Math.sin(t * 1.2) * 6;
  const a = w * 0.18;
  return (
    <g>
      <path d={`M 0 0 L ${a} ${sag * 0.45 + sw}`} stroke={INK} strokeWidth={4} />
      <path d={`M ${w} 0 L ${w - a} ${sag * 0.45 + sw}`} stroke={INK} strokeWidth={4} />
      <RPath d={`M ${a} ${sag * 0.45 + sw} Q ${w / 2} ${sag * 1.7 + sw} ${w - a} ${sag * 0.45 + sw} Q ${w / 2} ${sag * 1.15 + sw} ${a} ${sag * 0.45 + sw} Z`} o={SOLID(col, {strokeWidth: 4.5})} k={k} />
      {[0.35, 0.5, 0.65].map((u, i) => <path key={i} d={`M ${w * u} ${sag * 0.95 + sw} l 0 ${sag * 0.35}`} stroke="#ffcc80" strokeWidth={4} opacity={0.8} />)}
    </g>
  );
};

// ---------------- nuvem de mosquitos; (0,0) = centro. n, w, h, seed ----------------
export const Mosquitoes: PropFC = ({it, t}) => {
  const n = num(it.n, 14);
  const w = num(it.w, 300);
  const h = num(it.h, 200);
  const seed = num(it.seed, 5);
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const x = (rnd(i, seed) - 0.5) * w + Math.sin(t * (3 + rnd(i, seed + 1) * 3) + i) * 26;
        const y = (rnd(i, seed + 2) - 0.5) * h + Math.cos(t * (4 + rnd(i, seed + 3) * 3) + i) * 18;
        const flap = Math.sin(t * 60 + i) > 0 ? 1 : 0.4;
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <ellipse cx={-6} cy={-7} rx={8} ry={4 * flap} fill="#e3f2fd" stroke={INK} strokeWidth={1.5} opacity={0.9} />
            <ellipse cx={6} cy={-7} rx={8} ry={4 * flap} fill="#e3f2fd" stroke={INK} strokeWidth={1.5} opacity={0.9} />
            <line x1={-9} y1={0} x2={9} y2={0} stroke={INK} strokeWidth={4} strokeLinecap="round" />
            <line x1={9} y1={0} x2={18} y2={4} stroke={INK} strokeWidth={1.5} />
            <path d="M -6 0 l -5 8 M 0 0 l 0 9 M 6 0 l 5 8" stroke={INK} strokeWidth={1.2} />
          </g>
        );
      })}
    </g>
  );
};

// ---------------- arara pousada; (0,0) = pés no poleiro. color, wing (bate as asas) ----------------
export const Macaw: PropFC = ({it, t, k}) => {
  const s = num(it.size, 1);
  const col = str(it.color, '#e53935');
  const flap = it.wing ? Math.sin(t * 10) * 30 : 0;
  return (
    <g transform={`scale(${s})`}>
      <path d="M -6 -40 L -30 70 L -10 66 L 4 -30 Z" fill="#1e88e5" stroke={INK} strokeWidth={3} />
      <path d="M -2 -40 L 10 80 L 22 74 L 8 -36 Z" fill="#fdd835" stroke={INK} strokeWidth={3} />
      <REllipse cx={0} cy={-70} w={64} h={100} o={SOLID(col, {strokeWidth: 4})} k={k} />
      <g transform={`rotate(${-flap} -10 -90)`}>
        <RPath d="M -10 -95 Q -60 -70 -40 -20 Q -20 -50 -6 -60 Z" o={SOLID('#1e88e5', {strokeWidth: 3.5})} k={k + 1} />
        <path d="M -14 -88 Q -46 -70 -38 -40" stroke="#fdd835" strokeWidth={8} fill="none" />
      </g>
      <REllipse cx={6} cy={-128} w={52} h={48} o={SOLID(col, {strokeWidth: 4})} k={k + 2} />
      <ellipse cx={14} cy={-132} rx={11} ry={9} fill="#ffffff" stroke={INK} strokeWidth={2} />
      <circle cx={16} cy={-132} r={4} fill={INK} />
      <path d="M 26 -128 Q 50 -124 40 -98 Q 32 -110 26 -114 Z" fill="#424242" stroke={INK} strokeWidth={3} />
      <path d="M -10 0 l -6 10 M 6 0 l 6 10" stroke={INK} strokeWidth={4} />
    </g>
  );
};

// ---------------- ouriço de castanha-do-pará; (0,0) = centro. r, open (mostra as castanhas) ----------------
export const NutPod: PropFC = ({it, k}) => {
  const r = num(it.r, 70);
  const open = !!it.open;
  return (
    <g>
      <REllipse cx={0} cy={0} w={r * 2} h={r * 1.9} o={SOLID('#6d4c41', {strokeWidth: 5})} k={k} />
      {open ? (
        <g>
          <circle cx={0} cy={0} r={r * 0.62} fill="#3e2723" stroke={INK} strokeWidth={3} />
          {Array.from({length: 7}).map((_, i) => {
            const a = (i / 7) * Math.PI * 2;
            const x = Math.cos(a) * r * 0.36;
            const y = Math.sin(a) * r * 0.36;
            return <ellipse key={i} cx={x} cy={y} rx={r * 0.13} ry={r * 0.22} fill="#d7b98e" stroke={INK} strokeWidth={2.5} transform={`rotate(${(a * 180) / Math.PI + 90} ${x} ${y})`} />;
          })}
        </g>
      ) : (
        <circle cx={0} cy={-r * 0.7} r={r * 0.14} fill="#4e342e" stroke={INK} strokeWidth={3} />
      )}
    </g>
  );
};
