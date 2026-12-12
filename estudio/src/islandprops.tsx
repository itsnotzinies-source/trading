// Adereços de ilha deserta: ilha com palmeiras, palmeira, coco, abrigo de folhas, destilador solar (corte),
// caranguejo e cabra.
import React from 'react';
import {INK, REllipse, RLine, RPath, RRect} from './rough';
import type {Item} from './types';

type PropFC = React.FC<{it: Item; t: number; lt: number; k: number; accent: string; dark?: boolean}>;
const num = (v: unknown, d: number) => (typeof v === 'number' ? v : d);
const str = (v: unknown, d: string) => (typeof v === 'string' ? v : d);
const SOLID = (fill: string, extra: object = {}) => ({fill, fillStyle: 'solid' as const, ...extra});
const clamp = (x: number) => Math.max(0, Math.min(1, x));

const LEAF = '#4caf50';
const TRUNK = '#a1774f';

// palmeira com o pé em (0,0); lean: inclinação do tronco (px no topo); n cocos
const PalmShape: React.FC<{h: number; lean: number; t: number; k: number; nuts: number}> = ({h, lean, t, k, nuts}) => {
  const sway = Math.sin(t * 1.3 + k) * 6;
  const tx = lean + sway;
  const ty = -h;
  const fronds = [-160, -120, -60, -20, 30, 80, 140];
  return (
    <g>
      <RPath d={`M -16 0 Q ${lean * 0.3 - 10} ${-h * 0.5} ${tx - 9} ${ty} L ${tx + 9} ${ty} Q ${lean * 0.3 + 14} ${-h * 0.5} 16 0 Z`} o={SOLID(TRUNK, {strokeWidth: 4.5})} k={k} />
      {[0.2, 0.4, 0.6, 0.8].map((u, i) => {
        const x = tx * u * u + 0 * (1 - u);
        return <path key={i} d={`M ${x - 12} ${ty * u} q 12 6 24 0`} stroke={INK} strokeWidth={3} fill="none" />;
      })}
      {fronds.map((a, i) => {
        const rad = (a * Math.PI) / 180;
        const len = 150 + (i % 2) * 30;
        const ex = tx + Math.sin(rad) * len;
        const ey = ty - Math.cos(rad) * len * 0.45 + Math.abs(Math.sin(rad)) * 70 + Math.sin(t * 1.6 + i) * 4;
        const mx = tx + Math.sin(rad) * len * 0.5;
        const my = ty - 40 - Math.cos(rad) * 20;
        return <RPath key={i} d={`M ${tx} ${ty} Q ${mx} ${my - 30} ${ex} ${ey} Q ${mx} ${my + 6} ${tx} ${ty} Z`} o={SOLID(LEAF, {strokeWidth: 3.5})} k={k + 1 + i} />;
      })}
      {Array.from({length: nuts}).map((_, i) => (
        <circle key={i} cx={tx - 14 + (i % 3) * 14} cy={ty + 12 + Math.floor(i / 3) * 12} r={11} fill="#6d4c41" stroke={INK} strokeWidth={3} />
      ))}
    </g>
  );
};

export const Palm: PropFC = ({it, t, k}) => <PalmShape h={num(it.h, 420)} lean={num(it.lean, 60)} t={t} k={k} nuts={num(it.nuts, 3)} />;

// ---------------- ilha: monte de areia com palmeiras; (0,0) = linha de água ao centro ----------------
export const Island: PropFC = ({it, t, k}) => {
  const w = num(it.w, 900);
  const h = num(it.h, 120);
  const palms = num(it.palms, 2);
  return (
    <g>
      {Array.from({length: palms}).map((_, i) => {
        const x = palms === 1 ? w * 0.05 : -w * 0.22 + (i / (palms - 1)) * w * 0.4;
        return (
          <g key={i} transform={`translate(${x} ${-h * 0.8})`}>
            <PalmShape h={num(it.palmH, 340) * (1 - i * 0.12)} lean={i % 2 ? -50 : 60} t={t} k={k + 10 + i * 12} nuts={2 + (i % 2)} />
          </g>
        );
      })}
      <RPath d={`M ${-w / 2} 0 Q ${-w * 0.3} ${-h} 0 ${-h} Q ${w * 0.3} ${-h} ${w / 2} 0 Z`} o={SOLID(str(it.color, '#f3d98b'), {strokeWidth: 5})} k={k} />
      <path d={`M ${-w * 0.47} -6 Q 0 ${-h * 0.25} ${w * 0.47} -6`} stroke="#ffffff" strokeWidth={6} fill="none" opacity={0.7 + Math.sin(t * 2) * 0.2} />
    </g>
  );
};

