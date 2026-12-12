// Adereços para a vida na Estação Espacial: interior de um módulo, cúpula com a Terra,
// bolha de água, chama esférica, sanita espacial, saco-cama, passadeira com elásticos,
// osso, tortilha, frasco de molho e cápsula com paraquedas.
import React from 'react';
import {INK, InkText, RCircle, RLine, RPath, RRect} from './rough';
import type {Item} from './types';

type PropFC = React.FC<{it: Item; t: number; lt: number; k: number; accent: string; dark?: boolean}>;
const num = (v: unknown, d: number) => (typeof v === 'number' ? v : d);
const str = (v: unknown, d: string) => (typeof v === 'string' ? v : d);
const SOLID = (fill: string, extra: object = {}) => ({fill, fillStyle: 'solid' as const, ...extra});

type P = [number, number];
const lerp = (a: P, b: P, f: number): P => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
const poly = (pts: P[]) => pts.map((p) => p.join(',')).join(' ');

// interior de um módulo visto ao longo do corredor (origem: centro do ecrã, ocupa o ecrã todo)
export const Cabin: PropFC = ({it, k}) => {
  const W = 1920;
  const H = 1080;
  const iw = num(it.iw, 620);
  const ih = num(it.ih, 400);
  const oy = num(it.oy, -40);
  const O: P[] = [[-W / 2 - 40, -H / 2 - 40], [W / 2 + 40, -H / 2 - 40], [W / 2 + 40, H / 2 + 40], [-W / 2 - 40, H / 2 + 40]];
  const I: P[] = [[-iw / 2, oy - ih / 2], [iw / 2, oy - ih / 2], [iw / 2, oy + ih / 2], [-iw / 2, oy + ih / 2]];
  const walls = [
    {pts: [O[0], O[1], I[1], I[0]], fill: '#d9dee3'},
    {pts: [O[1], O[2], I[2], I[1]], fill: '#c9d0d6'},
    {pts: [O[2], O[3], I[3], I[2]], fill: '#bfc7ce'},
    {pts: [O[3], O[0], I[0], I[3]], fill: '#cfd5db'},
  ];
  const seams: React.ReactNode[] = [];
  // anéis do módulo (retângulos intermédios em perspetiva)
  [0.35, 0.62, 0.82].forEach((f, i) => {
    const r = O.map((o, j) => lerp(o, I[j], f));
    seams.push(<polygon key={`ring${i}`} points={poly(r)} fill="none" stroke="#8f99a3" strokeWidth={4 - i} />);
  });
  // sacos de arrumação brancos e corrimãos amarelos nas paredes de cima e de baixo
  const bags: React.ReactNode[] = [];
  const quad = (a: P, b: P, c: P, d: P, f0: number, f1: number, g0: number, g1: number): P[] => {
    // ponto numa parede: interpolação entre a aresta exterior (a-b) e a interior (d-c)
    const at = (u: number, v: number): P => lerp(lerp(a, b, u), lerp(d, c, u), v);
    return [at(f0, g0), at(f1, g0), at(f1, g1), at(f0, g1)];
  };
  const wallsAB: [P, P, P, P][] = [
    [O[0], O[1], I[1], I[0]],
    [O[3], O[2], I[2], I[3]],
  ];
  wallsAB.forEach(([a, b, c, d], wi) => {
    [0.08, 0.3, 0.52, 0.74].forEach((u, j) => {
      const q = quad(a, b, c, d, u, u + 0.17, 0.08, 0.3);
      bags.push(<polygon key={`bag${wi}-${j}`} points={poly(q)} fill="#f5f5f0" stroke={INK} strokeWidth={3} />);
      const m = lerp(lerp(q[0], q[1], 0.5), lerp(q[3], q[2], 0.5), 0.5);
      bags.push(<rect key={`vel${wi}-${j}`} x={m[0] - 14} y={m[1] - 8} width={28} height={16} fill="#78909c" stroke={INK} strokeWidth={2} />);
    });
    const r1 = quad(a, b, c, d, 0.12, 0.88, 0.46, 0.5);
    bags.push(<polygon key={`rail${wi}`} points={poly(r1)} fill="#ffca28" stroke={INK} strokeWidth={3} />);
  });
  // portátil e painel na parede da direita, cabos na esquerda
  const rw: [P, P, P, P] = [O[1], O[2], I[2], I[1]];
  const lap = quad(rw[0], rw[1], rw[2], rw[3], 0.3, 0.55, 0.15, 0.4);
  const scr = quad(rw[0], rw[1], rw[2], rw[3], 0.33, 0.52, 0.18, 0.37);
  const lw: [P, P, P, P] = [O[0], O[3], I[3], I[0]];
  const pan = quad(lw[0], lw[1], lw[2], lw[3], 0.25, 0.65, 0.12, 0.42);
  return (
    <g>
      {walls.map((w, i) => (
        <polygon key={i} points={poly(w.pts)} fill={w.fill} stroke={INK} strokeWidth={4} />
      ))}
      {seams}
      {bags}
      <polygon points={poly(lap)} fill="#37474f" stroke={INK} strokeWidth={3} />
      <polygon points={poly(scr)} fill="#80cbc4" />
      <polygon points={poly(pan)} fill="#eceff1" stroke={INK} strokeWidth={3} />
      {[0.2, 0.45, 0.7].map((v, i) => {
        const p = lerp(lerp(pan[0], pan[1], v), lerp(pan[3], pan[2], v), 0.5);
        return <circle key={i} cx={p[0]} cy={p[1]} r={7} fill={i === 1 ? '#ef5350' : '#66bb6a'} stroke={INK} strokeWidth={2} />;
      })}
      {/* escotilha ao fundo, com o módulo seguinte */}
      <rect x={-iw / 2} y={oy - ih / 2} width={iw} height={ih} fill="#e3e8ec" stroke={INK} strokeWidth={4} />
      <RCircle cx={0} cy={oy} d={Math.min(iw, ih) * 0.82} o={SOLID('#b8c2ca', {strokeWidth: 6})} k={k} />
      <circle cx={0} cy={oy} r={Math.min(iw, ih) * 0.33} fill="#eef2f5" stroke={INK} strokeWidth={4} />
      <circle cx={0} cy={oy} r={Math.min(iw, ih) * 0.16} fill="#d4dbe1" stroke="#8f99a3" strokeWidth={3} />
    </g>
  );
};

