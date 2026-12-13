// Biblioteca de objetos desenhados à mão. Cada objeto desenha-se à volta de (0,0):
// objetos "de chão" (cama, secretária, árvore, prédios...) têm (0,0) no fundo ao centro;
// os restantes têm (0,0) no centro.
import React from 'react';
import {INK, PAPER, InkText, RArc, RCircle, RCurve, REllipse, RLine, RLinear, RPath, RPoly, RRect} from './rough';
import type {Item} from './types';
import {Crater, Dome, Dust} from './moonprops';
import {DiamondRain, GasGiant, Pluto, Tub, Wind} from './planetprops';
import {Aurora, EarthCut, MagField, Strata} from './earthprops';
import {Galaxy, Station, Warp} from './spaceprops';
import {Blob, Bone, Bottle, Cabin, Capsule, Cupola, Flame, SleepBag, SpaceToilet, Tortilla, Treadmill} from './issprops';
import {Bathy, DepthChart, Gauge, MarineSnow, PlasticBag, Shrimp, Squid, Vent} from './oceanprops';
import {Asteroid, Fallen, Fireball, Shock, Telescope, Tsunami} from './impactprops';
import {Acid, Alveoli, Bacteria, Capillary, Eyeball, Heart, Kidney, Liver, Mite, Neuron, Platelet, RedCell, Villi, Virus, WhiteCell} from './bodyprops';
import {Fulgurite, Lichtenberg, Lightning, Streamer, Tower} from './stormprops';
import {Crevasse, Everest, Fossil, O2Tank, Pot, PrayerFlags, Ridge, Serac, Snowfall, Tent} from './mountainprops';
import {Greenhouse, IceCore, IceSheet, PolarBase, Sauna, SouthPole} from './polarprops';
import {AshPlume, LavaBomb, LavaLake, PyroFlow, Volcano} from './volcanoprops';
import {CatScale, Dropsonde, EyeWall, HunterPlane, Hurricane} from './hurricaneprops';
import {Baleen, Boat, Humpback, Kayak, Krill, SpermWhale, Spout, Stomach} from './whaleprops';
import {Coconut, Crab, Goat, Island, MsgBottle, Palm, Shelter, SolarStill} from './islandprops';
import {AltChart, Debris, Tether} from './suitprops';
import {Bat, Olm, Rope, Stalactites} from './caveprops';
import {Camel, Dunes, Fennec, Hippo, Mirage, Pool, RockArt, Sandstorm, Scorpion} from './desertprops';
import {Efield, Fin, Seal, Shark, Surfboard, Teeth} from './sharkprops';
import {Cat, GlassRoof, Net, Parachute, Pine} from './skyprops';
import {Pylons, SunStorm, Telegraph, Transformer} from './solarprops';
import {Cell, CryoTank, IceBlock, IceCrystal, Tardigrade, Worm} from './coldprops';
import {Damper, IsoBuilding, Plates, Rubble, SeisWave, Seismo, SinkBuilding, Table} from './quakeprops';
import {Clapper, Mammoth, QuickSand, Rover, Sinkhole} from './sandprops';
import {BinaryPair, GroundShadow, HabZone, OrbitPath, Sundial} from './binaryprops';
import {Bear, Den, HeartMonitor, Lemur, Mouse, Squirrel, TorporPod} from './hibernateprops';
import {Airbag, Avalanche, Beacon, DangerScale, Probe, Shovel, Skis, SnowLayers} from './avalancheprops';
import {Hail, Overpass, Radar, Siren, Supercell, Tornado, Trailer} from './tornadoprops';
import {Anaconda, Canopy, Eel, Hammock, Jaguar, JungleTree, Macaw, Mosquitoes, NutPod, Piranha, River} from './jungleprops';

export type PropFC = React.FC<{it: Item; t: number; lt: number; k: number; accent: string; dark?: boolean}>;

const num = (v: unknown, d: number) => (typeof v === 'number' ? v : d);
const str = (v: unknown, d: string) => (typeof v === 'string' ? v : d);
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);

function rng(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

const SOLID = (fill: string, extra: object = {}) => ({fill, fillStyle: 'solid' as const, ...extra});
const HACH = (fill: string, extra: object = {}) => ({fill, fillStyle: 'hachure' as const, hachureGap: 9, fillWeight: 2.5, ...extra});

const Lines: React.FC<{text: string; size: number; font?: string; fill?: string; lh?: number; y?: number; anchor?: 'start' | 'middle' | 'end'; x?: number; stroke?: string; sw?: number}> = ({
  text,
  size,
  font = 'Kalam',
  fill = INK,
  lh = 1.12,
  y = 0,
  anchor = 'middle',
  x = 0,
  stroke,
  sw,
}) => {
  const lines = text.split('\n');
  const top = y - ((lines.length - 1) * size * lh) / 2;
  return (
    <g>
      {lines.map((l, i) => (
        <InkText key={i} x={x} y={top + i * size * lh} text={l} size={size} font={font} fill={fill} anchor={anchor} stroke={stroke} sw={sw} />
      ))}
    </g>
  );
};

// ---------------- quarto ----------------
const Bed: PropFC = ({it, k, accent}) => {
  const w = num(it.w, 460);
  const h = w / 2;
  return (
    <g>
      <RRect x={-h - 6} y={-230} w={22} h={230} o={SOLID('#b98352')} k={k} />
      <RRect x={h - 16} y={-150} w={22} h={150} o={SOLID('#b98352')} k={k + 1} />
      <RRect x={-h} y={-92} w={w} h={34} o={SOLID('#c99561')} k={k + 2} />
      <RRect x={-h + 10} y={-128} w={w - 20} h={38} o={SOLID('#ffffff')} k={k + 3} />
      <REllipse cx={-h + 75} cy={-142} w={110} h={42} o={SOLID('#ffffff')} k={k + 4} />
      {it.blanket !== false && !it.split ? (
        <RPath d={`M ${-h + 140} -136 Q ${-h + 150} -150 ${-h + 170} -148 L ${h - 4} -142 L ${h - 4} -86 L ${-h + 136} -86 Z`} o={HACH(str(it.color, accent), {strokeWidth: 4.5})} k={k + 5} />
      ) : null}
    </g>
  );
};

// cobertor separado, para pôr por cima do boneco deitado
const Blanket: PropFC = ({it, k, accent}) => {
  const w = num(it.w, 300);
  return <RPath d={`M 0 -20 Q 10 -40 40 -38 L ${w} -30 L ${w} 32 L 0 32 Z`} o={HACH(str(it.color, accent), {strokeWidth: 4.5})} k={k} />;
};

const Window: PropFC = ({it, t, k}) => {
  const w = num(it.w, 280);
  const h = num(it.h, 240);
  const sky = str(it.sky, 'night');
  const skyCol = sky === 'night' ? '#2c3e6b' : sky === 'dusk' ? '#f4a582' : sky === 'storm' ? '#6b7c8c' : '#a8d8f0';
  return (
    <g>
      <RRect x={-w / 2} y={-h / 2} w={w} h={h} o={SOLID(skyCol, {strokeWidth: 6})} k={k} />
      {sky === 'night' ? (
        <g>
          <circle cx={w * 0.22} cy={-h * 0.2} r={30} fill="#f7f0c6" />
          <circle cx={w * 0.22 + 14} cy={-h * 0.2 - 8} r={26} fill={skyCol} />
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={i} cx={-w * 0.35 + i * 37} cy={-h * 0.3 + ((i * 53) % 70)} r={2.8 + Math.sin(t * 3 + i) * 1.2} fill="#fff" />
          ))}
        </g>
      ) : sky === 'day' ? (
        <circle cx={w * 0.2} cy={-h * 0.18} r={30} fill="#ffd54a" stroke={INK} strokeWidth={3} />
      ) : sky === 'storm' ? (
        <g>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const y0 = -h / 2 + ((t * 420 + i * 61) % h);
            const x0 = -w / 2 + 20 + i * ((w - 40) / 5);
            return <line key={i} x1={x0} y1={y0} x2={x0 - 10} y2={Math.min(h / 2, y0 + 34)} stroke="#cfe3f2" strokeWidth={4} strokeLinecap="round" />;
          })}
        </g>
      ) : (
        <circle cx={0} cy={h * 0.3} r={44} fill="#ff8a50" />
      )}
      <RLine x1={0} y1={-h / 2} x2={0} y2={h / 2} o={{strokeWidth: 6}} k={k + 1} />
      <RLine x1={-w / 2} y1={0} x2={w / 2} y2={0} o={{strokeWidth: 6}} k={k + 2} />
      <RRect x={-w / 2 - 18} y={h / 2} w={w + 36} h={16} o={SOLID('#e9dcc5')} k={k + 3} />
    </g>
  );
};

const Lamp: PropFC = ({it, k}) => {
  const on = it.on !== false;
  return (
    <g>
      {on && <ellipse cx={0} cy={-300} rx={140} ry={110} fill="#fff6b0" opacity={0.35} />}
      <RLine x1={0} y1={0} x2={0} y2={-280} o={{strokeWidth: 6}} k={k} />
      <REllipse cx={0} cy={-4} w={110} h={20} o={SOLID('#777')} k={k + 1} />
      <RPath d="M -60 -260 L 60 -260 L 36 -340 L -36 -340 Z" o={SOLID(on ? '#ffe9a8' : '#ddd')} k={k + 2} />
    </g>
  );
};

const Nightstand: PropFC = ({k}) => (
  <g>
    <RRect x={-70} y={-130} w={140} h={130} o={SOLID('#c99561')} k={k} />
    <RLine x1={-70} y1={-66} x2={70} y2={-66} k={k + 1} />
    <circle cx={0} cy={-98} r={6} fill={INK} />
    <circle cx={0} cy={-34} r={6} fill={INK} />
  </g>
);

const Clock: PropFC = ({it, t, lt, k}) => {
  const r = num(it.r, 80);
  const spin = num(it.spin, 0);
  const hours = num(it.h, 3) + num(it.m, 0) / 60 + spin * Math.max(0, lt);
  const hA = (hours % 12) * 30;
  const mA = (hours % 1) * 360;
  const shake = it.alarm ? Math.sin(t * 60) * 4 : 0;
  return (
    <g transform={`rotate(${shake})`}>
      {it.alarm ? (
        <g>
          <RArc cx={-r * 0.6} cy={-r * 0.85} w={r * 0.8} h={r * 0.8} a0={Math.PI} a1={2 * Math.PI} closed o={SOLID('#d9534f')} k={k + 5} />
          <RArc cx={r * 0.6} cy={-r * 0.85} w={r * 0.8} h={r * 0.8} a0={Math.PI} a1={2 * Math.PI} closed o={SOLID('#d9534f')} k={k + 6} />
          <RLine x1={-r * 0.6} y1={r * 0.85} x2={-r * 0.8} y2={r * 1.15} k={k + 7} />
          <RLine x1={r * 0.6} y1={r * 0.85} x2={r * 0.8} y2={r * 1.15} k={k + 8} />
        </g>
      ) : null}
      <RCircle cx={0} cy={0} d={r * 2} o={SOLID(it.alarm ? '#d9534f' : '#ffffff', {strokeWidth: 6})} k={k} />
      <circle cx={0} cy={0} r={r * 0.82} fill="#fff" />
      {Array.from({length: 12}).map((_, i) => {
        const a = (i * Math.PI) / 6;
        return <line key={i} x1={Math.sin(a) * r * 0.68} y1={-Math.cos(a) * r * 0.68} x2={Math.sin(a) * r * 0.78} y2={-Math.cos(a) * r * 0.78} stroke={INK} strokeWidth={i % 3 === 0 ? 5 : 3} strokeLinecap="round" />;
      })}
      <line x1={0} y1={0} x2={Math.sin((hA * Math.PI) / 180) * r * 0.42} y2={-Math.cos((hA * Math.PI) / 180) * r * 0.42} stroke={INK} strokeWidth={7} strokeLinecap="round" />
      <line x1={0} y1={0} x2={Math.sin((mA * Math.PI) / 180) * r * 0.62} y2={-Math.cos((mA * Math.PI) / 180) * r * 0.62} stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
      <circle cx={0} cy={0} r={6} fill={INK} />
    </g>
  );
};

const Digital: PropFC = ({it, k}) => (
  <g>
    <RRect x={-130} y={-60} w={260} h={120} o={SOLID('#2b2b2b', {strokeWidth: 5})} k={k} />
    <text x={0} y={6} fontFamily="Luckiest Guy" fontSize={78} fill="#ff5252" textAnchor="middle" dominantBaseline="middle">
      {str(it.text, '3:00')}
    </text>
  </g>
);

// ---------------- escritório ----------------
const Desk: PropFC = ({it, k}) => {
  const w = num(it.w, 460);
  return (
    <g>
      <RRect x={-w / 2} y={-160} w={w} h={22} o={SOLID('#c99561')} k={k} />
      <RLine x1={-w / 2 + 24} y1={-140} x2={-w / 2 + 24} y2={0} o={{strokeWidth: 7}} k={k + 1} />
      <RLine x1={w / 2 - 24} y1={-140} x2={w / 2 - 24} y2={0} o={{strokeWidth: 7}} k={k + 2} />
    </g>
  );
};

const Chair: PropFC = ({it, k}) => {
  const d = it.flip ? -1 : 1;
  return (
    <g>
      <RRect x={-50} y={-90} w={100} h={14} o={SOLID('#8d6e63')} k={k} />
      <RLine x1={-44 * d} y1={-90} x2={-44 * d} y2={-230} o={{strokeWidth: 7}} k={k + 1} />
      <RLine x1={-40} y1={-76} x2={-44} y2={0} o={{strokeWidth: 6}} k={k + 2} />
      <RLine x1={40} y1={-76} x2={44} y2={0} o={{strokeWidth: 6}} k={k + 3} />
    </g>
  );
};

const Laptop: PropFC = ({it, t, k}) => {
  const glow = str(it.glow, '#9ad0ff');
  return (
    <g>
      <RPath d="M -100 0 L 100 0 L 115 10 L -115 10 Z" o={SOLID('#bbb')} k={k} />
      <RPath d="M -88 0 L -98 -128 L 98 -128 L 88 0 Z" o={SOLID('#555')} k={k + 1} />
      <path d="M -80 -10 L -88 -118 L 88 -118 L 80 -10 Z" fill={glow} opacity={0.85 + Math.sin(t * 4) * 0.08} />
      {it.text ? (
        <text x={0} y={-62} fontFamily="Kalam" fontWeight={700} fontSize={34} textAnchor="middle" dominantBaseline="middle" fill={INK}>
          {str(it.text, '')}
        </text>
      ) : null}
    </g>
  );
};

const Books: PropFC = ({it, k}) => {
  const n = num(it.n, 4);
  const cols = ['#e57373', '#64b5f6', '#81c784', '#ffb74d', '#ba68c8', '#4db6ac'];
  return (
    <g>
      {Array.from({length: n}).map((_, i) => (
        <RRect key={i} x={-80 + ((i * 13) % 20) - 10} y={-(i + 1) * 30} w={160 - ((i * 17) % 30)} h={28} o={SOLID(cols[i % cols.length], {strokeWidth: 4})} k={k + i} />
      ))}
    </g>
  );
};

const Shelf: PropFC = ({it, k}) => {
  const w = num(it.w, 360);
  const cols = ['#e57373', '#64b5f6', '#81c784', '#ffb74d', '#ba68c8', '#4db6ac', '#f06292'];
  const r = rng(77 + k);
  const rows = [0, 1, 2];
  return (
    <g>
      <RRect x={-w / 2} y={-360} w={w} h={360} o={SOLID('#d7b58a')} k={k} />
      {rows.map((row) => {
        let x = -w / 2 + 14;
        const books: React.ReactNode[] = [];
        let i = 0;
        while (x < w / 2 - 40) {
          const bw = 18 + r() * 16;
          const bh = 70 + r() * 30;
          books.push(<rect key={i} x={x} y={-row * 120 - 12 - bh} width={bw} height={bh} fill={cols[Math.floor(r() * cols.length)]} stroke={INK} strokeWidth={3} />);
          x += bw + 3;
          i++;
        }
        return (
          <g key={row}>
            {books}
            <RLine x1={-w / 2} y1={-row * 120 - 10} x2={w / 2} y2={-row * 120 - 10} o={{strokeWidth: 6}} k={k + 10 + row} />
          </g>
        );
      })}
    </g>
  );
};

const Mug: PropFC = ({t, k}) => (
  <g>
    <RRect x={-30} y={-70} w={60} h={70} o={SOLID('#ffffff')} k={k} />
    <path d="M 30 -54 q 22 0 22 18 q 0 18 -22 18" stroke={INK} strokeWidth={5} fill="none" />
    {[0, 1].map((i) => (
      <path key={i} d={`M ${-10 + i * 20} -84 q ${-10 + Math.sin(t * 3 + i) * 6} -16 0 -32 q 10 -16 0 -32`} stroke={INK} strokeWidth={3.5} fill="none" opacity={0.5} />
    ))}
  </g>
);

