// Adereços polares: base científica elevada sobre estacas, o polo sul cerimonial (poste às riscas
// com esfera espelhada e bandeiras), núcleo de gelo com camadas e bolhas de ar, corte do manto de gelo
// sobre a rocha, estufa com luzes de cultivo e uma sauna com vapor.
import React from 'react';
import {INK, InkText, RCircle, RLine, RPath, RPoly, RRect} from './rough';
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

// ---------------- base polar sobre estacas; (0,0) = chão ao centro ----------------
export const PolarBase: PropFC = ({it, t, k}) => {
  const w = num(it.w, 700);
  const h = w * 0.26;
  const leg = w * 0.16;
  const lit = !!it.lit;
  const col = str(it.color, '#b0bec5');
  const nwin = Math.max(3, Math.round(w / 110));
  return (
    <g>
      {Array.from({length: 6}).map((_, i) => {
        const x = -w * 0.42 + (i * w * 0.84) / 5;
        return <RLine key={i} x1={x} y1={0} x2={x} y2={-leg} o={{strokeWidth: 8}} k={k + 10 + i} />;
      })}
      <RRect x={-w / 2} y={-leg - h} w={w} h={h} o={SOLID(col, {strokeWidth: 5, roughness: 0.6})} k={k} />
      <RPoly pts={[[-w / 2, -leg - h], [-w / 2 + 40, -leg - h - 36], [w / 2 - 40, -leg - h - 36], [w / 2, -leg - h]]} o={SOLID('#90a4ae', {strokeWidth: 4})} k={k + 1} />
      {Array.from({length: nwin}).map((_, i) => {
        const x = -w / 2 + ((i + 0.5) * w) / nwin;
        const on = lit && (i * 7 + k) % 5 !== 0;
        const flick = on && i % 3 === 0 ? 0.85 + Math.sin(t * 3 + i) * 0.1 : 1;
        return (
          <g key={`w${i}`}>
            {on && <rect x={x - 34} y={-leg - h * 0.75 - 10} width={68} height={h * 0.5 + 20} fill="#ffe082" opacity={0.3 * flick} />}
            <RRect x={x - 24} y={-leg - h * 0.72} w={48} h={h * 0.42} o={SOLID(on ? '#ffe082' : '#455a64', {strokeWidth: 3.5, roughness: 0.4})} k={k + 30 + i} />
          </g>
        );
      })}
      {/* escada até à porta */}
      <path d={`M ${w * 0.38} 0 L ${w * 0.3} ${-leg}`} stroke={INK} strokeWidth={5} />
      <path d={`M ${w * 0.44} 0 L ${w * 0.36} ${-leg}`} stroke={INK} strokeWidth={5} />
      {Array.from({length: 4}).map((_, i) => (
        <line key={`s${i}`} x1={w * 0.38 - (i + 1) * w * 0.016} y1={-(i + 1) * leg * 0.2} x2={w * 0.44 - (i + 1) * w * 0.016} y2={-(i + 1) * leg * 0.2} stroke={INK} strokeWidth={4} />
      ))}
      {it.label ? <InkText x={0} y={-leg - h - 70} text={str(it.label, '')} size={44} font="Luckiest Guy" weight={400} fill="#ffffff" stroke={INK} sw={8} /> : null}
    </g>
  );
};