// cúpula de sete janelas a olhar para a Terra (origem: centro). r = raio
export const Cupola: PropFC = ({it, t, k}) => {
  const r = num(it.r, 380);
  const night = !!it.night;
  const id = `cup${k}`;
  const ri = r * 0.34;
  const ro = r * 0.9;
  // seis janelas trapezoidais entre o anel interior e o exterior
  const wins: P[][] = [];
  for (let i = 0; i < 6; i++) {
    const a0 = ((i * 60 - 90 + 4) * Math.PI) / 180;
    const a1 = ((i * 60 - 90 + 56) * Math.PI) / 180;
    const r0 = ri + r * 0.06;
    wins.push([
      [Math.cos(a0) * r0, Math.sin(a0) * r0],
      [Math.cos(a0) * ro, Math.sin(a0) * ro],
      [Math.cos(a1) * ro, Math.sin(a1) * ro],
      [Math.cos(a1) * r0, Math.sin(a1) * r0],
    ]);
  }
  const drift = (t * num(it.speed, 30)) % (r * 3);
  const clouds: React.ReactNode[] = [];
  for (let i = 0; i < 9; i++) {
    const cx = ((i * 233) % (r * 3)) - r * 1.5 + drift - r * 1.5 * (drift > r * 1.5 ? 2 : 0);
    const cy = ((i * 151) % (r * 2)) - r;
    clouds.push(<ellipse key={i} cx={cx} cy={cy} rx={r * 0.32} ry={r * 0.11} fill={night ? '#ffe082' : '#ffffff'} opacity={night ? 0 : 0.85} />);
  }
  const lights: React.ReactNode[] = [];
  if (night) {
    for (let i = 0; i < 70; i++) {
      const x = ((i * 97) % (r * 2)) - r;
      const y = ((i * 61) % (r * 2)) - r;
      lights.push(<circle key={i} cx={x} cy={y} r={2 + (i % 3)} fill="#ffd54f" opacity={0.85} />);
    }
  }
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <circle cx={0} cy={0} r={ri} />
          {wins.map((w, i) => (
            <polygon key={i} points={poly(w)} />
          ))}
        </clipPath>
      </defs>
      <RCircle cx={0} cy={0} d={r * 2} o={SOLID('#cfd8dc', {strokeWidth: 7})} k={k} />
      <g clipPath={`url(#${id})`}>
        <rect x={-r} y={-r} width={r * 2} height={r * 2} fill={night ? '#0d1b3a' : '#2f7fb8'} />
        {!night && <ellipse cx={-r * 0.2 + ((drift * 0.6) % r)} cy={r * 0.3} rx={r * 0.45} ry={r * 0.22} fill="#7cb342" opacity={0.9} />}
        {clouds}
        {lights}
      </g>
      <circle cx={0} cy={0} r={ri} fill="none" stroke={INK} strokeWidth={6} />
      {wins.map((w, i) => (
        <polygon key={i} points={poly(w)} fill="none" stroke={INK} strokeWidth={6} />
      ))}
      {/* reflexos */}
      <line x1={-ri * 0.5} y1={-ri * 0.6} x2={-ri * 0.1} y2={-ri * 0.75} stroke="#ffffff" strokeWidth={6} opacity={0.6} strokeLinecap="round" />
    </g>
  );
};

