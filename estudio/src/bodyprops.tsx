// Adereços para a viagem dentro do corpo humano: glóbulos vermelhos e brancos, bactérias,
// vírus, neurónio com impulso, alvéolos, vilosidades, coração a bater, ácido e ácaro.
import React from 'react';
import {INK, RCircle, RPath} from './rough';
import type {Item} from './types';

type PropFC = React.FC<{it: Item; t: number; lt: number; k: number; accent: string; dark?: boolean}>;
const num = (v: unknown, d: number) => (typeof v === 'number' ? v : d);
const str = (v: unknown, d: string) => (typeof v === 'string' ? v : d);
const SOLID = (fill: string, extra: object = {}) => ({fill, fillStyle: 'solid' as const, ...extra});

// glóbulo vermelho (origem: centro). r = raio; tilt = 0 (de frente) a 1 (de lado)
export const RedCell: PropFC = ({it, t}) => {
  const r = num(it.r, 70);
  const tilt = num(it.tilt, 0.35) + Math.sin(t * 1.3 + num(it.x, 0)) * 0.08;
  const ry = r * (1 - tilt * 0.7);
  return (
    <g transform={`rotate(${num(it.spin, 0) * t})`}>
      <ellipse cx={0} cy={0} rx={r} ry={ry} fill="#e53935" stroke={INK} strokeWidth={Math.max(3, r * 0.06)} />
      <ellipse cx={0} cy={0} rx={r * 0.5} ry={ry * 0.5} fill="#c62828" opacity={0.85} />
      <ellipse cx={-r * 0.45} cy={-ry * 0.45} rx={r * 0.18} ry={ry * 0.12} fill="#ffcdd2" opacity={0.7} />
    </g>
  );
};

// glóbulo branco (origem: centro). r = raio; chase = boca aberta a "engolir"
export const WhiteCell: PropFC = ({it, t}) => {
  const r = num(it.r, 120);
  const pts: string[] = [];
  const n = 26;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const w = 1 + 0.1 * Math.sin(a * 5 + t * 2.5) + 0.06 * Math.sin(a * 3 - t * 1.7);
    pts.push(`${Math.cos(a) * r * w},${Math.sin(a) * r * w}`);
  }
  const angry = !!it.angry;
  return (
    <g>
      <polygon points={pts.join(' ')} fill="#f5f5f5" fillOpacity={0.92} stroke={INK} strokeWidth={Math.max(4, r * 0.04)} />
      {[[-0.25, 0.15, 0.22], [0.15, 0.25, 0.2], [0.05, -0.05, 0.18]].map(([x, y, cr], i) => (
        <circle key={i} cx={x * r} cy={y * r} r={cr * r} fill="#9575cd" stroke={INK} strokeWidth={3} />
      ))}
      <circle cx={-r * 0.3} cy={-r * 0.38} r={r * 0.1} fill="#fff" stroke={INK} strokeWidth={3} />
      <circle cx={r * 0.12} cy={-r * 0.38} r={r * 0.1} fill="#fff" stroke={INK} strokeWidth={3} />
      <circle cx={-r * 0.28} cy={-r * 0.36} r={r * 0.045} fill={INK} />
      <circle cx={r * 0.14} cy={-r * 0.36} r={r * 0.045} fill={INK} />
      {angry && (
        <>
          <line x1={-r * 0.44} y1={-r * 0.56} x2={-r * 0.2} y2={-r * 0.48} stroke={INK} strokeWidth={5} strokeLinecap="round" />
          <line x1={r * 0.26} y1={-r * 0.56} x2={r * 0.02} y2={-r * 0.48} stroke={INK} strokeWidth={5} strokeLinecap="round" />
        </>
      )}
    </g>
  );
};

