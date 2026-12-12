// Adereços de vulcões: vulcão em cone (com fumo, erupção, fontes e rios de lava), lago de lava com crosta
// e bolhas, coluna de cinzas que cresce, nuvem piroclástica que rola pelo chão e bombas de lava.
import React from 'react';
import {INK, RPath, RPoly} from './rough';
import type {Item} from './types';

type PropFC = React.FC<{it: Item; t: number; lt: number; k: number; accent: string; dark?: boolean}>;
const num = (v: unknown, d: number) => (typeof v === 'number' ? v : d);
const str = (v: unknown, d: string) => (typeof v === 'string' ? v : d);
const SOLID = (fill: string, extra: object = {}) => ({fill, fillStyle: 'solid' as const, ...extra});
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);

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

const LAVA = '#ff6d00';
const LAVA2 = '#ffab00';

// nuvem fofa feita de círculos; (0,0) = base ao centro
const Puffs: React.FC<{w: number; h: number; n: number; seed: number; fill: string; t: number}> = ({w, h, n, seed, fill, t}) => {
  const r = rand(seed);
  const pts = Array.from({length: n}).map(() => [(r() - 0.5) * w, -r() * h, 0.35 + r() * 0.5, r() * 6] as const);
  return (
    <g>
      {pts.map(([x, y, s, ph], i) => (
        <circle key={`o${i}`} cx={x} cy={y} r={w * 0.24 * s + 6 + Math.sin(t * 1.5 + ph) * 3} fill={INK} />
      ))}
      {pts.map(([x, y, s, ph], i) => (
        <circle key={`i${i}`} cx={x} cy={y} r={w * 0.24 * s + Math.sin(t * 1.5 + ph) * 3} fill={fill} />
      ))}
    </g>
  );
};

// ---------------- vulcão; (0,0) = base ao centro ----------------
export const Volcano: PropFC = ({it, t, lt, k}) => {
  const w = num(it.w, 900);
  const h = num(it.h, 460);
  const cw = w * 0.16;
  const erupt = !!it.erupt;
  const smoke = it.smoke !== false;
  const flows = num(it.flows, erupt ? 1 : 0);
  const g = easeOut(lt / 1.5);
  const r = rand(40 + k);
  return (
    <g>
      {smoke && !erupt && (
        <g transform={`translate(${Math.sin(t * 0.6) * 10} ${-h - 20})`}>
          <Puffs w={cw * 2.2} h={180} n={7} seed={k + 3} fill="#cfd8dc" t={t} />
        </g>
      )}
      {erupt && (
        <g>
          <g transform={`translate(0 ${-h - 40})`}>
            <Puffs w={w * 0.55 * (0.5 + 0.5 * g)} h={380 * g} n={20} seed={k + 5} fill="#757575" t={t} />
          </g>
          {/* fonte de lava */}
          <path d={`M ${-cw * 0.4} ${-h} Q 0 ${-h - 260 * g - Math.sin(t * 9) * 20} ${cw * 0.4} ${-h} Z`} fill={LAVA2} stroke={INK} strokeWidth={4} />
          {Array.from({length: 10}).map((_, i) => {
            const ph = (t * 0.9 + r()) % 1;
            const dir = r() < 0.5 ? -1 : 1;
            const vx = dir * (60 + r() * 220);
            const vy = 300 + r() * 250;
            const x = vx * ph;
            const y = -h - vy * ph + 520 * ph * ph;
            return <circle key={i} cx={x} cy={y} r={7 + r() * 8} fill={LAVA} stroke={INK} strokeWidth={3} opacity={1 - ph * 0.3} />;
          })}
        </g>
      )}
      <RPoly pts={[[-w / 2, 0], [-cw, -h], [-cw * 0.55, -h + 18], [cw * 0.55, -h + 18], [cw, -h], [w / 2, 0]]} o={SOLID(str(it.color, '#6d4c41'), {strokeWidth: 5, roughness: 0.8})} k={k} />
      <path d={`M ${-cw} ${-h} Q 0 ${-h + 30} ${cw} ${-h}`} fill={erupt || it.glow ? LAVA : '#4e342e'} stroke={INK} strokeWidth={4} />
      {/* rios de lava pelas encostas */}
      {Array.from({length: flows}).map((_, i) => {
        const side = i % 2 === 0 ? 1 : -1;
        const len = clamp(lt / 3 - i * 0.2);
        const x0 = side * cw * 0.6;
        const x1 = side * (cw + (w / 2 - cw) * 0.75 * len);
        const y1 = -h + h * 0.9 * len;
        return (
          <path key={`f${i}`} d={`M ${x0} ${-h + 10} Q ${(x0 + x1) / 2 + side * 30} ${(-h + y1) / 2} ${x1} ${y1}`}
            fill="none" stroke={LAVA} strokeWidth={22} strokeLinecap="round" />
        );
      })}
      {/* rochas */}
      <path d={`M ${-w * 0.3} ${-h * 0.3} l 40 -10 M ${w * 0.22} ${-h * 0.45} l 30 8`} stroke={INK} strokeWidth={3.5} />
    </g>
  );
};

