// Adereços para trovoadas: raio que desce por etapas (líder) e descarga brilhante, faíscas que sobem do chão,
// figuras de Lichtenberg na pele, fulgurito (vidro feito por um raio na areia) e um arranha-céus com antena.
import React from 'react';
import {INK, RPath} from './rough';
import type {Item} from './types';

type PropFC = React.FC<{it: Item; t: number; lt: number; k: number; accent: string; dark?: boolean}>;
const num = (v: unknown, d: number) => (typeof v === 'number' ? v : d);
const str = (v: unknown, d: string) => (typeof v === 'string' ? v : d);
const SOLID = (fill: string, extra: object = {}) => ({fill, fillStyle: 'solid' as const, ...extra});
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

// caminho em ziguezague do topo (0,0) até (dx, h), com ramos
const boltPath = (seed: number, h: number, dx: number, nb: number) => {
  const r = rand(seed);
  const n = Math.max(6, Math.round(h / 55));
  const main: [number, number][] = [[0, 0]];
  for (let i = 1; i <= n; i++) {
    const f = i / n;
    main.push([dx * f + (i === n ? 0 : (r() - 0.5) * 90), h * f + (i === n ? 0 : (r() - 0.5) * 20)]);
  }
  const branches: [number, number][][] = [];
  for (let b = 0; b < nb; b++) {
    const s = 1 + Math.floor(r() * (n - 3));
    const dir = r() < 0.5 ? -1 : 1;
    const pts: [number, number][] = [main[s]];
    const m = 2 + Math.floor(r() * 3);
    for (let j = 1; j <= m; j++) {
      const [px, py] = pts[pts.length - 1];
      pts.push([px + dir * (25 + r() * 45), py + 30 + r() * 40]);
    }
    branches.push(pts);
  }
  return {main, branches, n};
};

const poly = (pts: [number, number][]) => pts.map((p) => p.join(',')).join(' ');

// raio (origem: base da nuvem). h = comprimento; dx = desvio do ponto de impacto; seed; branches;
// grow = segundos a descer por etapas (líder, ténue); bright = descarga principal, branca e a piscar
export const Lightning: PropFC = ({it, t, lt}) => {
  const h = num(it.h, 700);
  const {main, branches, n} = boltPath(num(it.seed, 7), h, num(it.dx, 0), num(it.branches, 4));
  const bright = !!it.bright;
  const grow = num(it.grow, 0);
  if (!bright) {
    const p = grow > 0 ? clamp(lt / grow) : 1;
    const shown = Math.max(1, Math.floor(p * n));
    const pts = main.slice(0, shown + 1);
    const tip = pts[pts.length - 1];
    return (
      <g>
        <polyline points={poly(pts)} fill="none" stroke="#e1bee7" strokeWidth={14} opacity={0.35} strokeLinejoin="round" />
        <polyline points={poly(pts)} fill="none" stroke="#f3e5f5" strokeWidth={5} strokeLinejoin="round" />
        {branches.map((b, i) => (main.indexOf(b[0]) < shown ? <polyline key={i} points={poly(b)} fill="none" stroke="#f3e5f5" strokeWidth={3} opacity={0.8} /> : null))}
        {p < 1 && <circle cx={tip[0]} cy={tip[1]} r={10 + Math.sin(t * 40) * 3} fill="#fff" opacity={0.9} />}
      </g>
    );
  }
  const fl = 0.7 + 0.3 * Math.abs(Math.sin(t * 31)) * (Math.sin(t * 7) > -0.2 ? 1 : 0.4);
  return (
    <g>
      <polyline points={poly(main)} fill="none" stroke={str(it.glow, '#ffffff')} strokeWidth={30 + 30 * fl} opacity={0.15 + 0.25 * fl} strokeLinejoin="round" />
      {branches.map((b, i) => (
        <polyline key={i} points={poly(b)} fill="none" stroke="#fffde7" strokeWidth={6} opacity={0.85} strokeLinejoin="round" />
      ))}
      <polyline points={poly(main)} fill="none" stroke="#fff176" strokeWidth={18} strokeLinejoin="round" />
      <polyline points={poly(main)} fill="none" stroke="#ffffff" strokeWidth={8} strokeLinejoin="round" />
    </g>
  );
};

