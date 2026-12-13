// Adereços de tornados: funil a girar com destroços, supercélula com nuvem-parede, granizo, ecrã de radar com
// "gancho", sirene, casa móvel (rulote) e viaduto.
import React from 'react';
import {INK, REllipse, RPath, RRect} from './rough';
import type {Item} from './types';

type PropFC = React.FC<{it: Item; t: number; lt: number; k: number; accent: string; dark?: boolean}>;
const num = (v: unknown, d: number) => (typeof v === 'number' ? v : d);
const str = (v: unknown, d: string) => (typeof v === 'string' ? v : d);
const SOLID = (fill: string, extra: object = {}) => ({fill, fillStyle: 'solid' as const, ...extra});
const rnd = (i: number, seed: number) => {
  const x = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------------- tornado; (0,0) = ponto de contacto com o chão. h altura, w largura no topo, base largura em baixo ----------------
export const Tornado: PropFC = ({it, t, k}) => {
  const h = num(it.h, 700);
  const w = num(it.w, 420);
  const base = num(it.base, 70);
  const col = str(it.color, '#8d8d8d');
  const debris = num(it.debris, 10);
  const spin = num(it.spin, 1);
  const n = 14;
  const left: string[] = [];
  const right: string[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n; // 0 = topo, 1 = chão
    const half = (w / 2) * Math.pow(1 - u, 1.6) + base / 2;
    const wob = Math.sin(u * 7 + t * 3 * spin) * 18 * (1 - u * 0.6) + Math.sin(t * 1.3) * 30 * u;
    const y = -h + u * h;
    left.push(`${(wob - half).toFixed(1)},${y.toFixed(1)}`);
    right.unshift(`${(wob + half).toFixed(1)},${y.toFixed(1)}`);
  }
  const bands = [0.12, 0.27, 0.42, 0.57, 0.72, 0.86];
  return (
    <g>
      <polygon points={[...left, ...right].join(' ')} fill={col} stroke={INK} strokeWidth={5} strokeLinejoin="round" opacity={0.95} />
      {bands.map((u0, i) => {
        const u = (u0 + ((t * 0.35 * spin) % 0.15)) % 1;
        const half = (w / 2) * Math.pow(1 - u, 1.6) + base / 2;
        const wob = Math.sin(u * 7 + t * 3 * spin) * 18 * (1 - u * 0.6) + Math.sin(t * 1.3) * 30 * u;
        const y = -h + u * h;
        return <path key={i} d={`M ${wob - half * 0.85} ${y} Q ${wob} ${y + 16} ${wob + half * 0.85} ${y - 4}`} stroke="#5f5f5f" strokeWidth={4} fill="none" strokeLinecap="round" />;
      })}
      {/* nuvem de pó na base */}
      {Array.from({length: Math.max(5, Math.round(base / 45))}).map((_, i, arr) => {
        const nd = arr.length;
        const rr = Math.min(base * 0.45, 55) + (i % 3) * 8;
        const cx = (i / (nd - 1) - 0.5) * (base + rr) + Math.sin(t * 2 + i) * 10 + Math.sin(t * 1.3) * 30;
        return <circle key={`d${i}`} cx={cx} cy={-rr * 0.55 - (i % 2) * 14} r={rr} fill="#a1887f" opacity={0.75} stroke={INK} strokeWidth={2.5} />;
      })}
      {/* destroços a orbitar */}
      {Array.from({length: debris}).map((_, i) => {
        const a = t * (2.5 + rnd(i, k) * 2) * spin + i * 2.1;
        const yy = -40 - rnd(i, k + 1) * h * 0.55;
        const u = 1 + yy / h;
        const rad = (w / 2) * Math.pow(1 - u, 1.6) + base * 0.9 + 30;
        const x = Math.cos(a) * rad + Math.sin(t * 1.3) * 30 * u;
        const front = Math.sin(a) > 0;
        const s = 8 + rnd(i, k + 2) * 14;
        return <rect key={`b${i}`} x={x - s / 2} y={yy - s / 4} width={s} height={s / 2} fill={i % 3 === 0 ? '#8d6e63' : i % 3 === 1 ? '#bdbdbd' : '#6d4c41'} stroke={INK} strokeWidth={2} transform={`rotate(${a * 60} ${x} ${yy})`} opacity={front ? 1 : 0.5} />;
      })}
    </g>
  );
};

// ---------------- supercélula: nuvem grande com bigorna e nuvem-parede a girar; (0,0) = base da nuvem ao centro. w ----------------
export const Supercell: PropFC = ({it, t, k}) => {
  const w = num(it.w, 1400);
  const col = str(it.color, '#4f5b66');
  const wall = it.wall !== false;
  const rot = (t * 20) % 360;
  return (
    <g>
      <RPath d={`M ${-w * 0.5} ${-w * 0.16} Q ${-w * 0.1} ${-w * 0.3} ${w * 0.55} ${-w * 0.27} L ${w * 0.25} ${-w * 0.18} Z`} o={SOLID('#78909c', {strokeWidth: 4})} k={k} />
      <RPath d={`M ${-w * 0.45} 0 Q ${-w * 0.5} ${-w * 0.1} ${-w * 0.3} ${-w * 0.14} Q ${-w * 0.15} ${-w * 0.26} ${w * 0.05} ${-w * 0.2} Q ${w * 0.3} ${-w * 0.22} ${w * 0.35} ${-w * 0.1} Q ${w * 0.5} ${-w * 0.06} ${w * 0.45} 0 Z`}
        o={SOLID(col, {strokeWidth: 5})} k={k + 1} />
      {wall && (
        <g>
          <RPath d={`M ${-w * 0.13} -4 Q ${-w * 0.12} ${w * 0.075} 0 ${w * 0.075} Q ${w * 0.12} ${w * 0.075} ${w * 0.13} -4 Z`} o={SOLID('#3c464f', {strokeWidth: 4.5})} k={k + 2} />
          <ellipse cx={0} cy={w * 0.035} rx={w * 0.1} ry={w * 0.022} fill="none" stroke="#90a4ae" strokeWidth={3} strokeDasharray="30 18" transform={`rotate(0)`} strokeDashoffset={-rot} />
        </g>
      )}
    </g>
  );
};

// ---------------- granizo a cair; (0,0) = topo ao centro. w, h, n, size ----------------
export const Hail: PropFC = ({it, t}) => {
  const w = num(it.w, 1600);
  const h = num(it.h, 800);
  const n = num(it.n, 30);
  const size = num(it.size, 14);
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const x = (rnd(i, 3) - 0.5) * w;
        const sp = 600 + rnd(i, 5) * 300;
        const y = ((rnd(i, 7) * h + t * sp) % h);
        const r = size * (0.6 + rnd(i, 9) * 0.8);
        return <circle key={i} cx={x} cy={y} r={r} fill="#eceff1" stroke={INK} strokeWidth={2.5} />;
      })}
    </g>
  );
};