const Phone: PropFC = ({it, t, k, accent}) => {
  const w = num(it.w, 300);
  const h = num(it.h, 540);
  const msgs = (it.msgs as {text: string; side?: string; at?: number}[]) ?? [];
  const shown = msgs.filter((m) => (m.at ?? 0) <= t);
  const head = str(it.head, '');
  return (
    <g>
      <RRect x={-w / 2} y={-h / 2} w={w} h={h} o={SOLID('#2b2b2b', {strokeWidth: 6})} k={k} />
      <rect x={-w / 2 + 14} y={-h / 2 + 40} width={w - 28} height={h - 70} rx={10} fill={str(it.screen, '#f4f7fb')} />
      {head ? (
        <text x={0} y={-h / 2 + 72} fontFamily="Kalam" fontWeight={700} fontSize={30} textAnchor="middle" dominantBaseline="middle" fill={INK}>
          {head}
        </text>
      ) : null}
      {shown.slice(-5).map((m, i) => {
        const right = m.side === 'r';
        const bw = Math.min(w - 50, 30 + m.text.length * 17);
        const y = -h / 2 + 110 + i * 78;
        const x = right ? w / 2 - 24 - bw : -w / 2 + 24;
        const age = t - (m.at ?? 0);
        const sc = easeOut(age / 0.25);
        return (
          <g key={i} transform={`translate(${x + bw / 2} ${y + 28}) scale(${sc}) translate(${-(x + bw / 2)} ${-(y + 28)})`}>
            <rect x={x} y={y} width={bw} height={56} rx={22} fill={right ? accent : '#ffffff'} stroke={INK} strokeWidth={3} />
            <text x={x + bw / 2} y={y + 30} fontFamily="Kalam" fontWeight={700} fontSize={30} textAnchor="middle" dominantBaseline="middle" fill={INK}>
              {m.text}
            </text>
          </g>
        );
      })}
      {it.badge ? (
        <g>
          <circle cx={w / 2 - 6} cy={-h / 2 + 6} r={30} fill="#e53935" stroke={INK} strokeWidth={4} />
          <text x={w / 2 - 6} y={-h / 2 + 9} fontFamily="Luckiest Guy" fontSize={30} fill="#fff" textAnchor="middle" dominantBaseline="middle">
            {String(it.badge)}
          </text>
        </g>
      ) : null}
    </g>
  );
};

// ---------------- balões e texto ----------------
const Bubble: PropFC = ({it, k}) => {
  const text = str(it.text, '...');
  const size = num(it.size, 54);
  const lines = text.split('\n');
  const longest = Math.max(...lines.map((l) => l.length));
  const w = num(it.w, Math.max(160, longest * size * 0.52 + 60));
  const h = num(it.h, lines.length * size * 1.15 + 50);
  const tail = str(it.tail, 'bl');
  const tx = tail === 'br' ? w * 0.25 : tail === 'b' ? 0 : -w * 0.25;
  const tdir = tail === 'br' ? 1 : -1;
  return (
    <g>
      <RPath
        d={`M ${-w / 2 + 24} ${-h / 2} L ${w / 2 - 24} ${-h / 2} Q ${w / 2} ${-h / 2} ${w / 2} ${-h / 2 + 24} L ${w / 2} ${h / 2 - 24} Q ${w / 2} ${h / 2} ${w / 2 - 24} ${h / 2} L ${tx + 20} ${h / 2} L ${tx + tdir * 34} ${h / 2 + 46} L ${tx - 16} ${h / 2} L ${-w / 2 + 24} ${h / 2} Q ${-w / 2} ${h / 2} ${-w / 2} ${h / 2 - 24} L ${-w / 2} ${-h / 2 + 24} Q ${-w / 2} ${-h / 2} ${-w / 2 + 24} ${-h / 2} Z`}
        o={SOLID('#ffffff', {strokeWidth: 5, roughness: 0.8})}
        k={k}
      />
      <Lines text={text} size={size} y={2} fill={str(it.color, INK)} />
    </g>
  );
};

const Thought: PropFC = ({it, k}) => {
  const w = num(it.w, 380);
  const h = num(it.h, 240);
  const tx = num(it.tx, -w * 0.45);
  const ty = num(it.ty, h * 0.75);
  const bumps = 9;
  let d = '';
  for (let i = 0; i <= bumps; i++) {
    const a = (i / bumps) * Math.PI * 2;
    const x = Math.cos(a) * w * 0.46;
    const y = Math.sin(a) * h * 0.42;
    if (i === 0) d += `M ${x} ${y}`;
    else {
      const am = ((i - 0.5) / bumps) * Math.PI * 2;
      d += ` Q ${Math.cos(am) * w * 0.62} ${Math.sin(am) * h * 0.62} ${x} ${y}`;
    }
  }
  return (
    <g>
      <RCircle cx={tx * 0.55} cy={ty * 0.6} d={34} o={SOLID('#fff', {strokeWidth: 4})} k={k + 1} />
      <RCircle cx={tx * 0.85} cy={ty * 0.9} d={20} o={SOLID('#fff', {strokeWidth: 4})} k={k + 2} />
      <RPath d={d + ' Z'} o={SOLID(str(it.fill, '#ffffff'), {strokeWidth: 5, roughness: 0.8})} k={k} />
      {it.text ? <Lines text={str(it.text, '')} size={num(it.size, 46)} /> : null}
    </g>
  );
};

const TextItem: PropFC = ({it, k, lt, dark}) => {
  const text = str(it.text, '');
  const size = num(it.size, 80);
  const font = str(it.font, 'hand') === 'title' ? 'Luckiest Guy' : 'Kalam';
  const marker = it.marker as string | undefined;
  const lines = text.split('\n');
  const longest = Math.max(...lines.map((l) => l.length));
  const w = longest * size * (font === 'Kalam' ? 0.5 : 0.58) + 40;
  const h = lines.length * size * 1.12 + 10;
  const type = Boolean(it.typewriter);
  const shownText = type ? text.slice(0, Math.floor(clamp(lt / Math.max(0.3, text.length * 0.045)) * text.length)) : text;
  return (
    <g>
      {marker ? <RRect x={-w / 2} y={-h / 2 + size * 0.15} w={w} h={h * 0.9} o={HACH(marker, {stroke: 'none', hachureGap: 6, fillWeight: 5, roughness: 1.5})} k={k} /> : null}
      {it.box ? <RRect x={-w / 2 - 10} y={-h / 2 - 6} w={w + 20} h={h + 12} o={SOLID(str(it.box, '#fff'), {strokeWidth: 5})} k={k + 1} /> : null}
      {(() => {
        const onDark = dark && !it.color && !it.box && !it.marker;
        const fill = onDark ? '#ffffff' : str(it.color, INK);
        const ol = it.outline ? str(it.outline, '#fff') : onDark ? INK : undefined;
        return <Lines text={shownText} size={size} font={font} fill={fill} stroke={ol} sw={ol ? size * 0.12 : undefined} />;
      })()}
    </g>
  );
};

const BigNum: PropFC = ({it, lt, k, accent, dark}) => {
  const value = num(it.value, 0);
  const dec = num(it.decimals, 0);
  const countDur = num(it.countDur, 1.1);
  const v = it.count === false ? value : value * easeOut(lt / countDur);
  const fmt = (x: number) => {
    const s = x.toFixed(dec);
    const [a, b] = s.split('.');
    const withSep = a.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return b ? `${withSep}.${b}` : withSep;
  };
  const size = num(it.size, 230);
  const label = str(it.label, '');
  return (
    <g>
      {it.circle ? <REllipse cx={0} cy={0} w={size * 3.2} h={size * 1.6} o={{stroke: str(it.color, accent), strokeWidth: 8, roughness: 2.2}} k={k} /> : null}
      <InkText x={0} y={0} text={`${str(it.prefix, '')}${fmt(v)}${str(it.suffix, '')}`} size={size} font="Luckiest Guy" fill={str(it.color, accent)} stroke={INK} sw={size * 0.08} weight={400} />
      {label ? (() => {
        const ls = num(it.labelSize, Math.min(size * 0.3, 1500 / Math.max(8, label.length)));
        const lc = str(it.labelColor, dark ? '#ffffff' : INK);
        return <InkText x={0} y={size * 0.78} text={label} size={ls} font="Kalam" fill={lc} stroke={dark ? INK : undefined} sw={dark ? ls * 0.14 : undefined} />;
      })() : null}
    </g>
  );
};

// ---------------- natureza e céu ----------------
const Sun: PropFC = ({it, t, k}) => {
  const r = num(it.r, 90);
  return (
    <g>
      <g transform={`rotate(${t * 12})`}>
        {Array.from({length: 10}).map((_, i) => {
          const a = (i / 10) * Math.PI * 2;
          return <RLine key={i} x1={Math.cos(a) * r * 1.25} y1={Math.sin(a) * r * 1.25} x2={Math.cos(a) * r * 1.65} y2={Math.sin(a) * r * 1.65} o={{stroke: str(it.ray, '#f5a623'), strokeWidth: 7}} k={k + i} />;
        })}
      </g>
      <RCircle cx={0} cy={0} d={r * 2} o={SOLID(str(it.color, '#ffd54a'), {strokeWidth: 5})} k={k + 20} />
    </g>
  );
};

const Moon: PropFC = ({it, k}) => {
  const r = num(it.r, 70);
  return <RPath d={`M ${r * 0.2} ${-r} A ${r} ${r} 0 1 0 ${r * 0.2} ${r} A ${r * 0.8} ${r * 0.8} 0 1 1 ${r * 0.2} ${-r} Z`} o={SOLID('#f7f0c6', {strokeWidth: 5})} k={k} />;
};

const Stars: PropFC = ({it, t, k}) => {
  const w = num(it.w, 1800);
  const h = num(it.h, 500);
  const n = num(it.n, 40);
  const r = rng(91 + k);
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const x = (r() - 0.5) * w;
        const y = (r() - 0.5) * h;
        const ph = r() * 6;
        const s = 2.5 + r() * 3 + Math.sin(t * 2.5 + ph) * 1.4;
        return <path key={i} d={`M ${x} ${y - s * 2} L ${x + s * 0.5} ${y - s * 0.5} L ${x + s * 2} ${y} L ${x + s * 0.5} ${y + s * 0.5} L ${x} ${y + s * 2} L ${x - s * 0.5} ${y + s * 0.5} L ${x - s * 2} ${y} L ${x - s * 0.5} ${y - s * 0.5} Z`} fill={str(it.color, '#fff8d0')} />;
      })}
    </g>
  );
};

const Cloud: PropFC = ({it, t, k}) => {
  const w = num(it.w, 260);
  const dx = Math.sin(t * 0.4 + k) * 12;
  return (
    <g transform={`translate(${dx} 0)`}>
      <RPath d={`M ${-w / 2} 20 Q ${-w / 2} -30 ${-w / 4} -24 Q ${-w / 6} -70 ${w / 8} -50 Q ${w / 3} -76 ${w / 2.6} -20 Q ${w / 2} -18 ${w / 2} 20 Z`} o={SOLID(str(it.fill, '#ffffff'), {strokeWidth: 4.5})} k={k} />
    </g>
  );
};

const Tree: PropFC = ({it, k}) => {
  const s = num(it.size, 1);
  return (
    <g transform={`scale(${s})`}>
      <RRect x={-16} y={-150} w={32} h={150} o={SOLID('#8d6e63')} k={k} />
      <RCircle cx={0} cy={-210} d={170} o={HACH(str(it.color, '#66bb6a'), {strokeWidth: 5})} k={k + 1} />
      <RCircle cx={-60} cy={-160} d={110} o={HACH(str(it.color, '#66bb6a'), {strokeWidth: 5})} k={k + 2} />
      <RCircle cx={60} cy={-165} d={110} o={HACH(str(it.color, '#66bb6a'), {strokeWidth: 5})} k={k + 3} />
    </g>
  );
};

const House: PropFC = ({it, t, k, accent}) => {
  const lit = it.lit ? 1 : 0;
  return (
    <g>
      <RRect x={-130} y={-200} w={260} h={200} o={SOLID(str(it.color, '#fbe9d0'))} k={k} />
      <RPoly pts={[[-160, -196], [0, -330], [160, -196]]} o={SOLID(str(it.roof, '#d9534f'))} k={k + 1} />
      <RRect x={-40} y={-110} w={70} h={110} o={SOLID('#8d6e63')} k={k + 2} />
      <RRect x={60} y={-150} w={50} h={50} o={SOLID(lit ? '#ffe57f' : '#a8d8f0')} k={k + 3} />
      {lit && <rect x={50} y={-160} width={70} height={70} fill="#fff59d" opacity={0.25 + Math.sin(t * 2) * 0.05} />}
      <circle cx={20} cy={-56} r={5} fill={accent} />
    </g>
  );
};

const Hill: PropFC = ({it, k}) => {
  const w = num(it.w, 900);
  const h = num(it.h, 160);
  return <RPath d={`M ${-w / 2} 0 Q 0 ${-h * 2} ${w / 2} 0 Z`} o={HACH(str(it.color, '#9ccc65'), {strokeWidth: 5})} k={k} />;
};

const Sea: PropFC = ({it, t, k}) => {
  const w = num(it.w, 2400);
  const pts: [number, number][] = [];
  for (let x = -w / 2; x <= w / 2; x += 60) pts.push([x, Math.sin(x / 90 + t * 2) * 10]);
  const d = `M ${-w / 2} 600 L ${pts.map((p) => p.join(' ')).join(' L ')} L ${w / 2} 600 Z`;
  return (
    <g>
      <path d={d} fill={str(it.color, '#64b5f6')} opacity={0.9} />
      <RLinear pts={pts} o={{strokeWidth: 5}} k={k} />
    </g>
  );
};

const Dolphin: PropFC = ({it, t, k}) => {
  const bob = Math.sin(t * 2.2) * 16;
  const rot = Math.sin(t * 2.2 + 1) * 8;
  return (
    <g transform={`translate(0 ${bob}) rotate(${rot})`}>
      <RPath
        d="M -170 0 Q -120 -70 10 -64 Q 100 -60 150 -20 Q 172 -6 196 -2 Q 170 8 140 6 Q 90 40 0 40 Q -100 40 -160 14 L -210 -24 L -200 6 L -224 34 L -168 12 Z"
        o={SOLID(str(it.color, '#90a4ae'), {strokeWidth: 5})}
        k={k}
      />
      <RPath d="M -10 -62 Q 10 -112 40 -116 Q 30 -84 34 -60 Z" o={SOLID(str(it.color, '#90a4ae'), {strokeWidth: 5})} k={k + 1} />
      <RPath d="M 10 30 Q 20 64 -10 74 Q 0 50 -20 36 Z" o={SOLID(str(it.color, '#90a4ae'), {strokeWidth: 4})} k={k + 2} />
      <circle cx={118} cy={-26} r={6} fill={INK} />
      {it.sleepy ? <path d="M 110 -26 L 126 -26" stroke={INK} strokeWidth={4} /> : null}
      <path d="M 150 2 q 14 4 30 -2" stroke={INK} strokeWidth={3.5} fill="none" />
    </g>
  );
};

const Bird: PropFC = ({t, k}) => {
  const flap = Math.sin(t * 14) * 18;
  return (
    <g>
      <REllipse cx={0} cy={0} w={70} h={44} o={SOLID('#b0bec5', {strokeWidth: 4})} k={k} />
      <RCircle cx={34} cy={-20} d={34} o={SOLID('#b0bec5', {strokeWidth: 4})} k={k + 1} />
      <path d="M 50 -22 L 64 -16 L 50 -12 Z" fill="#f5a623" stroke={INK} strokeWidth={2.5} />
      <circle cx={38} cy={-24} r={3.5} fill={INK} />
      <RPath d={`M -6 -8 Q -20 ${-40 - flap} -42 ${-30 - flap} Q -24 -10 -6 -8 Z`} o={SOLID('#90a4ae', {strokeWidth: 4})} k={k + 2} />
    </g>
  );
};

// ---------------- cidade ----------------
const Skyline: PropFC = ({it, t, k}) => {
  const w = num(it.w, 1920);
  const n = num(it.n, 9);
  const night = Boolean(it.night);
  const r = rng(13 + num(it.seed, 3));
  const bw = w / n;
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const h = 220 + r() * 330;
    const x = -w / 2 + i * bw + 6;
    const col = night ? ['#3f4a6b', '#4a557a', '#36405e'][i % 3] : ['#cfd8dc', '#b0bec5', '#e0e0e0'][i % 3];
    out.push(<RRect key={`b${i}`} x={x} y={-h} w={bw - 12} h={h} o={SOLID(col, {strokeWidth: 4.5})} k={k + i} />);
    const cols = Math.floor((bw - 30) / 34);
    const rows = Math.floor((h - 30) / 46);
    for (let cx = 0; cx < cols; cx++)
      for (let ry = 0; ry < rows; ry++) {
        const seed = r();
        const on = night ? seed < num(it.lit, 0.45) + Math.sin(t * 0.7 + seed * 40) * 0.08 : false;
        out.push(<rect key={`w${i}-${cx}-${ry}`} x={x + 14 + cx * 34} y={-h + 18 + ry * 46} width={20} height={26} fill={on ? '#ffe57f' : night ? '#2a3350' : '#90caf9'} stroke={INK} strokeWidth={2} />);
      }
  }
  return <g>{out}</g>;
};

