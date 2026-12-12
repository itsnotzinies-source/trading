// Adereços para a volta ao sistema solar: gigantes gasosos com bandas, anéis, Plutão,
// banheira (Saturno flutua), chuva de diamantes e rajadas de vento.
import React from 'react';
import {INK, RCircle, RPath} from './rough';
import type {Item} from './types';

type PropFC = React.FC<{it: Item; t: number; lt: number; k: number; accent: string; dark?: boolean}>;
const num = (v: unknown, d: number) => (typeof v === 'number' ? v : d);
const str = (v: unknown, d: string) => (typeof v === 'string' ? v : d);
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));

const PRESETS: Record<string, {bands: string[]; spot?: [number, number, string]; ring?: string; tilt?: number}> = {
  jupiter: {bands: ['#efe0c4', '#c98b5a', '#f3e6cc', '#b8774a', '#ecd9b8', '#c99466', '#f1e2c6', '#bf8457'], spot: [0.28, 0.24, '#cf5a3e']},
  saturn: {bands: ['#f4e4b8', '#e2c88e', '#f6eac8', '#d8bd82', '#efdcac', '#e4cc95'], ring: '#d9c38f', tilt: -14},
  uranus: {bands: ['#bdeff1', '#ade5e9', '#c4f2f3', '#a9e1e6'], ring: '#d6eef0', tilt: 98},
  neptune: {bands: ['#4f80e2', '#3e6cd2', '#5b8ae7', '#3763c6', '#4a7bdd'], spot: [-0.2, 0.18, '#1f3a8a']},
};

// arco de meia elipse: de trás (metade de cima) ou da frente (metade de baixo)
const half = (rx: number, ry: number, front: boolean) => `M ${-rx} 0 A ${rx} ${ry} 0 0 ${front ? 0 : 1} ${rx} 0`;

const RingHalf: React.FC<{rx: number; ry: number; w: number; color: string; front: boolean}> = ({rx, ry, w, color, front}) => (
  <g>
    <path d={half(rx, ry, front)} fill="none" stroke={INK} strokeWidth={w + 9} strokeLinecap="round" />
    <path d={half(rx, ry, front)} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
    <path d={half(rx * 0.93, ry * 0.93, front)} fill="none" stroke={INK} strokeWidth={2.5} opacity={0.45} />
  </g>
);

// gigante gasoso: bandas onduladas, mancha opcional, anel opcional (origem: centro)
export const GasGiant: PropFC = ({it, t, k}) => {
  const r = num(it.r, 160);
  const pre = PRESETS[str(it.kind, 'jupiter')] ?? PRESETS.jupiter;
  const bands = (Array.isArray(it.bands) ? (it.bands as string[]) : pre.bands);
  const tilt = num(it.tilt, pre.tilt ?? 0);
  const ringCol = typeof it.ring === 'string' ? it.ring : it.ring === false ? undefined : pre.ring;
  const spot = it.spot === false ? undefined : pre.spot;
  const id = `gg${k}`;
  const bh = (2 * r) / bands.length;
  const amp = r * 0.035;
  const ph = t * num(it.speed, 1.2);
  const rx = r * 2.05;
  const ry = rx * num(it.flat, 0.24);
  const rw = r * 0.34;
  const wave = (y: number, i: number) => {
    const pts: string[] = [];
    for (let x = -r; x <= r; x += r / 8) pts.push(`${x.toFixed(1)} ${(y + Math.sin(x / (r * 0.35) + ph + i * 1.7) * amp).toFixed(1)}`);
    return pts;
  };
  return (
    <g transform={`rotate(${tilt})`}>
      {ringCol ? <RingHalf rx={rx} ry={ry} w={rw} color={ringCol} front={false} /> : null}
      <defs>
        <clipPath id={id}>
          <circle cx={0} cy={0} r={r} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <rect x={-r} y={-r} width={2 * r} height={2 * r} fill={bands[0]} />
        {bands.map((c, i) => {
          const y0 = -r + i * bh;
          const top = i === 0 ? [`${-r} ${-r - 2}`, `${r} ${-r - 2}`] : wave(y0, i);
          const bot = wave(y0 + bh, i + 1).reverse();
          return <path key={i} d={`M ${top.join(' L ')} L ${bot.join(' L ')} Z`} fill={c} />;
        })}
        {spot ? (
          <ellipse cx={spot[0] * r + Math.sin(t * 0.5) * r * 0.02} cy={spot[1] * r} rx={r * 0.2} ry={r * 0.11} fill={spot[2]} stroke={INK} strokeWidth={3} />
        ) : null}
        <path d={`M ${r * 0.35} ${-r} A ${r} ${r} 0 0 1 ${r * 0.35} ${r} A ${r * 0.75} ${r} 0 0 0 ${r * 0.35} ${-r} Z`} fill="#000" opacity={0.12} />
      </g>
      <RCircle cx={0} cy={0} d={r * 2} o={{strokeWidth: 5.5, roughness: 0.8}} k={k} />
      {ringCol ? <RingHalf rx={rx} ry={ry} w={rw} color={ringCol} front={true} /> : null}
    </g>
  );
};

