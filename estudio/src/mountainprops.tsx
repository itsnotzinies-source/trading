// Adereços de alta montanha: o Everest com o percurso e os campos, tenda, fenda no gelo com escada,
// torre de gelo (serac), garrafa de oxigénio, bandeiras de oração, panela a ferver, fóssil marinho,
// neve a cair e uma aresta de neve (encosta ou aresta afiada).
import React from 'react';
import {INK, InkText, RCircle, RLine, RPath, RPoly, RRect} from './rough';
import type {Item} from './types';

type PropFC = React.FC<{it: Item; t: number; lt: number; k: number; accent: string; dark?: boolean}>;
const num = (v: unknown, d: number) => (typeof v === 'number' ? v : d);
const str = (v: unknown, d: string) => (typeof v === 'string' ? v : d);
const SOLID = (fill: string, extra: object = {}) => ({fill, fillStyle: 'solid' as const, ...extra});
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const easeInOut = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);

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

const SNOW = '#f7fbff';
const ICE = '#cfe8f7';

// ---------------- Everest com percurso ----------------
// (0,0) = centro da base. Campos em fracções de (w, h).
const CAMPS: [number, number, string][] = [
  [-0.4, -0.05, 'BASE CAMP\n5,364 M'],
  [-0.24, -0.27, 'CAMP 1\n6,065 M'],
  [-0.1, -0.36, 'CAMP 2\n6,400 M'],
  [0.15, -0.58, 'CAMP 3\n7,200 M'],
  [0.1, -0.79, 'CAMP 4\n7,950 M'],
  [0, -1, 'SUMMIT\n8,849 M'],
];

export const Everest: PropFC = ({it, lt, k}) => {
  const w = num(it.w, 1100);
  const h = num(it.h, 700);
  const col = str(it.color, '#7d8597');
  const ridge: [number, number][] = [
    [-0.5, 0], [-0.4, -0.22], [-0.33, -0.36], [-0.25, -0.33], [-0.17, -0.47], [-0.1, -0.62], [-0.05, -0.83], [0, -1],
    [0.05, -0.9], [0.09, -0.8], [0.14, -0.77], [0.2, -0.88], [0.26, -0.72], [0.33, -0.55], [0.42, -0.28], [0.5, 0],
  ];
  const pts = ridge.map(([x, y]) => [x * w, y * h] as [number, number]);
  // neve no topo: tudo acima de ~45% da altura
  const snowPts: [number, number][] = [
    [-0.15, -0.5], [-0.1, -0.62], [-0.05, -0.83], [0, -1], [0.05, -0.9], [0.09, -0.8], [0.14, -0.77], [0.2, -0.88],
    [0.26, -0.72], [0.29, -0.62], [0.24, -0.62], [0.17, -0.55], [0.1, -0.64], [0.03, -0.56], [-0.04, -0.6], [-0.12, -0.5],
  ].map(([x, y]) => [x * w, y * h] as [number, number]);
  const route = it.route !== false;
  const step = num(it.step, 5);
  const from = num(it.from, step);
  const pos = from + (step - from) * easeInOut(clamp(lt / num(it.dur, 2)));
  const shown = Math.ceil(pos - 1e-6);
  const cp = CAMPS.map(([x, y, l]) => [x * w, y * h, l] as [number, number, string]);
  // ponto do alpinista ao longo do percurso
  const i0 = Math.max(0, Math.min(cp.length - 2, Math.floor(pos)));
  const f = clamp(pos - i0);
  const dot = [cp[i0][0] + (cp[i0 + 1][0] - cp[i0][0]) * f, cp[i0][1] + (cp[i0 + 1][1] - cp[i0][1]) * f];
  const labels = it.labels !== false;
  const ls = num(it.labelSize, 34);
  return (
    <g>
      <RPoly pts={pts} o={SOLID(col, {strokeWidth: 5, roughness: 0.8})} k={k} />
      <RPoly pts={snowPts} o={SOLID(SNOW, {strokeWidth: 4, roughness: 0.8})} k={k + 1} />
      {/* rochas e linhas de relevo */}
      <RLine x1={-0.32 * w} y1={-0.2 * h} x2={-0.22 * w} y2={-0.12 * h} o={{strokeWidth: 3}} k={k + 2} />
      <RLine x1={0.28 * w} y1={-0.3 * h} x2={0.36 * w} y2={-0.18 * h} o={{strokeWidth: 3}} k={k + 3} />
      {route && (
        <g>
          {cp.slice(0, Math.max(1, shown + 1)).map((c, i, arr) =>
            i === 0 ? null : (
              <line key={`l${i}`} x1={arr[i - 1][0]} y1={arr[i - 1][1]} x2={i <= Math.floor(pos) ? c[0] : dot[0]} y2={i <= Math.floor(pos) ? c[1] : dot[1]}
                stroke="#e53935" strokeWidth={6} strokeDasharray="14 10" strokeLinecap="round" />
            ),
          )}
          {cp.map((c, i) =>
            i <= shown ? (
              <g key={`c${i}`}>
                {i === cp.length - 1 ? (
                  <path d={`M ${c[0]} ${c[1]} l 0 -70 l 48 14 l -48 14`} fill="#e53935" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
                ) : (
                  <path d={`M ${c[0] - 20} ${c[1] + 8} L ${c[0]} ${c[1] - 22} L ${c[0] + 20} ${c[1] + 8} Z`} fill="#ff9800" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
                )}
                {labels &&
                  c[2].split('\n').map((ln, j) => {
                    const right = i % 2 === 1 || i === 0;
                    const lx = i === cp.length - 1 ? c[0] : c[0] + (right ? -34 : 34);
                    const ly = i === cp.length - 1 ? c[1] - 140 + j * ls * 1.05 : c[1] - 12 + j * ls * 1.05;
                    return (
                      <InkText key={j} x={lx} y={ly} text={ln} size={j === 0 ? ls : ls * 0.85} font="Luckiest Guy" weight={400}
                        fill={j === 0 ? '#ffffff' : '#ffe082'} stroke={INK} sw={ls * 0.22} anchor={i === cp.length - 1 ? 'middle' : right ? 'end' : 'start'} />
                    );
                  })}
              </g>
            ) : null,
          )}
          {it.dot !== false && <circle cx={dot[0]} cy={dot[1]} r={15} fill="#e53935" stroke={INK} strokeWidth={4} />}
        </g>
      )}
    </g>
  );
};

