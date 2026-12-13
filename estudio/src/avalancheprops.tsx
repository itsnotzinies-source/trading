// Adereços de avalanche: nuvem de neve a rolar, corte do manto de neve em camadas (com a camada fraca),
// detetor de vítimas (ARVA), sonda, pá, mochila com airbag, escala de perigo 1–5 e esquis.
import React from 'react';
import {INK, InkText, RCircle, RLine, RPath, RRect} from './rough';
import type {Item} from './types';

type PropFC = React.FC<{it: Item; t: number; lt: number; k: number; accent: string; dark?: boolean}>;
const num = (v: unknown, d: number) => (typeof v === 'number' ? v : d);
const str = (v: unknown, d: string) => (typeof v === 'string' ? v : d);
const SOLID = (fill: string, extra: object = {}) => ({fill, fillStyle: 'solid' as const, ...extra});
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);

const SNOW = '#f7fbff';

// ---------------- avalanche: nuvem de neve a rolar; (0,0) = chão, à frente da nuvem.
// size, dir (1 = avança para a direita, -1 = para a esquerda), powder (nuvem alta de pó) ----------------
export const Avalanche: PropFC = ({it, t}) => {
  const s = num(it.size, 1);
  const dir = num(it.dir, -1) < 0 ? -1 : 1;
  const powder = it.powder !== false;
  const puffs: React.ReactNode[] = [];
  const blobs = [
    [-60, -90, 110], [-200, -120, 140], [-360, -110, 150], [-520, -90, 130], [-140, -230, 120], [-320, -260, 150],
    [-500, -240, 140], [-660, -170, 120], [-260, -380, 120], [-440, -400, 130], [-620, -330, 110],
  ];
  blobs.forEach(([x, y, r], i) => {
    const wob = Math.sin(t * 3 + i * 1.7) * 10;
    if (!powder && y < -250) return;
    puffs.push(<circle key={i} cx={x + wob} cy={y + Math.cos(t * 2.5 + i) * 8} r={r} fill={SNOW} stroke={INK} strokeWidth={5} />);
  });
  const inner = blobs.map(([x, y, r], i) =>
    !powder && y < -250 ? null : <circle key={i} cx={x + Math.sin(t * 3 + i * 1.7) * 10} cy={y + Math.cos(t * 2.5 + i) * 8} r={r - 5} fill={SNOW} />,
  );
  const chunks: React.ReactNode[] = [];
  for (let i = 0; i < 9; i++) {
    const ph = (t * 1.3 + i * 0.13) % 1;
    const x = 30 + ph * 140 - i * 40;
    const y = -30 - Math.sin(ph * Math.PI) * (90 + (i % 3) * 40);
    chunks.push(
      <rect key={i} x={x - 14} y={y - 12} width={28} height={24} rx={6} fill="#e3f2fd" stroke={INK} strokeWidth={3}
        transform={`rotate(${(t * 200 + i * 40) % 360} ${x} ${y})`} />,
    );
  }
  return (
    <g transform={`scale(${s * dir} ${s})`}>
      {powder && <ellipse cx={-420} cy={-260} rx={420} ry={260} fill="#ffffff" opacity={0.45} />}
      {puffs}
      {inner}
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M ${-120 - i * 170} ${-60 - i * 30} q 40 -50 90 -10`} fill="none" stroke="#b3d4ea" strokeWidth={5} strokeLinecap="round" />
      ))}
      {chunks}
    </g>
  );
};

// ---------------- corte do manto de neve; (0,0) = centro da superfície. w, h, tilt (graus),
// weak (índice da camada fraca, a contar de cima), slide (seg. até a placa deslizar; <0 = nunca) ----------------
export const SnowLayers: PropFC = ({it, lt, k}) => {
  const w = num(it.w, 900);
  const h = num(it.h, 420);
  const tilt = num(it.tilt, 0);
  const weak = num(it.weak, 2);
  const slideAt = num(it.slide, -1);
  const cols = ['#ffffff', '#eef6fc', '#dbe9f5', '#c9dcec', '#b6cfe3'];
  const n = cols.length;
  const lh = h / n;
  // a placa desliza encosta abaixo: para a esquerda se a encosta sobe para a direita (tilt < 0)
  const down = tilt < 0 ? -1 : 1;
  const dx = slideAt >= 0 ? down * easeOut((lt - slideAt) / 1.4) * w * 0.45 : 0;
  const layer = (i: number, off: number) =>
    i === weak ? (
      <g key={i}>
        <RRect x={-w / 2 + off} y={i * lh} w={w} h={lh * 0.5} o={SOLID('#fff3e0', {strokeWidth: 4})} k={k + i} />
        {Array.from({length: 14}).map((_, j) => (
          <circle key={j} cx={-w / 2 + off + 30 + j * ((w - 60) / 13)} cy={i * lh + lh * 0.25} r={7} fill="#ffcc80" stroke={INK} strokeWidth={2} />
        ))}
        <line x1={-w / 2 + off} y1={i * lh + lh * 0.5} x2={w / 2 + off} y2={i * lh + lh * 0.5} stroke="#e53935" strokeWidth={5} strokeDasharray="18 12" />
      </g>
    ) : (
      <RRect key={i} x={-w / 2 + off} y={i * lh - (i > weak ? lh * 0.5 : 0)} w={w} h={i > weak ? lh * 1.5 : lh} o={SOLID(cols[i], {strokeWidth: 4})} k={k + i} />
    );
  const top = Array.from({length: weak}).map((_, i) => layer(i, dx));
  const rest = Array.from({length: n - weak}).map((_, j) => layer(weak + j, 0));
  return (
    <g transform={`rotate(${tilt})`}>
      {rest}
      {top}
      {slideAt >= 0 && lt > slideAt && (
        <path d={`M ${(down < 0 ? w / 2 : -w / 2) + dx} 0 l -14 ${weak * lh * 0.3} l 10 ${weak * lh * 0.3} l -12 ${weak * lh * 0.4}`} fill="none" stroke={INK} strokeWidth={5} />
      )}
    </g>
  );
};

// ---------------- detetor de vítimas (ARVA); (0,0) = centro. size, text (ecrã), send (ondas) ----------------
export const Beacon: PropFC = ({it, t, k}) => {
  const s = num(it.size, 1);
  const text = str(it.text, '');
  const waves = it.send !== false;
  return (
    <g transform={`scale(${s})`}>
      {waves &&
        [0, 1, 2].map((i) => {
          const p = (t * 0.8 + i / 3) % 1;
          const r = 90 + p * 160;
          return <path key={i} d={`M ${-r * 0.5} ${-80 - r * 0.6} A ${r} ${r} 0 0 1 ${r * 0.5} ${-80 - r * 0.6}`} fill="none" stroke="#ffa000" strokeWidth={6} opacity={1 - p} />;
        })}
      <RRect x={-70} y={-110} w={140} h={220} o={SOLID('#ffb300', {strokeWidth: 5})} k={k} />
      <RRect x={-50} y={-90} w={100} h={80} o={SOLID('#263238', {strokeWidth: 4})} k={k + 1} />
      {text ? (
        <text x={0} y={-38} fontFamily="Kalam" fontWeight={700} fontSize={30} textAnchor="middle" fill="#a5d6a7">{text}</text>
      ) : (
        <path d="M -20 -40 L 0 -70 L 20 -40 Z" fill="#a5d6a7" />
      )}
      <RCircle cx={0} cy={40} d={50} o={SOLID('#424242', {strokeWidth: 4})} k={k + 2} />
      <path d="M 40 -110 L 55 -160" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    </g>
  );
};

// ---------------- sonda de avalanche; (0,0) = pega (em cima). len, angle (graus) ----------------
export const Probe: PropFC = ({it, k}) => {
  const len = num(it.len, 420);
  const a = num(it.angle, 0);
  return (
    <g transform={`rotate(${a})`}>
      <RRect x={-9} y={0} w={18} h={len} o={SOLID('#b0bec5', {strokeWidth: 4})} k={k} />
      {Array.from({length: Math.floor(len / 60)}).map((_, i) => (
        <line key={i} x1={-9} y1={50 + i * 60} x2={9} y2={50 + i * 60} stroke="#e53935" strokeWidth={4} />
      ))}
      <RRect x={-16} y={-24} w={32} h={30} o={SOLID('#e53935', {strokeWidth: 4})} k={k + 1} />
    </g>
  );
};

// ---------------- pá; (0,0) = pega. size, angle, dig (bool: anima a cavar) ----------------
export const Shovel: PropFC = ({it, t, k}) => {
  const s = num(it.size, 1);
  const a = num(it.angle, 20) + (it.dig ? Math.sin(t * 5) * 18 : 0);
  return (
    <g transform={`scale(${s}) rotate(${a})`}>
      <RLine x1={0} y1={0} x2={0} y2={240} o={{strokeWidth: 9}} k={k} />
      <RRect x={-22} y={-14} w={44} h={20} o={SOLID('#424242', {strokeWidth: 4})} k={k + 1} />
      <RPath d="M -60 240 L 60 240 L 50 350 Q 0 380 -50 350 Z" o={SOLID('#e53935', {strokeWidth: 5})} k={k + 2} />
    </g>
  );
};

// ---------------- mochila com airbag; (0,0) = ombros do boneco. size, inflate (seg. até encher; <0 = fechado) ----------------
export const Airbag: PropFC = ({it, lt, k}) => {
  const s = num(it.size, 1);
  const at = num(it.inflate, 0);
  const p = at < 0 ? 0 : easeOut((lt - at) / 0.5);
  return (
    <g transform={`scale(${s})`}>
      <RRect x={-38} y={-20} w={76} h={110} o={SOLID('#37474f', {strokeWidth: 4})} k={k} />
      {p > 0.02 && (
        <g transform={`translate(0 -40) scale(${p})`}>
          <RPath d="M -150 0 Q -190 -120 -60 -150 Q 0 -160 60 -150 Q 190 -120 150 0 Q 80 40 0 30 Q -80 40 -150 0 Z" o={SOLID('#ff3d00', {strokeWidth: 5})} k={k + 1} />
          <path d="M -90 -60 Q 0 -100 90 -60" fill="none" stroke="#ff9e80" strokeWidth={8} strokeLinecap="round" />
        </g>
      )}
      <circle cx={46} cy={20} r={10} fill="#ff3d00" stroke={INK} strokeWidth={3} />
    </g>
  );
};

// ---------------- escala de perigo de avalanche 1–5; (0,0) = centro. w, level (1–5, 0 = nenhum), labels ----------------
const LEVELS = [
  {c: '#7cb342', l: 'LOW'},
  {c: '#fdd835', l: 'MODERATE'},
  {c: '#fb8c00', l: 'CONSIDERABLE'},
  {c: '#e53935', l: 'HIGH'},
  {c: '#4a148c', l: 'VERY HIGH'},
];
export const DangerScale: PropFC = ({it, lt, k}) => {
  const w = num(it.w, 900);
  const lv = num(it.level, 0);
  const bw = w / 5;
  const pick = lv > 0 ? Math.min(1, lt / 1.2) : 0;
  const px = -w / 2 + bw * (lv - 0.5);
  return (
    <g>
      {LEVELS.map((L, i) => (
        <g key={i} opacity={lv > 0 && i + 1 !== lv && pick >= 1 ? 0.55 : 1}>
          <RRect x={-w / 2 + i * bw} y={-60} w={bw - 10} h={120} o={SOLID(L.c, {strokeWidth: 5})} k={k + i} />
          <InkText x={-w / 2 + i * bw + (bw - 10) / 2} y={20} text={String(i + 1)} size={70} fill={i === 4 ? '#ffffff' : INK} />
          {it.labels !== false && <InkText x={-w / 2 + i * bw + (bw - 10) / 2} y={110} text={L.l} size={i === 2 ? 24 : 30} />}
        </g>
      ))}
      {lv > 0 && pick > 0 && <path d={`M ${px} -80 l -26 -44 l 52 0 Z`} fill={INK} transform={`translate(0 ${-(1 - pick) * 60})`} opacity={pick} />}
    </g>
  );
};

// ---------------- esquis; (0,0) = pés do boneco. w, angle (graus), color ----------------
export const Skis: PropFC = ({it, k}) => {
  const w = num(it.w, 300);
  const a = num(it.angle, 0);
  const c = str(it.color, '#1e88e5');
  return (
    <g transform={`rotate(${a})`}>
      {[-6, 8].map((dy, i) => (
        <g key={i}>
          <RPath d={`M ${-w / 2} ${dy} L ${w / 2 - 30} ${dy} Q ${w / 2} ${dy} ${w / 2 + 6} ${dy - 22}`} o={{stroke: INK, strokeWidth: 12}} k={k + i} />
          <path d={`M ${-w / 2} ${dy} L ${w / 2 - 30} ${dy} Q ${w / 2} ${dy} ${w / 2 + 6} ${dy - 22}`} fill="none" stroke={c} strokeWidth={6} strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
};
