// Adereços de furacões: espiral vista de satélite (com olho), corte lateral do olho com as paredes de nuvens,
// dropsonda com paraquedas e a escala de categorias 1 a 5.
import React from 'react';
import {INK, RPath, RPoly, RRect} from './rough';
import type {Item} from './types';

type PropFC = React.FC<{it: Item; t: number; lt: number; k: number; accent: string; dark?: boolean}>;
const num = (v: unknown, d: number) => (typeof v === 'number' ? v : d);
const str = (v: unknown, d: string) => (typeof v === 'string' ? v : d);
const SOLID = (fill: string, extra: object = {}) => ({fill, fillStyle: 'solid' as const, ...extra});
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);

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

// espiral logarítmica de (r0, a0) para fora; devolve um path SVG suave
const spiral = (r0: number, r1: number, a0: number, turns: number, dir: number, n = 40) => {
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    const r = r0 * Math.pow(r1 / r0, f);
    const a = a0 + dir * f * turns * Math.PI * 2;
    pts.push(`${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`);
  }
  return 'M ' + pts.join(' L ');
};

// ---------------- furacão visto de cima; (0,0) = olho ----------------
// r: raio exterior; dir: 1 = anti-horário (hemisfério norte), -1 = horário (sul); eye: raio do olho; spin: graus/s
export const Hurricane: PropFC = ({it, t, lt}) => {
  const r = num(it.r, 300);
  const dir = num(it.dir, 1);
  const eye = num(it.eye, r * 0.09);
  const spin = num(it.spin, 14);
  const g = easeOut(lt / 1.2);
  const cloud = str(it.color, '#f5f7fa');
  const rot = -dir * t * spin; // no SVG o y cresce para baixo: o sinal troca para ficar anti-horário com dir=1
  const arms = [0, 1, 2, 3, 4].map((i) => spiral(r * 0.3, r * (0.98 - (i % 2) * 0.1), (i * Math.PI * 2) / 5, 0.62, -dir));
  return (
    <g transform={`scale(${0.6 + 0.4 * g})`} opacity={g}>
      <g transform={`rotate(${rot})`}>
        {arms.map((d, i) => (
          <path key={`ao${i}`} d={d} fill="none" stroke={INK} strokeWidth={r * 0.17 + 8} strokeLinecap="round" />
        ))}
        {arms.map((d, i) => (
          <path key={`ai${i}`} d={d} fill="none" stroke={cloud} strokeWidth={r * 0.17} strokeLinecap="round" />
        ))}
        <circle cx={0} cy={0} r={r * 0.47 + 5} fill={INK} />
        <circle cx={0} cy={0} r={r * 0.47} fill={cloud} />
        {/* faixas de sombra a sugerir a rotação */}
        {[0, 1, 2].map((i) => (
          <path key={`s${i}`} d={spiral(eye * 1.6, r * 0.4, (i * Math.PI * 2) / 3, 0.35, -dir, 20)} fill="none" stroke="#cfd8dc" strokeWidth={r * 0.05} strokeLinecap="round" />
        ))}
      </g>
      <circle cx={0} cy={0} r={eye + 5} fill={INK} />
      <circle cx={0} cy={0} r={eye} fill={str(it.eyeColor, '#1565c0')} />
    </g>
  );
};

// nuvem alta feita de círculos (torre); (0,0) = base ao centro
const Tower: React.FC<{w: number; h: number; seed: number; fill: string; t: number}> = ({w, h, seed, fill, t}) => {
  const r = rand(seed);
  const pts = Array.from({length: 26}).map(() => [(r() - 0.5) * w, -r() * h, 0.45 + r() * 0.45, r() * 6] as const);
  return (
    <g>
      {pts.map(([x, y, s, ph], i) => (
        <circle key={`o${i}`} cx={x} cy={y} r={w * 0.3 * s + 6 + Math.sin(t + ph) * 3} fill={INK} />
      ))}
      {pts.map(([x, y, s, ph], i) => (
        <circle key={`i${i}`} cx={x} cy={y} r={w * 0.3 * s + Math.sin(t + ph) * 3} fill={fill} />
      ))}
    </g>
  );
};

