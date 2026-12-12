// O boneco de traço: esqueleto com poses, ciclos, expressões, acessórios e objetos na mão.
import React, {useContext} from 'react';
import {INK, PAPER, RCircle, RLine, RPath, RRect, REllipse} from './rough';
import {CYCLES, POSES, Pose, cycle, lerpPose} from './poses';
import type {Item, Key} from './types';
import {SceneCtx} from './ctx';

const THIGH = 78;
const SHIN = 78;
const TORSO = 125;
const UPPER = 72;
const FORE = 68;
const HEAD_R = 50;

type V = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const vec = (deg: number, dir: number, len: number): V => [Math.sin(rad(deg)) * dir * len, Math.cos(rad(deg)) * len];
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1]];

const easeInOut = (k: number) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);

function poseAt(name: string, t: number, adj?: Record<string, number>): Pose {
  const base = POSES[name] ?? POSES.stand;
  let p = {...base};
  if (CYCLES.has(name)) p = cycle(name, t, p);
  else {
    // respiração subtil para nunca ficar parado
    p.lean += Math.sin(t * 2.1) * 1.2;
    p.head += Math.sin(t * 1.7 + 1) * 1.5;
    p.rs += Math.sin(t * 1.9) * 2;
    p.ls += Math.sin(t * 1.9 + 2) * 2;
  }
  if (adj) for (const [k, v] of Object.entries(adj)) (p as Record<string, number>)[k] = ((p as Record<string, number>)[k] ?? 0) + v;
  return p;
}

type State = {pose: Pose; face: string; x: number; y: number; s: number; dir: 1 | -1; hold: string | null; talk: boolean};

function interpTrack(keys: Key[], prop: 'x' | 'y' | 's', init: number, t: number): number {
  const pts: {at: number; v: number; ease?: string}[] = [{at: -1e9, v: init}];
  for (const k of keys) if (k[prop] !== undefined) pts.push({at: k.at, v: k[prop] as number, ease: k.ease});
  for (let i = pts.length - 1; i >= 0; i--) {
    if (t >= pts[i].at) {
      if (i === pts.length - 1) return pts[i].v;
      const a = pts[i];
      const b = pts[i + 1];
      if (a.at < -1e8) return a.v;
      const kk = (t - a.at) / Math.max(0.001, b.at - a.at);
      const e = b.ease === 'inout' ? easeInOut(kk) : kk;
      return a.v + (b.v - a.v) * e;
    }
  }
  // antes do primeiro keyframe com valor: fica no valor inicial
  return init;
}

export function guyState(it: Item, t: number): State {
  const keys = [...(it.keys ?? [])].sort((a, b) => a.at - b.at);
  const basePose = (it.pose as string) ?? 'stand';
  let curName = basePose;
  let curAdj = it.adj as Record<string, number> | undefined;
  let prevName = basePose;
  let prevAdj = curAdj;
  let since = 1e9;
  let face = (it.face as string) ?? 'neutral';
  let dir: 1 | -1 = (it.dir as 1 | -1) ?? 1;
  let hold: string | null = (it.hold as string) ?? null;
  let talk = Boolean(it.talk);
  for (const k of keys) {
    if (k.at > t) break;
    if (k.pose !== undefined || k.adj !== undefined) {
      prevName = curName;
      prevAdj = curAdj;
      curName = k.pose ?? curName;
      curAdj = k.adj ?? (k.pose ? undefined : curAdj);
      since = t - k.at;
    }
    if (k.face !== undefined) face = k.face;
    if (k.dir !== undefined) dir = k.dir;
    if (k.hold !== undefined) hold = k.hold;
    if (k.talk !== undefined) talk = k.talk;
  }
  // posição: keyframes de "keys" e de "to" (como nos outros objetos)
  const moves = [...keys, ...((it.to as typeof keys | undefined) ?? [])].sort((a, b) => a.at - b.at);
  const BLEND = 0.22;
  let pose = poseAt(curName, t, curAdj);
  if (since < BLEND) pose = lerpPose(poseAt(prevName, t, prevAdj), pose, easeInOut(since / BLEND));
  return {
    pose,
    face,
    dir,
    hold,
    talk,
    x: interpTrack(moves, 'x', (it.x as number) ?? 960, t),
    y: interpTrack(moves, 'y', (it.y as number) ?? 900, t),
    s: interpTrack(moves, 's', (it.s as number) ?? 1, t),
  };
}

