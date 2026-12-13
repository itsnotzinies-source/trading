// Adereços de frio extremo: tardígrado, verme nemátode, tanque de azoto líquido, cristal de gelo,
// bloco de gelo transparente (põe-se depois do boneco para o "congelar") e uma célula (normal, perfurada pelo gelo ou encolhida).
import React from 'react';
import {INK, RCircle, RPath, RRect} from './rough';
import type {Item} from './types';

type PropFC = React.FC<{it: Item; t: number; lt: number; k: number; accent: string; dark?: boolean}>;
const num = (v: unknown, d: number) => (typeof v === 'number' ? v : d);
const str = (v: unknown, d: string) => (typeof v === 'string' ? v : d);
const SOLID = (fill: string, extra: object = {}) => ({fill, fillStyle: 'solid' as const, ...extra});
const clamp = (x: number) => Math.max(0, Math.min(1, x));

// ---------------- tardígrado ("urso-de-água"); (0,0) = chão ao centro, virado para a direita. size, dir, walk, color ----------------
export const Tardigrade: PropFC = ({it, t, k}) => {
  const s = num(it.size, 1);
  const dir = num(it.dir, 1) < 0 ? -1 : 1;
  const col = str(it.color, '#d7ccc8');
  const walk = !!it.walk;
  const legs = [-90, -30, 30, 90];
  return (
    <g transform={`scale(${s * dir} ${s})`}>
      {legs.map((x, i) => {
        const sw = walk ? Math.sin(t * 6 + i * 1.6) * 10 : 0;
        return (
          <g key={i}>
            <path d={`M ${x - 10} -40 Q ${x - 14 + sw} -18 ${x - 8 + sw} 0`} fill="none" stroke={INK} strokeWidth={40} strokeLinecap="round" />
            <path d={`M ${x - 10} -40 Q ${x - 14 + sw} -18 ${x - 8 + sw} 0`} fill="none" stroke={col} strokeWidth={31} strokeLinecap="round" />
            {[-8, 0, 8].map((c) => <line key={c} x1={x - 8 + sw + c} y1={2} x2={x - 8 + sw + c * 1.6} y2={14} stroke={INK} strokeWidth={3} strokeLinecap="round" />)}
          </g>
        );
      })}
      <RPath d="M -160 -60 Q -170 -180 -50 -186 L 70 -186 Q 175 -180 188 -100 Q 192 -50 140 -42 L -120 -36 Q -160 -38 -160 -60 Z" o={SOLID(col, {strokeWidth: 5})} k={k} />
      {[-90, -30, 30, 90].map((x) => <path key={`f${x}`} d={`M ${x} -182 q 10 70 0 140`} fill="none" stroke={INK} strokeWidth={2.5} opacity={0.5} />)}
      <circle cx={150} cy={-120} r={7} fill={INK} />
      <circle cx={190} cy={-86} r={12} fill="#8d6e63" stroke={INK} strokeWidth={3} />
    </g>
  );
};

// ---------------- verme nemátode; (0,0) = centro. size, wiggle (bool), color ----------------
export const Worm: PropFC = ({it, t}) => {
  const s = num(it.size, 1);
  const col = str(it.color, '#f8bbd0');
  const wig = it.wiggle === undefined ? true : !!it.wiggle;
  const pts = Array.from({length: 13}).map((_, i) => {
    const x = -180 + i * 30;
    return [x, Math.sin(i * 0.8 + (wig ? t * 4 : 0)) * 22];
  });
  const d = 'M ' + pts.map((p) => p.join(' ')).join(' L ');
  return (
    <g transform={`scale(${s})`}>
      <path d={d} fill="none" stroke={INK} strokeWidth={24} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={col} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={pts[12][0] + 2} cy={pts[12][1] - 3} r={3.5} fill={INK} />
    </g>
  );
};

// ---------------- tanque de azoto líquido; (0,0) = base ao centro. h, label (texto), vapor (bool) ----------------
export const CryoTank: PropFC = ({it, t, k}) => {
  const h = num(it.h, 520);
  const w = num(it.w, 220);
  const vapor = it.vapor === undefined ? true : !!it.vapor;
  const label = str(it.label, '-196°C');
  return (
    <g>
      <RRect x={-w / 2} y={-h} w={w} h={h} o={SOLID('#b0bec5', {strokeWidth: 5})} k={k} />
      <RPath d={`M ${-w / 2} ${-h} Q 0 ${-h - 50} ${w / 2} ${-h}`} o={SOLID('#cfd8dc', {strokeWidth: 5})} k={k + 1} />
      <rect x={-w / 2 + 16} y={-h + 20} width={18} height={h - 40} rx={9} fill="#eceff1" opacity={0.8} />
      {[0.3, 0.55, 0.8].map((p) => <line key={p} x1={-w / 2} y1={-h * p} x2={w / 2} y2={-h * p} stroke={INK} strokeWidth={3} opacity={0.6} />)}
      <RRect x={-w * 0.32} y={-h * 0.5 - 30} w={w * 0.64} h={60} o={SOLID('#ffffff', {strokeWidth: 3.5})} k={k + 2} />
      <text x={0} y={-h * 0.5 + 12} textAnchor="middle" fontFamily="Patrick Hand, sans-serif" fontSize={44} fontWeight={700} fill="#1565c0">{label}</text>
      {vapor && [0, 1, 2].map((i) => {
        const p = (t * 0.4 + i / 3) % 1;
        return <circle key={i} cx={Math.sin(i * 2.3 + p * 5) * 40} cy={-h - 40 - p * 180} r={20 + p * 34} fill="#ffffff" opacity={0.6 * (1 - p)} />;
      })}
    </g>
  );
};