// bolha de água a tremer (origem: centro). r = raio; color; opacity
export const Blob: PropFC = ({it, t}) => {
  const r = num(it.r, 60);
  const col = str(it.color, '#4fc3f7');
  const pts: string[] = [];
  const n = 28;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const w = 1 + 0.07 * Math.sin(a * 3 + t * 4) + 0.05 * Math.sin(a * 2 - t * 3);
    pts.push(`${Math.cos(a) * r * w},${Math.sin(a) * r * w}`);
  }
  return (
    <g opacity={num(it.opacity, 1)}>
      <polygon points={pts.join(' ')} fill={col} fillOpacity={0.75} stroke={INK} strokeWidth={Math.max(2, r * 0.05)} />
      <ellipse cx={-r * 0.35} cy={-r * 0.35} rx={r * 0.22} ry={r * 0.12} fill="#ffffff" opacity={0.8} transform={`rotate(-35 ${-r * 0.35} ${-r * 0.35})`} />
    </g>
  );
};

// chama: kind 'space' = bola azul; 'earth' = chama normal em gota (origem: pavio). candle = vela por baixo
export const Flame: PropFC = ({it, t}) => {
  const space = str(it.kind, 'space') === 'space';
  const s = num(it.size, 1);
  const fl = 1 + Math.sin(t * 9) * 0.05 + Math.sin(t * 14) * 0.03;
  return (
    <g transform={`scale(${s})`}>
      {it.candle ? <rect x={-22} y={6} width={44} height={150} rx={6} fill="#fff3e0" stroke={INK} strokeWidth={4} /> : null}
      <line x1={0} y1={8} x2={0} y2={-6} stroke={INK} strokeWidth={4} />
      {space ? (
        <g transform={`scale(${fl})`}>
          <circle cx={0} cy={-26} r={46} fill="#82b1ff" opacity={0.35} />
          <circle cx={0} cy={-26} r={32} fill="#448aff" opacity={0.7} stroke="#1a237e" strokeWidth={3} />
          <circle cx={0} cy={-26} r={16} fill="#e3f2fd" opacity={0.6} />
        </g>
      ) : (
        <g transform={`scale(${2 - fl} ${fl})`}>
          <path d="M 0 -150 C 30 -95 36 -50 26 -24 C 18 -4 -18 -4 -26 -24 C -36 -50 -30 -95 0 -150 Z" fill="#ffb300" stroke={INK} strokeWidth={4} />
          <path d="M 0 -95 C 14 -64 16 -40 10 -26 C 6 -16 -6 -16 -10 -26 C -16 -40 -14 -64 0 -95 Z" fill="#fff59d" />
        </g>
      )}
    </g>
  );
};