// ---------- Cara ----------
const EXPR: Record<string, {eyes: string; brows: string; mouth: string; extra?: string}> = {
  neutral: {eyes: 'dot', brows: 'none', mouth: 'smile'},
  happy: {eyes: 'dot', brows: 'none', mouth: 'big'},
  grin: {eyes: 'happy', brows: 'none', mouth: 'big'},
  wow: {eyes: 'wide', brows: 'up', mouth: 'o'},
  shock: {eyes: 'wide', brows: 'high', mouth: 'O'},
  excited: {eyes: 'wide', brows: 'up', mouth: 'big'},
  sad: {eyes: 'dot', brows: 'worried', mouth: 'frown'},
  worried: {eyes: 'dot', brows: 'worried', mouth: 'wavy'},
  scared: {eyes: 'wide', brows: 'worried', mouth: 'teeth'},
  sleepy: {eyes: 'half', brows: 'none', mouth: 'flat'},
  tired: {eyes: 'half', brows: 'worried', mouth: 'frown', extra: 'bags'},
  asleep: {eyes: 'closed', brows: 'none', mouth: 'o'},
  think: {eyes: 'up', brows: 'one', mouth: 'side'},
  smirk: {eyes: 'dot', brows: 'one', mouth: 'smirk'},
  angry: {eyes: 'dot', brows: 'angry', mouth: 'frown'},
  determined: {eyes: 'dot', brows: 'angry', mouth: 'flat'},
  blank: {eyes: 'dot', brows: 'none', mouth: 'flat'},
  cry: {eyes: 'closed', brows: 'worried', mouth: 'frown', extra: 'tears'},
  dizzy: {eyes: 'x', brows: 'none', mouth: 'wavy'},
  love: {eyes: 'happy', brows: 'none', mouth: 'smile', extra: 'blush'},
  proud: {eyes: 'happy', brows: 'none', mouth: 'smirk', extra: 'blush'},
};

const SW = 4.5;
const line = {stroke: INK, strokeWidth: SW, strokeLinecap: 'round' as const, fill: 'none'};

const Eye: React.FC<{x: number; y: number; type: string; blink: boolean}> = ({x, y, type, blink}) => {
  if (blink && !['closed', 'happy', 'x'].includes(type)) return <path d={`M ${x - 7} ${y} L ${x + 7} ${y}`} {...line} />;
  switch (type) {
    case 'wide':
      return (
        <g>
          <circle cx={x} cy={y} r={11} fill="#fff" stroke={INK} strokeWidth={3.5} />
          <circle cx={x + 2} cy={y + 1} r={5} fill={INK} />
        </g>
      );
    case 'closed':
      return <path d={`M ${x - 8} ${y - 1} Q ${x} ${y + 7} ${x + 8} ${y - 1}`} {...line} />;
    case 'happy':
      return <path d={`M ${x - 8} ${y + 3} Q ${x} ${y - 7} ${x + 8} ${y + 3}`} {...line} />;
    case 'half':
      return (
        <g>
          <path d={`M ${x - 6} ${y} A 6 7 0 0 0 ${x + 6} ${y} Z`} fill={INK} />
          <path d={`M ${x - 8} ${y} L ${x + 8} ${y}`} {...line} />
        </g>
      );
    case 'up':
      return <ellipse cx={x + 1} cy={y - 4} rx={5.5} ry={7} fill={INK} />;
    case 'x':
      return <path d={`M ${x - 6} ${y - 6} L ${x + 6} ${y + 6} M ${x + 6} ${y - 6} L ${x - 6} ${y + 6}`} {...line} />;
    default:
      return <ellipse cx={x} cy={y} rx={5.5} ry={7} fill={INK} />;
  }
};

