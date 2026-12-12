// Primitivas desenhadas "à mão" com roughjs. A semente muda a cada poucos frames
// (line boil), o que dá o tremido típico da animação desenhada.
import React, {createContext, useContext, useMemo} from 'react';
import rough from 'roughjs';

const gen = rough.generator();

export const INK = '#1f1d1a';
export const PAPER = '#fffaf0';

export const BoilCtx = createContext<number>(0);

export type ROpts = {
  stroke?: string;
  strokeWidth?: number;
  fill?: string;
  fillStyle?: 'hachure' | 'solid' | 'zigzag' | 'cross-hatch' | 'dots' | 'dashed' | 'zigzag-line';
  roughness?: number;
  bowing?: number;
  hachureGap?: number;
  hachureAngle?: number;
  fillWeight?: number;
  disableMultiStroke?: boolean;
  preserveVertices?: boolean;
  curveFitting?: number;
  opacity?: number;
};

const DEF: ROpts = {stroke: INK, strokeWidth: 5, roughness: 1.1, bowing: 1};

function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h) % 1000003;
}

function useSeed(geomKey: string, seedOffset = 0): number {
  const boil = useContext(BoilCtx);
  return ((hashStr(geomKey) + seedOffset + boil * 7919) % 2147483646) + 1;
}

type Drawable = ReturnType<typeof gen.line>;

const Paths: React.FC<{d: Drawable; o: ROpts}> = ({d, o}) => {
  const paths = gen.toPaths(d);
  return (
    <g opacity={o.opacity ?? 1}>
      {paths.map((p, i) => (
        <path
          key={i}
          d={p.d}
          stroke={p.stroke === 'none' ? 'none' : p.stroke}
          strokeWidth={p.strokeWidth}
          fill={p.fill ?? 'none'}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </g>
  );
};

function useDrawable(make: (seed: number) => Drawable, key: string, o: ROpts, seedOffset = 0) {
  const seed = useSeed(key, seedOffset);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => make(seed), [seed, key, JSON.stringify(o)]);
}

const r1 = (n: number) => Math.round(n * 10) / 10;

export const RLine: React.FC<{x1: number; y1: number; x2: number; y2: number; o?: ROpts; k?: number}> = ({x1, y1, x2, y2, o = {}, k = 0}) => {
  const opts = {...DEF, ...o};
  const key = `l${r1(x1)},${r1(y1)},${r1(x2)},${r1(y2)}`;
  // a geometria das linhas do boneco muda a cada frame: a semente depende só de k
  const seed = useSeed(`line${k}`);
  const d = useMemo(() => gen.line(x1, y1, x2, y2, {...opts, seed}), [key, seed, JSON.stringify(opts)]);
  return <Paths d={d} o={opts} />;
};

export const RCircle: React.FC<{cx: number; cy: number; d: number; o?: ROpts; k?: number}> = ({cx, cy, d, o = {}, k = 0}) => {
  const opts = {...DEF, ...o};
  const seed = useSeed(`circ${k}${r1(d)}`);
  const dr = useMemo(() => gen.circle(cx, cy, d, {...opts, seed}), [r1(cx), r1(cy), r1(d), seed, JSON.stringify(opts)]);
  return <Paths d={dr} o={opts} />;
};

export const REllipse: React.FC<{cx: number; cy: number; w: number; h: number; o?: ROpts; k?: number}> = ({cx, cy, w, h, o = {}, k = 0}) => {
  const opts = {...DEF, ...o};
  const dr = useDrawable((seed) => gen.ellipse(cx, cy, w, h, {...opts, seed}), `e${r1(cx)},${r1(cy)},${r1(w)},${r1(h)}`, opts, k);
  return <Paths d={dr} o={opts} />;
};

export const RRect: React.FC<{x: number; y: number; w: number; h: number; o?: ROpts; k?: number}> = ({x, y, w, h, o = {}, k = 0}) => {
  const opts = {...DEF, ...o};
  const dr = useDrawable((seed) => gen.rectangle(x, y, w, h, {...opts, seed}), `r${r1(x)},${r1(y)},${r1(w)},${r1(h)}`, opts, k);
  return <Paths d={dr} o={opts} />;
};

export const RPath: React.FC<{d: string; o?: ROpts; k?: number}> = ({d, o = {}, k = 0}) => {
  const opts = {...DEF, ...o};
  const dr = useDrawable((seed) => gen.path(d, {...opts, seed}), `p${d}`, opts, k);
  return <Paths d={dr} o={opts} />;
};

export const RPoly: React.FC<{pts: [number, number][]; o?: ROpts; k?: number}> = ({pts, o = {}, k = 0}) => {
  const opts = {...DEF, ...o};
  const dr = useDrawable((seed) => gen.polygon(pts, {...opts, seed}), `g${pts.map((p) => p.map(r1).join(',')).join(';')}`, opts, k);
  return <Paths d={dr} o={opts} />;
};

export const RCurve: React.FC<{pts: [number, number][]; o?: ROpts; k?: number}> = ({pts, o = {}, k = 0}) => {
  const opts = {...DEF, ...o};
  const dr = useDrawable((seed) => gen.curve(pts, {...opts, seed}), `c${pts.map((p) => p.map(r1).join(',')).join(';')}`, opts, k);
  return <Paths d={dr} o={opts} />;
};

export const RLinear: React.FC<{pts: [number, number][]; o?: ROpts; k?: number}> = ({pts, o = {}, k = 0}) => {
  const opts = {...DEF, ...o};
  const dr = useDrawable((seed) => gen.linearPath(pts, {...opts, seed}), `n${pts.map((p) => p.map(r1).join(',')).join(';')}`, opts, k);
  return <Paths d={dr} o={opts} />;
};

export const RArc: React.FC<{cx: number; cy: number; w: number; h: number; a0: number; a1: number; closed?: boolean; o?: ROpts; k?: number}> = ({
  cx,
  cy,
  w,
  h,
  a0,
  a1,
  closed = false,
  o = {},
  k = 0,
}) => {
  const opts = {...DEF, ...o};
  const dr = useDrawable((seed) => gen.arc(cx, cy, w, h, a0, a1, closed, {...opts, seed}), `a${r1(cx)},${r1(cy)},${r1(w)},${r1(h)},${r1(a0)},${r1(a1)}`, opts, k);
  return <Paths d={dr} o={opts} />;
};

// Texto com contorno (paint-order stroke) — para títulos, números e legendas
export const InkText: React.FC<{
  x: number;
  y: number;
  text: string;
  size: number;
  font?: string;
  fill?: string;
  stroke?: string;
  sw?: number;
  anchor?: 'start' | 'middle' | 'end';
  weight?: number | string;
  rot?: number;
  spacing?: number;
}> = ({x, y, text, size, font = 'Kalam', fill = INK, stroke = 'none', sw = 0, anchor = 'middle', weight = 700, rot = 0, spacing = 0}) => (
  <text
    x={x}
    y={y}
    fontFamily={font}
    fontSize={size}
    fontWeight={weight}
    fill={fill}
    stroke={stroke}
    strokeWidth={sw}
    strokeLinejoin="round"
    paintOrder="stroke"
    textAnchor={anchor}
    dominantBaseline="middle"
    letterSpacing={spacing}
    transform={rot ? `rotate(${rot} ${x} ${y})` : undefined}
  >
    {text}
  </text>
);