// ---------------- tenda ----------------
export const Tent: PropFC = ({it, t, k}) => {
  const w = num(it.w, 280);
  const h = w * 0.62;
  const col = str(it.color, '#ff7043');
  const lit = !!it.lit;
  const flap = Math.sin(t * 7 + k) * (it.wind ? 6 : 0);
  return (
    <g>
      {lit && <ellipse cx={0} cy={-h * 0.4} rx={w * 0.8} ry={h * 0.8} fill="#ffe082" opacity={0.25} />}
      <RPath d={`M ${-w / 2} 0 Q ${-w * 0.42} ${-h * 1.05} 0 ${-h} Q ${w * 0.42} ${-h * 1.05} ${w / 2} 0 Z`} o={SOLID(lit ? '#ffb74d' : col, {strokeWidth: 5, roughness: 0.7})} k={k} />
      <path d={`M ${-w * 0.18} 0 Q ${-w * 0.12} ${-h * 0.62} 0 ${-h * 0.66} Q ${w * 0.12} ${-h * 0.62} ${w * 0.18} 0 Z`} fill={lit ? '#fff3c4' : '#00000033'} stroke={INK} strokeWidth={3.5} />
      <path d={`M 0 ${-h} Q ${w * 0.08 + flap} ${-h * 0.5} ${w * 0.18} 0`} fill="none" stroke={INK} strokeWidth={3} />
      <line x1={-w / 2} y1={0} x2={-w * 0.68} y2={6} stroke={INK} strokeWidth={2.5} />
      <line x1={w / 2} y1={0} x2={w * 0.68} y2={6} stroke={INK} strokeWidth={2.5} />
      <RLine x1={-w * 0.6} y1={0} x2={w * 0.6} y2={0} o={{strokeWidth: 4}} k={k + 1} />
    </g>
  );
};