// ---------------- polo sul cerimonial ----------------
const FLAGC = ['#e53935', '#1e88e5', '#fdd835', '#43a047', '#ffffff', '#8e24aa'];
export const SouthPole: PropFC = ({it, t, k}) => {
  const h = num(it.h, 300);
  const flags = it.flags !== false;
  return (
    <g>
      {flags &&
        [-260, -170, 170, 260].map((x, i) => {
          const wv = Math.sin(t * 5 + i) * 6;
          return (
            <g key={i}>
              <line x1={x} y1={0} x2={x} y2={-h * 0.95} stroke={INK} strokeWidth={5} />
              <path d={`M ${x} ${-h * 0.95} Q ${x + 40} ${-h * 0.95 + wv} ${x + 80} ${-h * 0.95} L ${x + 80} ${-h * 0.95 + 54} Q ${x + 40} ${-h * 0.95 + 54 - wv} ${x} ${-h * 0.95 + 54} Z`}
                fill={FLAGC[(i + k) % FLAGC.length]} stroke={INK} strokeWidth={3.5} />
            </g>
          );
        })}
      {/* poste às riscas */}
      <rect x={-12} y={-h} width={24} height={h} fill="#ffffff" stroke={INK} strokeWidth={4} />
      {Array.from({length: 6}).map((_, i) => (
        <rect key={`r${i}`} x={-12} y={-h + 10 + i * (h / 6.2)} width={24} height={h / 14} fill="#e53935" />
      ))}
      <RCircle cx={0} cy={-h - 44} d={96} o={SOLID('#cfd8dc', {strokeWidth: 5, roughness: 0.5})} k={k} />
      <path d={`M -22 ${-h - 66} Q -4 ${-h - 80} 14 ${-h - 66}`} stroke="#ffffff" strokeWidth={8} fill="none" strokeLinecap="round" />
    </g>
  );
};

// ---------------- núcleo de gelo (cilindro deitado) ----------------
export const IceCore: PropFC = ({it, lt, k}) => {
  const w = num(it.w, 700);
  const d = num(it.d, 120);
  const grow = it.grow === false ? 1 : easeOut(lt / num(it.growDur, 1.2));
  const ww = w * grow;
  const r = rand(11 + k);
  return (
    <g>
      <RRect x={-w / 2} y={-d / 2} w={ww} h={d} o={SOLID('#e1f5fe', {strokeWidth: 5, roughness: 0.6})} k={k} />
      {Array.from({length: 9}).map((_, i) => {
        const x = -w / 2 + ((i + 1) * w) / 10;
        return x < -w / 2 + ww ? <line key={i} x1={x} y1={-d / 2 + 4} x2={x + 6} y2={d / 2 - 4} stroke="#81d4fa" strokeWidth={i % 3 === 0 ? 5 : 2.5} /> : null;
      })}
      {Array.from({length: 26}).map((_, i) => {
        const x = -w / 2 + r() * w;
        const y = (r() - 0.5) * d * 0.7;
        const rr = 3 + r() * 6;
        return x < -w / 2 + ww ? <circle key={`b${i}`} cx={x} cy={y} r={rr} fill="#ffffff" stroke="#4fc3f7" strokeWidth={2} /> : null;
      })}
      <ellipse cx={-w / 2 + ww} cy={0} rx={18} ry={d / 2} fill="#b3e5fc" stroke={INK} strokeWidth={4} />
    </g>
  );
};