// ---------------- corte lateral do olho: duas paredes de nuvens e o olho limpo no meio; (0,0) = centro, ao nível do mar ----------------
export const EyeWall: PropFC = ({it, t, lt}) => {
  const w = num(it.w, 1700);
  const h = num(it.h, 700);
  const eyeW = num(it.eye, w * 0.22);
  const g = easeOut(lt / 1.2);
  const wallW = (w - eyeW) / 2;
  const fill = str(it.color, '#eceff1');
  return (
    <g opacity={g}>
      {/* chuva por baixo das paredes */}
      {[-1, 1].map((s) =>
        Array.from({length: 14}).map((_, i) => {
          const x = s * (eyeW / 2 + 40 + (i / 13) * (wallW - 80));
          const y0 = -h * 0.25 + (((t * 600 + i * 97) % 200) - 100);
          return <line key={`r${s}${i}`} x1={x} y1={y0} x2={x - 18 * s} y2={y0 + 60} stroke="#5c8fd6" strokeWidth={5} strokeLinecap="round" />;
        }),
      )}
      <g transform={`translate(${-(eyeW / 2 + wallW / 2)} ${-h * 0.25})`}>
        <Tower w={wallW} h={h * 0.75} seed={11} fill={fill} t={t} />
      </g>
      <g transform={`translate(${eyeW / 2 + wallW / 2} ${-h * 0.25})`}>
        <Tower w={wallW} h={h * 0.75} seed={23} fill={fill} t={t} />
      </g>
      {/* setas do vento a subir dentro das paredes */}
      {it.arrows !== false &&
        [-1, 1].map((s) => {
          const x = s * (eyeW / 2 + wallW * 0.35);
          const y = -h * 0.35 - ((t * 120) % 160);
          return (
            <g key={`w${s}`} transform={`translate(${x} ${y})`}>
              <path d="M 0 60 L 0 -40 M -22 -16 L 0 -40 L 22 -16" fill="none" stroke="#e53935" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
            </g>
          );
        })}
    </g>
  );
};

// ---------------- dropsonda: tubo com paraquedas; (0,0) = centro do tubo ----------------
export const Dropsonde: PropFC = ({it, t}) => {
  const s = num(it.size, 1);
  const sway = Math.sin(t * 3) * 8;
  return (
    <g transform={`scale(${s}) rotate(${sway})`}>
      <line x1={-50} y1={-95} x2={-8} y2={-40} stroke={INK} strokeWidth={3} />
      <line x1={50} y1={-95} x2={8} y2={-40} stroke={INK} strokeWidth={3} />
      <line x1={0} y1={-110} x2={0} y2={-40} stroke={INK} strokeWidth={3} />
      <RPath d="M -70 -95 Q 0 -170 70 -95 Z" o={SOLID(str(it.color, '#ff7043'), {strokeWidth: 4})} />
      <RRect x={-14} y={-40} w={28} h={80} o={SOLID('#cfd8dc', {strokeWidth: 4})} />
      <RRect x={-14} y={-6} w={28} h={12} o={SOLID('#ffd54a', {strokeWidth: 3})} />
    </g>
  );
};