// sanita espacial: caixa com assento, mangueira com funil e apoios para os pés (origem: base)
export const SpaceToilet: PropFC = ({it, t, k}) => {
  const fan = !!it.fan;
  const spin = t * 720;
  return (
    <g>
      <RRect x={-130} y={-260} w={260} h={260} o={SOLID('#eceff1', {strokeWidth: 5})} k={k} />
      <rect x={-110} y={-300} width={220} height={44} rx={20} fill="#b0bec5" stroke={INK} strokeWidth={4} />
      <ellipse cx={0} cy={-278} rx={60} ry={14} fill="#37474f" stroke={INK} strokeWidth={3} />
      {/* mangueira com funil amarelo */}
      <path d="M 120 -150 C 210 -150 220 -300 200 -380" fill="none" stroke="#546e7a" strokeWidth={16} strokeLinecap="round" />
      <path d="M 180 -380 L 220 -380 L 236 -430 L 164 -430 Z" fill="#ffca28" stroke={INK} strokeWidth={4} />
      {/* apoios para os pés e pegas */}
      <rect x={-150} y={-20} width={80} height={20} rx={8} fill="#ffca28" stroke={INK} strokeWidth={3} />
      <rect x={70} y={-20} width={80} height={20} rx={8} fill="#ffca28" stroke={INK} strokeWidth={3} />
      <RLine x1={-160} y1={-330} x2={-160} y2={-230} o={{stroke: '#ffca28', strokeWidth: 12}} k={k + 1} />
      {/* ventoinha */}
      <g transform={`translate(0 -140) rotate(${fan ? spin : 0})`}>
        <circle cx={0} cy={0} r={52} fill="#cfd8dc" stroke={INK} strokeWidth={4} />
        {[0, 120, 240].map((a) => (
          <path key={a} d="M 0 0 C 12 -20 30 -36 8 -46 C -6 -36 -6 -16 0 0 Z" fill="#78909c" stroke={INK} strokeWidth={2} transform={`rotate(${a})`} />
        ))}
      </g>
      {fan && (
        <g opacity={0.7}>
          {[0, 1, 2].map((i) => {
            const p = ((t * 1.6 + i / 3) % 1) * 60;
            return <path key={i} d={`M ${-70 + p * 0.3} ${-330 - p} q 20 -10 40 0 t 40 0`} fill="none" stroke="#90a4ae" strokeWidth={4} strokeLinecap="round" />;
          })}
        </g>
      )}
    </g>
  );
};

// saco-cama preso à parede (origem: base do saco). Põe um boneco por trás, com os pés na mesma base
export const SleepBag: PropFC = ({it, k}) => {
  const w = num(it.w, 170);
  const h = num(it.h, 300);
  const col = str(it.color, '#5c6bc0');
  return (
    <g>
      <RPath d={`M ${-w / 2} 0 L ${-w / 2} ${-h + 40} Q ${-w / 2} ${-h} ${-w / 2 + 40} ${-h} L ${w / 2 - 40} ${-h} Q ${w / 2} ${-h} ${w / 2} ${-h + 40} L ${w / 2} 0 Q 0 30 ${-w / 2} 0 Z`} o={SOLID(col, {strokeWidth: 5})} k={k} />
      <rect x={-w / 2 - 14} y={-h * 0.62} width={w + 28} height={18} fill="#ffca28" stroke={INK} strokeWidth={3} />
      <rect x={-w / 2 - 14} y={-h * 0.25} width={w + 28} height={18} fill="#ffca28" stroke={INK} strokeWidth={3} />
      <line x1={w * 0.22} y1={-h + 8} x2={w * 0.22} y2={-10} stroke="#283593" strokeWidth={4} strokeDasharray="10 8" />
    </g>
  );
};

// passadeira com elásticos presos aos ombros de um boneco que corre por cima (origem: base)
export const Treadmill: PropFC = ({it, t, k}) => {
  const w = num(it.w, 360);
  const roll = (t * 300) % 40;
  return (
    <g>
      <RRect x={-w / 2} y={0} w={w} h={46} o={SOLID('#455a64', {strokeWidth: 5})} k={k} />
      {[...Array(Math.floor(w / 40))].map((_, i) => (
        <line key={i} x1={-w / 2 + ((i * 40 + roll) % w)} y1={4} x2={-w / 2 + ((i * 40 + roll) % w)} y2={14} stroke="#b0bec5" strokeWidth={3} />
      ))}
      {/* elásticos do cinto até às pontas */}
      <line x1={-w / 2 + 20} y1={8} x2={-14} y2={-262} stroke="#ef6c00" strokeWidth={6} />
      <line x1={w / 2 - 20} y1={8} x2={14} y2={-262} stroke="#ef6c00" strokeWidth={6} />
      <rect x={-34} y={-272} width={68} height={22} rx={8} fill="#ef6c00" stroke={INK} strokeWidth={3} />
    </g>
  );
};