// ---------------- ecrã de radar com eco em gancho; (0,0) = centro. r, hook (mostra o gancho) ----------------
export const Radar: PropFC = ({it, t, k}) => {
  const r = num(it.r, 220);
  const a = (t * 1.6) % (Math.PI * 2);
  const hook = it.hook !== false;
  return (
    <g>
      <REllipse cx={0} cy={0} w={r * 2.15} h={r * 2.15} o={SOLID('#263238', {strokeWidth: 6})} k={k} />
      <circle cx={0} cy={0} r={r} fill="#0b2a1a" stroke="#43a047" strokeWidth={3} />
      {[0.33, 0.66].map((u, i) => <circle key={i} cx={0} cy={0} r={r * u} fill="none" stroke="#2e7d32" strokeWidth={2} />)}
      <line x1={-r} y1={0} x2={r} y2={0} stroke="#2e7d32" strokeWidth={2} />
      <line x1={0} y1={-r} x2={0} y2={r} stroke="#2e7d32" strokeWidth={2} />
      {hook && (
        <g>
          <path d={`M ${-r * 0.55} ${-r * 0.35} Q ${-r * 0.1} ${-r * 0.5} ${r * 0.2} ${-r * 0.15} Q ${r * 0.35} ${r * 0.1} ${r * 0.15} ${r * 0.3} Q ${-r * 0.05} ${r * 0.38} ${r * 0.02} ${r * 0.18} Q ${r * 0.12} ${0} ${-r * 0.1} ${-r * 0.18} Q ${-r * 0.35} ${-r * 0.25} ${-r * 0.55} ${-r * 0.35} Z`} fill="#43a047" opacity={0.85} />
          <path d={`M ${-r * 0.3} ${-r * 0.3} Q ${0} ${-r * 0.35} ${r * 0.12} ${-r * 0.12} Q ${r * 0.2} ${r * 0.06} ${r * 0.08} ${r * 0.18}`} stroke="#fdd835" strokeWidth={r * 0.09} fill="none" strokeLinecap="round" />
          <path d={`M ${-r * 0.12} ${-r * 0.24} Q ${r * 0.05} ${-r * 0.22} ${r * 0.1} ${-r * 0.05}`} stroke="#e53935" strokeWidth={r * 0.07} fill="none" strokeLinecap="round" />
        </g>
      )}
      <path d={`M 0 0 L ${Math.cos(a) * r} ${Math.sin(a) * r} A ${r} ${r} 0 0 0 ${Math.cos(a - 0.5) * r} ${Math.sin(a - 0.5) * r} Z`} fill="#69f0ae" opacity={0.25} />
      <line x1={0} y1={0} x2={Math.cos(a) * r} y2={Math.sin(a) * r} stroke="#69f0ae" strokeWidth={4} />
    </g>
  );
};