// ---------------- escala de categorias 1-5; (0,0) = base ao centro ----------------
export const CatScale: PropFC = ({it, lt}) => {
  const w = num(it.w, 900);
  const h = num(it.h, 420);
  const labels = (it.labels as string[]) ?? ['119+', '154+', '178+', '209+', '252+'];
  const base5 = ['#ffe082', '#ffca28', '#ffa726', '#f4511e', '#c62828'];
  const cols = labels.length >= 6 ? ['#fff59d', ...base5] : base5.slice(0, Math.max(1, labels.length));
  const nb = cols.length;
  const start = num(it.start, 1);
  const prefix = str(it.prefix, '');
  const bw = w / nb - 24;
  const hl = num(it.highlight, 0); // 1-5: destaca uma categoria
  return (
    <g>
      {cols.map((c, i) => {
        const g = easeOut((lt - i * 0.25) / 0.6);
        const bh = h * (0.3 + i * (0.7 / Math.max(1, nb - 1))) * g;
        const x = -w / 2 + i * (w / nb) + 12;
        return (
          <g key={i} opacity={hl && hl !== i + start ? 0.45 : 1}>
            {bh > 2 && <RPoly pts={[[x, 0], [x, -bh], [x + bw, -bh], [x + bw, 0]]} o={SOLID(c, {strokeWidth: 5})} k={i + 1} />}
            <text x={x + bw / 2} y={-bh - 18} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={52} fill="#ffffff" stroke={INK} strokeWidth={8} paintOrder="stroke" opacity={g}>
              {prefix}{i + start}
            </text>
            <text x={x + bw / 2} y={44} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={30} fill={INK} opacity={g}>
              {labels[i]}
            </text>
          </g>
        );
      })}
      <text x={0} y={92} textAnchor="middle" fontFamily="Patrick Hand" fontSize={30} fill={INK}>
        {str(it.unit, 'km/h')}
      </text>
    </g>
  );
};

// ---------------- avião caça-furacões (turbo-hélice de quatro motores), de lado, nariz para a direita ----------------
// bump: amplitude (px) dos solavancos da turbulência; color: risca da cauda
export const HunterPlane: PropFC = ({it, t, k}) => {
  const bump = num(it.bump, 0);
  const dy = bump ? Math.sin(t * 9.3) * bump * 0.6 + Math.sin(t * 23.1) * bump * 0.4 : 0;
  const tilt = bump ? Math.sin(t * 7.1) * bump * 0.05 : 0;
  const accent = str(it.color, '#ff7043');
  const prop = (cx: number) => {
    const a = Math.sin(t * 40) * 30;
    return (
      <g key={cx}>
        <ellipse cx={cx} cy={-30} rx={7} ry={36} fill="#b0bec5" opacity={0.45} stroke={INK} strokeWidth={2} />
        <line x1={cx} y1={-30 - a} x2={cx} y2={-30 + a} stroke={INK} strokeWidth={5} strokeLinecap="round" />
      </g>
    );
  };
  return (
    <g transform={`translate(0 ${dy}) rotate(${tilt})`}>
      <RPath d="M -200 -34 L -246 -150 L -206 -150 L -146 -34 Z" o={SOLID('#cfd8dc', {strokeWidth: 4.5})} k={k + 1} />
      <RPath d="M -236 -132 L -208 -132 L -196 -100 L -224 -100 Z" o={SOLID(accent, {strokeWidth: 3})} k={k + 2} />
      <RPath d="M -170 -34 L 150 -34 Q 212 -30 216 6 Q 206 38 150 38 L -120 38 Q -170 32 -214 -18 L -232 -40 Z" o={SOLID('#eceff1', {strokeWidth: 5})} k={k} />
      <RPath d="M 196 -14 Q 218 0 212 16 Q 200 34 180 34 Z" o={SOLID('#78909c', {strokeWidth: 3.5})} k={k + 3} />
      <RPath d="M 150 -30 L 186 -24 L 190 -8 L 152 -10 Z" o={SOLID('#90caf9', {strokeWidth: 3})} k={k + 4} />
      {[-110, -76, -42, -8, 26, 60, 94].map((x, i) => (
        <circle key={i} cx={x} cy={0} r={7} fill="#90caf9" stroke={INK} strokeWidth={2.5} />
      ))}
      <RRect x={-60} y={-50} w={200} h={14} o={SOLID('#cfd8dc', {strokeWidth: 4})} k={k + 5} />
      <RRect x={10} y={-44} w={54} h={26} o={SOLID('#b0bec5', {strokeWidth: 3.5})} k={k + 6} />
      <RRect x={80} y={-44} w={54} h={26} o={SOLID('#b0bec5', {strokeWidth: 3.5})} k={k + 7} />
      {prop(68)}
      {prop(138)}
      <path d="M -150 40 L -150 52 M 120 40 L 120 52" stroke={INK} strokeWidth={5} strokeLinecap="round" opacity={it.gear ? 1 : 0} />
    </g>
  );
};
