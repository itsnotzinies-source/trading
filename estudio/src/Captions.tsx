import React from 'react';
import type {Word} from './types';

type Group = {words: Word[]; s: number; e: number};

export function groupWords(words: Word[], maxWords: number, maxChars: number): Group[] {
  const out: Group[] = [];
  let cur: Word[] = [];
  const flush = () => {
    if (cur.length) out.push({words: cur, s: cur[0].s, e: cur[cur.length - 1].e});
    cur = [];
  };
  for (const w of words) {
    const chars = cur.reduce((a, b) => a + b.w.length + 1, 0) + w.w.length;
    if (cur.length >= maxWords || (cur.length && chars > maxChars)) flush();
    cur.push(w);
    if (/[.!?,;:—]$/.test(w.w)) flush();
  }
  flush();
  // cada grupo fica no ecrã até ao início do seguinte (sem buracos curtos)
  for (let i = 0; i < out.length; i++) {
    const next = out[i + 1];
    out[i].e = next && next.s - out[i].e < 0.6 ? next.s : out[i].e + 0.25;
  }
  return out;
}

export const Captions: React.FC<{words: Word[]; t: number; mode: 'long' | 'short'; y: number; width: number}> = ({words, t, mode, y, width}) => {
  const big = mode === 'short';
  const groups = React.useMemo(() => groupWords(words, big ? 3 : 6, big ? 18 : 34), [words, big]);
  const g = groups.find((gg) => t >= gg.s - 0.05 && t < gg.e);
  if (!g) return null;
  const size = big ? 104 : 58;
  const age = t - g.s;
  const pop = big ? 0.85 + 0.15 * Math.min(1, age / 0.12) : 1;
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        width,
        top: y,
        display: 'flex',
        justifyContent: 'center',
        transform: `translateY(-50%) scale(${pop})`,
        pointerEvents: 'none',
      }}
    >
      <div style={{maxWidth: width * 0.86, textAlign: 'center', lineHeight: 1.12}}>
        {g.words.map((w, i) => {
          const active = t >= w.s - 0.03 && t < (g.words[i + 1]?.s ?? g.e);
          return (
            <span
              key={i}
              style={{
                fontFamily: 'Luckiest Guy',
                fontSize: size,
                color: active ? '#ffd54a' : '#ffffff',
                WebkitTextStroke: `${big ? 14 : 10}px #1f1d1a`,
                paintOrder: 'stroke fill',
                letterSpacing: 1,
                margin: `0 ${size * 0.14}px`,
                display: 'inline-block',
                transform: active && big ? 'scale(1.08)' : undefined,
                textShadow: '0 5px 0 rgba(0,0,0,0.25)',
              }}
            >
              {w.w.toUpperCase()}
            </span>
          );
        })}
      </div>
    </div>
  );
};