// ---------------- lago de lava; (0,0) = superfície ao centro ----------------
export const LavaLake: PropFC = ({it, t, k}) => {
  const w = num(it.w, 2100);
  const d = num(it.d, 340);
  const r = rand(70 + k);
  const cracks = Array.from({length: 7}).map(() => {
    const x = (r() - 0.5) * w * 0.9;
    const y = r() * d * 0.5;
    return `M ${x} ${y} l ${30 + r() * 60} ${(r() - 0.5) * 40} l ${30 + r() * 50} ${(r() - 0.5) * 40}`;
  });
  return (
    <g>
      <defs>
        <linearGradient id={`lv${k}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={LAVA2} />
          <stop offset="1" stopColor="#d50000" />
        </linearGradient>
      </defs>
      <ellipse cx={0} cy={-6} rx={w * 0.5} ry={60} fill="#ff9100" opacity={0.18 + Math.sin(t * 2) * 0.04} />
      <RPath d={`M ${-w / 2} 0 Q 0 -24 ${w / 2} 0 L ${w / 2} ${d} L ${-w / 2} ${d} Z`} o={{fill: `url(#lv${k})`, fillStyle: 'solid', strokeWidth: 5, roughness: 0.6}} k={k} />
      {cracks.map((c, i) => (
        <path key={i} d={c} stroke="#3e2723" strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.75} />
      ))}
      {Array.from({length: 6}).map((_, i) => {
        const x = (r() - 0.5) * w * 0.8;
        const ph = (t * 0.7 + r()) % 1;
        return <circle key={`b${i}`} cx={x} cy={-4} r={10 + ph * 22} fill="none" stroke={LAVA2} strokeWidth={5} opacity={1 - ph} />;
      })}
    </g>
  );
};

// ---------------- coluna de cinzas que cresce; (0,0) = base ----------------
export const AshPlume: PropFC = ({it, t, lt, k}) => {
  const h = num(it.h, 800) * easeOut(lt / num(it.growDur, 2.5));
  const w = num(it.w, 500);
  const col = str(it.color, '#616161');
  const r = rand(90 + k);
  const n = 16;
  const balls = Array.from({length: n}).map((_, i) => {
    const f = i / (n - 1);
    const spread = w * (0.25 + f * f * 0.9);
    return [(r() - 0.5) * spread * 0.6 + Math.sin(t + i) * 6, -f * h, spread * 0.32] as const;
  });
  return (
    <g>
      {balls.map(([x, y, rr], i) => <circle key={`o${i}`} cx={x} cy={y} r={rr + 6} fill={INK} />)}
      {balls.map(([x, y, rr], i) => <circle key={`i${i}`} cx={x} cy={y} r={rr} fill={i % 3 === 0 ? '#757575' : col} />)}
      {it.lightning ? (
        <path d={`M ${w * 0.1} ${-h * 0.55} l -30 60 l 26 0 l -36 80`} stroke="#fff59d" strokeWidth={7} fill="none" strokeLinejoin="round" opacity={Math.sin(t * 17) > 0.6 ? 1 : 0} />
      ) : null}
    </g>
  );
};

// ---------------- nuvem piroclástica a rolar pelo chão; (0,0) = frente da nuvem no chão ----------------
export const PyroFlow: PropFC = ({it, t, k}) => {
  const w = num(it.w, 900);
  const h = num(it.h, 360);
  const r = rand(110 + k);
  const n = 14;
  const balls = Array.from({length: n}).map((_, i) => {
    const rr = 60 + r() * 90;
    return [-r() * w + Math.sin(t * 3 + i) * 8, -r() * h * 0.8 - rr * 0.4, rr] as const;
  });
  return (
    <g>
      {balls.map(([x, y, rr], i) => <circle key={`o${i}`} cx={x} cy={y} r={rr + 6} fill={INK} />)}
      {balls.map(([x, y, rr], i) => <circle key={`i${i}`} cx={x} cy={y} r={rr} fill={i % 2 ? '#8d8d8d' : '#a1887f'} />)}
      <ellipse cx={-w * 0.4} cy={-10} rx={w * 0.6} ry={26} fill="#ff6d00" opacity={0.35} />
    </g>
  );
};

// ---------------- bomba de lava (rocha incandescente) ----------------
export const LavaBomb: PropFC = ({it, t, k}) => {
  const rr = num(it.r, 40);
  return (
    <g>
      <path d={`M ${-rr * 0.6} ${-rr * 0.6} L ${-rr * 3} ${-rr * 3.2}`} stroke="#ffab00" strokeWidth={rr * 0.8} strokeLinecap="round" opacity={0.5} />
      <RPath d={`M ${-rr} 0 Q ${-rr} ${-rr} 0 ${-rr} Q ${rr * 1.1} ${-rr * 0.9} ${rr} 0 Q ${rr * 0.8} ${rr} 0 ${rr} Q ${-rr * 0.9} ${rr * 0.9} ${-rr} 0 Z`}
        o={SOLID('#3e2723', {strokeWidth: 4})} k={k} />
      <path d={`M ${-rr * 0.4} ${-rr * 0.2} l ${rr * 0.3} ${rr * 0.25} l ${rr * 0.35} ${-rr * 0.15}`} stroke={LAVA} strokeWidth={5 + Math.sin(t * 8) * 1.5} fill="none" strokeLinecap="round" />
    </g>
  );
};
