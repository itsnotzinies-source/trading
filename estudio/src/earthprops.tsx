// Adereços para a viagem ao centro da Terra: corte da Terra em camadas, com buraco e
// alguém a cair por ele, e camadas de rocha vistas de lado com um poço escavado.
import React from 'react';
import {INK, InkText, RCircle, RLine, RRect} from './rough';
import type {Item} from './types';

type PropFC = React.FC<{it: Item; t: number; lt: number; k: number; accent: string; dark?: boolean}>;
const num = (v: unknown, d: number) => (typeof v === 'number' ? v : d);
const str = (v: unknown, d: string) => (typeof v === 'string' ? v : d);
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));

// raios em fração do raio da Terra (crosta exagerada para se ver)
const LAYERS = [
  {id: 'crust', r: 1, color: '#8d6e63', label: 'CRUST'},
  {id: 'mantle', r: 0.95, color: '#d9653b', label: 'MANTLE'},
  {id: 'outer', r: 0.546, color: '#f5a83a', label: 'OUTER CORE'},
  {id: 'inner', r: 0.19, color: '#fff0a0', label: 'INNER CORE'},
];

// corte da Terra (origem: centro). mode 'slice' = corte inteiro; 'wedge' = globo com um quarto cortado.
// hi = camada em destaque; hole = buraco de polo a polo; fall = queda animada (0 a 1 = de cima a baixo)
export const EarthCut: PropFC = ({it, lt, k}) => {
  const r = num(it.r, 300);
  const mode = str(it.mode, 'slice');
  const hi = str(it.hi, '');
  const id = `ec${k}`;
  let fallP: number | null = null;
  if (it.fall !== undefined) {
    const f0 = num(it.fallFrom, 0);
    const f1 = num(it.fallTo, 1);
    const dur = num(it.fallDur, 4);
    const p = clamp((lt - num(it.fallDelay, 0)) / dur);
    // movimento harmónico simples: é assim que se cai num buraco pela Terra (densidade uniforme)
    const a0 = Math.acos(1 - 2 * f0);
    const a1 = Math.acos(1 - 2 * f1);
    const a = it.fallLoop ? (Math.PI * Math.max(0, lt - num(it.fallDelay, 0))) / dur : a0 + (a1 - a0) * p;
    fallP = (1 - Math.cos(a)) / 2;
  }
  // corda (comboio gravítico): ângulos em graus a partir do topo
  const chord = Array.isArray(it.chord) ? (it.chord as number[]) : null;
  const P = (deg: number) => [r * Math.sin((deg * Math.PI) / 180), -r * Math.cos((deg * Math.PI) / 180)];
  const fallXY = (f: number): [number, number] => {
    if (!chord) return [0, -r + 2 * r * f];
    const [x1, y1] = P(chord[0]);
    const [x2, y2] = P(chord[1]);
    return [x1 + (x2 - x1) * f, y1 + (y2 - y1) * f];
  };
  // ondas sísmicas: círculos a crescer a partir de um ponto da superfície (ângulo em graus)
  const quakeAt = typeof it.quake === 'number' ? (it.quake as number) : null;
  const quarter = `M 0 0 L ${r} 0 A ${r} ${r} 0 1 1 0 ${-r} Z`;
  return (
    <g>
      <defs>
        <clipPath id={`${id}c`}>
          <circle cx={0} cy={0} r={r} />
        </clipPath>
        <clipPath id={`${id}w`}>
          <path d={quarter} />
        </clipPath>
        <radialGradient id={`${id}g`}>
          <stop offset="0%" stopColor="#fff7c2" />
          <stop offset="100%" stopColor="#ffe07a" />
        </radialGradient>
      </defs>
      {LAYERS.map((L, i) => (
        <circle key={L.id} cx={0} cy={0} r={r * L.r} fill={L.id === 'inner' ? `url(#${id}g)` : L.color} stroke={INK} strokeWidth={i === 0 ? 0 : 3.5} />
      ))}
      {hi
        ? LAYERS.map((L, i) => {
            if (L.id === hi) return null;
            const inner = LAYERS[i + 1] ? r * LAYERS[i + 1].r : 0;
            const ro = r * L.r;
            return (
              <path
                key={`d${L.id}`}
                d={`M ${-ro} 0 A ${ro} ${ro} 0 1 0 ${ro} 0 A ${ro} ${ro} 0 1 0 ${-ro} 0 Z ${inner ? `M ${-inner} 0 A ${inner} ${inner} 0 1 1 ${inner} 0 A ${inner} ${inner} 0 1 1 ${-inner} 0 Z` : ''}`}
                fill="#1b130e"
                opacity={num(it.dim, 0.5)}
                fillRule="evenodd"
              />
            );
          })
        : null}
      {it.hole ? (
        <g>
          <line x1={0} y1={-r} x2={0} y2={r} stroke="#2b2420" strokeWidth={Math.max(8, r * 0.035)} />
          <line x1={0} y1={-r} x2={0} y2={r} stroke="#4a3d35" strokeWidth={Math.max(3, r * 0.012)} strokeDasharray="10 14" />
        </g>
      ) : null}
      {mode === 'wedge' ? (
        <g clipPath={`url(#${id}w)`}>
          <circle cx={0} cy={0} r={r} fill={str(it.sea, '#64b5f6')} />
          {[
            {x: -0.35, y: -0.35, w: 0.45, h: 0.35},
            {x: 0.2, y: 0.25, w: 0.35, h: 0.45},
            {x: -0.45, y: 0.45, w: 0.3, h: 0.2},
          ].map((b, i) => (
            <ellipse key={i} cx={b.x * r} cy={b.y * r} rx={b.w * r} ry={b.h * r} fill={str(it.land, '#81c784')} stroke={INK} strokeWidth={3} clipPath={`url(#${id}c)`} />
          ))}
          <line x1={0} y1={0} x2={r} y2={0} stroke={INK} strokeWidth={5} />
          <line x1={0} y1={0} x2={0} y2={-r} stroke={INK} strokeWidth={5} />
        </g>
      ) : null}
      {chord ? (
        <g>
          <line x1={P(chord[0])[0]} y1={P(chord[0])[1]} x2={P(chord[1])[0]} y2={P(chord[1])[1]} stroke="#2b2420" strokeWidth={Math.max(8, r * 0.035)} />
          <circle cx={P(chord[0])[0]} cy={P(chord[0])[1]} r={12} fill="#e53935" stroke={INK} strokeWidth={4} />
          <circle cx={P(chord[1])[0]} cy={P(chord[1])[1]} r={12} fill="#e53935" stroke={INK} strokeWidth={4} />
        </g>
      ) : null}
      {quakeAt !== null ? (
        <g clipPath={`url(#${id}c)`}>
          {[0, 1, 2, 3].map((i) => {
            const ph = (lt * 0.45 + i * 0.25) % 1;
            const [qx, qy] = P(quakeAt);
            return <circle key={`q${i}`} cx={qx} cy={qy} r={ph * r * 2.1} fill="none" stroke="#fffaf0" strokeWidth={6} opacity={0.85 * (1 - ph)} strokeDasharray="22 14" />;
          })}
        </g>
      ) : null}
      <RCircle cx={0} cy={0} d={2 * r} o={{strokeWidth: 6}} k={k} />
      {it.glow && hi ? (
        <circle cx={0} cy={0} r={r * (LAYERS.find((L) => L.id === hi)?.r ?? 1)} fill="none" stroke="#ffd54a" strokeWidth={10} opacity={0.6 + 0.4 * Math.sin(lt * 5)} />
      ) : null}
      {it.labels
        ? LAYERS.map((L, i) => {
            const inner = LAYERS[i + 1] ? LAYERS[i + 1].r : 0;
            const mid = (L.r + inner) / 2;
            const lx = r * 1.12;
            const ly = (i - 1.5) * r * 0.42;
            const show = !hi || hi === L.id;
            if (!show) return null;
            const pr = mid * r;
            const th = Math.asin(clamp(ly / pr, -0.95, 0.95));
            const ax = pr * Math.cos(th);
            const ay = pr * Math.sin(th);
            return (
              <g key={`l${L.id}`}>
                <RLine x1={ax} y1={ay} x2={lx - 12} y2={ly} o={{strokeWidth: 4}} k={k + 20 + i} />
                <InkText x={lx} y={ly} text={L.label} size={Math.max(30, r * 0.13)} font="Luckiest Guy" fill="#ffffff" stroke={INK} sw={9} anchor="start" />
              </g>
            );
          })
        : null}
      {fallP !== null ? (
        <g transform={`translate(${fallXY(fallP)[0]} ${fallXY(fallP)[1]})`}>
          <circle cx={0} cy={0} r={Math.max(14, r * 0.065)} fill={str(it.fallColor, '#ff8a3d')} stroke={INK} strokeWidth={4} />
          <circle cx={0} cy={-Math.max(14, r * 0.065) * 0.2} r={Math.max(14, r * 0.065) * 0.55} fill="#fffaf0" stroke={INK} strokeWidth={3} />
        </g>
      ) : null}
    </g>
  );
};