// ---------------- fenda no gelo com escada ----------------
export const Crevasse: PropFC = ({it, t, k}) => {
  const w = num(it.w, 1500);
  const gap = num(it.gap, 320);
  const depth = num(it.depth, 420);
  const ladder = it.ladder !== false;
  const wob = ladder ? Math.sin(t * 9) * num(it.wobble, 0) : 0;
  const L = gap / 2 + 70;
  return (
    <g>
      <defs>
        <linearGradient id={`cv${k}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5aa9d6" />
          <stop offset="1" stopColor="#0d2b4a" />
        </linearGradient>
      </defs>
      <rect x={-gap / 2} y={0} width={gap} height={depth} fill={`url(#cv${k})`} />
      <RPoly pts={[[-w / 2, 0], [-gap / 2, 0], [-gap / 2 + 30, depth * 0.5], [-gap / 2 + 10, depth], [-w / 2, depth]]} o={SOLID(ICE, {strokeWidth: 5})} k={k} />
      <RPoly pts={[[gap / 2, 0], [w / 2, 0], [w / 2, depth], [gap / 2 - 20, depth], [gap / 2 - 36, depth * 0.45]]} o={SOLID(ICE, {strokeWidth: 5})} k={k + 1} />
      <rect x={-w / 2} y={-4} width={w / 2 - gap / 2} height={22} fill={SNOW} />
      <rect x={gap / 2} y={-4} width={w / 2 - gap / 2} height={22} fill={SNOW} />
      {ladder && (
        <g transform={`translate(0 ${wob})`}>
          <line x1={-L} y1={-12} x2={L} y2={-12} stroke="#b0bec5" strokeWidth={8} strokeLinecap="round" />
          <line x1={-L} y1={6} x2={L} y2={6} stroke="#90a4ae" strokeWidth={8} strokeLinecap="round" />
          {Array.from({length: Math.round((2 * L) / 46) + 1}).map((_, i) => {
            const x = -L + i * 46;
            return <line key={i} x1={x} y1={-12} x2={x} y2={6} stroke="#78909c" strokeWidth={6} />;
          })}
          <line x1={-L} y1={-40} x2={L} y2={-40} stroke="#ffca28" strokeWidth={3} />
        </g>
      )}
    </g>
  );
};

// ---------------- torre de gelo (serac) ----------------
export const Serac: PropFC = ({it, k}) => {
  const w = num(it.w, 220);
  const h = num(it.h, 340);
  const r = rand(77 + k);
  const top: [number, number][] = [];
  for (let i = 0; i <= 5; i++) top.push([-w / 2 + (i / 5) * w, -h + (r() - 0.5) * h * 0.18]);
  return (
    <g>
      <RPoly pts={[[-w / 2 - 10, 0], ...top, [w / 2 + 10, 0]]} o={SOLID(ICE, {strokeWidth: 5, roughness: 0.9})} k={k} />
      <RLine x1={-w * 0.15} y1={-h * 0.8} x2={-w * 0.05} y2={-h * 0.2} o={{stroke: '#7fb7d9', strokeWidth: 4}} k={k + 1} />
      <RLine x1={w * 0.22} y1={-h * 0.7} x2={w * 0.18} y2={-h * 0.1} o={{stroke: '#7fb7d9', strokeWidth: 4}} k={k + 2} />
      <path d={`M ${top[1][0]} ${top[1][1]} L ${top[1][0] + 14} ${top[1][1] + 30} M ${top[3][0]} ${top[3][1]} L ${top[3][0] - 10} ${top[3][1] + 26}`} stroke={SNOW} strokeWidth={8} strokeLinecap="round" />
    </g>
  );
};

// ---------------- garrafa de oxigénio ----------------
export const O2Tank: PropFC = ({it, lt, k}) => {
  const h = num(it.h, 300);
  const w = h * 0.34;
  const col = str(it.color, '#ff7043');
  const lv = clamp(num(it.from, 1) + (num(it.to, num(it.from, 1)) - num(it.from, 1)) * clamp(lt / num(it.dur, 2)));
  return (
    <g>
      <RRect x={-w / 2} y={-h} w={w} h={h} o={SOLID(col, {strokeWidth: 5, roughness: 0.6})} k={k} />
      <RRect x={-w * 0.18} y={-h - 34} w={w * 0.36} h={36} o={SOLID('#b0bec5', {strokeWidth: 4})} k={k + 1} />
      <circle cx={0} cy={-h - 50} r={16} fill="#eceff1" stroke={INK} strokeWidth={4} />
      <InkText x={0} y={-h * 0.62} text="O₂" size={w * 0.5} font="Luckiest Guy" weight={400} fill="#ffffff" stroke={INK} sw={6} />
      {/* nível */}
      <rect x={-w * 0.28} y={-h * 0.42} width={w * 0.56} height={h * 0.32} fill="#ffffff" stroke={INK} strokeWidth={3.5} rx={6} />
      <rect x={-w * 0.22} y={-h * 0.42 + 6 + (h * 0.32 - 12) * (1 - lv)} width={w * 0.44} height={(h * 0.32 - 12) * lv} fill={lv < 0.25 ? '#e53935' : '#66bb6a'} />
    </g>
  );
};

// ---------------- bandeiras de oração ----------------
const PF = ['#1e88e5', '#ffffff', '#e53935', '#43a047', '#fdd835'];
export const PrayerFlags: PropFC = ({it, t, k}) => {
  const w = num(it.w, 900);
  const sag = num(it.sag, 90);
  const n = num(it.n, 12);
  const tilt = num(it.tilt, 0);
  const at = (f: number) => [-w / 2 + f * w, tilt * (f - 0.5) + sag * 4 * f * (1 - f)] as [number, number];
  const fs = num(it.size, 56);
  return (
    <g>
      <path d={Array.from({length: 21}).map((_, i) => `${i ? 'L' : 'M'} ${at(i / 20)[0]} ${at(i / 20)[1]}`).join(' ')} fill="none" stroke={INK} strokeWidth={3} />
      {Array.from({length: n}).map((_, i) => {
        const [x, y] = at((i + 0.5) / n);
        const wv = Math.sin(t * 5 + i * 0.9) * 8;
        return (
          <path key={i} d={`M ${x - fs * 0.4} ${y} L ${x + fs * 0.4} ${y} L ${x + fs * 0.4 + wv} ${y + fs} L ${x - fs * 0.4 + wv} ${y + fs} Z`}
            fill={PF[(i + k) % PF.length]} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        );
      })}
    </g>
  );
};

// ---------------- panela a ferver num fogareiro ----------------
export const Pot: PropFC = ({it, t, k}) => {
  const w = num(it.w, 240);
  const h = w * 0.55;
  const r = rand(5 + k);
  return (
    <g>
      {/* fogareiro e chama */}
      <path d={`M ${-w * 0.3} 0 L ${-w * 0.22} ${-w * 0.16} L ${w * 0.22} ${-w * 0.16} L ${w * 0.3} 0`} fill="none" stroke={INK} strokeWidth={5} />
      <path d={`M ${-w * 0.12} ${-w * 0.16} Q 0 ${-w * 0.36 - Math.sin(t * 13) * 8} ${w * 0.12} ${-w * 0.16} Z`} fill="#4fc3f7" stroke="#0288d1" strokeWidth={3} />
      <g transform={`translate(0 ${-w * 0.18})`}>
        <RRect x={-w / 2} y={-h} w={w} h={h} o={SOLID('#9e9e9e', {strokeWidth: 5, roughness: 0.6})} k={k} />
        <line x1={-w / 2 - 30} y1={-h + 16} x2={-w / 2} y2={-h + 16} stroke={INK} strokeWidth={7} strokeLinecap="round" />
        <line x1={w / 2} y1={-h + 16} x2={w / 2 + 30} y2={-h + 16} stroke={INK} strokeWidth={7} strokeLinecap="round" />
        {/* bolhas e vapor */}
        {Array.from({length: 7}).map((_, i) => {
          const x = (r() - 0.5) * w * 0.8;
          const ph = (t * 1.6 + r()) % 1;
          return <circle key={i} cx={x} cy={-h - 4 - ph * 14} r={6 + ph * 6} fill="#e3f2fd" stroke={INK} strokeWidth={2.5} opacity={1 - ph} />;
        })}
        {[-0.25, 0.05, 0.3].map((fx, i) => {
          const ph = (t * 0.5 + i * 0.33) % 1;
          return (
            <path key={`s${i}`} d={`M ${fx * w} ${-h - 20 - ph * 140} q 18 -30 0 -60 q -18 -30 0 -60`} fill="none" stroke="#ffffff" strokeWidth={8} strokeLinecap="round" opacity={0.85 * (1 - ph)} />
          );
        })}
      </g>
    </g>
  );
};

// ---------------- fóssil marinho (trilobite numa pedra) ----------------
export const Fossil: PropFC = ({it, k}) => {
  const r = num(it.r, 150);
  return (
    <g>
      <RPath d={`M ${-r * 1.3} 0 Q ${-r * 1.4} ${-r * 0.9} ${-r * 0.4} ${-r} Q ${r * 0.6} ${-r * 1.15} ${r * 1.25} ${-r * 0.55} Q ${r * 1.5} ${r * 0.3} ${r * 0.6} ${r * 0.8} Q ${-r * 0.8} ${r * 1.05} ${-r * 1.3} 0 Z`}
        o={SOLID('#d7c4a3', {strokeWidth: 5, roughness: 0.8})} k={k} />
      <g transform="rotate(-12)">
        <RPath d={`M 0 ${-r * 0.75} Q ${r * 0.6} ${-r * 0.7} ${r * 0.55} ${-r * 0.3} Q ${r * 0.45} ${r * 0.4} 0 ${r * 0.62} Q ${-r * 0.45} ${r * 0.4} ${-r * 0.55} ${-r * 0.3} Q ${-r * 0.6} ${-r * 0.7} 0 ${-r * 0.75} Z`}
          o={SOLID('#a1887f', {strokeWidth: 4, roughness: 0.6})} k={k + 1} />
        <path d={`M 0 ${-r * 0.7} L 0 ${r * 0.55}`} stroke={INK} strokeWidth={3} />
        {Array.from({length: 7}).map((_, i) => {
          const y = -r * 0.32 + i * r * 0.12;
          const hw = r * (0.5 - i * 0.05);
          return <path key={i} d={`M ${-hw} ${y} Q 0 ${y + 10} ${hw} ${y}`} fill="none" stroke={INK} strokeWidth={3} />;
        })}
        <path d={`M ${-r * 0.5} ${-r * 0.42} Q 0 ${-r * 0.26} ${r * 0.5} ${-r * 0.42}`} fill="none" stroke={INK} strokeWidth={3.5} />
      </g>
    </g>
  );
};

// ---------------- neve a cair (com vento) ----------------
export const Snowfall: PropFC = ({it, lt, k}) => {
  const n = num(it.n, 60);
  const w = num(it.w, 1920);
  const h = num(it.h, 1080);
  const wind = num(it.wind, 120);
  const sp = num(it.speed, 140);
  const r = rand(31 + k);
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const x0 = r() * w;
        const y0 = r() * h;
        const s = 4 + r() * 6;
        const y = (y0 + lt * sp * (0.7 + s / 10)) % h;
        const x = (((x0 + lt * wind + Math.sin(lt * 2 + i) * 20) % w) + w) % w;
        return <circle key={i} cx={x - w / 2} cy={y - h / 2} r={s} fill={str(it.color, '#ffffff')} opacity={0.9} />;
      })}
    </g>
  );
};