// Plutão: bola bege com crateras e o "coração" de gelo
export const Pluto: PropFC = ({it, k}) => {
  const r = num(it.r, 110);
  const hs = r * 0.62;
  const hx = r * 0.12;
  const hy = r * 0.1;
  const heart = `M ${hx} ${hy + hs * 0.55} C ${hx - hs * 0.9} ${hy - hs * 0.05}, ${hx - hs * 0.45} ${hy - hs * 0.75}, ${hx} ${hy - hs * 0.28} C ${hx + hs * 0.45} ${hy - hs * 0.75}, ${hx + hs * 0.9} ${hy - hs * 0.05}, ${hx} ${hy + hs * 0.55} Z`;
  return (
    <g>
      <RCircle cx={0} cy={0} d={r * 2} o={{fill: '#cdb08c', fillStyle: 'solid', strokeWidth: 5}} k={k} />
      {[[-0.55, -0.35, 0.12], [-0.6, 0.35, 0.09], [0.5, -0.55, 0.08], [-0.25, -0.7, 0.07]].map(([x, y, s], i) => (
        <circle key={i} cx={x * r} cy={y * r} r={s * r} fill="#a88b68" stroke={INK} strokeWidth={2} />
      ))}
      {it.heart !== false ? <path d={heart} fill="#f7efe3" stroke={INK} strokeWidth={3} /> : null}
    </g>
  );
};

// banheira (origem: base ao centro). part 'back' = só a água; 'front' = o corpo da banheira.
// Põe o objeto que flutua entre as duas partes.
export const Tub: PropFC = ({it, t, k}) => {
  const w = num(it.w, 560);
  const h = w * 0.42;
  const water = str(it.water, '#81d4fa');
  const wy = -h * 0.82;
  if (str(it.part, 'front') === 'back') {
    return (
      <g>
        <ellipse cx={0} cy={wy} rx={w * 0.47} ry={h * 0.13} fill={water} stroke={INK} strokeWidth={4} />
        <ellipse cx={Math.sin(t * 2) * 10} cy={wy} rx={w * 0.3} ry={h * 0.05} fill="none" stroke="#ffffff" strokeWidth={3} opacity={0.7} />
      </g>
    );
  }
  const body = `M ${-w / 2} ${wy} L ${w / 2} ${wy} C ${w / 2} ${-h * 0.2}, ${w * 0.42} ${-h * 0.12}, ${w * 0.3} ${-h * 0.12} L ${-w * 0.3} ${-h * 0.12} C ${-w * 0.42} ${-h * 0.12}, ${-w / 2} ${-h * 0.2}, ${-w / 2} ${wy} Z`;
  return (
    <g>
      <RPath d={body} o={{fill: '#fbfbf8', fillStyle: 'solid', strokeWidth: 6}} k={k} />
      <path d={`M ${-w * 0.47} ${wy + 6} L ${w * 0.47} ${wy + 6}`} stroke={water} strokeWidth={10} strokeLinecap="round" />
      {[-1, 1].map((s) => (
        <path key={s} d={`M ${s * w * 0.3} ${-h * 0.13} q ${s * 12} ${h * 0.08} ${s * 30} ${h * 0.12}`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
      ))}
      <path d={`M ${w * 0.38} ${wy} l 0 ${-h * 0.32} q 0 -18 -26 -18`} stroke="#b0bec5" strokeWidth={12} fill="none" strokeLinecap="round" />
    </g>
  );
};

// chuva de diamantes: losangos a cair e a brilhar (origem: centro da área)
export const DiamondRain: PropFC = ({it, lt}) => {
  const n = num(it.n, 26);
  const w = num(it.w, 900);
  const h = num(it.h, 700);
  const grow = clamp(lt / 0.5);
  return (
    <g opacity={grow}>
      {Array.from({length: n}).map((_, i) => {
        const x = (((i * 977) % 1000) / 1000 - 0.5) * w;
        const off = ((i * 613) % 1000) / 1000;
        const y = -h / 2 + ((lt * 0.35 + off) % 1) * h;
        const s = 10 + (i % 4) * 4;
        const shine = Math.sin(lt * 6 + i) > 0.8;
        return (
          <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
            <path d={`M 0 ${-s} L ${s * 0.7} 0 L 0 ${s} L ${-s * 0.7} 0 Z`} fill="#e3fbff" stroke={INK} strokeWidth={2.5} />
            {shine ? <path d={`M ${-s} ${-s} l ${s * 0.5} 0 M ${-s * 0.75} ${-s * 1.25} l 0 ${s * 0.5}`} stroke="#ffffff" strokeWidth={3} /> : null}
          </g>
        );
      })}
    </g>
  );
};

// vento: traços a passar depressa da esquerda para a direita (origem: centro da área)
export const Wind: PropFC = ({it, lt}) => {
  const n = num(it.n, 18);
  const w = num(it.w, 1900);
  const h = num(it.h, 600);
  const sp = num(it.speed, 1.4);
  const col = str(it.color, '#ffffff');
  return (
    <g opacity={clamp(lt / 0.4) * 0.85}>
      {Array.from({length: n}).map((_, i) => {
        const y = (((i * 389) % 1000) / 1000 - 0.5) * h;
        const len = 120 + (i % 5) * 50;
        const off = ((i * 701) % 1000) / 1000;
        const x = -w / 2 - len + ((lt * sp + off) % 1) * (w + 2 * len);
        return <path key={i} d={`M ${x.toFixed(1)} ${y.toFixed(1)} q ${len / 2} -14 ${len} 0`} stroke={col} strokeWidth={6} fill="none" strokeLinecap="round" />;
      })}
    </g>
  );
};