const Face: React.FC<{expr: string; blink: boolean; talkOpen: number}> = ({expr, blink, talkOpen}) => {
  const e = EXPR[expr] ?? EXPR.neutral;
  const ex1 = 6;
  const ex2 = 31;
  const ey = -6;
  const mx = 20;
  const my = 20;
  let mouth: React.ReactNode = null;
  const mtype = talkOpen > 0.05 ? 'talk' : e.mouth;
  switch (mtype) {
    case 'talk':
      mouth = <ellipse cx={mx} cy={my + 2} rx={9} ry={2 + talkOpen * 9} fill={INK} />;
      break;
    case 'big':
      mouth = <path d={`M ${mx - 14} ${my - 3} Q ${mx} ${my + 20} ${mx + 14} ${my - 3} Z`} fill={INK} stroke={INK} strokeWidth={3} strokeLinejoin="round" />;
      break;
    case 'o':
      mouth = <ellipse cx={mx} cy={my + 2} rx={5} ry={6.5} fill={INK} />;
      break;
    case 'O':
      mouth = <ellipse cx={mx} cy={my + 4} rx={9} ry={12} fill={INK} />;
      break;
    case 'flat':
      mouth = <path d={`M ${mx - 9} ${my + 2} L ${mx + 9} ${my + 2}`} {...line} />;
      break;
    case 'frown':
      mouth = <path d={`M ${mx - 11} ${my + 8} Q ${mx} ${my - 4} ${mx + 11} ${my + 8}`} {...line} />;
      break;
    case 'wavy':
      mouth = <path d={`M ${mx - 12} ${my + 3} q 4 -5 8 0 q 4 5 8 0 q 4 -5 8 0`} {...line} />;
      break;
    case 'side':
      mouth = <path d={`M ${mx - 4} ${my + 4} L ${mx + 12} ${my + 1}`} {...line} />;
      break;
    case 'smirk':
      mouth = <path d={`M ${mx - 10} ${my + 3} Q ${mx + 2} ${my + 8} ${mx + 13} ${my - 3}`} {...line} />;
      break;
    case 'teeth':
      mouth = (
        <g>
          <rect x={mx - 13} y={my - 3} width={26} height={12} rx={3} fill="#fff" stroke={INK} strokeWidth={3.5} />
          <path d={`M ${mx - 13} ${my + 3} L ${mx + 13} ${my + 3} M ${mx - 4} ${my - 3} L ${mx - 4} ${my + 9} M ${mx + 5} ${my - 3} L ${mx + 5} ${my + 9}`} stroke={INK} strokeWidth={2.5} />
        </g>
      );
      break;
    default:
      mouth = <path d={`M ${mx - 10} ${my} Q ${mx} ${my + 9} ${mx + 10} ${my}`} {...line} />;
  }
  let brows: React.ReactNode = null;
  const by = ey - 17;
  switch (e.brows) {
    case 'up':
      brows = <path d={`M ${ex1 - 8} ${by - 2} Q ${ex1} ${by - 8} ${ex1 + 8} ${by - 2} M ${ex2 - 8} ${by - 2} Q ${ex2} ${by - 8} ${ex2 + 8} ${by - 2}`} {...line} />;
      break;
    case 'high':
      brows = <path d={`M ${ex1 - 8} ${by - 8} Q ${ex1} ${by - 15} ${ex1 + 8} ${by - 8} M ${ex2 - 8} ${by - 8} Q ${ex2} ${by - 15} ${ex2 + 8} ${by - 8}`} {...line} />;
      break;
    case 'worried':
      brows = <path d={`M ${ex1 - 8} ${by + 2} L ${ex1 + 7} ${by - 5} M ${ex2 - 7} ${by - 5} L ${ex2 + 8} ${by + 2}`} {...line} />;
      break;
    case 'angry':
      brows = <path d={`M ${ex1 - 8} ${by - 5} L ${ex1 + 7} ${by + 3} M ${ex2 - 7} ${by + 3} L ${ex2 + 8} ${by - 5}`} {...line} />;
      break;
    case 'one':
      brows = <path d={`M ${ex1 - 7} ${by + 1} L ${ex1 + 7} ${by + 1} M ${ex2 - 8} ${by - 4} Q ${ex2} ${by - 11} ${ex2 + 8} ${by - 4}`} {...line} />;
      break;
  }
  return (
    <g>
      {brows}
      <Eye x={ex1} y={ey} type={e.eyes} blink={blink} />
      <Eye x={ex2} y={ey} type={e.eyes} blink={blink} />
      {mouth}
      {e.extra === 'bags' && <path d={`M ${ex1 - 6} ${ey + 12} q 6 4 12 0 M ${ex2 - 6} ${ey + 12} q 6 4 12 0`} stroke={INK} strokeWidth={2.5} fill="none" />}
      {e.extra === 'blush' && (
        <g opacity={0.55}>
          <ellipse cx={-6} cy={12} rx={8} ry={5} fill="#f28b82" />
          <ellipse cx={42} cy={12} rx={8} ry={5} fill="#f28b82" />
        </g>
      )}
      {e.extra === 'tears' && <path d={`M ${ex1} ${ey + 8} q -4 10 0 14 q 4 -4 0 -14 M ${ex2} ${ey + 8} q -4 10 0 14 q 4 -4 0 -14`} fill="#7fb3ff" stroke="#3c78d8" strokeWidth={2} />}
    </g>
  );
};