// camadas de rocha vistas de lado, do chão (y) até ao fundo do ecrã; com poço opcional
// bands: [[altura, cor], ...]; shaft: {x, w, depth}
export const Strata: PropFC = ({it, k}) => {
  const top = 0;
  const W = num(it.w, 2200);
  const bands = Array.isArray(it.bands)
    ? (it.bands as [number, string][])
    : ([
        [90, '#8d6e4f'],
        [150, '#7a6a5c'],
        [220, '#6d6158'],
        [400, '#8a4b33'],
      ] as [number, string][]);
  let y = top;
  const shaft = it.shaft as {x?: number; w?: number; depth?: number} | undefined;
  return (
    <g>
      {bands.map(([h, c], i) => {
        const y0 = y;
        y += h;
        return (
          <g key={i}>
            <rect x={-W / 2} y={y0} width={W} height={h} fill={c} />
            <RLine x1={-W / 2} y1={y0} x2={W / 2} y2={y0} o={{strokeWidth: 4}} k={k + i} />
            {[...Array(9)].map((_, j) => (
              <ellipse key={j} cx={-W / 2 + ((j * 233 + i * 97) % W)} cy={y0 + h * (0.3 + ((j * 37 + i * 11) % 50) / 100)} rx={10 + ((j * 13) % 14)} ry={6 + ((j * 7) % 6)} fill="#000" opacity={0.12} />
            ))}
          </g>
        );
      })}
      {shaft ? (
        <g>
          <rect x={num(shaft.x, 0) - num(shaft.w, 120) / 2} y={top} width={num(shaft.w, 120)} height={num(shaft.depth, 600)} fill="#241c17" />
          <RRect x={num(shaft.x, 0) - num(shaft.w, 120) / 2} y={top} w={num(shaft.w, 120)} h={num(shaft.depth, 600)} o={{strokeWidth: 4}} k={k + 30} />
        </g>
      ) : null}
    </g>
  );
};

