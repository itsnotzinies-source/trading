// Adereços para viagens rápidas pelo espaço: galáxia em espiral e estrelas a passar em "warp".
import React from 'react';
import {INK} from './rough';
import type {Item} from './types';

type PropFC = React.FC<{it: Item; t: number; lt: number; k: number; accent: string; dark?: boolean}>;
const num = (v: unknown, d: number) => (typeof v === 'number' ? v : d);
const str = (v: unknown, d: string) => (typeof v === 'string' ? v : d);

// galáxia em espiral vista um pouco de lado (origem: centro). r = raio; tilt = achatamento (0 a 1)
export const Galaxy: PropFC = ({it, t, k}) => {
  const r = num(it.r, 220);
  const flat = num(it.flat, 0.45);
  const rot = num(it.rot, -20);
  const spin = t * num(it.speed, 4);
  const col = str(it.color, '#b39ddb');
  const dots: React.ReactNode[] = [];
  // dois braços em espiral logarítmica, feitos de pontos
  for (let arm = 0; arm < 2; arm++) {
    for (let i = 0; i < 70; i++) {
      const f = i / 70;
      const a = arm * Math.PI + f * Math.PI * 2.6 + (spin * Math.PI) / 180;
      const rr = r * (0.12 + f * 0.88);
      const jitter = ((i * 37 + arm * 11) % 10) / 10 - 0.5;
      const x = Math.cos(a) * rr + jitter * r * 0.06;
      const y = Math.sin(a) * rr + ((i * 17) % 7 - 3) * r * 0.008;
      dots.push(<circle key={`${arm}-${i}`} cx={x} cy={y} r={(1 - f) * r * 0.035 + r * 0.012} fill={i % 3 ? '#ffffff' : col} opacity={0.9 - f * 0.4} />);
    }
  }
  const id = `gal${k}`;
  return (
    <g transform={`rotate(${rot}) scale(1 ${flat})`}>
      <defs>
        <radialGradient id={id}>
          <stop offset="0%" stopColor="#fff8e1" stopOpacity={1} />
          <stop offset="35%" stopColor={col} stopOpacity={0.55} />
          <stop offset="100%" stopColor={col} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={0} cy={0} r={r * 1.05} fill={`url(#${id})`} />
      {dots}
      <circle cx={0} cy={0} r={r * 0.13} fill="#fffde7" stroke={INK} strokeWidth={3 / flat} />
    </g>
  );
};

// estrelas a passar em riscos a partir do centro (origem: centro do ecrã). speed: 0 = paradas
// shift: true = azul à frente (no centro) e vermelho nas bordas, como o efeito Doppler
export const Warp: PropFC = ({it, lt}) => {
  const n = num(it.n, 70);
  const speed = num(it.speed, 1);
  const shift = !!it.shift;
  const lines: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const ang = ((i * 137.508) % 360) * (Math.PI / 180);
    const base = ((i * 53) % 100) / 100;
    const p = (base + lt * 0.35 * speed) % 1;
    const d0 = 40 + p * p * 1150;
    const len = 6 + speed * p * p * 260;
    const x1 = Math.cos(ang) * d0;
    const y1 = Math.sin(ang) * d0;
    const x2 = Math.cos(ang) * (d0 + len);
    const y2 = Math.sin(ang) * (d0 + len);
    const c = shift ? (p < 0.35 ? '#82b1ff' : p < 0.7 ? '#ffffff' : '#ff8a80') : '#ffffff';
    lines.push(<line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeWidth={2 + p * 4} strokeLinecap="round" opacity={0.25 + p * 0.75} />);
  }
  return <g>{lines}</g>;
};

// Estação Espacial Internacional simplificada (origem: centro). w = largura total
export const Station: PropFC = ({it, t}) => {
  const w = num(it.w, 700);
  const u = w / 700;
  const panel = (x: number, y: number, key: string) => (
    <g key={key} transform={`translate(${x} ${y})`}>
      <rect x={-34 * u} y={-110 * u} width={68 * u} height={220 * u} fill="#3f5fa8" stroke={INK} strokeWidth={4} />
      {[...Array(6)].map((_, i) => (
        <line key={i} x1={-34 * u} y1={(-110 + (i + 1) * 31.4) * u} x2={34 * u} y2={(-110 + (i + 1) * 31.4) * u} stroke="#9fb7e8" strokeWidth={2} />
      ))}
      <line x1={0} y1={-110 * u} x2={0} y2={110 * u} stroke="#9fb7e8" strokeWidth={2} />
    </g>
  );
  const blink = Math.sin(t * 6) > 0.6;
  const fl = 1 + Math.sin(t * 13) * 0.08;
  return (
    <g>
      {it.burn ? (
        <g transform={`scale(${fl})`}>
          <path d={`M ${-w * 0.55} ${-120 * u} Q ${-w * 1.3} ${-260 * u} ${-w * 1.6} ${-60 * u} Q ${-w * 1.2} ${40 * u} ${-w * 0.55} ${130 * u} Z`} fill="#ff6d00" opacity={0.9} />
          <path d={`M ${-w * 0.5} ${-70 * u} Q ${-w} ${-150 * u} ${-w * 1.2} ${-30 * u} Q ${-w * 0.9} ${40 * u} ${-w * 0.5} ${80 * u} Z`} fill="#ffd54f" opacity={0.95} />
          <ellipse cx={0} cy={0} rx={w * 0.62} ry={170 * u} fill="#ff9100" opacity={0.7} />
        </g>
      ) : null}
      {/* treliça */}
      <rect x={-w / 2} y={-10 * u} width={w} height={20 * u} fill="#b0b7c3" stroke={INK} strokeWidth={4} />
      {[...Array(14)].map((_, i) => (
        <line key={i} x1={-w / 2 + (i * w) / 14} y1={-10 * u} x2={-w / 2 + ((i + 1) * w) / 14} y2={10 * u} stroke={INK} strokeWidth={2} />
      ))}
      {[-310, -230, 230, 310].map((x, i) => panel(x * u, 0, `p${i}`))}
      {/* módulos */}
      <rect x={-120 * u} y={20 * u} width={240 * u} height={44 * u} rx={20 * u} fill="#eceff1" stroke={INK} strokeWidth={4} />
      <rect x={-22 * u} y={-60 * u} width={44 * u} height={150 * u} rx={18 * u} fill="#e0e4e8" stroke={INK} strokeWidth={4} />
      <rect x={-80 * u} y={64 * u} width={160 * u} height={34 * u} rx={15 * u} fill="#f5f5f5" stroke={INK} strokeWidth={4} />
      {/* radiadores */}
      <rect x={-160 * u} y={-70 * u} width={34 * u} height={60 * u} fill="#fafafa" stroke={INK} strokeWidth={3} />
      <rect x={126 * u} y={-70 * u} width={34 * u} height={60 * u} fill="#fafafa" stroke={INK} strokeWidth={3} />
      <circle cx={w / 2 - 6} cy={0} r={6 * u} fill={blink ? '#ff5252' : '#7f1d1d'} />
    </g>
  );
};
