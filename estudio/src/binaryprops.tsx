// Adereços de estrelas duplas: par de estrelas a orbitar o centro comum (com planeta à volta de uma ou das duas),
// trajetória de órbita tracejada, sombra no chão, relógio de sol com duas sombras e zona habitável à volta de uma estrela.
import React from 'react';
import {INK, InkText, RCircle, RLine} from './rough';
import type {Item} from './types';

type PropFC = React.FC<{it: Item; t: number; lt: number; k: number; accent: string; dark?: boolean}>;
const num = (v: unknown, d: number) => (typeof v === 'number' ? v : d);
const str = (v: unknown, d: string) => (typeof v === 'string' ? v : d);
const SOLID = (fill: string, extra: object = {}) => ({fill, fillStyle: 'solid' as const, ...extra});
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);

// estrela simples com brilho; usada dentro dos outros adereços
const Star: React.FC<{x: number; y: number; r: number; color: string; k: number; t: number}> = ({x, y, r, color, k, t}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r * (1.45 + Math.sin(t * 2 + r) * 0.03)} fill={color} opacity={0.25} />
    <circle r={r * 1.18} fill={color} opacity={0.35} />
    <RCircle cx={0} cy={0} d={r * 2} o={SOLID(color, {strokeWidth: 4})} k={k} />
  </g>
);

// ---------------- par de estrelas; (0,0) = centro de massa ----------------
// sep (distância entre as estrelas), r1, r2, c1, c2, speed (graus/s), tilt (achatamento vertical 0–1),
// planet: 'p' (à volta das duas) | 's' (à volta da estrela 1) | '' ; prx (raio da órbita do planeta), pspeed, orbits (bool: mostra trajetórias)
export const BinaryPair: PropFC = ({it, t, lt, k}) => {
  const sep = num(it.sep, 260);
  const r1 = num(it.r1, 60), r2 = num(it.r2, 45);
  const c1 = str(it.c1, '#ffd54a'), c2 = str(it.c2, '#ff8a65');
  const speed = num(it.speed, 40);
  const tilt = num(it.tilt, 0.45);
  const planet = str(it.planet, '');
  const show = it.orbits !== false;
  // a estrela mais pequena (mais leve) fica mais longe do centro de massa
  const m1 = r1 * r1, m2 = r2 * r2;
  const d1 = (sep * m2) / (m1 + m2), d2 = (sep * m1) / (m1 + m2);
  const a = ((speed * lt) * Math.PI) / 180;
  const s1 = {x: Math.cos(a) * d1, y: Math.sin(a) * d1 * tilt};
  const s2 = {x: -Math.cos(a) * d2, y: -Math.sin(a) * d2 * tilt};
  const prx = num(it.prx, planet === 's' ? r1 * 2.6 : sep * 1.9);
  const pspeed = num(it.pspeed, speed * (planet === 's' ? 1.8 : 0.35));
  const pa = ((pspeed * lt + 200) * Math.PI) / 180;
  const pc = planet === 's' ? s1 : {x: 0, y: 0};
  const p = {x: pc.x + Math.cos(pa) * prx, y: pc.y + Math.sin(pa) * prx * tilt};
  const dash = {fill: 'none', stroke: '#ffffff', strokeWidth: 3, strokeDasharray: '10 12', opacity: 0.55};
  // desenha primeiro o que está "atrás" (y menor)
  const bodies = [
    {y: s1.y, el: <Star key="s1" x={s1.x} y={s1.y} r={r1} color={c1} k={k} t={t} />},
    {y: s2.y, el: <Star key="s2" x={s2.x} y={s2.y} r={r2} color={c2} k={k + 1} t={t} />},
  ];
  if (planet) {
    bodies.push({y: p.y, el: (
      <g key="p" transform={`translate(${p.x} ${p.y})`}>
        <RCircle cx={0} cy={0} d={44} o={SOLID('#4fc3f7', {strokeWidth: 4})} k={k + 2} />
        <path d="M -12 -8 q 8 -8 16 0 q 4 8 -6 10 z" fill="#66bb6a" />
      </g>
    )});
  }
  bodies.sort((u, v) => u.y - v.y);
  return (
    <g>
      {show && <ellipse rx={d1} ry={d1 * tilt} {...dash} />}
      {show && <ellipse rx={d2} ry={d2 * tilt} {...dash} />}
      {show && planet && <ellipse cx={pc.x} cy={pc.y} rx={prx} ry={prx * tilt} {...dash} stroke="#81d4fa" />}
      <circle r={6} fill="#ffffff" opacity={0.7} />
      {bodies.map((b) => b.el)}
    </g>
  );
};

