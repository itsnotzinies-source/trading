// Adereços de tempestades solares: o Sol com laços, erupção (flare) e ejeção de massa coronal (CME),
// postes de alta tensão com correntes induzidas, transformador a aquecer e um telégrafo antigo com faíscas.
import React from 'react';
import {INK, RCircle, RLine, RPath, RRect} from './rough';
import type {Item} from './types';

type PropFC = React.FC<{it: Item; t: number; lt: number; k: number; accent: string; dark?: boolean}>;
const num = (v: unknown, d: number) => (typeof v === 'number' ? v : d);
const SOLID = (fill: string, extra: object = {}) => ({fill, fillStyle: 'solid' as const, ...extra});
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
const mix = (a: string, b: string, p: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * clamp(p)).toString(16).padStart(2, '0')).join('');
};

// ---------------- o Sol de perto; (0,0) = centro. r, flare (bool: clarão branco), cme (bool: nuvem de plasma a sair para a direita), speed ----------------
export const SunStorm: PropFC = ({it, t, lt, k}) => {
  const r = num(it.r, 300);
  const flare = !!it.flare;
  const cme = !!it.cme;
  const speed = num(it.speed, 260);
  const pulse = 1 + Math.sin(t * 2) * 0.01;
  const loops = [[-30, 0.5], [25, 0.38], [60, 0.3]];
  const fl = flare ? Math.max(0, 1 - Math.abs(lt - 0.6) / 1.2) : 0;
  const d = cme ? easeOut(lt / 3) * speed * 3 : 0;
  return (
    <g>
      <circle r={r * 1.26 * pulse} fill="#ff8f00" opacity={0.45} style={{mixBlendMode: 'screen'}} />
      <circle r={r * 1.12 * pulse} fill="#ffca28" opacity={0.7} style={{mixBlendMode: 'screen'}} />
      {loops.map(([a, s], i) => {
        const ang = (a * Math.PI) / 180;
        const cx = Math.cos(ang) * r, cy = Math.sin(ang) * r;
        const nx = Math.cos(ang), ny = Math.sin(ang);
        const tx = -ny, ty = nx;
        const w = r * s * 0.5, hgt = r * s * (0.9 + Math.sin(t * 1.5 + i) * 0.06);
        const p0 = [cx - tx * w, cy - ty * w], p1 = [cx + tx * w, cy + ty * w];
        const c0 = [p0[0] + nx * hgt, p0[1] + ny * hgt], c1 = [p1[0] + nx * hgt, p1[1] + ny * hgt];
        return (
          <path key={i} d={`M ${p0[0]} ${p0[1]} C ${c0[0]} ${c0[1]} ${c1[0]} ${c1[1]} ${p1[0]} ${p1[1]}`}
            fill="none" stroke="#ff7043" strokeWidth={r * 0.06} strokeLinecap="round" opacity={0.9} />
        );
      })}
      <RCircle cx={0} cy={0} d={r * 2} o={SOLID('#ffb300', {strokeWidth: 5})} k={k} />
      {[[-0.35, -0.2, 0.09], [-0.2, 0.3, 0.06], [0.25, 0.1, 0.07], [0.05, -0.45, 0.05]].map(([x, y, s], i) => (
        <circle key={`s${i}`} cx={x * r} cy={y * r} r={s * r} fill="#e65100" opacity={0.75} />
      ))}
      {[[-0.5, 0.1], [0.4, -0.35], [0.1, 0.55], [-0.15, -0.6]].map(([x, y], i) => (
        <path key={`g${i}`} d={`M ${x * r - 30} ${y * r} q 15 -12 30 0 t 30 0`} fill="none" stroke="#ff8f00" strokeWidth={4} opacity={0.8} />
      ))}
      {fl > 0 && (
        <g opacity={fl}>
          {Array.from({length: 10}).map((_, i) => {
            const a = (i / 10) * Math.PI * 2 + t * 0.5;
            return <line key={`f${i}`} x1={0.55 * r} y1={-0.25 * r} x2={0.55 * r + Math.cos(a) * r * 0.55} y2={-0.25 * r + Math.sin(a) * r * 0.55} stroke="#ffffff" strokeWidth={8} strokeLinecap="round" />;
          })}
          <circle cx={0.55 * r} cy={-0.25 * r} r={r * 0.16} fill="#ffffff" />
        </g>
      )}
      {cme && (
        <g opacity={clamp(1.2 - lt / 6)}>
          {[0, 1, 2].map((i) => {
            const dd = Math.max(0, d - i * 60);
            const cx = r * 0.9 + dd, rr = r * 0.35 + dd * 0.55;
            return (
              <path key={`c${i}`} d={`M ${cx - rr * 0.2} ${-rr} A ${rr} ${rr} 0 0 1 ${cx - rr * 0.2} ${rr}`}
                fill={i === 0 ? '#ff9100' : 'none'} fillOpacity={0.55} style={{mixBlendMode: 'screen'}} stroke="#ff6d00" strokeWidth={6 - i * 1.5} strokeDasharray={i === 0 ? undefined : '18 12'} />
            );
          })}
        </g>
      )}
    </g>
  );
};