// bactéria em bastonete com flagelos (origem: centro)
export const Bacteria: PropFC = ({it, t}) => {
  const col = str(it.color, '#9ccc65');
  const w = num(it.w, 160);
  const h = w * 0.42;
  const tails: React.ReactNode[] = [];
  for (let i = 0; i < 3; i++) {
    const pts: string[] = [];
    for (let j = 0; j <= 10; j++) {
      const f = j / 10;
      pts.push(`${w / 2 + f * w * 0.6},${(i - 1) * h * 0.25 + Math.sin(t * 9 + f * 7 + i) * h * 0.25 * f}`);
    }
    tails.push(<polyline key={i} points={pts.join(' ')} fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />);
  }
  return (
    <g>
      {tails}
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={col} stroke={INK} strokeWidth={4} />
      {[-0.25, 0.05, 0.3].map((f, i) => (
        <circle key={i} cx={f * w} cy={(i % 2 ? 1 : -1) * h * 0.12} r={h * 0.1} fill="#558b2f" opacity={0.7} />
      ))}
      <circle cx={-w * 0.32} cy={-h * 0.08} r={h * 0.12} fill="#fff" stroke={INK} strokeWidth={2} />
      <circle cx={-w * 0.33} cy={-h * 0.07} r={h * 0.05} fill={INK} />
    </g>
  );
};

// vírus: esfera com espículas (origem: centro)
export const Virus: PropFC = ({it, t}) => {
  const r = num(it.r, 60);
  const col = str(it.color, '#ef5350');
  const spikes: React.ReactNode[] = [];
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + t * 0.4;
    const x1 = Math.cos(a) * r;
    const y1 = Math.sin(a) * r;
    const x2 = Math.cos(a) * r * 1.35;
    const y2 = Math.sin(a) * r * 1.35;
    spikes.push(
      <g key={i}>
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth={4} />
        <circle cx={x2} cy={y2} r={r * 0.12} fill={col} stroke={INK} strokeWidth={3} />
      </g>,
    );
  }
  return (
    <g>
      {spikes}
      <circle cx={0} cy={0} r={r} fill={col} stroke={INK} strokeWidth={4} />
      <circle cx={-r * 0.3} cy={-r * 0.2} r={r * 0.14} fill="#c62828" />
      <circle cx={r * 0.25} cy={r * 0.25} r={r * 0.1} fill="#c62828" />
    </g>
  );
};

// neurónio com axónio para a direita e um impulso a percorrê-lo (origem: corpo celular)
export const Neuron: PropFC = ({it, t, k}) => {
  const len = num(it.len, 900);
  const col = str(it.color, '#ce93d8');
  const speed = num(it.speed, 1.2);
  const p = (t * speed) % 1;
  const dend: React.ReactNode[] = [];
  for (let i = 0; i < 7; i++) {
    const a = ((110 + i * 25) * Math.PI) / 180;
    const x2 = Math.cos(a) * 150;
    const y2 = Math.sin(a) * 150 - 40;
    dend.push(<path key={i} d={`M 0 0 Q ${x2 * 0.5} ${y2 * 0.4} ${x2} ${y2} M ${x2 * 0.7} ${y2 * 0.7} l ${-20 + i * 6} ${-28}`} fill="none" stroke={col} strokeWidth={10} strokeLinecap="round" />);
  }
  const axon = `M 40 0 C ${len * 0.3} -50 ${len * 0.6} 50 ${len} 0`;
  const ax = (f: number) => {
    // ponto aproximado na curva de Bézier
    const x0 = 40, y0 = 0, x1 = len * 0.3, y1 = -50, x2 = len * 0.6, y2 = 50, x3 = len, y3 = 0;
    const u = 1 - f;
    return [u * u * u * x0 + 3 * u * u * f * x1 + 3 * u * f * f * x2 + f * f * f * x3, u * u * u * y0 + 3 * u * u * f * y1 + 3 * u * f * f * y2 + f * f * f * y3];
  };
  const [px, py] = ax(p);
  return (
    <g>
      {dend}
      <path d={axon} fill="none" stroke={INK} strokeWidth={20} strokeLinecap="round" />
      <path d={axon} fill="none" stroke={col} strokeWidth={13} strokeLinecap="round" />
      {[...Array(5)].map((_, i) => {
        const [x, y] = ax(0.15 + i * 0.17);
        return <ellipse key={i} cx={x} cy={y} rx={34} ry={14} fill="#fff59d" stroke={INK} strokeWidth={3} opacity={0.9} />;
      })}
      {[-30, 0, 30].map((dy, i) => (
        <line key={i} x1={len} y1={0} x2={len + 60} y2={dy} stroke={col} strokeWidth={8} strokeLinecap="round" />
      ))}
      <RCircle cx={0} cy={0} d={110} o={SOLID(col, {strokeWidth: 5})} k={k} />
      <circle cx={0} cy={0} r={22} fill="#7b1fa2" />
      {it.fire !== false && (
        <g>
          <circle cx={px} cy={py} r={34} fill="#fff176" opacity={0.5} />
          <circle cx={px} cy={py} r={18} fill="#ffeb3b" stroke={INK} strokeWidth={3} />
        </g>
      )}
    </g>
  );
};

