// Formato dos dados que o pipeline em Python entrega ao Remotion (props.json).
// Todos os tempos já vêm resolvidos em segundos, relativos ao início da cena.

export type Word = {w: string; s: number; e: number};

export type Key = {
  at: number;
  pose?: string;
  face?: string;
  x?: number;
  y?: number;
  s?: number;
  dir?: 1 | -1;
  adj?: Record<string, number>;
  hold?: string | null;
  talk?: boolean;
  ease?: 'linear' | 'inout';
};

export type Item = {
  type: string;
  id?: string;
  x?: number;
  y?: number;
  s?: number;
  rot?: number;
  flip?: boolean;
  in?: number;
  out?: number | null;
  enter?: string;
  exit?: string;
  float?: number;
  spin?: number;
  to?: {at: number; x?: number; y?: number; s?: number; rot?: number}[];
  keys?: Key[];
  [k: string]: unknown;
};

export type Cam = {
  z0?: number;
  z1?: number;
  x0?: number;
  y0?: number;
  x1?: number;
  y1?: number;
  punch?: {at: number; amt?: number}[];
  shake?: {at: number; dur?: number; amt?: number}[];
};

export type SceneData = {
  id: string;
  start: number; // segundos, no tempo global da composição
  dur: number;
  voiceStart: number; // atraso da voz dentro da cena
  bg?: string;
  ground?: boolean | number;
  cam?: Cam;
  items: Item[];
  words: Word[];
  caption?: boolean;
  flash?: boolean;
  freezeAt?: number | null;
  unfreezeAt?: number | null;
  freezeX?: number;
  freezeY?: number;
  fit?: {z: number; dx: number} | null; // só nos Shorts (pipeline/shortfit.py)
};

export type EpisodeProps = {
  id: string;
  title: string;
  fps: number;
  audio: string; // caminho em public/
  scenes: SceneData[];
  captions?: 'long' | 'short' | 'none';
  accent?: string;
  header?: string; // título fixo no topo (Shorts)
  footer?: string;
  thumb?: {bg?: string; items: Item[]; ground?: boolean | number};
};