const Car: PropFC = ({it, t, k, accent}) => {
  const moving = Boolean(it.moving);
  const wr = moving ? t * 720 : 0;
  const col = str(it.color, accent);
  const wheel = (cx: number) => (
    <g transform={`translate(${cx} -26) rotate(${wr})`}>
      <RCircle cx={0} cy={0} d={52} o={SOLID('#333')} k={k + cx} />
      <line x1={-14} y1={0} x2={14} y2={0} stroke="#bbb" strokeWidth={4} />
    </g>
  );
  return (
    <g>
      <RPath d="M -120 -30 L -120 -78 L -70 -82 L -40 -128 L 50 -128 L 84 -82 L 120 -76 L 122 -30 Z" o={SOLID(col, {strokeWidth: 5})} k={k} />
      <RPath d="M -30 -116 L 44 -116 L 66 -84 L -54 -84 Z" o={SOLID('#bfe3ff', {strokeWidth: 4})} k={k + 1} />
      {wheel(-70)}
      {wheel(72)}
      {moving && <path d="M -150 -60 L -200 -60 M -150 -40 L -230 -40" stroke={INK} strokeWidth={4} strokeLinecap="round" opacity={0.6} />}
    </g>
  );
};

const Road: PropFC = ({it, t, k}) => {
  const w = num(it.w, 2400);
  const off = it.moving ? (t * 400) % 160 : 0;
  return (
    <g>
      <rect x={-w / 2} y={0} width={w} height={130} fill="#9e9e9e" />
      <RLine x1={-w / 2} y1={0} x2={w / 2} y2={0} o={{strokeWidth: 5}} k={k} />
      {Array.from({length: Math.ceil(w / 160) + 1}).map((_, i) => (
        <rect key={i} x={-w / 2 + i * 160 - off} y={60} width={80} height={10} fill="#fff" />
      ))}
    </g>
  );
};

// ---------------- símbolos ----------------
const Zzz: PropFC = ({it, t}) => {
  const n = 3;
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const ph = (t * 0.6 + i / n) % 1;
        return (
          <text key={i} x={ph * 70} y={-ph * 150} fontFamily="Luckiest Guy" fontSize={40 + ph * 50} fill={str(it.color, INK)} opacity={Math.sin(ph * Math.PI)} textAnchor="middle">
            Z
          </text>
        );
      })}
    </g>
  );
};

const Bulb: PropFC = ({it, t, k}) => {
  const on = it.on !== false;
  return (
    <g>
      {on && <circle cx={0} cy={-20} r={110 + Math.sin(t * 6) * 6} fill="#fff59d" opacity={0.45} />}
      <RCircle cx={0} cy={-30} d={120} o={SOLID(on ? '#ffeb3b' : '#eeeeee', {strokeWidth: 5})} k={k} />
      <RRect x={-28} y={26} w={56} h={36} o={SOLID('#9e9e9e')} k={k + 1} />
      {on &&
        [0, 1, 2, 3, 4].map((i) => {
          const a = Math.PI * (1.1 + i * 0.2);
          return <RLine key={i} x1={Math.cos(a) * 85} y1={-30 + Math.sin(a) * 85} x2={Math.cos(a) * 115} y2={-30 + Math.sin(a) * 115} o={{strokeWidth: 6}} k={k + 5 + i} />;
        })}
    </g>
  );
};

const Mark: PropFC = ({it, k, accent}) => {
  const kind = str(it.kind, '!');
  const col = str(it.color, accent);
  switch (kind) {
    case 'check':
      return <RLinear pts={[[-60, 0], [-15, 50], [70, -60]]} o={{stroke: str(it.color, '#43a047'), strokeWidth: 20, roughness: 0.8}} k={k} />;
    case 'x':
      return (
        <g>
          <RLine x1={-55} y1={-55} x2={55} y2={55} o={{stroke: str(it.color, '#e53935'), strokeWidth: 20}} k={k} />
          <RLine x1={55} y1={-55} x2={-55} y2={55} o={{stroke: str(it.color, '#e53935'), strokeWidth: 20}} k={k + 1} />
        </g>
      );
    case 'heart':
      return <RPath d="M 0 60 C -90 0 -70 -70 0 -30 C 70 -70 90 0 0 60 Z" o={SOLID(str(it.color, '#e53935'), {strokeWidth: 5})} k={k} />;
    case 'star':
      return <RPoly pts={Array.from({length: 10}).map((_, i) => [Math.sin((i * Math.PI) / 5) * (i % 2 ? 34 : 80), -Math.cos((i * Math.PI) / 5) * (i % 2 ? 34 : 80)] as [number, number])} o={SOLID(str(it.color, '#ffd54a'), {strokeWidth: 5})} k={k} />;
    case 'plus':
      return <InkText x={0} y={0} text="+" size={160} font="Luckiest Guy" fill={col} stroke={INK} sw={10} />;
    default:
      return <InkText x={0} y={0} text={kind} size={num(it.size, 170)} font="Luckiest Guy" fill={col} stroke={INK} sw={12} weight={400} />;
  }
};

const Arrow: PropFC = ({it, lt, k}) => {
  const x2 = num(it.x2, 200);
  const y2 = num(it.y2, 0);
  const bend = num(it.bend, 0.25);
  const p = easeOut(lt / 0.4);
  const ex = x2 * p;
  const ey = y2 * p;
  const mx = ex / 2 - ey * bend;
  const my = ey / 2 + ex * bend;
  const ang = Math.atan2(ey - my, ex - mx);
  const hl = 34;
  const col = str(it.color, INK);
  return (
    <g>
      <RCurve pts={[[0, 0], [mx, my], [ex, ey]]} o={{stroke: col, strokeWidth: 7}} k={k} />
      {p > 0.3 && <RLinear pts={[[ex - Math.cos(ang - 0.5) * hl, ey - Math.sin(ang - 0.5) * hl], [ex, ey], [ex - Math.cos(ang + 0.5) * hl, ey - Math.sin(ang + 0.5) * hl]]} o={{stroke: col, strokeWidth: 7}} k={k + 1} />}
    </g>
  );
};

const Calendar: PropFC = ({it, lt, k, accent}) => {
  const pages = num(it.pages, 0);
  const day = num(it.day, 1) + (pages ? Math.floor(clamp(lt / num(it.flipDur, 2)) * pages) : 0);
  const top = str(it.top, 'DAY');
  return (
    <g>
      <RRect x={-120} y={-130} w={240} h={260} o={SOLID('#ffffff', {strokeWidth: 6})} k={k} />
      <RRect x={-120} y={-130} w={240} h={70} o={SOLID(str(it.color, accent), {strokeWidth: 6})} k={k + 1} />
      <InkText x={0} y={-94} text={top} size={44} font="Luckiest Guy" fill="#fff" stroke={INK} sw={5} weight={400} />
      <InkText x={0} y={28} text={str(it.text, String(day))} size={num(it.size, 120)} font="Luckiest Guy" fill={INK} weight={400} />
      <RLine x1={-60} y1={-140} x2={-60} y2={-112} o={{strokeWidth: 8}} k={k + 2} />
      <RLine x1={60} y1={-140} x2={60} y2={-112} o={{strokeWidth: 8}} k={k + 3} />
    </g>
  );
};

const Brain: PropFC = ({it, lt, t, k}) => {
  const clean = Boolean(it.clean);
  const r = rng(5 + k);
  const parts = Array.from({length: 16}).map(() => ({x: (r() - 0.5) * 260, y: (r() - 0.5) * 150, sp: 0.6 + r() * 0.8, ang: r() * Math.PI * 2}));
  return (
    <g>
      <RPath
        d="M -150 20 C -190 -40 -150 -120 -80 -120 C -60 -160 20 -160 40 -120 C 110 -150 180 -90 160 -20 C 200 30 150 100 90 90 C 60 130 -20 130 -40 100 C -110 120 -170 80 -150 20 Z"
        o={SOLID(str(it.color, '#f8bbd0'), {strokeWidth: 6})}
        k={k}
      />
      <RCurve pts={[[-100, -60], [-60, -30], [-90, 10], [-50, 40]]} o={{strokeWidth: 4.5}} k={k + 1} />
      <RCurve pts={[[0, -120], [10, -60], [-10, 0], [10, 90]]} o={{strokeWidth: 4.5}} k={k + 2} />
      <RCurve pts={[[60, -80], [100, -40], [70, 0], [110, 40]]} o={{strokeWidth: 4.5}} k={k + 3} />
      {parts.map((p, i) => {
        const c0 = num(it.cleanAt, -1e9);
        const lc = c0 > -1e8 ? t - c0 : lt;
        const prog = clean && lc > 0 ? clamp((lc * p.sp - i * 0.08) / 1.5) : 0;
        const dist = prog * 420;
        const x = p.x + Math.cos(p.ang) * dist;
        const y = p.y + Math.sin(p.ang) * dist + Math.sin(t * 3 + i) * 3;
        const op = clean ? 1 - prog : 1;
        return <circle key={i} cx={x} cy={y} r={9} fill="#8d6e63" stroke={INK} strokeWidth={2.5} opacity={op} />;
      })}
    </g>
  );
};

const Globe: PropFC = ({it, t, k}) => {
  const r = num(it.r, 160);
  const off = ((t * num(it.speed, 30)) % 360) / 360;
  const blobs = [
    {x: -0.3, y: -0.3, w: 0.5, h: 0.4},
    {x: 0.25, y: 0.1, w: 0.35, h: 0.55},
    {x: -0.1, y: 0.45, w: 0.3, h: 0.2},
    {x: 0.65, y: -0.35, w: 0.4, h: 0.3},
  ];
  const id = `gclip${k}`;
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <circle cx={0} cy={0} r={r} />
        </clipPath>
      </defs>
      <circle cx={0} cy={0} r={r} fill={str(it.sea, '#64b5f6')} />
      <g clipPath={`url(#${id})`}>
        {[-2, 0, 2].map((shift) =>
          blobs.map((b, i) => {
            let x = ((b.x + off * 2 + shift) % 2) - 1;
            x = x < -1 ? x + 2 : x;
            return <ellipse key={`${shift}-${i}`} cx={x * r * 1.5} cy={b.y * r} rx={b.w * r} ry={b.h * r} fill={str(it.land, '#81c784')} stroke={INK} strokeWidth={3} />;
          }),
        )}
      </g>
      {it.craters
        ? [-0.75, -0.42, -0.1, 0.22, 0.5, 0.8].map((cx, i) => {
            let x = ((cx + off * 2 + 1) % 2) - 1;
            x = x < -1 ? x + 2 : x;
            const cy = (i % 2 ? 0.12 : -0.1) * r;
            return <circle key={`c${i}`} cx={x * r * 0.95} cy={cy} r={r * 0.06} fill="#8d6e63" stroke={INK} strokeWidth={3} clipPath={`url(#${id})`} />;
          })
        : null}
      {it.equator ? <line x1={-r} y1={0} x2={r} y2={0} stroke="#e53935" strokeWidth={5} strokeDasharray="16 12" /> : null}
      {typeof it.phase === 'number' && it.phase > 0 ? (
        <g clipPath={`url(#${id})`}>
          <circle cx={r * 2 * (1 - (it.phase as number))} cy={0} r={r * 1.02} fill="#0b1a33" opacity={0.6} />
        </g>
      ) : null}
      {it.ringShadow || it.shadowAt !== undefined ? (
        <g clipPath={`url(#${id})`}>
          <rect x={-r} y={r * 0.18} width={r * 2} height={r * 0.32} fill="#1f1d1a" opacity={0.36 * (it.shadowAt === undefined ? 1 : clamp((t - num(it.shadowAt, 0)) / 1.2))} />
        </g>
      ) : null}
      <RCircle cx={0} cy={0} d={r * 2} o={{strokeWidth: 6}} k={k} />
    </g>
  );
};

// anéis à volta de um globo: metade de trás atrás do planeta, metade da frente por cima
const ringHalf = (ri: number, ro: number, f: number, front: boolean) =>
  front
    ? `M ${-ro} 0 A ${ro} ${ro * f} 0 0 0 ${ro} 0 L ${ri} 0 A ${ri} ${ri * f} 0 0 1 ${-ri} 0 Z`
    : `M ${-ro} 0 A ${ro} ${ro * f} 0 0 1 ${ro} 0 L ${ri} 0 A ${ri} ${ri * f} 0 0 0 ${-ri} 0 Z`;
const RingBand: React.FC<{r: number; g: number; f: number; front: boolean; col: string}> = ({r, g, f, front, col}) => {
  const ri = r * (1.18 + 0.2 * (1 - g));
  const ro = r * (1.18 + 0.58 * g);
  const rm = (ri + ro) / 2;
  const mid = front ? `M ${-rm} 0 A ${rm} ${rm * f} 0 0 0 ${rm} 0` : `M ${-rm} 0 A ${rm} ${rm * f} 0 0 1 ${rm} 0`;
  return (
    <g opacity={0.25 + 0.75 * g}>
      <path d={ringHalf(ri, ro, f, front)} fill={col} stroke={INK} strokeWidth={4} opacity={front ? 0.92 : 1} />
      <path d={mid} fill="none" stroke="#b9a37a" strokeWidth={Math.max(2, (ro - ri) * 0.12)} />
    </g>
  );
};
const RingedGlobe: PropFC = (props) => {
  const {it, t} = props;
  const r = num(it.r, 160);
  const ra = num(it.ringAt, -1e9);
  const g = ra > -1e8 ? clamp((t - ra) / num(it.ringDur, 1.4)) : 1;
  const eg = 1 - Math.pow(1 - g, 3);
  const f = num(it.flat, 0.26);
  const col = str(it.ringColor, '#efe3c4');
  const tilt = num(it.tilt, -12);
  return (
    <g>
      {it.zone ? <circle cx={0} cy={0} r={r * 1.95} fill="#e53935" fillOpacity={0.08} stroke="#e53935" strokeWidth={6} strokeDasharray="22 16" /> : null}
      {g > 0 ? (
        <g transform={`rotate(${tilt})`}>
          <RingBand r={r} g={eg} f={f} front={false} col={col} />
        </g>
      ) : null}
      <Globe {...props} />
      {g > 0 ? (
        <g transform={`rotate(${tilt})`}>
          <RingBand r={r} g={eg} f={f} front col={col} />
        </g>
      ) : null}
    </g>
  );
};

// o anel visto do chão: arco largo no céu (latitudes médias) ou linha fina (equador)
const SkyRing: PropFC = ({it, lt}) => {
  const w = num(it.w, 1500);
  const h = num(it.h, 620);
  const th = num(it.thick, 90);
  const dr = num(it.draw, 0);
  const p = dr > 0 ? clamp(lt / dr) : 1;
  const ep = 1 - Math.pow(1 - p, 3);
  const glow = it.glow !== false;
  if (str(it.view, 'arc') === 'line') {
    const len = h * ep;
    return (
      <g>
        {glow ? <line x1={0} y1={0} x2={0} y2={-len} stroke="#fff6d6" strokeWidth={26} opacity={0.35} strokeLinecap="round" /> : null}
        <line x1={0} y1={0} x2={0} y2={-len} stroke="#fff6d6" strokeWidth={9} strokeLinecap="round" />
        <line x1={0} y1={0} x2={0} y2={-len} stroke={INK} strokeWidth={2} opacity={0.5} />
      </g>
    );
  }
  const bands = [
    {d: 0, c: str(it.color, '#f3e7c6')},
    {d: th * 0.34, c: '#e2cfa0'},
    {d: th * 0.62, c: '#f7eed6'},
  ];
  const a1 = Math.PI * ep;
  const arcPts = (rx: number, ry: number) => {
    const pts: string[] = [];
    const n = 48;
    for (let i = 0; i <= n; i++) {
      const a = Math.PI - (a1 * i) / n;
      pts.push(`${(Math.cos(a) * rx).toFixed(1)} ${(-Math.sin(a) * ry).toFixed(1)}`);
    }
    return pts;
  };
  const band = (rx: number, ry: number, rx2: number, ry2: number) => {
    const o = arcPts(rx, ry);
    const i = arcPts(rx2, ry2).reverse();
    return `M ${o.join(' L ')} L ${i.join(' L ')} Z`;
  };
  const rx = w / 2;
  return (
    <g>
      {glow ? <path d={band(rx + 22, h + 22, rx - th - 22, h - th - 22)} fill="#fff6d6" opacity={0.22} /> : null}
      {bands.map((b, i) => (
        <path key={i} d={band(rx - b.d, h - b.d, rx - (bands[i + 1]?.d ?? th), h - (bands[i + 1]?.d ?? th))} fill={b.c} opacity={0.95} />
      ))}
      <path d={`M ${arcPts(rx, h).join(' L ')}`} fill="none" stroke={INK} strokeWidth={4} />
      <path d={`M ${arcPts(rx - th, h - th).join(' L ')}`} fill="none" stroke={INK} strokeWidth={3} opacity={0.7} />
    </g>
  );
};