const Accessory: React.FC<{kind: string; color: string; k: number}> = ({kind, color, k}) => {
  switch (kind) {
    case 'beanie':
      return (
        <g>
          <RPath d="M -50 -14 C -50 -78, 50 -78, 50 -14 Z" o={{fill: color, fillStyle: 'solid', strokeWidth: 4.5, roughness: 0.8}} k={k + 1} />
          <RRect x={-54} y={-26} w={108} h={18} o={{fill: color, fillStyle: 'solid', strokeWidth: 4.5, roughness: 0.8}} k={k + 2} />
          <RCircle cx={0} cy={-70} d={22} o={{fill: color, fillStyle: 'solid', strokeWidth: 4, roughness: 0.8}} k={k + 3} />
        </g>
      );
    case 'cap':
      return (
        <g>
          <RPath d="M -48 -18 C -48 -72, 48 -72, 48 -18 Z" o={{fill: color, fillStyle: 'solid', strokeWidth: 4.5, roughness: 0.8}} k={k + 1} />
          <RPath d="M 30 -22 Q 70 -30 86 -16 Q 60 -10 30 -16 Z" o={{fill: color, fillStyle: 'solid', strokeWidth: 4.5, roughness: 0.8}} k={k + 2} />
        </g>
      );
    case 'glasses':
      return (
        <g>
          <circle cx={6} cy={-6} r={14} fill="rgba(255,255,255,0.25)" stroke={INK} strokeWidth={3.5} />
          <circle cx={33} cy={-6} r={14} fill="rgba(255,255,255,0.25)" stroke={INK} strokeWidth={3.5} />
          <path d="M 20 -8 L 19 -8 M -8 -8 L -40 -14" stroke={INK} strokeWidth={3.5} />
        </g>
      );
    case 'bow':
      return (
        <g transform="translate(-28 -44) rotate(-25)">
          <RPath d="M 0 0 L -26 -16 L -26 16 Z" o={{fill: color, fillStyle: 'solid', strokeWidth: 3.5, roughness: 0.7}} k={k + 1} />
          <RPath d="M 0 0 L 26 -16 L 26 16 Z" o={{fill: color, fillStyle: 'solid', strokeWidth: 3.5, roughness: 0.7}} k={k + 2} />
          <circle cx={0} cy={0} r={6} fill={color} stroke={INK} strokeWidth={3} />
        </g>
      );
    case 'hair':
      return <path d="M -38 -34 L -30 -62 L -16 -42 L -4 -70 L 8 -44 L 22 -66 L 30 -40 L 42 -54 L 40 -30" stroke={INK} strokeWidth={4.5} fill="none" strokeLinejoin="round" />;
    case 'beard':
      return <RPath d="M -30 14 Q -34 62 18 66 Q 58 60 52 10 Q 40 34 20 34 Q -6 34 -30 14 Z" o={{fill: '#d9d9d9', fillStyle: 'solid', strokeWidth: 4, roughness: 0.7}} k={k + 1} />;
    case 'oldhair':
      return (
        <g>
          <path d="M -48 -10 q -14 -12 -6 -30 q 6 10 12 4 M -44 -26 q -6 -14 4 -24" stroke="#bdbdbd" strokeWidth={9} fill="none" strokeLinecap="round" />
          <path d="M 40 -34 q 14 -8 14 6" stroke="#bdbdbd" strokeWidth={9} fill="none" strokeLinecap="round" />
        </g>
      );
    case 'helmet':
      return (
        <g>
          <circle cx={4} cy={0} r={68} fill="rgba(200,230,255,0.28)" stroke={INK} strokeWidth={5} />
          <path d="M 30 -44 Q 48 -30 52 -8" stroke="#ffffff" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.8} />
          <RRect x={-46} y={56} w={100} h={22} o={{fill: '#eceff1', fillStyle: 'solid', strokeWidth: 4, roughness: 0.6}} k={k + 1} />
        </g>
      );
    case 'goggles':
      return (
        <g>
          <path d="M -50 -10 Q -20 -18 -8 -14" stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />
          <RRect x={-8} y={-24} w={58} h={30} o={{fill: '#ffb300', fillStyle: 'solid', strokeWidth: 4, roughness: 0.6}} k={k + 1} />
          <path d="M 0 -14 L 16 -14 M 28 -14 L 40 -14" stroke="#fff8e1" strokeWidth={4} strokeLinecap="round" opacity={0.8} />
        </g>
      );
    case 'mask':
      return (
        <g>
          <RPath d="M 4 6 Q 22 0 44 8 Q 50 30 30 42 Q 10 44 4 26 Z" o={{fill: '#90a4ae', fillStyle: 'solid', strokeWidth: 4, roughness: 0.6}} k={k + 1} />
          <path d="M -40 2 Q -10 6 6 14" stroke={INK} strokeWidth={4} fill="none" />
          <path d="M 18 40 Q 8 80 -30 96" stroke="#546e7a" strokeWidth={8} fill="none" strokeLinecap="round" />
        </g>
      );
    case 'headlamp':
      return (
        <g>
          <path d="M -50 -26 Q 0 -44 50 -26" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
          <RRect x={30} y={-46} w={26} h={22} o={{fill: '#eceff1', fillStyle: 'solid', strokeWidth: 3.5, roughness: 0.5}} k={k + 1} />
          <path d="M 56 -42 L 330 -120 L 330 70 L 56 -28 Z" fill="#fff59d" opacity={0.35} />
        </g>
      );
    case 'headset':
      return (
        <g>
          <path d="M -54 -4 Q -58 -74 0 -72 Q 58 -74 54 -4" stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />
          <path d="M 58 12 Q 56 42 22 40" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
          <circle cx={20} cy={40} r={7} fill={INK} />
          <RRect x={-68} y={-22} w={22} h={42} o={{fill: '#37474f', fillStyle: 'solid', strokeWidth: 3.5, roughness: 0.5}} k={k + 1} />
          <RRect x={46} y={-22} w={22} h={42} o={{fill: '#37474f', fillStyle: 'solid', strokeWidth: 3.5, roughness: 0.5}} k={k + 2} />
        </g>
      );
    case 'crown':
      return <RPath d="M -34 -40 L -40 -84 L -18 -62 L 0 -92 L 18 -62 L 40 -84 L 34 -40 Z" o={{fill: '#f6c945', fillStyle: 'solid', strokeWidth: 4, roughness: 0.7}} k={k + 1} />;
    case 'tophat':
      return (
        <g>
          <RRect x={-30} y={-118} w={60} h={78} o={{fill: INK, fillStyle: 'solid', strokeWidth: 4, roughness: 0.6}} k={k + 1} />
          <RRect x={-52} y={-46} w={104} h={10} o={{fill: INK, fillStyle: 'solid', strokeWidth: 4, roughness: 0.6}} k={k + 2} />
        </g>
      );
    default:
      return null;
  }
};

