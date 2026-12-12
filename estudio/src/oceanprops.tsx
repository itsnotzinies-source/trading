// Adereços para o mergulho ao fundo do oceano: lula-gigante, camarão anfípode, saco de plástico,
// neve marinha, manómetro de pressão, gráfico das zonas de profundidade e batiscafo.
import React from 'react';
import {INK, InkText, RCircle, RPath, RRect} from './rough';
import type {Item} from './types';

type PropFC = React.FC<{it: Item; t: number; lt: number; k: number; accent: string; dark?: boolean}>;
const num = (v: unknown, d: number) => (typeof v === 'number' ? v : d);
const str = (v: unknown, d: string) => (typeof v === 'string' ? v : d);
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const SOLID = (fill: string, extra: object = {}) => ({fill, fillStyle: 'solid' as const, ...extra});

// lula-gigante a nadar para a esquerda (origem: centro do manto). s via item
export const Squid: PropFC = ({it, t, k}) => {
  const col = str(it.color, '#e57373');
  const arms: React.ReactNode[] = [];
  for (let i = 0; i < 8; i++) {
    const y0 = -36 + i * 10;
    const ph = t * 3 + i * 0.6;
    const len = i === 2 || i === 5 ? 420 : 260;
    const pts: string[] = [];
    for (let j = 0; j <= 10; j++) {
      const f = j / 10;
      pts.push(`${-120 - f * len},${y0 + Math.sin(ph + f * 4) * 18 * f + (y0 * f * 0.6)}`);
    }
    arms.push(<polyline key={i} points={pts.join(' ')} fill="none" stroke={INK} strokeWidth={15 - i * 0.4} strokeLinecap="round" />);
    arms.push(<polyline key={`c${i}`} points={pts.join(' ')} fill="none" stroke={col} strokeWidth={9 - i * 0.3} strokeLinecap="round" />);
  }
  const fin = Math.sin(t * 4) * 8;
  return (
    <g>
      {arms}
      <RPath d={`M -130 -48 Q 60 -70 250 -14 Q 270 0 250 14 Q 60 70 -130 48 Q -150 0 -130 -48 Z`} o={SOLID(col, {strokeWidth: 5})} k={k} />
      <path d={`M 200 -20 L 300 ${-80 + fin} L 270 0 L 300 ${80 - fin} L 200 20 Z`} fill={col} stroke={INK} strokeWidth={4} />
      <circle cx={-90} cy={-6} r={26} fill="#fffde7" stroke={INK} strokeWidth={4} />
      <circle cx={-96} cy={-6} r={12} fill={INK} />
      <circle cx={-100} cy={-11} r={4} fill="#fff" />
    </g>
  );
};

// camarão anfípode (origem: centro). Pequeno, translúcido
export const Shrimp: PropFC = ({it, t, k}) => {
  const col = str(it.color, '#ffccbc');
  const kick = Math.sin(t * 10) * 6;
  return (
    <g>
      {[...Array(6)].map((_, i) => (
        <line key={i} x1={-40 + i * 16} y1={18} x2={-44 + i * 16 + kick * (i % 2 ? 1 : -1)} y2={44} stroke={INK} strokeWidth={3} strokeLinecap="round" />
      ))}
      <RPath d="M -60 10 Q -50 -40 10 -40 Q 60 -36 70 0 Q 60 20 -60 20 Z" o={SOLID(col, {strokeWidth: 4})} k={k} />
      {[-30, -8, 14, 36].map((x) => (
        <line key={x} x1={x} y1={-36} x2={x - 4} y2={18} stroke={INK} strokeWidth={2} opacity={0.6} />
      ))}
      <circle cx={52} cy={-12} r={6} fill={INK} />
      <path d="M 66 -14 Q 110 -50 130 -40 M 66 -8 Q 110 -20 128 -6" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
    </g>
  );
};

// saco de plástico a flutuar (origem: centro)
export const PlasticBag: PropFC = ({t, k}) => {
  const w = Math.sin(t * 1.8) * 10;
  return (
    <g transform={`rotate(${Math.sin(t * 1.2) * 8})`}>
      <RPath d={`M -70 -80 Q -60 -130 -40 -90 L 40 -90 Q 60 -130 70 -80 Q ${90 + w} 40 ${60 + w} 100 Q 0 ${120 - w} ${-60 - w} 100 Q ${-90 - w} 40 -70 -80 Z`} o={SOLID('#f1f8e9', {strokeWidth: 4, opacity: 0.9})} k={k} />
      <path d="M -40 -40 Q 0 -20 40 -40" fill="none" stroke="#9e9e9e" strokeWidth={3} />
    </g>
  );
};