// osso (origem: centro). w = comprimento; holes = 0 a 1, buracos de perda de massa óssea
export const Bone: PropFC = ({it, k}) => {
  const w = num(it.w, 420);
  const hole = num(it.holes, 0);
  const e = w * 0.13;
  const d = `M ${-w / 2 + e} ${-e * 0.55} L ${w / 2 - e} ${-e * 0.55}
    A ${e * 0.75} ${e * 0.75} 0 1 1 ${w / 2 - e * 0.55} ${-e * 0.05}
    A ${e * 0.75} ${e * 0.75} 0 1 1 ${w / 2 - e} ${e * 0.55}
    L ${-w / 2 + e} ${e * 0.55}
    A ${e * 0.75} ${e * 0.75} 0 1 1 ${-w / 2 + e * 0.55} ${e * 0.05}
    A ${e * 0.75} ${e * 0.75} 0 1 1 ${-w / 2 + e} ${-e * 0.55} Z`;
  const dots: React.ReactNode[] = [];
  const n = Math.round(hole * 26);
  for (let i = 0; i < n; i++) {
    const x = ((i * 0.618) % 1) * (w - e * 2.4) - w / 2 + e * 1.2;
    const y = (((i * 0.37) % 1) - 0.5) * e * 0.8;
    dots.push(<ellipse key={i} cx={x} cy={y} rx={4 + (i % 3) * 2} ry={3 + (i % 2) * 2} fill="#a1887f" />);
  }
  return (
    <g>
      <RPath d={d} o={SOLID(str(it.color, '#fff8e1'), {strokeWidth: 5})} k={k} />
      {dots}
    </g>
  );
};

// tortilha (origem: centro). r = raio
export const Tortilla: PropFC = ({it, k}) => {
  const r = num(it.r, 110);
  const spots: React.ReactNode[] = [];
  for (let i = 0; i < 14; i++) {
    const a = i * 2.39996;
    const rr = Math.sqrt((i + 0.5) / 14) * r * 0.8;
    spots.push(<ellipse key={i} cx={Math.cos(a) * rr} cy={Math.sin(a) * rr} rx={r * 0.07} ry={r * 0.05} fill="#a1662f" opacity={0.7} />);
  }
  return (
    <g>
      <RCircle cx={0} cy={0} d={r * 2} o={SOLID('#f3d38b', {strokeWidth: 5})} k={k} />
      {spots}
    </g>
  );
};

// frasco com rótulo (origem: base). color, label
export const Bottle: PropFC = ({it, k}) => {
  const col = str(it.color, '#e53935');
  const label = str(it.label, '');
  return (
    <g>
      <RRect x={-50} y={-200} w={100} h={200} o={SOLID(col, {strokeWidth: 5})} k={k} />
      <rect x={-22} y={-250} width={44} height={52} rx={8} fill="#eeeeee" stroke={INK} strokeWidth={4} />
      <rect x={-42} y={-140} width={84} height={70} fill="#fffde7" stroke={INK} strokeWidth={3} />
      {label ? <InkText x={0} y={-104} text={label} size={num(it.labelSize, Math.min(28, 130 / Math.max(1, label.length)))} font="Luckiest Guy" weight={400} /> : null}
    </g>
  );
};

// cápsula de regresso (origem: centro). chute = paraquedas aberto; heat = bola de plasma à volta
export const Capsule: PropFC = ({it, t, k}) => {
  const heat = !!it.heat;
  const chute = !!it.chute;
  const fl = 1 + Math.sin(t * 12) * 0.06;
  return (
    <g>
      {heat && (
        <g transform={`scale(${fl})`}>
          <ellipse cx={0} cy={60} rx={170} ry={130} fill="#ff6d00" opacity={0.8} />
          <ellipse cx={0} cy={70} rx={130} ry={90} fill="#ffd54f" opacity={0.95} />
        </g>
      )}
      {chute && (
        <g>
          <line x1={-70} y1={-40} x2={-210} y2={-360} stroke={INK} strokeWidth={3} />
          <line x1={70} y1={-40} x2={210} y2={-360} stroke={INK} strokeWidth={3} />
          <line x1={0} y1={-60} x2={0} y2={-400} stroke={INK} strokeWidth={3} />
          <path d="M -260 -350 Q 0 -560 260 -350 Q 130 -390 0 -380 Q -130 -390 -260 -350 Z" fill="#ff7043" stroke={INK} strokeWidth={5} />
          <path d="M -90 -470 Q 0 -500 90 -470 L 60 -382 Q 0 -386 -60 -382 Z" fill="#ffffff" stroke={INK} strokeWidth={3} />
        </g>
      )}
      <RPath d="M -60 -70 L 60 -70 L 110 60 L -110 60 Z" o={SOLID('#eceff1', {strokeWidth: 5})} k={k} />
      <rect x={-115} y={52} width={230} height={22} rx={8} fill={heat ? '#5d4037' : '#795548'} stroke={INK} strokeWidth={4} />
      <circle cx={0} cy={-4} r={20} fill="#90caf9" stroke={INK} strokeWidth={4} />
    </g>
  );
};