// alvéolos dos pulmões: cacho de bolsas (origem: ponto onde o tubo entra, em cima)
export const Alveoli: PropFC = ({it, t, k}) => {
  const s = 1 + Math.sin(t * 1.6) * 0.04;
  const balls: [number, number][] = [[0, 160], [-110, 220], [110, 220], [-60, 320], [60, 320], [-170, 330], [170, 330], [0, 420]];
  return (
    <g transform={`scale(${s})`}>
      <path d="M -24 -60 L -24 120 M 24 -60 L 24 120" stroke={INK} strokeWidth={6} />
      <rect x={-22} y={-60} width={44} height={180} fill="#f8bbd0" />
      {balls.map(([x, y], i) => (
        <g key={i}>
          <RCircle cx={x} cy={y} d={140} o={SOLID('#f48fb1', {strokeWidth: 5})} k={k + i} />
          <path d={`M ${x - 40} ${y - 20} q 40 -30 80 0`} fill="none" stroke="#e53935" strokeWidth={4} opacity={0.7} />
        </g>
      ))}
    </g>
  );
};

// vilosidades do intestino: dedos em fila (origem: base, ao centro)
export const Villi: PropFC = ({it, t}) => {
  const w = num(it.w, 1600);
  const n = num(it.n, 12);
  const fingers: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + (i + 0.5) * (w / n);
    const h = 260 + (i % 3) * 40;
    const sw = Math.sin(t * 1.4 + i) * 12;
    fingers.push(<path key={i} d={`M ${x - 45} 0 Q ${x - 45 + sw} ${-h} ${x + sw} ${-h} Q ${x + 45 + sw} ${-h} ${x + 45} 0 Z`} fill="#f8a5a5" stroke={INK} strokeWidth={4} />);
  }
  return <g><rect x={-w / 2 - 60} y={-10} width={w + 120} height={200} fill="#e57373" stroke={INK} strokeWidth={4} />{fingers}</g>;
};

// coração a bater (origem: centro). bpm
export const Heart: PropFC = ({it, t, k}) => {
  const bpm = num(it.bpm, 70);
  const ph = (t * bpm) / 60;
  const f = ph - Math.floor(ph);
  const beat = 1 + (f < 0.12 ? Math.sin((f / 0.12) * Math.PI) * 0.12 : f < 0.28 ? Math.sin(((f - 0.12) / 0.16) * Math.PI) * 0.06 : 0);
  return (
    <g transform={`scale(${beat})`}>
      <RPath d="M 0 160 C -40 120 -200 40 -200 -60 C -200 -150 -90 -180 0 -90 C 90 -180 200 -150 200 -60 C 200 40 40 120 0 160 Z" o={SOLID('#e53935', {strokeWidth: 6})} k={k} />
      <path d="M -120 -90 Q -150 -40 -120 0" fill="none" stroke="#ffcdd2" strokeWidth={10} strokeLinecap="round" opacity={0.7} />
    </g>
  );
};

// ácido do estômago: líquido verde com bolhas (origem: superfície do líquido, ao centro)
export const Acid: PropFC = ({it, t}) => {
  const w = num(it.w, 2000);
  const pts: string[] = [];
  for (let x = -w / 2; x <= w / 2; x += 40) pts.push(`${x},${Math.sin(x / 70 + t * 2) * 12}`);
  const bub: React.ReactNode[] = [];
  for (let i = 0; i < 18; i++) {
    const p = (t * 0.5 + i / 18) % 1;
    bub.push(<circle key={i} cx={-w / 2 + ((i * 397) % w)} cy={400 - p * 400} r={8 + (i % 4) * 5} fill="none" stroke="#e6ee9c" strokeWidth={4} opacity={1 - p} />);
  }
  return (
    <g>
      <polygon points={`${-w / 2},600 ${pts.join(' ')} ${w / 2},600`} fill={str(it.color, '#9ccc65')} opacity={0.92} stroke={INK} strokeWidth={5} />
      {bub}
    </g>
  );
};