// estrelas cadentes em repetição
const Meteors: PropFC = ({it, t, k}) => {
  const w = num(it.w, 1600);
  const h = num(it.h, 500);
  const n = num(it.n, 6);
  const per = num(it.every, 1.6);
  const r = rng(53 + k);
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const ph = r() * per;
        const x0 = (r() - 0.3) * w;
        const y0 = (r() - 0.5) * h;
        const cyc = (t + ph) / per;
        const lc = cyc - Math.floor(cyc);
        if (lc > 0.45) return null;
        const q = lc / 0.45;
        const len = 160 * Math.sin(q * Math.PI);
        const x = x0 - q * 300;
        const y = y0 + q * 200;
        const ang = Math.atan2(200, -300);
        return (
          <g key={i} opacity={Math.sin(q * Math.PI)}>
            <line x1={x} y1={y} x2={x - Math.cos(ang) * len} y2={y - Math.sin(ang) * len} stroke="#fff6d6" strokeWidth={5} strokeLinecap="round" />
            <circle cx={x} cy={y} r={6} fill="#ffffff" />
          </g>
        );
      })}
    </g>
  );
};

const Chart: PropFC = ({it, lt, k, accent}) => {
  const bars = (it.bars as number[]) ?? [3, 5, 8];
  const labels = (it.labels as string[]) ?? [];
  const w = num(it.w, 520);
  const h = num(it.h, 320);
  const max = Math.max(...bars);
  const bw = w / bars.length;
  const cols = (it.colors as string[]) ?? [accent];
  return (
    <g>
      <RLine x1={-w / 2} y1={0} x2={w / 2 + 20} y2={0} o={{strokeWidth: 6}} k={k} />
      <RLine x1={-w / 2} y1={0} x2={-w / 2} y2={-h - 20} o={{strokeWidth: 6}} k={k + 1} />
      {bars.map((b, i) => {
        const g = easeOut((lt - i * 0.25) / 0.6);
        const bh = (b / max) * h * g;
        return (
          <g key={i}>
            <RRect x={-w / 2 + i * bw + bw * 0.18} y={-bh} w={bw * 0.64} h={Math.max(1, bh)} o={HACH(cols[i % cols.length], {strokeWidth: 4.5})} k={k + 2 + i} />
            {labels[i] ? <InkText x={-w / 2 + i * bw + bw / 2} y={36} text={labels[i]} size={34} /> : null}
          </g>
        );
      })}
    </g>
  );
};

const Money: PropFC = ({it, k}) => {
  const n = num(it.n, 5);
  return (
    <g>
      {Array.from({length: n}).map((_, i) => (
        <g key={i}>
          <RRect x={-90 + (i % 2) * 8} y={-(i + 1) * 26} w={180} h={26} o={SOLID('#8fd18a', {strokeWidth: 4})} k={k + i} />
          <circle cx={(i % 2) * 8} cy={-(i + 1) * 26 + 13} r={8} fill="#5fa85a" />
        </g>
      ))}
    </g>
  );
};

const Burst: PropFC = ({it, t, k, accent}) => {
  const r = num(it.r, 200);
  const n = 14;
  const pulse = 1 + Math.sin(t * 10) * 0.04;
  return (
    <g transform={`scale(${pulse})`}>
      {Array.from({length: n}).map((_, i) => {
        const a = (i / n) * Math.PI * 2;
        return <RLine key={i} x1={Math.cos(a) * r * 0.75} y1={Math.sin(a) * r * 0.75} x2={Math.cos(a) * r} y2={Math.sin(a) * r} o={{stroke: str(it.color, accent), strokeWidth: 9}} k={k + i} />;
      })}
    </g>
  );
};

const Board: PropFC = ({it, lt, k}) => {
  const w = num(it.w, 620);
  const h = num(it.h, 400);
  const lines = (it.lines as string[]) ?? [];
  const dark = it.dark !== false;
  return (
    <g>
      <RRect x={-w / 2 - 14} y={-h / 2 - 14} w={w + 28} h={h + 28} o={SOLID('#a1887f', {strokeWidth: 5})} k={k} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={dark ? '#2e4a3e' : '#ffffff'} />
      {lines.map((l, i) => (
        <g key={i} opacity={clamp((lt - i * 0.5) / 0.3)}>
          <InkText x={-w / 2 + 40} y={-h / 2 + 60 + i * num(it.lh, 72)} text={l} size={num(it.size, 50)} anchor="start" fill={dark ? '#f5f5f5' : INK} />
        </g>
      ))}
    </g>
  );
};

const Checklist: PropFC = ({it, lt, k}) => {
  const items = (it.items as string[]) ?? [];
  const step = num(it.step, 0.6);
  const w = num(it.w, 520);
  const h = items.length * 80 + 60;
  return (
    <g>
      <RRect x={-w / 2} y={-h / 2} w={w} h={h} o={SOLID('#ffffff', {strokeWidth: 5})} k={k} />
      {items.map((s, i) => {
        const on = lt > (i + 1) * step;
        const y = -h / 2 + 60 + i * 80;
        return (
          <g key={i}>
            <RRect x={-w / 2 + 30} y={y - 22} w={44} h={44} o={{strokeWidth: 4}} k={k + 1 + i} />
            {on && <RLinear pts={[[-w / 2 + 34, y], [-w / 2 + 50, y + 18], [-w / 2 + 84, y - 30]]} o={{stroke: '#43a047', strokeWidth: 9, roughness: 0.6}} k={k + 20 + i} />}
            <InkText x={-w / 2 + 100} y={y} text={s} size={44} anchor="start" />
          </g>
        );
      })}
    </g>
  );
};

const Battery: PropFC = ({it, lt, k}) => {
  const from = num(it.from, 1);
  const to = num(it.to, from);
  const lv = from + (to - from) * easeOut(lt / num(it.dur, 1.5));
  const col = lv > 0.5 ? '#66bb6a' : lv > 0.2 ? '#ffca28' : '#ef5350';
  return (
    <g>
      <RRect x={-120} y={-60} w={240} h={120} o={SOLID('#ffffff', {strokeWidth: 6})} k={k} />
      <RRect x={120} y={-24} w={22} h={48} o={SOLID(INK)} k={k + 1} />
      <rect x={-108} y={-48} width={Math.max(0, 216 * lv)} height={96} fill={col} />
      <InkText x={0} y={4} text={`${Math.round(lv * 100)}%`} size={56} font="Luckiest Guy" fill="#fff" stroke={INK} sw={6} weight={400} />
    </g>
  );
};

const Hourglass: PropFC = ({it, lt, k}) => {
  const p = clamp(lt / num(it.dur, 3));
  return (
    <g>
      <RRect x={-80} y={-140} w={160} h={16} o={SOLID('#8d6e63')} k={k} />
      <RRect x={-80} y={124} w={160} h={16} o={SOLID('#8d6e63')} k={k + 1} />
      <RPath d="M -60 -124 L 60 -124 L 8 0 L 60 124 L -60 124 L -8 0 Z" o={SOLID('#e3f2fd', {strokeWidth: 5})} k={k + 2} />
      <path d={`M ${-50 * (1 - p)} ${-110 + 100 * p} L ${50 * (1 - p)} ${-110 + 100 * p} L 0 -6 Z`} fill="#f5c26b" />
      <path d={`M -52 120 L 52 120 L ${30 * (1 - p)} ${120 - 90 * p} L ${-30 * (1 - p)} ${120 - 90 * p} Z`} fill="#f5c26b" />
    </g>
  );
};

const Wifi: PropFC = ({it, t, k}) => {
  const off = Boolean(it.off);
  const col = off ? '#9e9e9e' : str(it.color, '#42a5f5');
  return (
    <g>
      {[1, 2, 3].map((i) => (
        <RArc key={i} cx={0} cy={40} w={i * 110} h={i * 110} a0={Math.PI * 1.25} a1={Math.PI * 1.75} o={{stroke: col, strokeWidth: 14, roughness: 0.8}} k={k + i} />
      ))}
      <circle cx={0} cy={32} r={14} fill={col} stroke={INK} strokeWidth={3} />
      {off && (
        <g opacity={0.6 + Math.sin(t * 6) * 0.4}>
          <RLine x1={-110} y1={-120} x2={110} y2={70} o={{stroke: '#e53935', strokeWidth: 16}} k={k + 9} />
        </g>
      )}
    </g>
  );
};

const Server: PropFC = ({it, t, k}) => {
  const n = num(it.n, 4);
  return (
    <g>
      {Array.from({length: n}).map((_, i) => (
        <g key={i}>
          <RRect x={-90} y={-(i + 1) * 64} w={180} h={56} o={SOLID('#546e7a', {strokeWidth: 4})} k={k + i} />
          {[0, 1, 2].map((j) => (
            <circle key={j} cx={40 + j * 18} cy={-(i + 1) * 64 + 28} r={5} fill={it.off ? '#555' : (Math.sin(t * 8 + i * 3 + j * 1.7) > 0 ? '#69f0ae' : '#1b5e20')} />
          ))}
          <rect x={-70} y={-(i + 1) * 64 + 22} width={70} height={12} fill="#37474f" />
        </g>
      ))}
    </g>
  );
};

const Tv: PropFC = ({it, t, k}) => (
  <g>
    <RRect x={-180} y={-130} w={360} h={230} o={SOLID('#333', {strokeWidth: 6})} k={k} />
    <rect x={-160} y={-112} width={320} height={194} fill={it.static ? `hsl(0,0%,${55 + Math.sin(t * 40) * 20}%)` : str(it.screen, '#9ad0ff')} />
    {it.text ? <InkText x={0} y={-15} text={str(it.text, '')} size={44} font="Luckiest Guy" weight={400} fill="#fff" stroke={INK} sw={6} /> : null}
    <RLine x1={-60} y1={100} x2={-90} y2={150} o={{strokeWidth: 6}} k={k + 1} />
    <RLine x1={60} y1={100} x2={90} y2={150} o={{strokeWidth: 6}} k={k + 2} />
  </g>
);

const PodMic: PropFC = ({k}) => (
  <g>
    <RLine x1={0} y1={0} x2={0} y2={-120} o={{strokeWidth: 6}} k={k} />
    <REllipse cx={0} cy={-2} w={90} h={18} o={SOLID('#555')} k={k + 1} />
    <RRect x={-24} y={-200} w={48} h={90} o={SOLID('#424242', {strokeWidth: 4.5})} k={k + 2} />
    <RCircle cx={0} cy={-200} d={48} o={SOLID('#9e9e9e', {strokeWidth: 4.5})} k={k + 3} />
  </g>
);

const Door: PropFC = ({it, k}) => (
  <g>
    <RRect x={-90} y={-300} w={180} h={300} o={SOLID(it.open ? '#4e342e' : str(it.color, '#a1887f'), {strokeWidth: 6})} k={k} />
    {!it.open && <circle cx={56} cy={-150} r={9} fill="#f6c945" stroke={INK} strokeWidth={3} />}
  </g>
);

const Trophy: PropFC = ({k}) => (
  <g>
    <RPath d="M -70 -170 L 70 -170 Q 70 -70 0 -60 Q -70 -70 -70 -170 Z" o={SOLID('#f6c945', {strokeWidth: 5})} k={k} />
    <RPath d="M -70 -150 Q -120 -150 -100 -110 Q -90 -90 -60 -95" o={{strokeWidth: 6}} k={k + 1} />
    <RPath d="M 70 -150 Q 120 -150 100 -110 Q 90 -90 60 -95" o={{strokeWidth: 6}} k={k + 2} />
    <RRect x={-14} y={-62} w={28} h={40} o={SOLID('#f6c945')} k={k + 3} />
    <RRect x={-60} y={-24} w={120} h={24} o={SOLID('#8d6e63')} k={k + 4} />
  </g>
);

const Sign: PropFC = ({it, k}) => (
  <g>
    <RLine x1={0} y1={0} x2={0} y2={-260} o={{strokeWidth: 9}} k={k} />
    <RRect x={-170} y={-330} w={340} h={110} o={SOLID(str(it.color, '#ffe0b2'), {strokeWidth: 6})} k={k + 1} />
    <InkText x={0} y={-274} text={str(it.text, '')} size={num(it.size, 54)} font="Luckiest Guy" weight={400} />
  </g>
);

const Confetti: PropFC = ({it, lt, k}) => {
  const n = num(it.n, 60);
  const w = num(it.w, 1600);
  const r = rng(31 + k);
  const cols = Array.isArray(it.colors) ? (it.colors as string[]) : ['#e53935', '#fdd835', '#43a047', '#1e88e5', '#8e24aa', '#fb8c00'];
  if (it.rise) {
    return (
      <g>
        {Array.from({length: n}).map((_, i) => {
          const x0 = (r() - 0.5) * w;
          const sp = 60 + r() * 90;
          const ph = r() * 6;
          const y = 500 - ((lt * sp + r() * 900) % 1000);
          const x = x0 + Math.sin(lt * 1.5 + ph) * 20;
          return <circle key={i} cx={x} cy={y} r={6 + (i % 3) * 2} fill={cols[i % cols.length]} stroke={INK} strokeWidth={2} opacity={0.9} />;
        })}
      </g>
    );
  }
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const x0 = (r() - 0.5) * w;
        const sp = 260 + r() * 260;
        const ph = r() * 6;
        const y = -600 + ((lt * sp + r() * 700) % 1300);
        const x = x0 + Math.sin(lt * 3 + ph) * 30;
        return <rect key={i} x={x} y={y} width={14} height={22} fill={cols[i % cols.length]} transform={`rotate(${lt * 200 + ph * 60} ${x + 7} ${y + 11})`} />;
      })}
    </g>
  );
};

const Rain: PropFC = ({it, lt, k}) => {
  const n = num(it.n, 70);
  const w = num(it.w, 1920);
  const r = rng(17 + k);
  const col = str(it.color, '#5c8fd6');
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const x = (r() - 0.5) * w;
        const off = r() * 1200;
        const y = -600 + ((lt * 900 + off) % 1200);
        return <line key={i} x1={x} y1={y} x2={x - 8} y2={y + 34} stroke={col} strokeWidth={4} strokeLinecap="round" />;
      })}
    </g>
  );
};

const Plane: PropFC = ({k}) => (
  <g>
    <RPath d="M -150 0 Q -150 -26 -110 -26 L 120 -20 Q 160 -10 120 14 L -110 20 Q -150 20 -150 0 Z" o={SOLID('#eceff1', {strokeWidth: 5})} k={k} />
    <RPath d="M -20 -10 L 40 -90 L 70 -90 L 40 -10 Z" o={SOLID('#cfd8dc', {strokeWidth: 4.5})} k={k + 1} />
    <RPath d="M -120 -20 L -140 -70 L -110 -70 L -90 -22 Z" o={SOLID('#cfd8dc', {strokeWidth: 4.5})} k={k + 2} />
    {[0, 1, 2, 3, 4].map((i) => (
      <circle key={i} cx={-60 + i * 34} cy={-4} r={6} fill="#90caf9" stroke={INK} strokeWidth={2} />
    ))}
  </g>
);

const Rocket: PropFC = ({it, t, k}) => (
  <g>
    {it.fire !== false && <RPath d={`M -26 90 Q 0 ${170 + Math.sin(t * 30) * 20} 26 90 Z`} o={SOLID('#ff9800', {strokeWidth: 4})} k={k + 5} />}
    <RPath d="M 0 -150 Q 60 -80 46 90 L -46 90 Q -60 -80 0 -150 Z" o={SOLID('#eceff1', {strokeWidth: 5})} k={k} />
    <RCircle cx={0} cy={-40} d={50} o={SOLID('#90caf9', {strokeWidth: 4.5})} k={k + 1} />
    <RPath d="M -46 40 L -86 110 L -46 90 Z" o={SOLID('#e53935', {strokeWidth: 4.5})} k={k + 2} />
    <RPath d="M 46 40 L 86 110 L 46 90 Z" o={SOLID('#e53935', {strokeWidth: 4.5})} k={k + 3} />
  </g>
);

const Fire: PropFC = ({t, k}) => {
  const f = Math.sin(t * 14) * 8;
  return (
    <g>
      <RLine x1={-70} y1={0} x2={70} y2={-24} o={{stroke: '#6d4c41', strokeWidth: 16}} k={k} />
      <RLine x1={-70} y1={-24} x2={70} y2={0} o={{stroke: '#6d4c41', strokeWidth: 16}} k={k + 1} />
      <RPath d={`M -50 -20 Q -60 -90 -10 ${-150 + f} Q 0 -100 20 -110 Q 60 -80 50 -20 Z`} o={SOLID('#ff7043', {strokeWidth: 4})} k={k + 2} />
      <RPath d={`M -24 -20 Q -30 -70 0 ${-100 - f} Q 30 -70 24 -20 Z`} o={SOLID('#ffd54f', {strokeWidth: 3})} k={k + 3} />
    </g>
  );
};