// Objeto na mão da frente. Desenhado direito, com a mão em (0,0) e a frente para +x.
// Só a vassoura acompanha o antebraço (+y = ao longo do antebraço).
const Held: React.FC<{kind: string; color: string; k: number; text?: string}> = ({kind, color, k, text}) => {
  switch (kind) {
    case 'phone':
      return (
        <g>
          <RRect x={-4} y={-74} w={44} h={78} o={{fill: '#2b2b2b', fillStyle: 'solid', strokeWidth: 4, roughness: 0.6}} k={k} />
          <rect x={2} y={-66} width={32} height={60} rx={3} fill="#9ad0ff" />
        </g>
      );
    case 'book':
      return (
        <g>
          <RPath d="M -30 -62 L 18 -52 L 66 -62 L 66 -6 L 18 4 L -30 -6 Z" o={{fill: color, fillStyle: 'solid', strokeWidth: 4, roughness: 0.7}} k={k} />
          <path d="M 18 -52 L 18 4" stroke={INK} strokeWidth={3.5} />
        </g>
      );
    case 'mug':
      return (
        <g>
          <RRect x={6} y={-30} w={42} h={48} o={{fill: '#fff', fillStyle: 'solid', strokeWidth: 4, roughness: 0.7}} k={k} />
          <path d="M 6 -18 q -14 0 -14 12 q 0 12 14 12" stroke={INK} strokeWidth={4} fill="none" />
          <path d="M 18 -40 q -6 -10 0 -20 M 34 -40 q -6 -10 0 -20" stroke={INK} strokeWidth={3} fill="none" opacity={0.6} />
        </g>
      );
    case 'broom':
      return (
        <g>
          <RLine x1={0} y1={-130} x2={0} y2={150} o={{strokeWidth: 6, roughness: 0.5}} k={k} />
          <RPath d="M -30 150 L 30 150 L 46 214 L -46 214 Z" o={{fill: '#e8b04b', fillStyle: 'hachure', strokeWidth: 4, roughness: 1}} k={k + 1} />
        </g>
      );
    case 'mic':
      return (
        <g>
          <RRect x={-7} y={-40} w={14} h={50} o={{fill: '#333', fillStyle: 'solid', strokeWidth: 3.5, roughness: 0.5}} k={k} />
          <RCircle cx={0} cy={-52} d={32} o={{fill: '#999', fillStyle: 'cross-hatch', strokeWidth: 3.5, roughness: 0.6, hachureGap: 5}} k={k + 1} />
        </g>
      );
    case 'sign':
      return (
        <g>
          <RLine x1={0} y1={40} x2={0} y2={-160} o={{strokeWidth: 6, roughness: 0.5}} k={k} />
          <RRect x={-90} y={-250} w={180} h={96} o={{fill: '#fff', fillStyle: 'solid', strokeWidth: 4.5, roughness: 0.8}} k={k + 1} />
          {text ? (
            <text x={0} y={-200} fontFamily="Luckiest Guy" fontSize={text.length > 7 ? 26 : 36} textAnchor="middle" dominantBaseline="middle" fill="#e53935">
              {text}
            </text>
          ) : null}
        </g>
      );
    case 'money':
      return (
        <g>
          <RRect x={-10} y={-48} w={84} h={46} o={{fill: '#8fd18a', fillStyle: 'solid', strokeWidth: 4, roughness: 0.7}} k={k} />
          <text x={32} y={-24} fontFamily="Kalam" fontWeight={700} fontSize={32} textAnchor="middle" dominantBaseline="middle" fill={INK}>
            $
          </text>
        </g>
      );
    case 'pizza':
      return (
        <g>
          <RPath d="M -6 -60 L 58 -60 L 26 8 Z" o={{fill: '#f6c945', fillStyle: 'solid', strokeWidth: 4, roughness: 0.8}} k={k} />
          <circle cx={18} cy={-44} r={6} fill="#d9534f" />
          <circle cx={34} cy={-28} r={6} fill="#d9534f" />
        </g>
      );
    case 'cane':
      return (
        <g>
          <RLine x1={4} y1={-10} x2={30} y2={190} o={{strokeWidth: 7, roughness: 0.4, stroke: '#6d4c41'}} k={k} />
          <path d="M 4 -10 q -6 -24 -28 -16" stroke="#6d4c41" strokeWidth={7} fill="none" strokeLinecap="round" />
        </g>
      );
    case 'glass':
      return <RPath d="M 0 -60 L 50 -60 L 42 6 L 8 6 Z" o={{fill: '#bfe3ff', fillStyle: 'solid', strokeWidth: 4, roughness: 0.6}} k={k} />;
    case 'card':
      return (
        <g>
          <RRect x={-4} y={-56} w={80} h={52} o={{fill: '#5b8def', fillStyle: 'solid', strokeWidth: 4, roughness: 0.6}} k={k} />
          <rect x={4} y={-44} width={18} height={12} fill="#f6c945" />
        </g>
      );
    case 'letter':
      return (
        <g>
          <RRect x={-6} y={-56} w={86} h={56} o={{fill: '#fffaf0', fillStyle: 'solid', strokeWidth: 4, roughness: 0.6}} k={k} />
          <path d="M -6 -56 L 37 -24 L 80 -56" stroke={INK} strokeWidth={3.5} fill="none" />
        </g>
      );
    case 'map':
      return (
        <g>
          <RPath d="M -20 -80 L 30 -70 L 80 -80 L 130 -70 L 130 10 L 80 0 L 30 10 L -20 0 Z" o={{fill: '#fff3c4', fillStyle: 'solid', strokeWidth: 4, roughness: 0.7}} k={k} />
          <path d="M 0 -30 q 30 -30 60 0 t 50 -10" stroke="#e53935" strokeWidth={4} fill="none" strokeDasharray="8 8" />
        </g>
      );
    case 'newspaper':
      return (
        <g>
          <RRect x={-10} y={-96} w={110} h={92} o={{fill: '#f5f5f5', fillStyle: 'solid', strokeWidth: 4, roughness: 0.6}} k={k} />
          <rect x={2} y={-86} width={86} height={14} fill={INK} />
          <path d="M 2 -62 L 88 -62 M 2 -48 L 60 -48 M 2 -34 L 88 -34 M 2 -20 L 70 -20" stroke={INK} strokeWidth={3} />
        </g>
      );
    case 'briefcase':
      return (
        <g>
          <RRect x={-40} y={4} w={90} h={66} o={{fill: '#6d4c41', fillStyle: 'solid', strokeWidth: 4, roughness: 0.6}} k={k} />
          <path d="M -10 4 L -10 -6 L 20 -6 L 20 4" stroke={INK} strokeWidth={4} fill="none" />
        </g>
      );
    case 'pen':
      return <RLine x1={0} y1={0} x2={34} y2={-50} o={{strokeWidth: 7, roughness: 0.3, stroke: '#1e88e5'}} k={k} />;
    case 'ticket':
      return (
        <g>
          <RRect x={-6} y={-60} w={100} h={58} o={{fill: '#fff3c4', fillStyle: 'solid', strokeWidth: 4, roughness: 0.6}} k={k} />
          <path d="M 6 -40 L 80 -40 M 6 -24 L 66 -24" stroke={INK} strokeWidth={3} />
        </g>
      );
    case 'balloon':
      return (
        <g>
          <path d="M 0 0 q 10 -60 -4 -120" stroke={INK} strokeWidth={2.5} fill="none" />
          <REllipse cx={-4} cy={-160} w={70} h={86} o={{fill: color, fillStyle: 'solid', strokeWidth: 4, roughness: 0.7}} k={k} />
        </g>
      );
    case 'umbrella':
      return (
        <g>
          <line x1={0} y1={30} x2={0} y2={-150} stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <path d="M 0 30 Q 0 48 -16 44" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <RPath d="M -110 -150 Q 0 -260 110 -150 Q 82 -166 55 -150 Q 27 -166 0 -150 Q -27 -166 -55 -150 Q -82 -166 -110 -150 Z" o={{fill: color, fillStyle: 'solid', strokeWidth: 4, roughness: 0.7}} k={k} />
          <line x1={0} y1={-205} x2={0} y2={-240} stroke="#90a4ae" strokeWidth={6} strokeLinecap="round" />
        </g>
      );
    case 'iceaxe':
      return (
        <g>
          <line x1={0} y1={60} x2={0} y2={-120} stroke="#5d4037" strokeWidth={9} strokeLinecap="round" />
          <path d="M 0 70 L 0 92" stroke="#90a4ae" strokeWidth={6} strokeLinecap="round" />
          <RPath d="M -34 -112 L 0 -128 L 58 -118 Q 70 -110 76 -94 Q 56 -106 0 -108 L -30 -100 Z" o={{fill: '#b0bec5', fillStyle: 'solid', strokeWidth: 4, roughness: 0.5}} k={k} />
        </g>
      );
    case 'torch':
      return (
        <g>
          <RRect x={-2} y={-14} w={50} h={22} o={{fill: '#666', fillStyle: 'solid', strokeWidth: 3.5, roughness: 0.5}} k={k} />
          <path d="M 48 -14 L 220 -70 L 220 60 L 48 8 Z" fill="#fff3a0" opacity={0.55} />
        </g>
      );
    default:
      return null;
  }
};