// ---------------- linha de postes de alta tensão; (0,0) = base ao centro. n, w, h, surge (bool: corrente a correr), sparks (bool) ----------------
export const Pylons: PropFC = ({it, t, k}) => {
  const n = Math.max(2, num(it.n, 3));
  const w = num(it.w, 1500);
  const h = num(it.h, 380);
  const surge = !!it.surge;
  const sparks = !!it.sparks;
  const xs = Array.from({length: n}).map((_, i) => -w / 2 + (i / (n - 1)) * w);
  const arms = [-h + 30, -h + 100];
  return (
    <g>
      {xs.slice(0, -1).map((x, i) =>
        arms.map((ay, j) =>
          [-1, 1].map((side) => {
            const x1 = x + side * 80, x2 = xs[i + 1] + side * 80;
            const d = `M ${x1} ${ay + 14} Q ${(x1 + x2) / 2} ${ay + 70} ${x2} ${ay + 14}`;
            return (
              <g key={`${i}-${j}-${side}`}>
                <path d={d} fill="none" stroke={INK} strokeWidth={3} />
                {surge && [0, 1, 2].map((q) => {
                  const p = (t * 0.45 + q / 3 + j * 0.17 + (side > 0 ? 0.08 : 0)) % 1;
                  const px = x1 + (x2 - x1) * p;
                  const py = (1 - p) * (1 - p) * (ay + 14) + 2 * (1 - p) * p * (ay + 70) + p * p * (ay + 14);
                  return <circle key={q} cx={px} cy={py} r={9} fill="#ffeb3b" stroke="#ff6f00" strokeWidth={3} />;
                })}
              </g>
            );
          }),
        ),
      )}
      {xs.map((x, i) => (
        <g key={`p${i}`}>
          <RPath d={`M ${x - 55} 0 L ${x - 14} ${-h} L ${x + 14} ${-h} L ${x + 55} 0`} o={{strokeWidth: 4.5, fill: 'none'}} k={k + i} />
          {Array.from({length: 5}).map((_, s) => {
            const y0 = -(s / 5) * h, y1 = -((s + 1) / 5) * h;
            const w0 = 55 - (41 * s) / 5, w1 = 55 - (41 * (s + 1)) / 5;
            return (
              <g key={s}>
                <line x1={x - w0} y1={y0} x2={x + w1} y2={y1} stroke={INK} strokeWidth={2.5} />
                <line x1={x + w0} y1={y0} x2={x - w1} y2={y1} stroke={INK} strokeWidth={2.5} />
              </g>
            );
          })}
          {arms.map((ay, j) => (
            <g key={`a${j}`}>
              <line x1={x - 90} y1={ay} x2={x + 90} y2={ay} stroke={INK} strokeWidth={5} />
              <line x1={x - 80} y1={ay} x2={x - 80} y2={ay + 16} stroke={INK} strokeWidth={4} />
              <line x1={x + 80} y1={ay} x2={x + 80} y2={ay + 16} stroke={INK} strokeWidth={4} />
            </g>
          ))}
          {sparks && Math.sin(t * 9 + i * 2) > 0.2 && (
            <path d={`M ${x + 80} ${arms[0] + 16} l 18 22 l -14 4 l 22 26`} fill="none" stroke="#ffeb3b" strokeWidth={5} strokeLinejoin="round" />
          )}
        </g>
      ))}
    </g>
  );
};