const Ticket: PropFC = ({it, k, accent}) => (
  <g>
    <RRect x={-190} y={-100} w={380} h={200} o={SOLID(str(it.color, '#fff3c4'), {strokeWidth: 6})} k={k} />
    <InkText x={0} y={-52} text={str(it.title, 'LOTTERY')} size={48} font="Luckiest Guy" fill={accent} stroke={INK} sw={5} weight={400} />
    <InkText x={0} y={30} text={str(it.text, '7  14  21  33  42')} size={46} font="Kalam" />
  </g>
);

const Fridge: PropFC = ({k}) => (
  <g>
    <RRect x={-90} y={-360} w={180} h={360} o={SOLID('#eceff1', {strokeWidth: 6})} k={k} />
    <RLine x1={-90} y1={-240} x2={90} y2={-240} k={k + 1} />
    <RLine x1={60} y1={-320} x2={60} y2={-270} o={{strokeWidth: 8}} k={k + 2} />
    <RLine x1={60} y1={-210} x2={60} y2={-130} o={{strokeWidth: 8}} k={k + 3} />
  </g>
);

const Box: PropFC = ({it, k, accent}) => {
  const w = num(it.w, 200);
  const h = num(it.h, 160);
  return (
    <g>
      <RRect x={-w / 2} y={-h} w={w} h={h} o={HACH(str(it.color, '#d7a86e'), {strokeWidth: 5})} k={k} />
      {it.text ? <InkText x={0} y={-h / 2} text={str(it.text, '')} size={num(it.size, 40)} font="Luckiest Guy" weight={400} fill={str(it.textColor, accent)} stroke={INK} sw={4} /> : null}
    </g>
  );
};

const Earthquake: PropFC = () => null;

const BlackHole: PropFC = ({it, t, k}) => {
  const r = num(it.r, 110);
  const R = r * 2.3;
  const ry = r * 0.42;
  const id = `bhg${k}`;
  const flow = -t * 160;
  const back = `M ${-R} 0 A ${R} ${ry} 0 0 1 ${R} 0`;
  const front = `M ${R} 0 A ${R} ${ry} 0 0 1 ${-R} 0`;
  const disk = (d: string, kk: number) => (
    <g>
      <path d={d} stroke="#e65100" strokeWidth={r * 0.36} fill="none" strokeLinecap="round" />
      <path d={d} stroke="#ff9800" strokeWidth={r * 0.24} fill="none" strokeLinecap="round" />
      <path d={d} stroke="#ffe082" strokeWidth={r * 0.07} fill="none" strokeDasharray={`${r * 0.6} ${r * 0.35}`} strokeDashoffset={flow} />
      <RPath d={d} o={{strokeWidth: 4, roughness: 0.6}} k={kk} />
    </g>
  );
  return (
    <g>
      <defs>
        <radialGradient id={id}>
          <stop offset="0%" stopColor="#ffb74d" stopOpacity={0.55} />
          <stop offset="100%" stopColor="#ffb74d" stopOpacity={0} />
        </radialGradient>
      </defs>
      {it.glow !== false && <ellipse cx={0} cy={0} rx={R * 1.35} ry={r * 1.9} fill={`url(#${id})`} />}
      {disk(back, k)}
      <circle cx={0} cy={0} r={r * 1.1} fill="none" stroke="#ffe0b2" strokeWidth={r * 0.08} opacity={0.9} />
      <RCircle cx={0} cy={0} d={r * 2} o={SOLID('#05050a', {strokeWidth: 5})} k={k + 3} />
      {disk(front, k + 5)}
    </g>
  );
};
const Bee: PropFC = ({it, t, k}) => {
  const flap = Math.abs(Math.sin(t * 38 + k)) * 0.6 + 0.4;
  const bob = it.still ? 0 : Math.sin(t * 6 + k) * 8;
  return (
    <g transform={`translate(0 ${bob})`}>
      <g opacity={0.85}>
        <REllipse cx={-8} cy={-40} w={46} h={66 * flap} o={SOLID('#e3f2fd', {strokeWidth: 3.5})} k={k + 1} />
        <REllipse cx={16} cy={-36} w={40} h={56 * flap} o={SOLID('#e3f2fd', {strokeWidth: 3.5})} k={k + 2} />
      </g>
      <REllipse cx={0} cy={0} w={110} h={72} o={SOLID('#ffd54a', {strokeWidth: 5})} k={k} />
      {[-22, 0, 22].map((x, i) => (
        <path key={i} d={`M ${x - 7} -33 Q ${x + 4} 0 ${x - 7} 33 L ${x + 5} 33 Q ${x + 16} 0 ${x + 5} -33 Z`} fill={INK} />
      ))}
      <RCircle cx={58} cy={-6} d={44} o={SOLID(INK, {strokeWidth: 4})} k={k + 3} />
      <circle cx={66} cy={-12} r={6} fill="#ffffff" />
      <circle cx={68} cy={-12} r={3} fill={INK} />
      <path d="M 62 -26 Q 70 -48 84 -50 M 52 -26 Q 54 -48 66 -56" stroke={INK} strokeWidth={3.5} fill="none" />
      <path d="M -56 0 L -74 4 L -56 10 Z" fill={INK} />
    </g>
  );
};
const Flower: PropFC = ({it, lt, k}) => {
  const h = num(it.h, 220);
  const col = str(it.color, '#f48fb1');
  const b = it.bloom ? easeOut(clamp(lt / num(it.bloomDur, 0.8))) : 1;
  const wilt = num(it.wilt, 0);
  const n = 6;
  return (
    <g>
      <RPath d={`M 0 0 Q ${-20 + wilt * 60} ${-h * 0.5} ${wilt * 90} ${-h + wilt * 60}`} o={{stroke: '#558b2f', strokeWidth: 6}} k={k} />
      <RPath d={`M 0 ${-h * 0.35} Q -50 ${-h * 0.45} -60 ${-h * 0.3} Q -30 ${-h * 0.25} 0 ${-h * 0.35} Z`} o={SOLID('#7cb342', {strokeWidth: 3.5})} k={k + 1} />
      <g transform={`translate(${wilt * 90} ${-h + wilt * 60}) rotate(${wilt * 70}) scale(${b})`}>
        {Array.from({length: n}).map((_, i) => {
          const a = (i / n) * Math.PI * 2;
          return <RCircle key={i} cx={Math.cos(a) * 34} cy={Math.sin(a) * 34} d={46} o={SOLID(col, {strokeWidth: 3.5})} k={k + 2 + i} />;
        })}
        <RCircle cx={0} cy={0} d={40} o={SOLID('#ffca28', {strokeWidth: 4})} k={k + 10} />
      </g>
    </g>
  );
};
const Fruit: PropFC = ({it, k}) => {
  const kind = str(it.kind, 'apple');
  if (kind === 'blueberry') {
    return (
      <g>
        {[[-34, 0], [34, 0], [0, -40], [0, 10]].map(([x, y], i) => (
          <g key={i}>
            <RCircle cx={x} cy={y} d={62} o={SOLID('#5c6bc0', {strokeWidth: 4})} k={k + i} />
            <path d={`M ${x - 7} ${y - 22} l 7 6 l 7 -6`} stroke={INK} strokeWidth={3} fill="none" />
          </g>
        ))}
      </g>
    );
  }
  if (kind === 'almond') {
    return (
      <g>
        {[[-40, 0, -20], [40, 0, 20], [0, -10, 0]].map(([x, y, r], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
            <RPath d="M 0 -60 Q 36 -20 26 30 Q 0 50 -26 30 Q -36 -20 0 -60 Z" o={HACH('#a1683a', {strokeWidth: 4})} k={k + i} />
          </g>
        ))}
      </g>
    );
  }
  if (kind === 'avocado') {
    return (
      <g>
        <RPath d="M 0 -90 Q 40 -88 48 -10 Q 56 70 0 74 Q -56 70 -48 -10 Q -40 -88 0 -90 Z" o={SOLID('#9ccc65', {strokeWidth: 5})} k={k} />
        <RCircle cx={0} cy={18} d={56} o={SOLID('#8d6e63', {strokeWidth: 4})} k={k + 1} />
      </g>
    );
  }
  // maçã
  return (
    <g>
      <RPath d="M 0 -44 Q 52 -78 66 -10 Q 70 56 18 64 Q 0 56 -18 64 Q -70 56 -66 -10 Q -52 -78 0 -44 Z" o={SOLID(str(it.color, '#e53935'), {strokeWidth: 5})} k={k} />
      <RLine x1={0} y1={-44} x2={6} y2={-78} o={{strokeWidth: 5}} k={k + 1} />
      <RPath d="M 6 -66 Q 40 -88 50 -64 Q 26 -52 6 -66 Z" o={SOLID('#7cb342', {strokeWidth: 3.5})} k={k + 2} />
    </g>
  );
};
const Dino: PropFC = ({it, t, k}) => {
  const kind = str(it.kind, 'trex');
  const walk = it.walk ? Math.sin(t * 6 + k) : 0;
  const bob = it.walk ? Math.abs(Math.cos(t * 6 + k)) * -8 : 0;
  if (kind === 'long') {
    const col = str(it.color, '#90a4ae');
    const leg = (x: number, ph: number, kk: number) => {
      const sw = walk * ph * 18;
      return <RPath key={kk} d={`M ${x - 26} -160 L ${x - 26 + sw} 0 L ${x + 26 + sw} 0 L ${x + 26} -160 Z`} o={SOLID(col, {strokeWidth: 5})} k={k + kk} />;
    };
    return (
      <g transform={`translate(0 ${bob})`}>
        {leg(-140, -1, 1)}
        {leg(110, 1, 2)}
        <RPath d="M -180 -240 Q -330 -230 -440 -130 Q -320 -170 -180 -170 Z" o={SOLID(col, {strokeWidth: 5})} k={k + 3} />
        <RPath d="M 110 -270 Q 220 -320 250 -500 L 300 -500 Q 290 -280 170 -190 Z" o={SOLID(col, {strokeWidth: 5})} k={k + 4} />
        <REllipse cx={300} cy={-505} w={96} h={52} o={SOLID(col, {strokeWidth: 5})} k={k + 5} />
        <circle cx={316} cy={-512} r={6} fill={INK} />
        <path d="M 320 -492 Q 334 -488 344 -496" stroke={INK} strokeWidth={3.5} fill="none" />
        <REllipse cx={0} cy={-215} w={460} h={220} o={SOLID(col, {strokeWidth: 5})} k={k + 6} />
        {leg(-60, 1, 7)}
        {leg(180, -1, 8)}
      </g>
    );
  }
  const col = str(it.color, '#81c784');
  const roar = it.roar ? 1 : 0;
  return (
    <g transform={`translate(0 ${bob})`}>
      <RPath d={`M 10 -150 Q ${30 - walk * 20} -70 ${0 - walk * 30} 0 L ${50 - walk * 30} 0 Q ${60 - walk * 20} -70 70 -140 Z`} o={SOLID(col, {strokeWidth: 5})} k={k + 1} />
      <RPath d="M -300 -190 Q -160 -240 -20 -260 Q 90 -272 120 -225 Q 130 -150 40 -120 Q -60 -100 -150 -145 Q -230 -165 -300 -190 Z" o={SOLID(col, {strokeWidth: 5})} k={k} />
      <RPath d={`M -60 -150 Q ${-40 + walk * 20} -70 ${-70 + walk * 30} 0 L ${-20 + walk * 30} 0 Q ${-10 + walk * 20} -70 0 -140 Z`} o={SOLID(col, {strokeWidth: 5})} k={k + 2} />
      <path d="M 95 -175 L 125 -152 M 110 -165 L 130 -172" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <g transform={`rotate(${roar * -8} 100 -240)`}>
        <RPath d="M 70 -235 Q 80 -335 175 -335 Q 262 -335 272 -292 Q 276 -266 240 -262 L 150 -258 Q 115 -225 90 -228 Z" o={SOLID(col, {strokeWidth: 5})} k={k + 3} />
        <path d="M 160 -259 l 8 12 l 8 -12 l 8 12 l 8 -12 l 8 12 l 8 -12 l 8 12 l 8 -12" stroke={INK} strokeWidth={2.5} fill="#ffffff" />
        <circle cx={185} cy={-305} r={7} fill={INK} />
        <path d="M 170 -322 L 200 -316" stroke={INK} strokeWidth={4} />
      </g>
      {roar ? <RPath d="M 150 -250 Q 200 -215 255 -238 L 240 -255 Z" o={SOLID(col, {strokeWidth: 4})} k={k + 4} /> : null}
    </g>
  );
};
const Planet: PropFC = ({it, k}) => {
  const r = num(it.r, 120);
  return (
    <g>
      <RCircle cx={0} cy={0} d={r * 2} o={HACH(str(it.color, '#ffb74d'), {strokeWidth: 5})} k={k} />
      {it.ring ? <REllipse cx={0} cy={0} w={r * 3.2} h={r * 0.8} o={{strokeWidth: 6}} k={k + 1} /> : null}
    </g>
  );
};

const Cable: PropFC = ({it, t, k}) => {
  const w = num(it.w, 1500);
  const pts: [number, number][] = [];
  for (let x = -w / 2; x <= w / 2; x += 100) pts.push([x, Math.sin(x / 200) * 30]);
  const pulse = ((t * 600) % (w + 200)) - w / 2 - 100;
  return (
    <g>
      <RCurve pts={pts} o={{stroke: '#37474f', strokeWidth: 14, roughness: 0.6}} k={k} />
      {!it.off && <circle cx={pulse} cy={Math.sin(pulse / 200) * 30} r={14} fill="#69f0ae" stroke={INK} strokeWidth={3} />}
    </g>
  );
};

const Frame: PropFC = ({it, k}) => {
  const w = num(it.w, 300);
  const h = num(it.h, 220);
  return (
    <g>
      <RRect x={-w / 2} y={-h / 2} w={w} h={h} o={SOLID('#ffffff', {strokeWidth: 8, stroke: '#8d6e63'})} k={k} />
      {it.text ? <Lines text={str(it.text, '')} size={num(it.size, 44)} /> : null}
    </g>
  );
};

const Shade: PropFC = ({it, lt}) => {
  const dur = num(it.fadeDur, 0.6);
  const op = num(it.opacity, 0.92) * clamp(lt / dur);
  return <rect x={-1000} y={-800} width={4000} height={2800} fill={str(it.color, '#0b0b12')} opacity={op} />;
};

const Glass: PropFC = ({k}) => (
  <g>
    <RPath d="M -40 -110 L 40 -110 L 30 0 L -30 0 Z" o={SOLID('#d6eeff', {strokeWidth: 5})} k={k} />
    <path d="M -34 -60 L 34 -60 L 31 -2 L -31 -2 Z" fill="#7fb3ff" opacity={0.6} />
  </g>
);

const Card: PropFC = ({it, k}) => (
  <g>
    <RRect x={-150} y={-95} w={300} h={190} o={SOLID(str(it.color, '#5b8def'), {strokeWidth: 6})} k={k} />
    <rect x={-120} y={-50} width={56} height={40} rx={6} fill="#f6c945" stroke={INK} strokeWidth={3} />
    <InkText x={0} y={50} text={str(it.text, '**** 4242')} size={40} font="Kalam" fill="#fff" />
  </g>
);

const Letter: PropFC = ({k}) => (
  <g>
    <RRect x={-130} y={-85} w={260} h={170} o={SOLID('#fffaf0', {strokeWidth: 6})} k={k} />
    <RLinear pts={[[-130, -85], [0, 10], [130, -85]]} o={{strokeWidth: 5}} k={k + 1} />
    <rect x={70} y={-70} width={44} height={50} fill="#e57373" stroke={INK} strokeWidth={3} />
  </g>
);

const PaperMap: PropFC = ({k}) => (
  <g>
    <RPath d="M -240 -150 L -80 -120 L 80 -150 L 240 -120 L 240 150 L 80 120 L -80 150 L -240 120 Z" o={SOLID('#fff3c4', {strokeWidth: 6})} k={k} />
    <RLine x1={-80} y1={-120} x2={-80} y2={150} o={{strokeWidth: 3}} k={k + 1} />
    <RLine x1={80} y1={-150} x2={80} y2={120} o={{strokeWidth: 3}} k={k + 2} />
    <path d="M -180 60 q 80 -120 160 -40 t 160 -60" stroke="#e53935" strokeWidth={7} fill="none" strokeDasharray="14 12" />
    <InkText x={150} y={-80} text="X" size={70} font="Luckiest Guy" fill="#e53935" weight={400} />
  </g>
);