export const Guy: React.FC<{it: Item; t: number; seed: number}> = ({it, t, seed}) => {
  const ctx = useContext(SceneCtx);
  const st = guyState(it, t);
  const {pose: p, dir} = st;
  const color = (it.color as string) ?? '#f2a541';
  const accs = (Array.isArray(it.acc) ? it.acc : [it.acc ?? 'beanie']) as string[];
  const k = seed * 100;
  const shirt = it.shirt === false ? null : ((it.shirt as string) ?? null);

  // esqueleto
  const hip0: V = [0, -(THIGH + SHIN)];
  const knL = add(hip0, vec(p.lh, dir, THIGH));
  const ftL = add(knL, vec(p.lh - p.lk, dir, SHIN));
  const knR = add(hip0, vec(p.rh, dir, THIGH));
  const ftR = add(knR, vec(p.rh - p.rk, dir, SHIN));
  let dy = p.dy;
  if (!p.free) {
    const lowest = Math.max(ftL[1], ftR[1]);
    dy += -lowest;
  }
  const sh = (v: V): V => [v[0], v[1] + dy];
  const hip = sh(hip0);
  const kneeL = sh(knL);
  const footL = sh(ftL);
  const kneeR = sh(knR);
  const footR = sh(ftR);
  const tAng = 180 - p.lean;
  const neck = add(hip, vec(tAng, dir, TORSO));
  const shoulder = add(hip, vec(tAng, dir, TORSO - 14));
  const hAng = 180 - p.lean - p.head;
  const head = add(neck, vec(hAng, dir, HEAD_R + 4));
  const aL = p.ls - p.lean;
  const aR = p.rs - p.lean;
  const elL = add(shoulder, vec(aL, dir, UPPER));
  const haL = add(elL, vec(aL + p.le, dir, FORE));
  const elR = add(shoulder, vec(aR, dir, UPPER));
  const haR = add(elR, vec(aR + p.re, dir, FORE));
  const foreAngR = aR + p.re; // ângulo (convenção: 0 = para baixo)

  // pestanejar
  const period = 3.1 + (seed % 7) * 0.23;
  const ph = (t + seed * 0.37) % period;
  const blink = ph > period - 0.1;
  // boca a falar
  let talkOpen = 0;
  if (st.talk) {
    const w = ctx.words.find((ww) => t >= ww.s && t <= ww.e);
    if (w) talkOpen = 0.35 + 0.65 * Math.abs(Math.sin((t - w.s) * Math.PI * 6));
  }

  const limb = {strokeWidth: 8.5, roughness: 0.55, bowing: 0.6};
  const footLine = (knee: V, foot: V, kk: number) => {
    const fx = foot[0] + dir * 18;
    return <RLine x1={foot[0] - dir * 2} y1={foot[1]} x2={fx} y2={foot[1] - 1} o={{strokeWidth: 8.5, roughness: 0.3}} k={kk} />;
  };
  const opacity = (it.opacity as number) ?? 1;
  const tilt = (hAng - 180) * dir; // inclinação da cabeça em graus para o transform

  return (
    <g transform={`translate(${st.x} ${st.y}) scale(${st.s})`} opacity={opacity}>
      <g transform={p.rot ? `rotate(${p.rot * dir} ${hip[0]} ${hip[1]})` : undefined}>
        {/* membros de trás */}
        <g opacity={0.92}>
          <RLine x1={shoulder[0]} y1={shoulder[1]} x2={elL[0]} y2={elL[1]} o={limb} k={k + 11} />
          <RLine x1={elL[0]} y1={elL[1]} x2={haL[0]} y2={haL[1]} o={limb} k={k + 12} />
          <RLine x1={hip[0]} y1={hip[1]} x2={kneeL[0]} y2={kneeL[1]} o={limb} k={k + 13} />
          <RLine x1={kneeL[0]} y1={kneeL[1]} x2={footL[0]} y2={footL[1]} o={limb} k={k + 14} />
          {footLine(kneeL, footL, k + 15)}
        </g>
        {it.pack ? (
          <g transform={`translate(${(hip[0] + shoulder[0]) / 2 - 34 * dir} ${(hip[1] + shoulder[1]) / 2 - 10}) rotate(${Math.atan2(shoulder[0] - hip[0], hip[1] - shoulder[1]) * 57.3})`}>
            <RRect x={-28} y={-62} w={56} h={118} o={{fill: it.pack as string, fillStyle: 'solid', strokeWidth: 4.5, roughness: 0.6}} k={k + 9} />
            <line x1={-16} y1={-30} x2={16} y2={-30} stroke={INK} strokeWidth={3.5} />
          </g>
        ) : null}
        {/* tronco e perna da frente */}
        {shirt ? (
          <g>
            <line x1={hip[0]} y1={hip[1] - 8} x2={shoulder[0]} y2={shoulder[1] + 6} stroke={INK} strokeWidth={50} strokeLinecap="round" />
            <line x1={hip[0]} y1={hip[1] - 8} x2={shoulder[0]} y2={shoulder[1] + 6} stroke={shirt} strokeWidth={40} strokeLinecap="round" />
          </g>
        ) : (
          <RLine x1={hip[0]} y1={hip[1]} x2={neck[0]} y2={neck[1]} o={{...limb, strokeWidth: 9.5}} k={k + 16} />
        )}
        {it.tie ? <path d={`M ${neck[0]} ${neck[1] + 6} l -7 14 l 7 34 l 7 -34 Z`} fill={it.tie as string} stroke={INK} strokeWidth={3} /> : null}
        <RLine x1={hip[0]} y1={hip[1]} x2={kneeR[0]} y2={kneeR[1]} o={limb} k={k + 17} />
        <RLine x1={kneeR[0]} y1={kneeR[1]} x2={footR[0]} y2={footR[1]} o={limb} k={k + 18} />
        {footLine(kneeR, footR, k + 19)}
        {/* cabeça */}
        <g transform={`translate(${head[0]} ${head[1]}) rotate(${tilt})`}>
          <RCircle cx={0} cy={0} d={HEAD_R * 2} o={{fill: PAPER, fillStyle: 'solid', strokeWidth: 5.5, roughness: 0.7}} k={k + 20} />
          <g transform={`scale(${dir} 1)`}>
            <Face expr={st.face} blink={blink} talkOpen={talkOpen} />
            {accs.map((a, i) => (
              <Accessory key={i} kind={a} color={color} k={k + 30 + i * 5} />
            ))}
          </g>
        </g>
        {/* braço da frente + objeto */}
        <RLine x1={shoulder[0]} y1={shoulder[1]} x2={elR[0]} y2={elR[1]} o={limb} k={k + 21} />
        <RLine x1={elR[0]} y1={elR[1]} x2={haR[0]} y2={haR[1]} o={limb} k={k + 22} />
        {st.hold ? (
          <g
            transform={
              st.hold === 'broom'
                ? `translate(${haR[0]} ${haR[1]}) rotate(${-foreAngR * dir}) scale(${dir} 1)`
                : `translate(${haR[0]} ${haR[1]}) scale(${dir} 1)`
            }
          >
            <Held kind={st.hold} color={(it.holdColor as string) ?? '#5b8def'} k={k + 40} text={it.holdText as string | undefined} />
          </g>
        ) : null}
        <circle cx={haR[0]} cy={haR[1]} r={6} fill={INK} />
        <circle cx={haL[0]} cy={haL[1]} r={6} fill={INK} opacity={0.92} />
      </g>
      {it.label ? (
        <text x={0} y={-430} fontFamily="Kalam" fontWeight={700} fontSize={(it.labelSize as number) ?? 40} textAnchor="middle" fill={INK}>
          {it.label as string}
        </text>
      ) : null}
    </g>
  );
};

// Usado pelo REllipse noutros ficheiros (re-export conveniente)
export {REllipse};