// neve marinha: flocos brancos a cair devagar (decoração; origem: centro do ecrã)
export const MarineSnow: PropFC = ({it, lt}) => {
  const n = num(it.n, 60);
  const dots: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const x = ((i * 233) % 2000) - 1000 + Math.sin(lt * 0.6 + i) * 14;
    const y = ((((i * 151) % 1200) + lt * (18 + (i % 5) * 6)) % 1200) - 600;
    dots.push(<circle key={i} cx={x} cy={y} r={2 + (i % 3)} fill="#e3f2fd" opacity={0.55} />);
  }
  return <g>{dots}</g>;
};

// manómetro (origem: centro). from/to = valor da agulha (0 a 1) animado em dur segundos; label
export const Gauge: PropFC = ({it, lt, k}) => {
  const r = num(it.r, 150);
  const v = num(it.from, 0) + (num(it.to, 1) - num(it.from, 0)) * clamp(lt / num(it.dur, 2));
  const shake = v > 0.9 ? Math.sin(lt * 40) * 2 : 0;
  const a = ((-210 + v * 240 + shake) * Math.PI) / 180;
  const ticks: React.ReactNode[] = [];
  for (let i = 0; i <= 8; i++) {
    const ta = ((-210 + i * 30) * Math.PI) / 180;
    ticks.push(<line key={i} x1={Math.cos(ta) * r * 0.72} y1={Math.sin(ta) * r * 0.72} x2={Math.cos(ta) * r * 0.86} y2={Math.sin(ta) * r * 0.86} stroke={i >= 7 ? '#e53935' : INK} strokeWidth={5} />);
  }
  const label = str(it.label, '');
  return (
    <g>
      <RCircle cx={0} cy={0} d={r * 2} o={SOLID('#fffaf0', {strokeWidth: 7})} k={k} />
      {ticks}
      <line x1={0} y1={0} x2={Math.cos(a) * r * 0.7} y2={Math.sin(a) * r * 0.7} stroke="#e53935" strokeWidth={8} strokeLinecap="round" />
      <circle cx={0} cy={0} r={r * 0.09} fill={INK} />
      {label ? <InkText x={0} y={r * 0.5} text={label} size={num(it.labelSize, r * 0.22)} font="Luckiest Guy" weight={400} /> : null}
    </g>
  );
};

// zonas do oceano em coluna (origem: topo da coluna, ao centro). h = altura total; marker = 0 a 1 (posição de um mergulhador)
// zones: [[nome, profundidade inicial em m, cor], ...]; maxDepth = m no fundo
export const DepthChart: PropFC = ({it, k}) => {
  const w = num(it.w, 520);
  const h = num(it.h, 900);
  const max = num(it.maxDepth, 11000);
  const zones = (it.zones as [string, number, string][]) ?? [
    ['SUNLIGHT', 0, '#4fc3f7'],
    ['TWILIGHT', 200, '#1e88e5'],
    ['MIDNIGHT', 1000, '#1a3a6b'],
    ['ABYSS', 4000, '#0f2244'],
    ['HADAL', 6000, '#070f22'],
  ];
  const yOf = (d: number) => (Math.min(d, max) / max) * h;
  const show = num(it.show, zones.length);
  const marker = it.marker !== undefined ? num(it.marker, 0) : null;
  return (
    <g>
      {zones.map(([name, d0, col], i) => {
        const d1 = i + 1 < zones.length ? zones[i + 1][1] : max;
        const y0 = yOf(d0);
        const y1 = yOf(d1);
        return (
          <g key={i} opacity={i < show ? 1 : 0.15}>
            <rect x={-w / 2} y={y0} width={w} height={Math.max(4, y1 - y0)} fill={col} stroke={INK} strokeWidth={3} />
            <InkText x={w / 2 + 24} y={y0 + Math.max(18, Math.min(40, (y1 - y0) / 2))} text={name} size={num(it.size, 34)} anchor="start" font="Luckiest Guy" weight={400} fill="#ffffff" stroke={INK} sw={5} />
            {it.nums === false ? null : <InkText x={-w / 2 - 20} y={y0 + 12} text={d0 === 0 ? '0 M' : `${d0.toLocaleString('en-US')} M`} size={26} anchor="end" font="Luckiest Guy" weight={400} fill="#ffffff" stroke={INK} sw={4} />}
          </g>
        );
      })}
      <RRect x={-w / 2} y={0} w={w} h={h} o={{stroke: INK, strokeWidth: 5}} k={k} />
      {it.nums === false ? null : <InkText x={-w / 2 - 20} y={h} text={`${max.toLocaleString('en-US')} M`} size={26} anchor="end" font="Luckiest Guy" weight={400} fill="#ffffff" stroke={INK} sw={4} />}
      {marker !== null && (
        <g transform={`translate(0 ${marker * h})`}>
          <line x1={-w / 2 - 10} y1={0} x2={w / 2 + 10} y2={0} stroke="#ffd54a" strokeWidth={5} strokeDasharray="14 8" />
          <circle cx={0} cy={0} r={16} fill="#ffd54a" stroke={INK} strokeWidth={4} />
        </g>
      )}
    </g>
  );
};