// ---------------- corte do manto de gelo; (0,0) = nível do mar ao centro ----------------
export const IceSheet: PropFC = ({it, lt, k}) => {
  const w = num(it.w, 1500);
  const h = num(it.h, 360);
  const g = it.grow === false ? 1 : easeOut(lt / num(it.growDur, 1.5));
  const rockPts: [number, number][] = [];
  for (let i = 0; i <= 12; i++) {
    const x = -w / 2 + (i / 12) * w;
    rockPts.push([x, 40 + Math.sin(i * 1.7 + k) * 30 - (i > 2 && i < 10 ? 30 : 0)]);
  }
  const icePts: [number, number][] = [];
  for (let i = 0; i <= 24; i++) {
    const f = i / 24;
    const x = -w / 2 + f * w * 0.98 + w * 0.01;
    icePts.push([x, -h * g * Math.pow(Math.sin(Math.PI * f), 0.55)]);
  }
  return (
    <g>
      <RPoly pts={[...rockPts, [w / 2, 220], [-w / 2, 220]]} o={SOLID('#8d6e63', {strokeWidth: 5})} k={k} />
      <RPoly pts={[[-w / 2 + w * 0.01, 30], ...icePts, [w / 2 - w * 0.01, 30]]} o={SOLID('#e3f2fd', {strokeWidth: 5, roughness: 0.7})} k={k + 1} />
      {it.arrow !== false && g > 0.95 && (
        <g>
          <line x1={0} y1={-h + 14} x2={0} y2={10} stroke="#1565c0" strokeWidth={6} />
          <path d={`M -16 ${-h + 34} L 0 ${-h + 8} L 16 ${-h + 34} M -16 -10 L 0 16 L 16 -10`} stroke="#1565c0" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </g>
  );
};

// ---------------- estufa com luzes de cultivo ----------------
export const Greenhouse: PropFC = ({it, t, k}) => {
  const w = num(it.w, 520);
  const h = w * 0.62;
  const grow = clamp(num(it.grow, 1));
  return (
    <g>
      <rect x={-w / 2} y={-h} width={w} height={h} fill="#f3e5f5" />
      <rect x={-w / 2} y={-h} width={w} height={h} fill="#ce93d8" opacity={0.25 + Math.sin(t * 2) * 0.03} />
      {[0, 1].map((row) => (
        <g key={row}>
          <RRect x={-w / 2 + 20} y={-h * 0.92 + row * h * 0.48} w={w - 40} h={14} o={SOLID('#ec407a', {strokeWidth: 3})} k={k + row} />
          <RRect x={-w / 2 + 30} y={-h * 0.5 + row * h * 0.48 - 26} w={w - 60} h={26} o={SOLID('#ffffff', {strokeWidth: 3.5})} k={k + 5 + row} />
          {Array.from({length: Math.round(w / 70)}).map((_, i) => {
            const x = -w / 2 + 60 + i * 70;
            const y = -h * 0.5 + row * h * 0.48 - 26;
            const s = 0.6 + grow * 0.6;
            return (
              <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
                <path d="M 0 0 Q -24 -18 -18 -40 Q -4 -26 0 0 Q 4 -34 20 -42 Q 26 -16 0 0" fill="#66bb6a" stroke={INK} strokeWidth={3} />
              </g>
            );
          })}
        </g>
      ))}
      <RRect x={-w / 2} y={-h} w={w} h={h} o={{strokeWidth: 5, roughness: 0.6}} k={k + 9} />
    </g>
  );
};

// ---------------- sauna (cabine de madeira com vapor) ----------------
export const Sauna: PropFC = ({it, t, k}) => {
  const w = num(it.w, 360);
  const h = w * 0.9;
  return (
    <g>
      <RRect x={-w / 2} y={-h} w={w} h={h} o={SOLID('#bc8a5f', {strokeWidth: 5, roughness: 0.6})} k={k} />
      {Array.from({length: 6}).map((_, i) => (
        <line key={i} x1={-w / 2} y1={-h + (i + 1) * (h / 7)} x2={w / 2} y2={-h + (i + 1) * (h / 7)} stroke="#8d6e63" strokeWidth={3} />
      ))}
      <RRect x={-w * 0.18} y={-h * 0.72} w={w * 0.36} h={h * 0.72} o={SOLID('#8d5a3b', {strokeWidth: 4})} k={k + 1} />
      <rect x={-w * 0.1} y={-h * 0.62} width={w * 0.2} height={h * 0.16} fill="#ffcc80" stroke={INK} strokeWidth={3} />
      {[-0.3, 0, 0.3].map((fx, i) => {
        const ph = (t * 0.45 + i * 0.33) % 1;
        return <path key={`s${i}`} d={`M ${fx * w} ${-h - 10 - ph * 150} q 20 -30 0 -60 q -20 -30 0 -60`} fill="none" stroke="#ffffff" strokeWidth={9} strokeLinecap="round" opacity={0.85 * (1 - ph)} />;
      })}
      <InkText x={0} y={-h - 20} text={str(it.text, '')} size={40} font="Luckiest Guy" weight={400} fill="#ffffff" stroke={INK} sw={7} />
    </g>
  );
};