// ---------------- trajetória de órbita tracejada; (0,0) = centro. rx, ry, color, draw (s para desenhar) ----------------
export const OrbitPath: PropFC = ({it, lt}) => {
  const rx = num(it.rx, 400), ry = num(it.ry, 160);
  const draw = num(it.draw, 1.2);
  const len = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
  const p = draw > 0 ? easeOut(lt / draw) : 1;
  return (
    <g>
      <ellipse rx={rx} ry={ry} fill="none" stroke={str(it.color, '#ffffff')} strokeWidth={num(it.width, 4)} opacity={0.7}
        strokeDasharray={`${len * p} ${len}`} />
      <ellipse rx={rx} ry={ry} fill="none" stroke={INK} strokeWidth={2} opacity={0.15 * p} strokeDasharray="8 14" />
    </g>
  );
};

// ---------------- sombra no chão; (0,0) = pés. len (negativo = para a esquerda), h, color, opacity, grow (s) ----------------
export const GroundShadow: PropFC = ({it, lt}) => {
  const len = num(it.len, 220);
  const h = num(it.h, 40);
  const grow = num(it.grow, 0.6);
  const p = grow > 0 ? easeOut(lt / grow) : 1;
  const L = len * p;
  const dir = L < 0 ? -1 : 1;
  const w = Math.abs(L);
  return (
    <path d={`M 0 ${-h * 0.15} C ${dir * w * 0.3} ${-h * 0.6} ${dir * w * 0.85} ${-h * 0.5} ${dir * w} ${0} C ${dir * w * 0.85} ${h * 0.5} ${dir * w * 0.3} ${h * 0.6} 0 ${h * 0.15} Z`}
      fill={str(it.color, '#3d3a45')} opacity={num(it.opacity, 0.6)} />
  );
};

// ---------------- relógio de sol; (0,0) = centro do mostrador. w, a1, a2 (ângulos das sombras em graus, 0 = para cima),
// c1, c2 (cores das sombras), labels (bool: mostra "12", "3", "9") ----------------
export const Sundial: PropFC = ({it, lt, k}) => {
  const w = num(it.w, 420);
  const h = w * 0.36;
  const a1 = num(it.a1, -40), a2 = num(it.a2, 55);
  const c1 = str(it.c1, '#5d4f73'), c2 = str(it.c2, '#8d4f4f');
  const p = easeOut(lt / 0.8);
  const shadow = (deg: number, col: string, key: string) => {
    const r = ((deg - 90) * Math.PI) / 180;
    const L = w * 0.44 * p;
    const ex = Math.cos(r) * L, ey = Math.sin(r) * L * (h / w) * 2;
    const nx = -Math.sin(r) * 22, ny = Math.cos(r) * 22 * (h / w) * 2;
    return <path key={key} d={`M ${nx} ${ny} L ${ex} ${ey} L ${-nx} ${-ny} Z`} fill={col} opacity={0.85} />;
  };
  return (
    <g>
      <ellipse cx={0} cy={h * 0.18} rx={w * 0.52} ry={h * 0.62} fill="#9e9e9e" stroke={INK} strokeWidth={4} />
      <ellipse cx={0} cy={0} rx={w * 0.5} ry={h * 0.5} fill="#e0e0e0" stroke={INK} strokeWidth={4} />
      {Array.from({length: 12}).map((_, i) => {
        const r = ((i * 30 - 90) * Math.PI) / 180;
        const x = Math.cos(r), y = Math.sin(r);
        return <RLine key={i} x1={x * w * 0.4} y1={y * h * 0.4} x2={x * w * 0.47} y2={y * h * 0.47} o={{stroke: INK, strokeWidth: 4}} k={k + i} />;
      })}
      {it.labels !== false && (
        <g>
          <InkText x={0} y={-h * 0.33} text="12" size={30} />
          <InkText x={w * 0.33} y={0} text="3" size={30} />
          <InkText x={-w * 0.33} y={0} text="9" size={30} />
        </g>
      )}
      {shadow(a1, c1, 'a')}
      {it.a2 !== null && shadow(a2, c2, 'b')}
      <path d={`M -10 0 L 0 ${-h * 0.9} L 10 0 Z`} fill="#757575" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    </g>
  );
};