// ---------------- sirene num poste; (0,0) = pé do poste. h, on (ondas de som) ----------------
export const Siren: PropFC = ({it, t, k}) => {
  const h = num(it.h, 520);
  const on = it.on !== false;
  return (
    <g>
      <RRect x={-10} y={-h} w={20} h={h} o={SOLID('#9e9e9e', {strokeWidth: 4})} k={k} />
      <RPath d={`M -60 ${-h - 40} L 60 ${-h - 40} L 40 ${-h + 10} L -40 ${-h + 10} Z`} o={SOLID('#fdd835', {strokeWidth: 4.5})} k={k + 1} />
      <ellipse cx={0} cy={-h - 40} rx={60} ry={14} fill="#424242" stroke={INK} strokeWidth={3} />
      {on && [0, 1, 2].map((i) => {
        const p = ((t * 1.5 + i / 3) % 1);
        const rr = 60 + p * 180;
        return (
          <g key={i} opacity={1 - p}>
            <path d={`M ${-rr * 0.6} ${-h - 15 - rr * 0.5} A ${rr} ${rr} 0 0 0 ${-rr * 0.6} ${-h - 15 + rr * 0.5}`} stroke="#e53935" strokeWidth={6} fill="none" />
            <path d={`M ${rr * 0.6} ${-h - 15 - rr * 0.5} A ${rr} ${rr} 0 0 1 ${rr * 0.6} ${-h - 15 + rr * 0.5}`} stroke="#e53935" strokeWidth={6} fill="none" />
          </g>
        );
      })}
    </g>
  );
};

// ---------------- casa móvel (rulote); (0,0) = chão ao centro. tip: graus de inclinação, lift: px no ar ----------------
export const Trailer: PropFC = ({it, k}) => {
  const tip = num(it.tip, 0);
  const lift = num(it.lift, 0);
  const col = str(it.color, '#e0e0e0');
  return (
    <g transform={`translate(0 ${-lift}) rotate(${tip} 0 -60)`}>
      <RRect x={-230} y={-170} w={460} h={140} o={SOLID(col, {strokeWidth: 5})} k={k} />
      <rect x={-230} y={-120} width={460} height={16} fill="#4fc3f7" opacity={0.8} />
      {[-150, -40, 70].map((x, i) => <RRect key={i} x={x} y={-150} w={60} h={44} o={SOLID('#b3e5fc', {strokeWidth: 3.5})} k={k + 1 + i} />)}
      <RRect x={160} y={-150} w={44} h={110} o={SOLID('#8d6e63', {strokeWidth: 3.5})} k={k + 5} />
      <circle cx={-120} cy={-22} r={22} fill="#424242" stroke={INK} strokeWidth={4} />
      <circle cx={-60} cy={-22} r={22} fill="#424242" stroke={INK} strokeWidth={4} />
    </g>
  );
};

// ---------------- viaduto de autoestrada; (0,0) = chão ao centro. w, h ----------------
export const Overpass: PropFC = ({it, k}) => {
  const w = num(it.w, 1100);
  const h = num(it.h, 320);
  return (
    <g>
      <RRect x={-w / 2} y={-h - 60} w={w} h={60} o={SOLID('#bdbdbd', {strokeWidth: 5})} k={k} />
      <rect x={-w / 2} y={-h - 72} width={w} height={14} fill="#9e9e9e" stroke={INK} strokeWidth={3} />
      <RRect x={-w / 2 + 40} y={-h} w={70} h={h} o={SOLID('#9e9e9e', {strokeWidth: 4.5})} k={k + 1} />
      <RRect x={w / 2 - 110} y={-h} w={70} h={h} o={SOLID('#9e9e9e', {strokeWidth: 4.5})} k={k + 2} />
      <path d={`M ${-w / 2 + 120} ${-h + 20} L ${-w / 2 + 120} -6 M ${w / 2 - 120} ${-h + 20} L ${w / 2 - 120} -6`} stroke="#757575" strokeWidth={4} strokeDasharray="12 10" />
    </g>
  );
};
