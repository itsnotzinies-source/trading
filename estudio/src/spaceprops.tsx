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