// faíscas que sobem de um ponto (origem: no chão / no topo da cabeça). h = altura; n
export const Streamer: PropFC = ({it, t}) => {
  const h = num(it.h, 110);
  const n = num(it.n, 3);
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const r = rand(i * 13 + Math.floor(t * 12));
    const pts: [number, number][] = [[(i - (n - 1) / 2) * 18, 0]];
    for (let j = 1; j <= 4; j++) pts.push([pts[j - 1][0] + (r() - 0.5) * 30, -(h * j) / 4 * (0.7 + r() * 0.3)]);
    out.push(<polyline key={i} points={poly(pts)} fill="none" stroke="#ffffff" strokeWidth={6} opacity={0.75 + r() * 0.25} strokeLinejoin="round" />);
    out.push(<polyline key={`g${i}`} points={poly(pts)} fill="none" stroke="#e1bee7" strokeWidth={16} opacity={0.35} strokeLinejoin="round" />);
  }
  return <g>{out}</g>;
};

// figura de Lichtenberg: padrão em forma de feto na pele (origem: base). size; grow = segundos a aparecer
export const Lichtenberg: PropFC = ({it, lt}) => {
  const size = num(it.size, 260);
  const p = clamp(lt / num(it.grow, 1.2));
  const col = str(it.color, '#e57373');
  const r = rand(num(it.seed, 3));
  const segs: React.ReactNode[] = [];
  let key = 0;
  const grow = (x: number, y: number, ang: number, len: number, w: number, depth: number) => {
    if (depth > 6 || len < 6) return;
    const x2 = x + Math.cos(ang) * len;
    const y2 = y + Math.sin(ang) * len;
    if (depth / 6 <= p + 0.01) segs.push(<line key={key++} x1={x} y1={y} x2={x2} y2={y2} stroke={col} strokeWidth={w} strokeLinecap="round" />);
    // um ramo principal que continua e ramos laterais curtos, como um feto
    grow(x2, y2, ang + (r() - 0.5) * 0.35, len * 0.8, Math.max(1.5, w * 0.8), depth + 1);
    for (const sd of [-1, 1]) {
      grow(x2, y2, ang + sd * (0.7 + r() * 0.4), len * (0.45 + r() * 0.15), Math.max(1.5, w * 0.6), depth + 1);
    }
  };
  grow(0, 0, -Math.PI / 2, size * 0.24, 9, 0);
  return <g opacity={0.9}>{segs}</g>;
};

// fulgurito: tubo de vidro retorcido feito por um raio na areia (origem: centro). h
export const Fulgurite: PropFC = ({it, k}) => {
  const h = num(it.h, 360);
  const pts: string[] = [];
  const back: string[] = [];
  for (let i = 0; i <= 10; i++) {
    const y = -h / 2 + (h * i) / 10;
    const w = 26 + Math.sin(i * 1.9) * 9 + (i % 3) * 4;
    const x = Math.sin(i * 0.9) * 22;
    pts.push(`${x - w} ${y}`);
    back.unshift(`${x + w} ${y}`);
  }
  const d = `M ${pts.join(' L ')} L ${back.join(' L ')} Z`;
  return (
    <g>
      <RPath d={d} o={SOLID(str(it.color, '#d7ccc8'), {strokeWidth: 5})} k={k} />
      {[0.2, 0.45, 0.7].map((f, i) => (
        <line key={i} x1={Math.sin(i * 2) * 10 - 8} y1={-h / 2 + h * f} x2={Math.sin(i * 2) * 10 + 4} y2={-h / 2 + h * f + 40} stroke="#ffffff" strokeWidth={6} strokeLinecap="round" opacity={0.7} />
      ))}
    </g>
  );
};

// arranha-céus com antena (origem: base ao centro). h = altura total sem antena
export const Tower: PropFC = ({it, k, dark}) => {
  const h = num(it.h, 760);
  const col = str(it.color, '#b0bec5');
  const tiers = [
    [220, h * 0.62],
    [160, h * 0.2],
    [100, h * 0.1],
    [50, h * 0.08],
  ];
  let y = 0;
  const parts: React.ReactNode[] = [];
  tiers.forEach(([w, th], i) => {
    parts.push(<RPath key={i} d={`M ${-w / 2} ${-y} L ${w / 2} ${-y} L ${w / 2} ${-y - th} L ${-w / 2} ${-y - th} Z`} o={SOLID(col, {strokeWidth: 5})} k={k + i} />);
    for (let wy = y + 30; wy < y + th - 20; wy += 46) {
      for (let wx = -w / 2 + 22; wx < w / 2 - 20; wx += 34) {
        parts.push(<rect key={`${i}-${wx}-${wy}`} x={wx} y={-wy - 18} width={14} height={20} fill={dark ? '#ffe082' : '#78909c'} opacity={dark ? 0.8 : 0.6} />);
      }
    }
    y += th;
  });
  return (
    <g>
      {parts}
      <line x1={0} y1={-y} x2={0} y2={-y - 150} stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <circle cx={0} cy={-y - 150} r={8} fill="#ef5350" stroke={INK} strokeWidth={3} />
    </g>
  );
};