// batiscafo/submarino de mergulho profundo (origem: centro da esfera). light = foco aceso
export const Bathy: PropFC = ({it, t, k}) => {
  const col = str(it.color, '#ffca28');
  const light = it.light !== false;
  const bob = Math.sin(t * 1.5) * 6;
  return (
    <g transform={`translate(0 ${bob})`}>
      {light && <path d="M -60 20 L -560 -120 L -560 260 Z" fill="#fff9c4" opacity={0.22} />}
      <RRect x={-140} y={-170} w={300} h={110} o={SOLID(col, {strokeWidth: 5})} k={k} />
      <rect x={-40} y={-200} width={70} height={34} rx={8} fill={col} stroke={INK} strokeWidth={4} />
      <RCircle cx={0} cy={10} d={150} o={SOLID('#cfd8dc', {strokeWidth: 6})} k={k + 1} />
      <circle cx={-34} cy={10} r={26} fill="#4fc3f7" stroke={INK} strokeWidth={4} />
      <circle cx={-42} cy={2} r={7} fill="#ffffff" opacity={0.8} />
      <circle cx={-62} cy={22} r={9} fill={light ? '#fff59d' : '#9e9e9e'} stroke={INK} strokeWidth={3} />
      <line x1={50} y1={60} x2={90} y2={110} stroke={INK} strokeWidth={5} />
      <line x1={90} y1={110} x2={130} y2={100} stroke={INK} strokeWidth={5} />
    </g>
  );
};

// fonte hidrotermal: chaminé de rocha a deitar fumo negro, com vermes-tubo (origem: base da chaminé)
export const Vent: PropFC = ({it, t, k}) => {
  const h = num(it.h, 340);
  const puffs: React.ReactNode[] = [];
  for (let i = 0; i < 9; i++) {
    const p = (t * 0.35 + i / 9) % 1;
    const r = 26 + p * 90;
    puffs.push(<circle key={i} cx={Math.sin(i * 2.1 + t) * 20 * p} cy={-h - p * 520} r={r} fill="#263238" opacity={0.85 * (1 - p)} />);
  }
  const worms = it.worms === false ? null : [-170, -130, -95, 95, 130, 175].map((x, i) => {
    const wh = 110 + (i % 3) * 30;
    const sway = Math.sin(t * 1.5 + i) * 6;
    return (
      <g key={i}>
        <path d={`M ${x} 0 Q ${x + sway} ${-wh / 2} ${x + sway * 1.5} ${-wh}`} fill="none" stroke="#f5f5f5" strokeWidth={14} strokeLinecap="round" />
        <path d={`M ${x} 0 Q ${x + sway} ${-wh / 2} ${x + sway * 1.5} ${-wh}`} fill="none" stroke={INK} strokeWidth={2} />
        <ellipse cx={x + sway * 1.5} cy={-wh - 10} rx={14} ry={22} fill="#e53935" stroke={INK} strokeWidth={3} />
      </g>
    );
  });
  return (
    <g>
      {puffs}
      <RPath d={`M -90 0 L -50 ${-h} L 50 ${-h} L 90 0 Z`} o={SOLID('#5d4037', {strokeWidth: 5})} k={k} />
      <ellipse cx={0} cy={-h} rx={52} ry={12} fill="#ff7043" stroke={INK} strokeWidth={3} />
      {worms}
    </g>
  );
};