// ácaro das pestanas/folículos (origem: centro)
export const Mite: PropFC = ({it, t}) => {
  const wig = Math.sin(t * 8) * 8;
  return (
    <g>
      {[-1, 1].map((sd) => [0, 1, 2, 3].map((i) => (
        <line key={`${sd}${i}`} x1={-90 + i * 28} y1={sd * 18} x2={-96 + i * 28 + (i % 2 ? wig : -wig)} y2={sd * 48} stroke={INK} strokeWidth={5} strokeLinecap="round" />
      )))}
      <path d="M -130 0 Q -120 -34 -60 -30 L 160 -14 Q 200 0 160 14 L -60 30 Q -120 34 -130 0 Z" fill="#ffe0b2" stroke={INK} strokeWidth={4} />
      {[0, 30, 60, 90, 120].map((x) => (
        <line key={x} x1={x} y1={-16} x2={x} y2={16} stroke="#bcaaa4" strokeWidth={3} />
      ))}
      <circle cx={-108} cy={-6} r={6} fill={INK} />
    </g>
  );
};

// capilar visto de lado: tubo horizontal com paredes de células (origem: centro). w, h = diâmetro interior
export const Capillary: PropFC = ({it, k}) => {
  const w = num(it.w, 2200);
  const h = num(it.h, 170);
  const wall = num(it.wall, 46);
  const segs: React.ReactNode[] = [];
  for (let x = -w / 2 + 140; x < w / 2; x += 260) {
    segs.push(<line key={`t${x}`} x1={x} y1={-h / 2 - wall} x2={x + 20} y2={-h / 2} stroke={INK} strokeWidth={3} opacity={0.6} />);
    segs.push(<line key={`b${x}`} x1={x + 120} y1={h / 2} x2={x + 140} y2={h / 2 + wall} stroke={INK} strokeWidth={3} opacity={0.6} />);
    segs.push(<ellipse key={`n${x}`} cx={x + 130} cy={-h / 2 - wall / 2} rx={30} ry={9} fill="#ad1457" opacity={0.55} />);
    segs.push(<ellipse key={`m${x}`} cx={x + 10} cy={h / 2 + wall / 2} rx={30} ry={9} fill="#ad1457" opacity={0.55} />);
  }
  return (
    <g>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#ffcdd2" opacity={0.75} />
      <RPath d={`M ${-w / 2} ${-h / 2 - wall} L ${w / 2} ${-h / 2 - wall} L ${w / 2} ${-h / 2} L ${-w / 2} ${-h / 2} Z`} o={SOLID(str(it.color, '#f48fb1'), {strokeWidth: 5})} k={k} />
      <RPath d={`M ${-w / 2} ${h / 2} L ${w / 2} ${h / 2} L ${w / 2} ${h / 2 + wall} L ${-w / 2} ${h / 2 + wall} Z`} o={SOLID(str(it.color, '#f48fb1'), {strokeWidth: 5})} k={k + 1} />
      {segs}
    </g>
  );
};

// plaqueta (origem: centro). r; sticky = ativada, com espinhos
export const Platelet: PropFC = ({it, t}) => {
  const r = num(it.r, 26);
  const sticky = !!it.sticky;
  const n = sticky ? 14 : 10;
  const pts: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2 + num(it.x, 0) * 0.01;
    const rr = sticky ? (i % 2 ? r * 1.55 : r * 0.85) : r * (1 + 0.12 * Math.sin(i * 1.7 + t * 2));
    pts.push(`${Math.cos(a) * rr},${Math.sin(a) * rr * 0.75}`);
  }
  return <polygon points={pts.join(' ')} fill="#ffe082" stroke={INK} strokeWidth={3} strokeLinejoin="round" />;
};

// rim em forma de feijão com uretero (origem: centro). drip = gotas a sair em baixo
export const Kidney: PropFC = ({it, t, k}) => {
  const drip = !!it.drip;
  const drops: React.ReactNode[] = [];
  if (drip) {
    for (let i = 0; i < 3; i++) {
      const p = (t * 0.6 + i / 3) % 1;
      drops.push(<ellipse key={i} cx={60} cy={250 + p * 220} rx={9} ry={13} fill="#fff176" stroke={INK} strokeWidth={2.5} opacity={1 - p * 0.6} />);
    }
  }
  return (
    <g>
      <RPath d="M 0 -200 C -120 -200 -180 -90 -170 10 C -160 120 -90 200 10 195 C 110 190 160 120 130 50 C 110 20 70 12 70 -8 C 70 -30 110 -50 130 -80 C 160 -140 110 -200 0 -200 Z" o={SOLID(str(it.color, '#b5533c'), {strokeWidth: 6})} k={k} />
      <path d="M 75 -45 C 30 -20 30 20 75 45" fill="none" stroke="#ffcc80" strokeWidth={10} strokeLinecap="round" />
      <path d="M 72 10 C 120 80 60 170 60 240" fill="none" stroke="#ffcc80" strokeWidth={16} strokeLinecap="round" />
      <path d="M -110 -70 Q -135 0 -110 70" fill="none" stroke="#ffab91" strokeWidth={8} strokeLinecap="round" opacity={0.7} />
      {drops}
    </g>
  );
};