const Atm: PropFC = ({it, k}) => (
  <g>
    <RRect x={-120} y={-380} w={240} h={380} o={SOLID('#90a4ae', {strokeWidth: 6})} k={k} />
    <rect x={-90} y={-340} width={180} height={120} fill={it.error ? '#ef9a9a' : '#9ad0ff'} stroke={INK} strokeWidth={4} />
    <InkText x={0} y={-280} text={str(it.text, 'ATM')} size={40} font="Luckiest Guy" weight={400} fill={INK} />
    <RRect x={-60} y={-190} w={120} h={14} o={SOLID(INK)} k={k + 1} />
    <RRect x={-80} y={-150} w={160} h={90} o={SOLID('#cfd8dc', {strokeWidth: 4})} k={k + 2} />
  </g>
);

const Crowd: PropFC = () => null;

const Flag: PropFC = ({it, t, k}) => {
  const base = str(it.color, '#2e6db4');
  const cross = str(it.cross, '#f6c945');
  const wave = Math.sin(t * 4) * 6;
  return (
    <g>
      <RLine x1={-140} y1={-140} x2={-140} y2={260} o={{strokeWidth: 8}} k={k} />
      <RPath d={`M -140 -140 Q -40 ${-150 + wave} 100 -140 L 100 40 Q -40 ${50 - wave} -140 40 Z`} o={SOLID(base, {strokeWidth: 5})} k={k + 1} />
      <rect x={-85} y={-140} width={34} height={180} fill={cross} />
      <rect x={-140} y={-67} width={240} height={34} fill={cross} />
    </g>
  );
};

const Castle: PropFC = ({k}) => (
  <g>
    <RRect x={-220} y={-260} w={440} h={260} o={SOLID('#e0d4c0', {strokeWidth: 5})} k={k} />
    {[-220, -110, 0, 110].map((x, i) => (
      <RRect key={i} x={x} y={-300} w={56} h={40} o={SOLID('#e0d4c0', {strokeWidth: 4.5})} k={k + 1 + i} />
    ))}
    <RRect x={-300} y={-420} w={110} h={420} o={SOLID('#d6c6ac', {strokeWidth: 5})} k={k + 6} />
    <RRect x={190} y={-420} w={110} h={420} o={SOLID('#d6c6ac', {strokeWidth: 5})} k={k + 7} />
    <RPoly pts={[[-310, -420], [-245, -520], [-180, -420]]} o={SOLID('#e57373', {strokeWidth: 5})} k={k + 8} />
    <RPoly pts={[[180, -420], [245, -520], [310, -420]]} o={SOLID('#e57373', {strokeWidth: 5})} k={k + 9} />
    <RPath d="M -60 0 L -60 -110 Q 0 -170 60 -110 L 60 0 Z" o={SOLID('#8d6e63', {strokeWidth: 5})} k={k + 10} />
  </g>
);

const StormCloud: PropFC = ({it, t, k}) => {
  const dx = Math.sin(t * 1.2) * 10;
  return (
    <g transform={`translate(${dx} 0)`}>
      <RPath d="M -170 30 Q -180 -40 -110 -40 Q -90 -110 -10 -90 Q 50 -140 110 -70 Q 190 -60 170 30 Z" o={SOLID(str(it.fill, '#90a4ae'), {strokeWidth: 5})} k={k} />
      {it.text ? <InkText x={0} y={-20} text={str(it.text, '')} size={64} font="Luckiest Guy" fill={str(it.textColor, '#ffd54a')} stroke={INK} sw={6} weight={400} /> : null}
      {it.rain !== false && [-90, -20, 50, 120].map((x, i) => {
        const y = 50 + ((t * 300 + i * 40) % 160);
        return <line key={i} x1={x} y1={y} x2={x - 8} y2={y + 30} stroke="#5c8fd6" strokeWidth={5} strokeLinecap="round" />;
      })}
    </g>
  );
};

const Satellite: PropFC = ({t, k}) => (
  <g transform={`rotate(${Math.sin(t * 0.8) * 6})`}>
    <RRect x={-170} y={-36} w={110} h={72} o={HACH('#5b8def', {strokeWidth: 4.5, hachureGap: 7})} k={k} />
    <RRect x={60} y={-36} w={110} h={72} o={HACH('#5b8def', {strokeWidth: 4.5, hachureGap: 7})} k={k + 1} />
    <RLine x1={-60} y1={0} x2={60} y2={0} o={{strokeWidth: 5}} k={k + 2} />
    <RRect x={-40} y={-50} w={80} h={100} o={SOLID('#cfd8dc', {strokeWidth: 5})} k={k + 3} />
    <RArc cx={0} cy={66} w={70} h={40} a0={0} a1={Math.PI} closed o={SOLID('#eceff1', {strokeWidth: 4})} k={k + 4} />
  </g>
);

const Bolt: PropFC = ({it, t, k}) => {
  const fl = it.flicker === false ? 1 : 0.75 + 0.25 * Math.abs(Math.sin(t * 37));
  const pts: [number, number][] = [[0, -520], [-70, -260], [10, -270], [-90, 20], [-10, 10], [-120, 300], [40, -40], [-40, -30], [60, -300], [-20, -290], [60, -520]];
  return (
    <g opacity={fl}>
      <polygon points={pts.map((p) => p.join(',')).join(' ')} fill="#fff59d" opacity={0.35} transform="scale(1.25)" />
      <RPoly pts={pts} o={SOLID(str(it.color, '#ffeb3b'), {strokeWidth: 6})} k={k} />
    </g>
  );
};


// ---------------- mundo sem pessoas / espaço ----------------
const Dog: PropFC = ({it, t, k}) => {
  const col = str(it.color, '#d7a86e');
  const walk = Boolean(it.walk);
  const sw = walk ? Math.sin(t * 12) * 16 : 0;
  const wag = Math.sin(t * (it.happy === false ? 3 : 16)) * 22;
  const leg = (x: number, ph: number, kk: number) => {
    const a = walk ? Math.sin(t * 12 + ph) * 0.35 : 0;
    return <RLine x1={x} y1={-60} x2={x + Math.sin(a) * 50} y2={-60 + Math.cos(a) * 60} o={{strokeWidth: 7}} k={kk} />;
  };
  return (
    <g>
      {leg(-50, 0, k)}
      {leg(-30, Math.PI, k + 1)}
      {leg(40, Math.PI, k + 2)}
      {leg(60, 0, k + 3)}
      <g transform={`translate(-78 -92) rotate(${-40 + wag})`}>
        <RLine x1={0} y1={0} x2={0} y2={-50} o={{strokeWidth: 8}} k={k + 4} />
      </g>
      <REllipse cx={0} cy={-88} w={180} h={70} o={SOLID(col, {strokeWidth: 5})} k={k + 5} />
      <g transform={`translate(96 ${-128 + sw * 0.1})`}>
        <RCircle cx={0} cy={0} d={74} o={SOLID(col, {strokeWidth: 5})} k={k + 6} />
        <REllipse cx={30} cy={12} w={44} h={30} o={SOLID(col, {strokeWidth: 4})} k={k + 7} />
        <circle cx={50} cy={6} r={7} fill={INK} />
        <circle cx={10} cy={-8} r={5} fill={INK} />
        <RPath d="M -24 -24 Q -44 -10 -34 26 Q -18 6 -12 -18 Z" o={SOLID('#8d6e63', {strokeWidth: 4})} k={k + 8} />
        {it.tongue ? <path d="M 34 26 q 4 18 14 4" fill="#f48fb1" stroke={INK} strokeWidth={3} /> : null}
      </g>
    </g>
  );
};

const Vines: PropFC = ({it, lt, k}) => {
  const w = num(it.w, 400);
  const h = num(it.h, 400);
  const n = num(it.n, 5);
  const g = it.grow === false ? 1 : easeOut(lt / num(it.growDur, 2.5));
  const r = rng(51 + k);
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const x0 = -w / 2 + (i + 0.5) * (w / n) + (r() - 0.5) * 30;
    const len = h * (0.55 + r() * 0.45) * g;
    const amp = 18 + r() * 22;
    const ph = r() * 6;
    const pts: [number, number][] = [];
    const steps = Math.max(2, Math.round(len / 25));
    for (let j = 0; j <= steps; j++) {
      const y = -(j / steps) * len;
      pts.push([x0 + Math.sin(j * 0.7 + ph) * amp, y]);
    }
    out.push(<RCurve key={`v${i}`} pts={pts} o={{stroke: '#2e7d32', strokeWidth: 6}} k={k + i} />);
    pts.forEach((p, j) => {
      if (j % 2 === 1) {
        const side = j % 4 === 1 ? 1 : -1;
        out.push(
          <ellipse key={`l${i}-${j}`} cx={p[0] + side * 16} cy={p[1]} rx={16} ry={9} fill="#66bb6a" stroke={INK} strokeWidth={3} transform={`rotate(${side * -30} ${p[0] + side * 16} ${p[1]})`} />,
        );
      }
    });
  }
  return <g>{out}</g>;
};

const Grass: PropFC = ({it, lt, k}) => {
  const w = num(it.w, 1800);
  const n = num(it.n, 26);
  const h = num(it.h, 60);
  const g = it.grow ? easeOut(lt / num(it.growDur, 2)) : 1;
  const r = rng(71 + k);
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + r() * w;
    const hh = h * (0.6 + r() * 0.8) * g;
    out.push(
      <path key={i} d={`M ${x - 14} 0 L ${x - 18} ${-hh * 0.7} M ${x} 0 L ${x + 2} ${-hh} M ${x + 14} 0 L ${x + 20} ${-hh * 0.6}`} stroke={str(it.color, '#43a047')} strokeWidth={6} strokeLinecap="round" fill="none" />,
    );
  }
  return <g>{out}</g>;
};

const Can: PropFC = ({it, k, accent}) => (
  <g>
    <RRect x={-60} y={-80} w={120} h={160} o={SOLID('#cfd8dc', {strokeWidth: 5})} k={k} />
    <RRect x={-60} y={-46} w={120} h={92} o={SOLID(str(it.color, accent), {strokeWidth: 4})} k={k + 1} />
    <InkText x={0} y={14} text={str(it.text, 'BEANS')} size={30} font="Luckiest Guy" weight={400} fill={INK} />
    <REllipse cx={0} cy={-80} w={120} h={26} o={SOLID('#eceff1', {strokeWidth: 4})} k={k + 2} />
  </g>
);

const PowerPlant: PropFC = ({it, t, k}) => {
  const off = Boolean(it.off);
  return (
    <g>
      <RPath d="M -60 0 Q -30 -150 -70 -300 L 110 -300 Q 70 -150 100 0 Z" o={SOLID('#cfd8dc', {strokeWidth: 5})} k={k} />
      <RRect x={120} y={-160} w={240} h={160} o={SOLID('#b0bec5', {strokeWidth: 5})} k={k + 1} />
      <RRect x={300} y={-300} w={34} h={140} o={SOLID('#90a4ae', {strokeWidth: 4})} k={k + 2} />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={150 + i * 70} y={-120} width={40} height={40} fill={off ? '#546e7a' : '#ffe57f'} stroke={INK} strokeWidth={3} />
      ))}
      {!off &&
        [0, 1, 2, 3].map((i) => {
          const ph = ((t * 0.5 + i / 4) % 1);
          return <circle key={`s${i}`} cx={20 + Math.sin(ph * 6 + i) * 20} cy={-320 - ph * 200} r={30 + ph * 40} fill="#eceff1" opacity={0.85 - ph * 0.8} stroke={INK} strokeWidth={3} strokeOpacity={0.6 - ph * 0.5} />;
        })}
    </g>
  );
};

const StreetLight: PropFC = ({it, t, k}) => {
  const on = Boolean(it.on);
  return (
    <g>
      {on && <ellipse cx={60} cy={-10} rx={110} ry={22} fill="#fff59d" opacity={0.35} />}
      {on && <polygon points="40,-330 80,-330 170,-6 -50,-6" fill="#fff59d" opacity={0.18 + Math.sin(t * 3) * 0.02} />}
      <RLine x1={0} y1={0} x2={0} y2={-360} o={{strokeWidth: 9}} k={k} />
      <RPath d="M 0 -360 Q 0 -390 40 -390 L 70 -390" o={{strokeWidth: 8}} k={k + 1} />
      <RPath d="M 36 -392 L 84 -392 L 76 -340 L 44 -340 Z" o={SOLID(on ? '#fff176' : '#78909c', {strokeWidth: 5})} k={k + 2} />
    </g>
  );
};

const Deer: PropFC = ({it, t, k}) => {
  const col = str(it.color, '#bc8a5f');
  const graze = Boolean(it.graze);
  const hy = graze ? 40 + Math.sin(t * 2) * 8 : 0;
  return (
    <g>
      {[-60, -36, 46, 70].map((x, i) => (
        <RLine key={i} x1={x} y1={-110} x2={x + (i % 2 ? 4 : -4)} y2={0} o={{strokeWidth: 6}} k={k + i} />
      ))}
      <REllipse cx={0} cy={-130} w={200} h={80} o={SOLID(col, {strokeWidth: 5})} k={k + 5} />
      <RLine x1={80} y1={-150} x2={110} y2={-210 + hy} o={{strokeWidth: 16, stroke: col}} k={k + 6} />
      <g transform={`translate(120 ${-224 + hy})`}>
        <REllipse cx={10} cy={0} w={70} h={44} o={SOLID(col, {strokeWidth: 5})} k={k + 7} />
        <circle cx={18} cy={-6} r={5} fill={INK} />
        <circle cx={44} cy={4} r={6} fill={INK} />
        <path d="M -6 -18 L -16 -60 L -30 -78 M -16 -60 L -2 -80 M 10 -18 L 18 -58 L 6 -76 M 18 -58 L 34 -74" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
      </g>
      <path d="M -100 -140 q -16 -6 -18 10" stroke={INK} strokeWidth={5} fill="#fff" />
    </g>
  );
};

const Tunnel: PropFC = ({it, t, lt, k}) => {
  const lvl = num(it.level, 0) * easeOut(lt / num(it.fillDur, 3));
  const id = `tun${k}`;
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <path d="M -360 0 L -360 -260 Q 0 -560 360 -260 L 360 0 Z" />
        </clipPath>
      </defs>
      <RPath d="M -420 0 L -420 -280 Q 0 -640 420 -280 L 420 0 Z" o={SOLID('#8d8d8d', {strokeWidth: 6})} k={k} />
      <RPath d="M -360 0 L -360 -260 Q 0 -560 360 -260 L 360 0 Z" o={SOLID('#3b3b46', {strokeWidth: 5})} k={k + 1} />
      <g clipPath={`url(#${id})`}>
        <RLine x1={-200} y1={0} x2={-60} y2={-200} o={{strokeWidth: 6, stroke: '#9e9e9e'}} k={k + 2} />
        <RLine x1={200} y1={0} x2={60} y2={-200} o={{strokeWidth: 6, stroke: '#9e9e9e'}} k={k + 3} />
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={-150 + i * 30} y1={-40 - i * 45} x2={150 - i * 30} y2={-40 - i * 45} stroke="#757575" strokeWidth={5} />
        ))}
        {lvl > 0 && <rect x={-400} y={-lvl * 480 + Math.sin(t * 3) * 4} width={800} height={lvl * 480 + 20} fill="#4f83cc" opacity={0.85} />}
        {lvl > 0 && <path d={`M -400 ${-lvl * 480 + Math.sin(t * 3) * 4} Q -200 ${-lvl * 480 - 10} 0 ${-lvl * 480 + 6} T 400 ${-lvl * 480}`} stroke="#bbdefb" strokeWidth={5} fill="none" />}
      </g>
    </g>
  );
};

const Crack: PropFC = ({it, lt, k}) => {
  const w = num(it.w, 500);
  const g = easeOut(lt / num(it.growDur, 1.2));
  const r = rng(29 + k);
  const pts: [number, number][] = [];
  const steps = 9;
  for (let i = 0; i <= steps; i++) pts.push([-w / 2 + (i / steps) * w * g, (r() - 0.5) * 40]);
  return (
    <g>
      <RLinear pts={pts} o={{strokeWidth: 5}} k={k} />
      {pts.slice(2, -1).map((p, i) => (i % 2 === 0 ? <RLine key={i} x1={p[0]} y1={p[1]} x2={p[0] + 30} y2={p[1] + (i % 4 === 0 ? 36 : -36)} o={{strokeWidth: 4}} k={k + 10 + i} /> : null))}
    </g>
  );
};