// ---------------- coco (open = partido ao meio, com água/polpa); (0,0) = centro ----------------
export const Coconut: PropFC = ({it, k}) => {
  const r = num(it.r, 60);
  if (it.open) {
    return (
      <g>
        <RPath d={`M ${-r * 2.1} 0 A ${r} ${r} 0 0 0 ${-r * 0.1} 0 Z`} o={SOLID('#6d4c41', {strokeWidth: 4})} k={k} />
        <path d={`M ${-r * 1.95} 2 A ${r * 0.86} ${r * 0.86} 0 0 0 ${-r * 0.25} 2 Z`} fill="#fffaf0" />
        <RPath d={`M ${r * 0.1} 0 A ${r} ${r} 0 0 0 ${r * 2.1} 0 Z`} o={SOLID('#6d4c41', {strokeWidth: 4})} k={k + 1} />
        <path d={`M ${r * 0.25} 2 A ${r * 0.86} ${r * 0.86} 0 0 0 ${r * 1.95} 2 Z`} fill="#fffaf0" />
        <path d={`M ${r * 0.4} 6 L ${r * 1.8} 6`} stroke="#b3e5fc" strokeWidth={8} strokeLinecap="round" />
      </g>
    );
  }
  return (
    <g>
      <REllipse cx={0} cy={0} w={r * 2} h={r * 1.85} o={SOLID(str(it.color, '#6d4c41'), {strokeWidth: 4.5})} k={k} />
      {[-0.28, 0, 0.28].map((u, i) => (
        <circle key={i} cx={u * r} cy={-r * 0.45 + (i === 1 ? -6 : 0)} r={r * 0.09} fill={INK} />
      ))}
      <path d={`M ${-r * 0.6} ${r * 0.2} q ${r * 0.4} ${-r * 0.2} ${r * 0.9} ${-r * 0.05}`} stroke={INK} strokeWidth={2.5} fill="none" opacity={0.5} />
    </g>
  );
};

// ---------------- abrigo de folhas (lean-to); (0,0) = chão ao centro; bed = cama elevada ----------------
export const Shelter: PropFC = ({it, k}) => {
  const w = num(it.w, 520);
  const h = num(it.h, 300);
  return (
    <g>
      <RLine x1={-w / 2} y1={0} x2={-w / 2 + 40} y2={-h} o={{strokeWidth: 9, stroke: TRUNK}} k={k} />
      <RLine x1={w / 2} y1={0} x2={w / 2 - 40} y2={-h} o={{strokeWidth: 9, stroke: TRUNK}} k={k + 1} />
      <RLine x1={-w / 2 + 20} y1={-h} x2={w / 2 - 20} y2={-h} o={{strokeWidth: 10, stroke: TRUNK}} k={k + 2} />
      <RPath d={`M ${-w / 2 + 20} ${-h} L ${w / 2 - 20} ${-h} L ${w / 2 + 80} ${-10} L ${-w / 2 - 80} ${-10} Z`} o={SOLID('#7cb342', {strokeWidth: 4.5})} k={k + 3} />
      {Array.from({length: 7}).map((_, i) => {
        const x = -w / 2 + 10 + i * (w / 6.5);
        return <path key={i} d={`M ${x} ${-h + 6} L ${x + 40 + i * 6} -20`} stroke="#558b2f" strokeWidth={5} strokeLinecap="round" />;
      })}
      {it.bed !== false && <RRect x={-w * 0.35} y={-70} w={w * 0.7} h={22} o={SOLID(TRUNK, {strokeWidth: 3.5})} k={k + 4} />}
      {it.bed !== false && [-w * 0.3, w * 0.3].map((x, i) => <RLine key={i} x1={x} y1={-48} x2={x} y2={0} o={{strokeWidth: 7, stroke: TRUNK}} k={k + 5 + i} />)}
    </g>
  );
};

// ---------------- destilador solar em corte: buraco na areia, copo, plástico com pedra; (0,0) = superfície ao centro ----------------
export const SolarStill: PropFC = ({it, lt, k}) => {
  const w = num(it.w, 700);
  const d = num(it.d, 260);
  const fill = clamp(lt / num(it.fillDur, 6));
  return (
    <g>
      <RPath d={`M ${-w / 2} 0 Q ${-w / 2} ${d} 0 ${d} Q ${w / 2} ${d} ${w / 2} 0 Z`} o={SOLID('#d9b779', {strokeWidth: 5})} k={k} />
      <path d={`M ${-w * 0.45} ${d * 0.25} Q 0 ${d * 0.95} ${w * 0.45} ${d * 0.25}`} stroke="#b08c55" strokeWidth={10} fill="none" opacity={0.6} />
      <RRect x={-50} y={d - 120} w={100} h={110} o={SOLID('#e3f2fd', {strokeWidth: 4})} k={k + 1} />
      <rect x={-46} y={d - 14 - 96 * fill} width={92} height={96 * fill} fill="#4fc3f7" opacity={0.85} />
      <path d={`M ${-w / 2 - 30} -4 L 0 ${d * 0.5} L ${w / 2 + 30} -4`} stroke="#90caf9" strokeWidth={7} fill="none" opacity={0.85} />
      <circle cx={0} cy={d * 0.5 - 26} r={22} fill="#9e9e9e" stroke={INK} strokeWidth={3.5} />
      {[0.25, 0.5, 0.75].map((u, i) => {
        const p = (lt * 0.6 + u) % 1;
        const x = -w * 0.22 * (1 - p) * (i % 2 ? 1 : -1);
        const y = d * 0.5 * p + 10;
        return <circle key={i} cx={x} cy={y} r={7} fill="#4fc3f7" stroke={INK} strokeWidth={2} />;
      })}
      {[-1, 1].map((s) => (
        <RRect key={s} x={s * (w / 2 + 30) - 26} y={-30} w={52} h={30} o={SOLID('#9e9e9e', {strokeWidth: 3})} k={k + 2 + s} />
      ))}
    </g>
  );
};