// ---------------- zona habitável vista de cima; (0,0) = estrela. r1 (início da zona verde), r2 (fim), r3 (limite exterior),
// color (estrela), sr (raio da estrela), planet (raio da órbita do planeta; 0 = sem planeta), pcol, labels (bool) ----------------
export const HabZone: PropFC = ({it, t, lt, k}) => {
  const r1 = num(it.r1, 220), r2 = num(it.r2, 340), r3 = num(it.r3, 520);
  const ry = num(it.tilt, 0.42);
  const p = easeOut(lt / 0.9);
  const sr = num(it.sr, 60);
  const pr = num(it.planet, 0);
  const pa = (t * num(it.pspeed, 25) * Math.PI) / 180;
  const ring = (ro: number, ri: number, col: string, op: number, key: string) => (
    <path key={key} fillRule="evenodd" fill={col} opacity={op * p}
      d={`M ${-ro} 0 A ${ro} ${ro * ry} 0 1 0 ${ro} 0 A ${ro} ${ro * ry} 0 1 0 ${-ro} 0 Z M ${-ri} 0 A ${ri} ${ri * ry} 0 1 1 ${ri} 0 A ${ri} ${ri * ry} 0 1 1 ${-ri} 0 Z`} />
  );
  return (
    <g>
      {ring(r3, r2, '#4fc3f7', 0.35, 'c')}
      {ring(r2, r1, '#66bb6a', 0.6, 'h')}
      {ring(r1, sr * 1.3, '#ef5350', 0.4, 'w')}
      {pr > 0 && <ellipse rx={pr} ry={pr * ry} fill="none" stroke="#ffffff" strokeWidth={3} strokeDasharray="10 12" opacity={0.7} />}
      <Star x={0} y={0} r={sr} color={str(it.color, '#ffd54a')} k={k} t={t} />
      {pr > 0 && (
        <g transform={`translate(${Math.cos(pa) * pr} ${Math.sin(pa) * pr * ry})`}>
          <RCircle cx={0} cy={0} d={40} o={SOLID(str(it.pcol, '#4fc3f7'), {strokeWidth: 4})} k={k + 3} />
        </g>
      )}
      {it.labels !== false && (
        <g opacity={p}>
          <InkText x={0} y={-(r1 + sr * 1.3) / 2 * ry - 6} text="TOO HOT" size={30} fill="#ffffff" stroke={INK} sw={6} />
          <InkText x={0} y={-(r1 + r2) / 2 * ry - 4} text="JUST RIGHT" size={30} fill="#ffffff" stroke={INK} sw={6} />
          <InkText x={0} y={-(r2 + r3) / 2 * ry - 4} text="TOO COLD" size={30} fill="#ffffff" stroke={INK} sw={6} />
        </g>
      )}
    </g>
  );
};