// ---------------- transformador grande; (0,0) = base ao centro. size, hot (0..1; se faltar, aquece com o tempo), smoke (bool) ----------------
export const Transformer: PropFC = ({it, t, lt, k}) => {
  const s = num(it.size, 1);
  const hot = it.hot === undefined ? clamp(lt / 4) : num(it.hot, 0);
  const smoke = it.smoke === undefined ? hot > 0.6 : !!it.smoke;
  const body = mix('#90a4ae', '#e53935', hot);
  return (
    <g transform={`scale(${s})`}>
      {hot > 0.3 && <rect x={-150} y={-230} width={300} height={240} rx={30} fill="#ff7043" opacity={(hot - 0.3) * 0.5} />}
      <RRect x={-120} y={-190} w={240} h={190} o={SOLID(body, {strokeWidth: 5})} k={k} />
      {Array.from({length: 7}).map((_, i) => (
        <line key={i} x1={-96 + i * 32} y1={-170} x2={-96 + i * 32} y2={-20} stroke={INK} strokeWidth={3} opacity={0.6} />
      ))}
      {[-70, 0, 70].map((x, i) => (
        <g key={`b${i}`}>
          <RRect x={x - 12} y={-260} w={24} h={70} o={SOLID('#eceff1', {strokeWidth: 3.5})} k={k + 1 + i} />
          {[-245, -228, -211].map((y) => <line key={y} x1={x - 20} y1={y} x2={x + 20} y2={y} stroke={INK} strokeWidth={3} />)}
        </g>
      ))}
      <RLine x1={-140} y1={0} x2={140} y2={0} o={{strokeWidth: 5}} k={k + 5} />
      {smoke && [0, 1, 2, 3].map((i) => {
        const p = (t * 0.35 + i / 4) % 1;
        return <circle key={`m${i}`} cx={Math.sin(i * 2 + p * 4) * 30} cy={-270 - p * 260} r={24 + p * 40} fill="#78909c" opacity={0.55 * (1 - p)} />;
      })}
    </g>
  );
};

// ---------------- telégrafo antigo; (0,0) = base ao centro. sparks (bool), size ----------------
export const Telegraph: PropFC = ({it, t, k}) => {
  const s = num(it.size, 1);
  const sparks = !!it.sparks;
  const tap = Math.max(0, Math.sin(t * 7)) * 8;
  return (
    <g transform={`scale(${s})`}>
      <RRect x={-170} y={-50} w={340} h={50} o={SOLID('#8d6e63', {strokeWidth: 4.5})} k={k} />
      <RRect x={-120} y={-110} w={70} h={60} o={SOLID('#b0bec5', {strokeWidth: 4})} k={k + 1} />
      <circle cx={-85} cy={-80} r={16} fill="#ffb74d" stroke={INK} strokeWidth={3} />
      <g transform={`rotate(${tap * 0.4} 0 -60)`}>
        <RLine x1={-20} y1={-62} x2={130} y2={-74} o={{strokeWidth: 8}} k={k + 2} />
        <RCircle cx={130} cy={-84} d={34} o={SOLID('#212121', {strokeWidth: 3})} k={k + 3} />
      </g>
      <path d={`M 170 -20 q 60 -10 90 30 q 20 30 70 30`} fill="none" stroke="#fff3e0" strokeWidth={22} />
      <path d={`M 170 -20 q 60 -10 90 30 q 20 30 70 30`} fill="none" stroke={INK} strokeWidth={1.5} strokeDasharray="10 14" />
      {sparks && Array.from({length: 6}).map((_, i) => {
        const on = Math.sin(t * 11 + i * 1.7) > 0;
        const a = (i / 6) * Math.PI * 2;
        return on ? (
          <path key={i} d={`M ${Math.cos(a) * 70 - 40} ${-80 + Math.sin(a) * 60} l ${Math.cos(a) * 28} ${Math.sin(a) * 28 - 10} l -8 10 l ${Math.cos(a) * 26} ${Math.sin(a) * 26}`}
            fill="none" stroke="#ffeb3b" strokeWidth={5} strokeLinejoin="round" />
        ) : null;
      })}
    </g>
  );
};