// ---------------- cristal de gelo (floco hexagonal com espinhos); (0,0) = centro. r, spin (bool), grow (seg.) ----------------
export const IceCrystal: PropFC = ({it, t, lt}) => {
  const r = num(it.r, 120);
  const grow = num(it.grow, 0.8);
  const g = grow > 0 ? clamp(lt / grow) : 1;
  const rot = it.spin ? t * 20 : 0;
  const col = str(it.color, '#b3e5fc');
  return (
    <g transform={`rotate(${rot}) scale(${0.2 + 0.8 * g})`}>
      {Array.from({length: 6}).map((_, i) => (
        <g key={i} transform={`rotate(${i * 60})`}>
          <line x1={0} y1={0} x2={0} y2={-r} stroke={INK} strokeWidth={14} strokeLinecap="round" />
          <line x1={0} y1={0} x2={0} y2={-r} stroke={col} strokeWidth={8} strokeLinecap="round" />
          {[0.45, 0.72].map((p) => (
            <g key={p}>
              <line x1={0} y1={-r * p} x2={r * 0.26} y2={-r * p - r * 0.22} stroke={INK} strokeWidth={10} strokeLinecap="round" />
              <line x1={0} y1={-r * p} x2={-r * 0.26} y2={-r * p - r * 0.22} stroke={INK} strokeWidth={10} strokeLinecap="round" />
              <line x1={0} y1={-r * p} x2={r * 0.26} y2={-r * p - r * 0.22} stroke={col} strokeWidth={5} strokeLinecap="round" />
              <line x1={0} y1={-r * p} x2={-r * 0.26} y2={-r * p - r * 0.22} stroke={col} strokeWidth={5} strokeLinecap="round" />
            </g>
          ))}
        </g>
      ))}
      <circle r={r * 0.16} fill={col} stroke={INK} strokeWidth={4} />
    </g>
  );
};

// ---------------- bloco de gelo transparente; (0,0) = base ao centro. w, h, grow (seg. a subir do chão) ----------------
export const IceBlock: PropFC = ({it, lt, k}) => {
  const w = num(it.w, 360);
  const h = num(it.h, 460);
  const grow = num(it.grow, 1);
  const g = grow > 0 ? clamp(lt / grow) : 1;
  const hh = h * g;
  return (
    <g>
      <rect x={-w / 2} y={-hh} width={w} height={hh} rx={18} fill="#b3e5fc" opacity={0.55} />
      <RRect x={-w / 2} y={-hh} w={w} h={hh} o={{strokeWidth: 5, fill: 'none'}} k={k} />
      {hh > 60 && (
        <g opacity={0.85}>
          <line x1={-w / 2 + 30} y1={-hh + 30} x2={-w / 2 + 30} y2={-hh + Math.min(hh - 40, 160)} stroke="#ffffff" strokeWidth={10} strokeLinecap="round" />
          <line x1={-w / 2 + 56} y1={-hh + 30} x2={-w / 2 + 56} y2={-hh + Math.min(hh - 40, 90)} stroke="#ffffff" strokeWidth={6} strokeLinecap="round" />
          <path d={`M ${w / 2 - 60} ${-hh * 0.4} l -40 30 l 25 10 l -30 40`} fill="none" stroke="#ffffff" strokeWidth={4} />
        </g>
      )}
    </g>
  );
};

// ---------------- célula; (0,0) = centro. r, state: normal | pierced (gelo a furar) | shrunk (encolhida, sem água) ----------------
export const Cell: PropFC = ({it, t, lt, k}) => {
  const r0 = num(it.r, 140);
  const state = str(it.state, 'normal');
  const p = clamp(lt / 1.2);
  const r = state === 'shrunk' ? r0 * (1 - 0.35 * p) : r0;
  const wob = (a: number) => (state === 'shrunk' ? Math.sin(a * 7) * 10 * p : Math.sin(a * 3 + t) * 3);
  const pts = Array.from({length: 24}).map((_, i) => {
    const a = (i / 24) * Math.PI * 2;
    const rr = r + wob(a);
    return `${Math.cos(a) * rr} ${Math.sin(a) * rr}`;
  });
  return (
    <g>
      <RPath d={`M ${pts.join(' L ')} Z`} o={SOLID('#f8bbd0', {strokeWidth: 5})} k={k} />
      <RCircle cx={r * 0.15} cy={-r * 0.1} d={r * 0.7} o={SOLID('#ce93d8', {strokeWidth: 4})} k={k + 1} />
      {[[-0.5, 0.3], [0.4, 0.45], [-0.3, -0.5]].map(([x, y], i) => <circle key={i} cx={x * r} cy={y * r} r={r * 0.07} fill="#ad1457" opacity={0.6} />)}
      {state === 'pierced' && [20, 140, 250].map((deg, i) => {
        const a = (deg * Math.PI) / 180;
        const len = r * 0.9 * p;
        const ox = Math.cos(a) * (r + 60), oy = Math.sin(a) * (r + 60);
        const ix = Math.cos(a) * (r + 60 - len - 60), iy = Math.sin(a) * (r + 60 - len - 60);
        const nx = -Math.sin(a) * 22, ny = Math.cos(a) * 22;
        return (
          <path key={i} d={`M ${ox + nx} ${oy + ny} L ${ix} ${iy} L ${ox - nx} ${oy - ny} Z`} fill="#b3e5fc" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        );
      })}
    </g>
  );
};