const FullMoon: PropFC = ({it, t, k}) => {
  const r = num(it.r, 120);
  const glow = it.glow === false ? 0 : 0.22 + Math.sin(t * 1.5) * 0.03;
  return (
    <g>
      {glow > 0 && <circle cx={0} cy={0} r={r * 1.45} fill="#fffde7" opacity={glow} />}
      <RCircle cx={0} cy={0} d={r * 2} o={SOLID(str(it.color, '#f1ecd2'), {strokeWidth: 5})} k={k} />
      <RCircle cx={-r * 0.35} cy={-r * 0.25} d={r * 0.5} o={SOLID('#d9d2b0', {strokeWidth: 3})} k={k + 1} />
      <RCircle cx={r * 0.3} cy={r * 0.3} d={r * 0.36} o={SOLID('#d9d2b0', {strokeWidth: 3})} k={k + 2} />
      <RCircle cx={r * 0.38} cy={-r * 0.42} d={r * 0.22} o={SOLID('#d9d2b0', {strokeWidth: 3})} k={k + 3} />
      <RCircle cx={-r * 0.2} cy={r * 0.52} d={r * 0.2} o={SOLID('#d9d2b0', {strokeWidth: 3})} k={k + 4} />
      {it.face ? (
        <g>
          <circle cx={-r * 0.28} cy={-r * 0.05} r={r * 0.07} fill={INK} />
          <circle cx={r * 0.24} cy={-r * 0.05} r={r * 0.07} fill={INK} />
          <path d={`M ${-r * 0.22} ${r * 0.25} Q 0 ${r * 0.4} ${r * 0.22} ${r * 0.25}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
        </g>
      ) : null}
    </g>
  );
};

const Turtle: PropFC = ({it, t, k}) => {
  const crawl = it.crawl === false ? 0 : Math.sin(t * 8) * 10;
  return (
    <g>
      <RPath d={`M -70 0 L -86 ${10 + crawl} M 60 0 L 76 ${10 - crawl}`} o={{strokeWidth: 8}} k={k} />
      <RArc cx={0} cy={0} w={150} h={110} a0={Math.PI} a1={Math.PI * 2} closed o={HACH(str(it.color, '#7cb342'), {strokeWidth: 5, hachureGap: 8})} k={k + 1} />
      <RCircle cx={90} cy={-14} d={40} o={SOLID('#9ccc65', {strokeWidth: 4})} k={k + 2} />
      <circle cx={98} cy={-18} r={4} fill={INK} />
    </g>
  );
};

const Coral: PropFC = ({it, t, k}) => {
  const col = str(it.color, '#ff8a80');
  const sw = Math.sin(t * 1.5) * 4;
  return (
    <g>
      {[[-60, -180], [0, -240], [60, -170], [-30, -120], [40, -110]].map(([x, y], i) => (
        <RPath key={i} d={`M ${x * 0.3} 0 Q ${x * 0.6 + sw} ${y * 0.5} ${x + sw} ${y}`} o={{strokeWidth: 16, stroke: col}} k={k + i} />
      ))}
      {[[-60, -180], [0, -240], [60, -170]].map(([x, y], i) => (
        <circle key={`c${i}`} cx={x + sw} cy={y} r={14} fill={col} stroke={INK} strokeWidth={3} />
      ))}
    </g>
  );
};

const Wave: PropFC = ({it, t, k}) => {
  const w = num(it.w, 2400);
  const amp = num(it.amp, 0);
  const per = num(it.period, 4);
  const dy = Math.sin((t / per) * Math.PI * 2) * amp;
  const pts: [number, number][] = [];
  for (let x = -w / 2; x <= w / 2; x += 60) pts.push([x, dy + Math.sin(x / 90 + t * 2) * 10]);
  const d = `M ${-w / 2} 700 L ${pts.map((p) => p.join(' ')).join(' L ')} L ${w / 2} 700 Z`;
  return (
    <g>
      <path d={d} fill={str(it.color, '#64b5f6')} opacity={0.92} />
      <RLinear pts={pts} o={{strokeWidth: 5}} k={k} />
    </g>
  );
};

const Axis: PropFC = ({it, k}) => {
  const len = num(it.len, 520);
  return (
    <g>
      <RLine x1={0} y1={-len / 2} x2={0} y2={len / 2} o={{strokeWidth: 6, stroke: str(it.color, '#e53935')}} k={k} />
      <circle cx={0} cy={-len / 2} r={9} fill={str(it.color, '#e53935')} stroke={INK} strokeWidth={3} />
    </g>
  );
};

const Owl: PropFC = ({it, t, k}) => {
  const blink = Math.sin(t * 1.3) > 0.97;
  return (
    <g>
      <REllipse cx={0} cy={-70} w={110} h={140} o={SOLID(str(it.color, '#8d6e63'), {strokeWidth: 5})} k={k} />
      <RPath d="M -46 -120 L -40 -160 L -16 -130 M 46 -120 L 40 -160 L 16 -130" o={{strokeWidth: 5}} k={k + 1} />
      {[-22, 22].map((x, i) => (
        <g key={i}>
          <circle cx={x} cy={-100} r={20} fill="#fff8e1" stroke={INK} strokeWidth={4} />
          {blink ? <line x1={x - 12} y1={-100} x2={x + 12} y2={-100} stroke={INK} strokeWidth={4} /> : <circle cx={x} cy={-100} r={8} fill={INK} />}
        </g>
      ))}
      <path d="M -8 -80 L 0 -64 L 8 -80 Z" fill="#ffb300" stroke={INK} strokeWidth={3} />
    </g>
  );
};

const Rock: PropFC = ({it, k}) => {
  const w = num(it.w, 220);
  const h = num(it.h, 90);
  return (
    <g>
      <RPath d={`M ${-w / 2} 0 Q ${-w / 2} ${-h} ${-w / 6} ${-h} Q ${w / 4} ${-h * 1.1} ${w / 2} ${-h * 0.4} L ${w / 2} 0 Z`} o={SOLID(str(it.color, '#a1a1a8'), {strokeWidth: 5})} k={k} />
      <RLine x1={-w / 5} y1={-h * 0.6} x2={0} y2={-h * 0.45} o={{strokeWidth: 3}} k={k + 1} />
    </g>
  );
};

const Mountain: PropFC = ({it, k}) => {
  const h = num(it.h, 400);
  const w = num(it.w, h * 1.6);
  const col = str(it.color, '#8d8d99');
  const snow = it.snow !== false;
  return (
    <g>
      <RPoly pts={[[-w / 2, 0], [-w * 0.08, -h], [w * 0.06, -h * 0.94], [w / 2, 0]]} o={SOLID(col, {strokeWidth: 5})} k={k} />
      {snow && <RPoly pts={[[-w * 0.08 - w * 0.09, -h * 0.78], [-w * 0.08, -h], [w * 0.06, -h * 0.94], [w * 0.06 + w * 0.08, -h * 0.76], [0, -h * 0.82]]} o={SOLID('#ffffff', {strokeWidth: 4})} k={k + 1} />}
      {it.label ? <InkText x={0} y={-h - 50} text={str(it.label, '')} size={num(it.labelSize, 54)} font="Luckiest Guy" weight={400} fill={str(it.labelColor, '#ffffff')} stroke={INK} sw={6} /> : null}
    </g>
  );
};

const Thermo: PropFC = ({it, lt, k}) => {
  const lv = clamp(num(it.from, 0.6) + (num(it.to, 0.1) - num(it.from, 0.6)) * easeOut(lt / num(it.dur, 1.5)));
  return (
    <g>
      <RRect x={-30} y={-300} w={60} h={300} o={SOLID('#ffffff', {strokeWidth: 5})} k={k} />
      <rect x={-14} y={-286 + 270 * (1 - lv)} width={28} height={270 * lv + 10} fill={lv < 0.3 ? '#4fc3f7' : '#e53935'} />
      <RCircle cx={0} cy={20} d={90} o={SOLID(lv < 0.3 ? '#4fc3f7' : '#e53935', {strokeWidth: 5})} k={k + 1} />
      {[0, 1, 2, 3, 4].map((i) => (
        <line key={i} x1={14} y1={-260 + i * 55} x2={30} y2={-260 + i * 55} stroke={INK} strokeWidth={3} />
      ))}
    </g>
  );
};

// ---------------- oceano / mundo minúsculo ----------------
const Fish: PropFC = ({it, t, k}) => {
  const col = str(it.color, '#ffb74d');
  const sw = Math.sin(t * 6 + k) * 8;
  return (
    <g transform={`translate(0 ${Math.sin(t * 2 + k) * 8})`}>
      <RPath d={`M -60 0 L -100 ${-34 + sw} L -100 ${34 + sw} Z`} o={SOLID(col, {strokeWidth: 4})} k={k} />
      <REllipse cx={0} cy={0} w={130} h={70} o={SOLID(col, {strokeWidth: 4.5})} k={k + 1} />
      <circle cx={36} cy={-8} r={6} fill={INK} />
      <path d="M 10 -30 Q 0 0 10 30" stroke={INK} strokeWidth={3} fill="none" opacity={0.6} />
    </g>
  );
};

const Whale: PropFC = ({it, t, k}) => {
  const col = str(it.color, '#5c7fa8');
  const tail = Math.sin(t * 1.6) * 12;
  return (
    <g transform={`translate(0 ${Math.sin(t * 0.9) * 10})`}>
      <RPath d={`M -300 -10 L -400 ${-80 + tail} L -380 ${-10 + tail * 0.5} L -410 ${60 + tail} Z`} o={SOLID(col, {strokeWidth: 5})} k={k} />
      <RPath d="M -320 0 Q -260 -150 60 -130 Q 300 -110 330 10 Q 300 110 40 110 Q -220 100 -320 0 Z" o={SOLID(col, {strokeWidth: 5.5})} k={k + 1} />
      <RPath d="M -100 80 Q 60 130 300 40 Q 220 100 40 110 Q -60 108 -100 80 Z" o={SOLID('#dbe5ee', {strokeWidth: 4})} k={k + 2} />
      <circle cx={210} cy={-20} r={9} fill={INK} />
      <RPath d="M 0 70 Q 40 140 -30 170 Q -10 120 -40 80 Z" o={SOLID(col, {strokeWidth: 4})} k={k + 3} />
    </g>
  );
};

const Jelly: PropFC = ({it, t, k}) => {
  const col = str(it.color, '#ce93d8');
  const pulse = 1 + Math.sin(t * 3 + k) * 0.06;
  const glow = it.glow ? 0.35 + Math.sin(t * 3 + k) * 0.15 : 0;
  return (
    <g transform={`translate(0 ${Math.sin(t * 1.5 + k) * 20})`}>
      {glow > 0 && <circle cx={0} cy={0} r={110} fill={col} opacity={glow} />}
      <g transform={`scale(${pulse} ${2 - pulse})`}>
        <RPath d="M -70 10 Q -70 -80 0 -80 Q 70 -80 70 10 Q 35 0 0 10 Q -35 0 -70 10 Z" o={SOLID(col, {strokeWidth: 4.5})} k={k} />
      </g>
      {[-45, -15, 15, 45].map((x, i) => (
        <path key={i} d={`M ${x} 10 q ${10 + Math.sin(t * 3 + i) * 8} 40 0 80 q -10 40 0 80`} stroke={INK} strokeWidth={3.5} fill="none" />
      ))}
    </g>
  );
};

const Angler: PropFC = ({it, t, k}) => {
  const lure = 0.5 + Math.abs(Math.sin(t * 2.5)) * 0.5;
  return (
    <g transform={`translate(0 ${Math.sin(t * 1.2) * 10})`}>
      <circle cx={170} cy={-150} r={50} fill="#fff59d" opacity={0.35 * lure} />
      <RPath d="M 40 -70 Q 120 -190 170 -150" o={{strokeWidth: 4}} k={k} />
      <RCircle cx={170} cy={-150} d={30} o={SOLID('#fff59d', {strokeWidth: 3})} k={k + 1} />
      <RPath d="M -150 0 L -200 -50 L -200 50 Z" o={SOLID(str(it.color, '#5d4e75'), {strokeWidth: 4})} k={k + 2} />
      <RPath d="M -150 0 Q -120 -110 30 -90 Q 130 -70 140 10 Q 120 80 0 90 Q -120 90 -150 0 Z" o={SOLID(str(it.color, '#5d4e75'), {strokeWidth: 5})} k={k + 3} />
      <circle cx={60} cy={-40} r={14} fill="#fff" stroke={INK} strokeWidth={3} />
      <circle cx={64} cy={-38} r={6} fill={INK} />
      <path d="M 40 30 L 140 10 L 130 50 Z" fill="#2b2236" stroke={INK} strokeWidth={3} />
      {[50, 70, 90, 110].map((x, i) => (
        <path key={i} d={`M ${x} ${28 - i * 4} l 6 14 l 6 -16`} fill="#fff" stroke={INK} strokeWidth={2} />
      ))}
    </g>
  );
};

const Bubbles: PropFC = ({it, lt, k}) => {
  const n = num(it.n, 12);
  const w = num(it.w, 200);
  const h = num(it.h, 500);
  const r = rng(13 + k);
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const x0 = (r() - 0.5) * w;
        const sp = 60 + r() * 80;
        const y = -((lt * sp + r() * h) % h);
        const rr = 6 + r() * 12;
        return <circle key={i} cx={x0 + Math.sin(lt * 2 + i) * 10} cy={y} r={rr} fill="rgba(255,255,255,0.35)" stroke="#ffffff" strokeWidth={3} />;
      })}
    </g>
  );
};

const Sub: PropFC = ({it, t, k, accent}) => (
  <g transform={`translate(0 ${Math.sin(t * 1.3) * 8})`}>
    {it.light ? <polygon points="170,-10 700,-160 700,160" fill="#fff59d" opacity={0.22} /> : null}
    <RPath d="M -180 0 Q -180 -80 -40 -80 L 100 -80 Q 180 -80 180 0 Q 180 80 100 80 L -40 80 Q -180 80 -180 0 Z" o={SOLID(str(it.color, accent), {strokeWidth: 5})} k={k} />
    <RRect x={-40} y={-130} w={90} h={52} o={SOLID(str(it.color, accent), {strokeWidth: 4.5})} k={k + 1} />
    {[-80, 0, 80].map((x, i) => (
      <RCircle key={i} cx={x} cy={0} d={44} o={SOLID('#bbdefb', {strokeWidth: 4})} k={k + 2 + i} />
    ))}
    <RPath d={`M -180 0 L -230 ${-40 + Math.sin(t * 20) * 6} L -230 ${40 - Math.sin(t * 20) * 6} Z`} o={SOLID('#90a4ae', {strokeWidth: 4})} k={k + 6} />
  </g>
);

const Ant: PropFC = ({it, t, k}) => {
  const col = str(it.color, '#5d4037');
  const walk = it.walk ? t * 14 : 0;
  return (
    <g>
      {[-30, 0, 30].map((x, i) => (
        <g key={i}>
          <path d={`M ${x} -50 L ${x - 24 + Math.sin(walk + i) * 10} -6`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
          <path d={`M ${x} -50 L ${x + 24 + Math.sin(walk + i + 2) * 10} -6`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
        </g>
      ))}
      <REllipse cx={-70} cy={-60} w={90} h={66} o={SOLID(col, {strokeWidth: 4})} k={k} />
      <REllipse cx={0} cy={-58} w={60} h={40} o={SOLID(col, {strokeWidth: 4})} k={k + 1} />
      <RCircle cx={56} cy={-70} d={50} o={SOLID(col, {strokeWidth: 4})} k={k + 2} />
      <circle cx={66} cy={-76} r={5} fill="#fff" />
      <path d="M 60 -92 Q 70 -130 96 -128 M 70 -90 Q 92 -118 110 -108" stroke={INK} strokeWidth={4} fill="none" />
      {it.carry ? <RRect x={-40} y={-150} w={110} h={70} o={SOLID(str(it.carry, '#fff8e1'), {strokeWidth: 4})} k={k + 3} /> : null}
    </g>
  );
};

const Drop: PropFC = ({it, t, k}) => {
  const r = num(it.r, 120);
  const wob = 1 + Math.sin(t * 4) * 0.03;
  return (
    <g transform={`scale(${wob} ${2 - wob})`}>
      <RPath d={`M 0 ${-r * 1.5} Q ${r * 1.05} ${-r * 0.2} ${r * 0.8} ${r * 0.4} Q ${r * 0.5} ${r} 0 ${r} Q ${-r * 0.5} ${r} ${-r * 0.8} ${r * 0.4} Q ${-r * 1.05} ${-r * 0.2} 0 ${-r * 1.5} Z`} o={SOLID('rgba(129,212,250,0.75)', {strokeWidth: 5})} k={k} />
      <path d={`M ${-r * 0.45} ${-r * 0.1} Q ${-r * 0.4} ${-r * 0.6} ${-r * 0.1} ${-r * 0.9}`} stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" />
    </g>
  );
};

const Leaf: PropFC = ({it, k}) => {
  const w = num(it.w, 500);
  return (
    <g>
      <RPath d={`M ${-w / 2} 0 Q 0 ${-w * 0.45} ${w / 2} 0 Q 0 ${w * 0.25} ${-w / 2} 0 Z`} o={HACH(str(it.color, '#66bb6a'), {strokeWidth: 5})} k={k} />
      <RLine x1={-w / 2} y1={0} x2={w / 2} y2={0} o={{strokeWidth: 4}} k={k + 1} />
    </g>
  );
};

const Cube: PropFC = ({it, k}) => {
  const s = num(it.w, 160);
  return (
    <g>
      <RRect x={-s / 2} y={-s} w={s} h={s} o={SOLID(str(it.color, '#ffffff'), {strokeWidth: 5})} k={k} />
      <RPoly pts={[[-s / 2, -s], [-s / 2 + s * 0.3, -s * 1.25], [s / 2 + s * 0.3, -s * 1.25], [s / 2, -s]]} o={SOLID('#f5f5f5', {strokeWidth: 4})} k={k + 1} />
      <RPoly pts={[[s / 2, -s], [s / 2 + s * 0.3, -s * 1.25], [s / 2 + s * 0.3, -s * 0.25], [s / 2, 0]]} o={SOLID('#e0e0e0', {strokeWidth: 4})} k={k + 2} />
      {it.text ? <InkText x={0} y={-s / 2} text={str(it.text, '')} size={num(it.size, 34)} font="Luckiest Guy" weight={400} /> : null}
    </g>
  );
};

const Shoe: PropFC = ({it, k}) => (
  <g>
    <RPath d="M -300 0 L -300 -180 Q -300 -230 -240 -230 L -120 -230 Q -80 -160 60 -130 Q 300 -100 320 -30 L 320 0 Z" o={SOLID(str(it.color, '#e53935'), {strokeWidth: 6})} k={k} />
    <RRect x={-310} y={-30} w={640} h={34} o={SOLID('#ffffff', {strokeWidth: 5})} k={k + 1} />
  </g>
);

// ---------------- gravidade ----------------
const Ball: PropFC = ({it, k}) => {
  const d = num(it.d, 90);
  const col = str(it.color, '#ff8a3d');
  const r = d / 2;
  return (
    <g>
      <RCircle cx={0} cy={0} d={d} o={SOLID(col, {strokeWidth: 5})} k={k} />
      <RLine x1={-r} y1={0} x2={r} y2={0} o={{strokeWidth: 3.5}} k={k + 1} />
      <RLine x1={0} y1={-r} x2={0} y2={r} o={{strokeWidth: 3.5}} k={k + 2} />
      <RCurve pts={[[-r * 0.7, -r * 0.7], [-r * 0.25, 0], [-r * 0.7, r * 0.7]]} o={{strokeWidth: 3.5}} k={k + 3} />
      <RCurve pts={[[r * 0.7, -r * 0.7], [r * 0.25, 0], [r * 0.7, r * 0.7]]} o={{strokeWidth: 3.5}} k={k + 4} />
    </g>
  );
};

// balança de casa de banho; (0,0) no chão ao centro
const Scale: PropFC = ({it, k}) => {
  const w = num(it.w, 240);
  const h = 46;
  const text = str(it.text, '70 kg');
  const warn = it.warn === true;
  return (
    <g>
      <RRect x={-w / 2} y={-h} w={w} h={h} o={SOLID('#eceff1', {strokeWidth: 5})} k={k} />
      <RRect x={-62} y={-h + 8} w={124} h={30} o={SOLID(warn ? '#ffcdd2' : '#c8e6c9', {strokeWidth: 3})} k={k + 1} />
      <InkText x={0} y={-h + 23} text={text} size={24} font="Luckiest Guy" fill={warn ? '#c62828' : INK} />
    </g>
  );
};

// ---------------- invisível ----------------
// olho grande; (0,0) no centro. look: deslocamento da íris; closed; color da íris
const Eye: PropFC = ({it, k}) => {
  const col = str(it.color, '#4e8fd6');
  const look = num(it.look, 0);
  const blink = it.closed === true;
  if (blink) return <RCurve pts={[[-120, 0], [0, 40], [120, 0]]} o={{strokeWidth: 8}} k={k} />;
  return (
    <g>
      <RPath d="M -130 0 Q 0 -110 130 0 Q 0 110 -130 0 Z" o={SOLID('#ffffff', {strokeWidth: 7})} k={k} />
      <RCircle cx={look} cy={0} d={110} o={SOLID(col, {strokeWidth: 5})} k={k + 1} />
      <circle cx={look} cy={0} r={26} fill={INK} />
      <circle cx={look + 16} cy={-18} r={9} fill="#ffffff" />
    </g>
  );
};

// camisola a flutuar; (0,0) no centro
const Shirt: PropFC = ({it, t, k}) => {
  const col = str(it.color, '#5b8def');
  const bob = it.still ? 0 : Math.sin(t * 3) * 6;
  return (
    <g transform={`translate(0 ${bob})`}>
      <RPath d="M -45 -90 Q 0 -70 45 -90 L 110 -55 L 85 -10 L 60 -25 L 60 90 L -60 90 L -60 -25 L -85 -10 L -110 -55 Z" o={SOLID(col, {strokeWidth: 6})} k={k} />
      <RCurve pts={[[-30, -86], [0, -60], [30, -86]]} o={{strokeWidth: 5}} k={k + 1} />
    </g>
  );
};

// rã-de-vidro; (0,0) no chão ao centro. clear: 0..1 transparência da barriga (mais = mais transparente)
const Frog: PropFC = ({it, t, k}) => {
  const col = str(it.color, '#9ccc65');
  const clear = clamp(num(it.clear, 0.4));
  const sleep = it.sleep === true;
  const br = sleep ? 1 + Math.sin(t * 2) * 0.02 : 1;
  return (
    <g transform={`scale(${br} ${br})`}>
      {/* patas */}
      <RPath d="M -110 0 Q -150 -10 -130 -50 Q -100 -60 -80 -30" o={SOLID(col, {strokeWidth: 5})} k={k} />
      <RPath d="M 110 0 Q 150 -10 130 -50 Q 100 -60 80 -30" o={SOLID(col, {strokeWidth: 5})} k={k + 1} />
      {/* corpo */}
      <RPath d="M -100 -20 Q -110 -120 0 -130 Q 110 -120 100 -20 Q 60 0 0 0 Q -60 0 -100 -20 Z" o={SOLID(col, {strokeWidth: 6})} k={k + 2} />
      {/* barriga transparente com órgãos */}
      <ellipse cx={0} cy={-45} rx={62} ry={34} fill="#e8f5e9" opacity={0.25 + 0.6 * clear} stroke={INK} strokeWidth={3} />
      <circle cx={-18} cy={-48} r={11} fill="#e53935" opacity={1 - 0.6 * clear} />
      <ellipse cx={18} cy={-40} rx={20} ry={12} fill="#8d3b3b" opacity={0.9} />
      {/* olhos */}
      <RCircle cx={-55} cy={-125} d={58} o={SOLID('#fff59d', {strokeWidth: 5})} k={k + 3} />
      <RCircle cx={55} cy={-125} d={58} o={SOLID('#fff59d', {strokeWidth: 5})} k={k + 4} />
      {sleep ? (
        <g>
          <RLine x1={-72} y1={-125} x2={-38} y2={-125} o={{strokeWidth: 5}} k={k + 5} />
          <RLine x1={38} y1={-125} x2={72} y2={-125} o={{strokeWidth: 5}} k={k + 6} />
        </g>
      ) : (
        <g>
          <circle cx={-55} cy={-125} r={11} fill={INK} />
          <circle cx={55} cy={-125} r={11} fill={INK} />
        </g>
      )}
      <RCurve pts={[[-30, -85], [0, -75], [30, -85]]} o={{strokeWidth: 4}} k={k + 7} />
    </g>
  );
};

// pinguim; (0,0) no chão ao centro. wave: abana as asas
const Penguin: PropFC = ({it, t, k}) => {
  const flap = it.wave ? Math.sin(t * 8) * 18 : Math.sin(t * 2 + k) * 4;
  const bob = Math.abs(Math.sin(t * 3 + k)) * (it.walk ? 8 : 0);
  return (
    <g transform={`translate(0 ${-bob})`}>
      <RPath d="M 0 -200 Q 62 -196 66 -100 Q 70 -10 0 -4 Q -70 -10 -66 -100 Q -62 -196 0 -200 Z" o={SOLID('#2b2b33', {strokeWidth: 5})} k={k} />
      <RPath d="M 0 -150 Q 40 -146 42 -80 Q 44 -16 0 -12 Q -44 -16 -42 -80 Q -40 -146 0 -150 Z" o={SOLID('#fafafa', {strokeWidth: 3})} k={k + 1} />
      <g transform={`rotate(${-flap} -60 -120)`}>
        <RPath d="M -60 -130 Q -96 -90 -90 -40 Q -70 -70 -58 -100 Z" o={SOLID('#2b2b33', {strokeWidth: 4})} k={k + 2} />
      </g>
      <g transform={`rotate(${flap} 60 -120)`}>
        <RPath d="M 60 -130 Q 96 -90 90 -40 Q 70 -70 58 -100 Z" o={SOLID('#2b2b33', {strokeWidth: 4})} k={k + 3} />
      </g>
      <circle cx={-18} cy={-168} r={9} fill="#ffffff" />
      <circle cx={18} cy={-168} r={9} fill="#ffffff" />
      <circle cx={-16} cy={-168} r={4.5} fill={INK} />
      <circle cx={20} cy={-168} r={4.5} fill={INK} />
      <RPath d="M -12 -150 L 12 -150 L 0 -134 Z" o={SOLID('#f6a623', {strokeWidth: 3})} k={k + 4} />
      <RPath d="M -34 -4 L -10 -4 L -22 6 Z" o={SOLID('#f6a623', {strokeWidth: 3})} k={k + 5} />
      <RPath d="M 10 -4 L 34 -4 L 22 6 Z" o={SOLID('#f6a623', {strokeWidth: 3})} k={k + 6} />
    </g>
  );
};

export const PROPS: Record<string, PropFC> = {
  fish: Fish,
  whale: Whale,
  jelly: Jelly,
  angler: Angler,
  bubbles: Bubbles,
  sub: Sub,
  ant: Ant,
  drop: Drop,
  leaf: Leaf,
  cube: Cube,
  shoe: Shoe,
  mountain: Mountain,
  thermo: Thermo,
  rock: Rock,
  dog: Dog,
  vines: Vines,
  grass: Grass,
  can: Can,
  powerplant: PowerPlant,
  streetlight: StreetLight,
  deer: Deer,
  tunnel: Tunnel,
  crack: Crack,
  fullmoon: FullMoon,
  turtle: Turtle,
  coral: Coral,
  wave: Wave,
  axis: Axis,
  owl: Owl,
  shade: Shade,
  flag: Flag,
  castle: Castle,
  storm: StormCloud,
  satellite: Satellite,
  bolt: Bolt,
  glass: Glass,
  card: Card,
  letter: Letter,
  papermap: PaperMap,
  atm: Atm,
  crowd: Crowd,
  bed: Bed,
  blanket: Blanket,
  window: Window,
  lamp: Lamp,
  nightstand: Nightstand,
  clock: Clock,
  digital: Digital,
  desk: Desk,
  chair: Chair,
  laptop: Laptop,
  books: Books,
  shelf: Shelf,
  mug: Mug,
  phone: Phone,
  bubble: Bubble,
  thought: Thought,
  text: TextItem,
  bignum: BigNum,
  sun: Sun,
  moon: Moon,
  stars: Stars,
  cloud: Cloud,
  tree: Tree,
  house: House,
  hill: Hill,
  sea: Sea,
  dolphin: Dolphin,
  bird: Bird,
  skyline: Skyline,
  car: Car,
  road: Road,
  zzz: Zzz,
  bulb: Bulb,
  mark: Mark,
  arrow: Arrow,
  calendar: Calendar,
  brain: Brain,
  globe: Globe,
  chart: Chart,
  money: Money,
  burst: Burst,
  board: Board,
  checklist: Checklist,
  battery: Battery,
  hourglass: Hourglass,
  wifi: Wifi,
  server: Server,
  tv: Tv,
  podmic: PodMic,
  door: Door,
  trophy: Trophy,
  sign: Sign,
  confetti: Confetti,
  rain: Rain,
  plane: Plane,
  rocket: Rocket,
  fire: Fire,
  ticket: Ticket,
  fridge: Fridge,
  box: Box,
  quake: Earthquake,
  planet: Planet,
  blackhole: BlackHole,
  bee: Bee,
  flower: Flower,
  fruit: Fruit,
  dino: Dino,
  ringglobe: RingedGlobe,
  earthcut: EarthCut,
  strata: Strata,
  magfield: MagField,
  aurora: Aurora,
  galaxy: Galaxy,
  warp: Warp,
  station: Station,
  cabin: Cabin,
  cupola: Cupola,
  blob: Blob,
  flame: Flame,
  spacetoilet: SpaceToilet,
  sleepbag: SleepBag,
  treadmill: Treadmill,
  bone: Bone,
  tortilla: Tortilla,
  bottle: Bottle,
  capsule: Capsule,
  squid: Squid,
  shrimp: Shrimp,
  plasticbag: PlasticBag,
  marinesnow: MarineSnow,
  gauge: Gauge,
  depthchart: DepthChart,
  bathy: Bathy,
  vent: Vent,
  asteroid: Asteroid,
  telescope: Telescope,
  tsunami: Tsunami,
  shock: Shock,
  fallen: Fallen,
  fireball: Fireball,
  redcell: RedCell,
  whitecell: WhiteCell,
  bacteria: Bacteria,
  virus: Virus,
  neuron: Neuron,
  alveoli: Alveoli,
  villi: Villi,
  heart: Heart,
  acid: Acid,
  mite: Mite, capillary: Capillary, platelet: Platelet, kidney: Kidney, liver: Liver, eyeball: Eyeball, lightning: Lightning, streamer: Streamer, lichtenberg: Lichtenberg, fulgurite: Fulgurite, tower: Tower,
  everest: Everest, tent: Tent, crevasse: Crevasse, serac: Serac, o2tank: O2Tank, prayerflags: PrayerFlags, pot: Pot, fossil: Fossil, snowfall: Snowfall, ridge: Ridge,
  polarbase: PolarBase, southpole: SouthPole, icecore: IceCore, icesheet: IceSheet, greenhouse: Greenhouse, sauna: Sauna,
  volcano: Volcano, lavalake: LavaLake, ashplume: AshPlume, pyroflow: PyroFlow, lavabomb: LavaBomb,
  hurricane: Hurricane, eyewall: EyeWall, dropsonde: Dropsonde, catscale: CatScale, hunter: HunterPlane,
  spermwhale: SpermWhale, humpback: Humpback, spout: Spout, krill: Krill, baleen: Baleen, stomach: Stomach, boat: Boat, kayak: Kayak,
  island: Island, palm: Palm, coconut: Coconut, shelter: Shelter, solarstill: SolarStill, crab: Crab, goat: Goat, msgbottle: MsgBottle,
  altchart: AltChart, tether: Tether, debris: Debris,
  tornado: Tornado, supercell: Supercell, hail: Hail, radar: Radar, siren: Siren, trailer: Trailer, overpass: Overpass,
  stalactites: Stalactites, bat: Bat, olm: Olm, rope: Rope,
  dunes: Dunes, camel: Camel, fennec: Fennec, mirage: Mirage, sandstorm: Sandstorm, scorpion: Scorpion, hippo: Hippo, rockart: RockArt, pool: Pool,
  shark: Shark, fin: Fin, seal: Seal, surfboard: Surfboard, teeth: Teeth, efield: Efield,
  parachute: Parachute, net: Net, pine: Pine, glassroof: GlassRoof, cat: Cat,
  sunstorm: SunStorm, pylons: Pylons, transformer: Transformer, telegraph: Telegraph,
  tardigrade: Tardigrade, worm: Worm, cryotank: CryoTank, icecrystal: IceCrystal, iceblock: IceBlock, cell: Cell,
  seismo: Seismo, plates: Plates, table: Table, damper: Damper, sinkbuilding: SinkBuilding, isobuilding: IsoBuilding, rubble: Rubble, seiswave: SeisWave,
  quicksand: QuickSand, sinkhole: Sinkhole, mammoth: Mammoth, clapper: Clapper, rover: Rover,
  avalanche: Avalanche, binarypair: BinaryPair, orbitpath: OrbitPath, groundshadow: GroundShadow, sundial: Sundial, habzone: HabZone, bear: Bear, squirrel: Squirrel, lemur: Lemur, heartmonitor: HeartMonitor, torporpod: TorporPod, den: Den, mouse: Mouse, snowlayers: SnowLayers, beacon: Beacon, probe: Probe, shovel: Shovel, airbag: Airbag, dangerscale: DangerScale, skis: Skis,
  jungletree: JungleTree, canopy: Canopy, river: River, piranha: Piranha, jaguar: Jaguar, anaconda: Anaconda, eel: Eel, hammock: Hammock, mosquitoes: Mosquitoes, macaw: Macaw, nutpod: NutPod,
  gasgiant: GasGiant,
  pluto: Pluto,
  tub: Tub,
  diamonds: DiamondRain,
  wind: Wind,
  crater: Crater,
  dome: Dome,
  dust: Dust,
  skyring: SkyRing,
  meteors: Meteors, ball: Ball, scale: Scale, eye: Eye, shirt: Shirt, frog: Frog, penguin: Penguin,
  cable: Cable,
  frame: Frame,
};

export {PAPER};