// fígado (origem: centro)
export const Liver: PropFC = ({it, k}) => (
  <g>
    <RPath d="M -280 -60 C -240 -170 120 -190 270 -110 C 300 -90 290 -50 250 -30 C 120 40 -20 140 -150 150 C -260 150 -320 40 -280 -60 Z" o={SOLID(str(it.color, '#9c3d2c'), {strokeWidth: 6})} k={k} />
    <path d="M -40 -160 C -30 -60 -60 40 -100 140" fill="none" stroke="#6d2a1e" strokeWidth={5} opacity={0.7} />
    <path d="M -220 -60 Q -200 -110 -140 -125" fill="none" stroke="#ef9a9a" strokeWidth={9} strokeLinecap="round" opacity={0.6} />
  </g>
);

// corte de um olho: córnea à esquerda, cristalino, retina à direita com a imagem invertida (origem: centro). r; rays = raios de luz
export const Eyeball: PropFC = ({it, lt, k}) => {
  const r = num(it.r, 230);
  const rays = !!it.rays;
  const g = Math.min(1, Math.max(0, lt / 0.8));
  const lx = -r * 0.72;
  const tree = (x: number, y: number, s: number, flip: boolean) => (
    <g transform={`translate(${x} ${y}) scale(${s} ${flip ? -s : s})`}>
      <rect x={-7} y={-10} width={14} height={50} fill="#8d6e63" stroke={INK} strokeWidth={3} />
      <circle cx={0} cy={-40} r={38} fill="#66bb6a" stroke={INK} strokeWidth={3} />
    </g>
  );
  return (
    <g>
      <RCircle cx={0} cy={0} d={r * 2} o={SOLID('#fafafa', {strokeWidth: 6})} k={k} />
      <path d={`M ${r * 0.55} ${-r * 0.83} A ${r} ${r} 0 0 1 ${r * 0.55} ${r * 0.83}`} fill="none" stroke="#ef5350" strokeWidth={r * 0.09} strokeLinecap="round" />
      <path d={`M ${-r * 0.93} ${-r * 0.36} A ${r * 0.42} ${r * 0.42} 0 0 0 ${-r * 0.93} ${r * 0.36}`} fill="#e3f2fd" stroke={INK} strokeWidth={5} />
      <ellipse cx={lx} cy={0} rx={r * 0.11} ry={r * 0.3} fill="#bbdefb" stroke={INK} strokeWidth={5} />
      <line x1={-r * 0.76} y1={-r * 0.4} x2={-r * 0.76} y2={-r * 0.62} stroke="#5d4037" strokeWidth={r * 0.06} strokeLinecap="round" />
      <line x1={-r * 0.76} y1={r * 0.4} x2={-r * 0.76} y2={r * 0.62} stroke="#5d4037" strokeWidth={r * 0.06} strokeLinecap="round" />
      {it.tree !== false && tree(r * 0.6, r * 0.12, r / 210, true)}
      {rays && (
        <g opacity={g}>
          <line x1={-r * 2.1} y1={-r * 0.38} x2={r * 0.66} y2={r * 0.38} stroke="#ffd54a" strokeWidth={6} strokeDasharray="18 12" />
          <line x1={-r * 2.1} y1={r * 0.3} x2={r * 0.66} y2={-r * 0.3} stroke="#ffd54a" strokeWidth={6} strokeDasharray="18 12" />
        </g>
      )}
      <path d={`M ${r * 0.95} ${r * 0.1} C ${r * 1.3} ${r * 0.2} ${r * 1.5} ${r * 0.3} ${r * 1.9} ${r * 0.25}`} fill="none" stroke="#f9a825" strokeWidth={r * 0.1} strokeLinecap="round" />
    </g>
  );
};