// ---------------- caranguejo (anda de lado se walk); (0,0) = chão ao centro ----------------
export const Crab: PropFC = ({it, t, k}) => {
  const col = str(it.color, '#e53935');
  const step = it.walk === false ? 0 : Math.sin(t * 12) * 6;
  const pinch = Math.abs(Math.sin(t * 3)) * 10;
  return (
    <g transform={`translate(0 ${-Math.abs(step) * 0.3})`}>
      {[-1, 1].map((s) =>
        [0, 1, 2].map((i) => (
          <path key={`${s}${i}`} d={`M ${s * (20 + i * 12)} -26 L ${s * (44 + i * 14) + step * (i % 2 ? 1 : -1)} -6 L ${s * (50 + i * 14)} 0`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
        )),
      )}
      <REllipse cx={0} cy={-34} w={110} h={58} o={SOLID(col, {strokeWidth: 4.5})} k={k} />
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M ${s * 40} -46 L ${s * 64} -76`} stroke={INK} strokeWidth={5} strokeLinecap="round" />
          <path d={`M ${s * 64} -76 l ${s * 22} ${-14 - pinch * 0.4} M ${s * 64} -76 l ${s * 24} ${4 + pinch * 0.4}`} stroke={col} strokeWidth={11} strokeLinecap="round" />
        </g>
      ))}
      {[-14, 14].map((x) => (
        <g key={x}>
          <line x1={x} y1={-60} x2={x} y2={-78} stroke={INK} strokeWidth={4} />
          <circle cx={x} cy={-82} r={7} fill="#fff" stroke={INK} strokeWidth={3} />
          <circle cx={x} cy={-82} r={3} fill={INK} />
        </g>
      ))}
    </g>
  );
};

// ---------------- cabra; (0,0) = chão ao centro ----------------
export const Goat: PropFC = ({it, t, k}) => {
  const col = str(it.color, '#eeeeee');
  const chew = Math.sin(t * 5) * 3;
  return (
    <g>
      {[-55, -32, 40, 62].map((x, i) => (
        <RLine key={i} x1={x} y1={-80} x2={x + (i % 2 ? 3 : -3)} y2={0} o={{strokeWidth: 6}} k={k + i} />
      ))}
      <REllipse cx={0} cy={-100} w={180} h={74} o={SOLID(col, {strokeWidth: 5})} k={k + 5} />
      <path d="M -92 -112 q -18 -14 -10 -30" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
      <g transform="translate(96 -140)">
        <RPath d="M -14 -10 Q 30 -26 46 4 Q 40 24 10 22 Q -18 18 -14 -10 Z" o={SOLID(col, {strokeWidth: 4.5})} k={k + 6} />
        <path d="M 0 -14 Q -10 -50 -36 -54 M 12 -16 Q 8 -48 -12 -58" stroke="#8d6e63" strokeWidth={7} fill="none" strokeLinecap="round" />
        <circle cx={14} cy={-2} r={4.5} fill={INK} />
        <path d={`M 30 22 L 26 ${44 + chew}`} stroke="#bdbdbd" strokeWidth={8} strokeLinecap="round" />
      </g>
    </g>
  );
};

// ---------------- garrafa de vidro com mensagem, deitada; (0,0) = centro ----------------
export const MsgBottle: PropFC = ({it, t, k}) => {
  const bob = it.float ? Math.sin(t * 2) * 8 : 0;
  return (
    <g transform={`translate(0 ${bob}) rotate(${it.float ? Math.sin(t * 1.5) * 6 : 0})`}>
      <RPath d="M -120 -40 L 50 -40 Q 80 -40 90 -18 L 140 -14 L 140 14 L 90 18 Q 80 40 50 40 L -120 40 Q -140 40 -140 0 Q -140 -40 -120 -40 Z" o={SOLID('#a5d6a7', {strokeWidth: 4.5, fillStyle: 'solid'})} k={k} />
      <RRect x={140} y={-16} w={26} h={32} o={SOLID('#a1774f', {strokeWidth: 3.5})} k={k + 1} />
      <RRect x={-100} y={-22} w={150} h={44} o={SOLID('#fff3c4', {strokeWidth: 3})} k={k + 2} />
      <path d="M -80 -6 L 30 -6 M -80 8 L 10 8" stroke={INK} strokeWidth={3} opacity={0.5} />
    </g>
  );
};