// ---------------- aresta de neve: encosta (slope) ou aresta afiada (knife) ----------------
export const Ridge: PropFC = ({it, k}) => {
  const w = num(it.w, 1600);
  const h = num(it.h, 520);
  const kind = str(it.kind, 'slope');
  if (kind === 'knife') {
    return (
      <g>
        <RPoly pts={[[-w / 2, h], [-w * 0.05, 0], [w * 0.05, 0], [w / 2, h]]} o={SOLID(SNOW, {strokeWidth: 5, roughness: 0.8})} k={k} />
        <RPoly pts={[[-w * 0.42, h], [-w * 0.25, h * 0.55], [-w * 0.18, h * 0.62], [-w * 0.3, h]]} o={SOLID('#78849a', {strokeWidth: 4})} k={k + 1} />
        <RPoly pts={[[w * 0.3, h], [w * 0.22, h * 0.6], [w * 0.3, h * 0.52], [w * 0.4, h]]} o={SOLID('#78849a', {strokeWidth: 4})} k={k + 2} />
        <line x1={-w * 0.05} y1={-3} x2={w * 0.05} y2={-3} stroke="#e53935" strokeWidth={3} />
      </g>
    );
  }
  // encosta que sobe da esquerda para a direita; (0,0) = meio da linha da aresta
  return (
    <g>
      <RPoly pts={[[-w / 2, h / 2], [w / 2, -h / 2], [w / 2, h / 2 + 400], [-w / 2, h / 2 + 400]]} o={SOLID(SNOW, {strokeWidth: 5, roughness: 0.7})} k={k} />
      <RPoly pts={[[w * 0.1, 30], [w * 0.2, 0], [w * 0.26, 60], [w * 0.14, 90]]} o={SOLID('#78849a', {strokeWidth: 4})} k={k + 1} />
      <RPoly pts={[[-w * 0.3, h * 0.42 + 40], [-w * 0.2, h * 0.36 + 30], [-w * 0.16, h * 0.42 + 70]]} o={SOLID('#78849a', {strokeWidth: 4})} k={k + 2} />
      <line x1={-w / 2} y1={h / 2 - 14} x2={w / 2} y2={-h / 2 - 14} stroke="#e53935" strokeWidth={3} strokeDasharray="0" />
    </g>
  );
};