// linhas do campo magnético à volta de um planeta (origem: centro do planeta)
export const MagField: PropFC = ({it, lt}) => {
  const r = num(it.r, 200);
  const n = num(it.n, 4);
  const col = str(it.color, '#90caf9');
  const loops = [];
  for (let i = 1; i <= n; i++) {
    const w = r * (0.9 + i * 0.55);
    for (const side of [-1, 1]) {
      // laço que sai de um polo e entra no outro
      const d = `M 0 ${-r * 0.92} C ${side * w * 1.35} ${-r * (1.2 + i * 0.5)} ${side * w * 1.35} ${r * (1.2 + i * 0.5)} 0 ${r * 0.92}`;
      loops.push(<path key={`${i}${side}`} d={d} fill="none" stroke={col} strokeWidth={5} strokeDasharray="18 14" strokeDashoffset={-lt * 40} opacity={0.9} />);
    }
  }
  return <g>{loops}</g>;
};

// cortinas de aurora boreal (origem: centro, largura w)
export const Aurora: PropFC = ({it, lt}) => {
  const w = num(it.w, 1600);
  const h = num(it.h, 320);
  const cols = ['#69f0ae', '#b2ff59', '#64ffda', '#ea80fc'];
  return (
    <g>
      {[0, 1, 2].map((i) => {
        const pts: string[] = [];
        for (let x = -w / 2; x <= w / 2; x += w / 24) pts.push(`${x.toFixed(0)} ${(Math.sin(x / 160 + lt * 1.3 + i * 2) * 40 + i * 50).toFixed(0)}`);
        const top = pts.map((p, j) => (j ? 'L ' : 'M ') + p).join(' ');
        const back = pts.slice().reverse().map((p) => {
          const [x, y] = p.split(' ').map(Number);
          return `L ${x} ${y - h + Math.sin(x / 90 + lt + i) * 30}`;
        }).join(' ');
        return <path key={i} d={`${top} ${back} Z`} fill={cols[i % cols.length]} opacity={0.32} />;
      })}
    </g>
  );
};
