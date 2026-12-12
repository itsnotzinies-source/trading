// Poses do boneco. Ângulos em graus.
// Pernas: 0 = para baixo, positivo = para a frente (na direção para onde olha).
// Braços: relativos ao tronco (0 = caído ao longo do corpo, 90 = em frente, 180 = para cima).
// Membros com prefixo "l" são os de trás; "r" os da frente. Ângulos negativos no braço de trás
// espelham o da frente e dão a leitura "de frente" (ex.: braços em Y).
// knee (lk/rk) e cotovelo (le/re): dobra. Joelho positivo dobra a canela para trás;
// cotovelo positivo levanta o antebraço para a frente.

export type Pose = {
  lean: number;
  head: number;
  ls: number;
  le: number;
  rs: number;
  re: number;
  lh: number;
  lk: number;
  rh: number;
  rk: number;
  dy: number; // deslocamento vertical (negativo = para cima)
  rot: number; // rotação do corpo inteiro em torno da anca
  free: number; // 1 = não encosta os pés ao chão automaticamente
};

const Z: Pose = {lean: 0, head: 0, ls: -10, le: 10, rs: 10, re: 10, lh: -5, lk: 2, rh: 5, rk: 2, dy: 0, rot: 0, free: 0};
const P = (o: Partial<Pose>): Pose => ({...Z, ...o});

export const POSES: Record<string, Pose> = {
  stand: P({}),
  hips: P({ls: -40, le: -120, rs: 40, re: 120, lh: -9, rh: 9}),
  wave: P({rs: 118, re: 52}),
  shock: P({lean: -4, head: -6, ls: -128, le: -28, rs: 128, re: 28, lh: -12, rh: 12}),
  cheer: P({ls: -140, le: -18, rs: 140, re: 18, lh: -10, rh: 10}),
  point: P({rs: 95, re: 0, ls: -8, le: 10}),
  pointUp: P({rs: 128, re: 40, ls: -8, le: 10, head: -12}),
  pointBack: P({ls: -95, le: 0, rs: 10, re: 10, head: -5}),
  present: P({rs: 70, re: 30, ls: -20, le: 20, lh: -8, rh: 8}),
  think: P({head: 10, rs: 45, re: 140, ls: 20, le: 95}),
  shrug: P({head: 12, ls: -50, le: -100, rs: 50, re: 100, lh: -8, rh: 8}),
  facepalm: P({head: 22, rs: 62, re: 150, ls: -6, le: 8}),
  sad: P({lean: 8, head: 25, ls: -3, le: 5, rs: 3, re: 5, lh: -3, rh: 3}),
  tired: P({lean: 12, head: 30, ls: 2, le: 0, rs: 6, re: 0, lh: -4, lk: 8, rh: 6, rk: 8}),
  stretch: P({head: -18, ls: -142, le: -20, rs: 142, re: 20, lh: -6, rh: 6}),
  hold: P({ls: 55, le: 45, rs: 60, re: 45}),
  holdUp: P({rs: 125, re: 45, ls: -10, le: 10, head: -10}),
  phone: P({head: 18, rs: 48, re: 118, ls: -6, le: 10}),
  read: P({head: 22, ls: 40, le: 70, rs: 45, re: 70}),
  scared: P({lean: -10, head: 8, ls: 40, le: 120, rs: 50, re: 125, lh: -10, lk: 15, rh: 12, rk: 15}),
  sit: P({lean: -4, ls: 20, le: 40, rs: 30, re: 50, lh: 88, lk: 88, rh: 92, rk: 92, free: 1, dy: 0}),
  sitThink: P({lean: 6, head: 10, ls: 30, le: 60, rs: 45, re: 140, lh: 88, lk: 88, rh: 92, rk: 92, free: 1}),
  sitSad: P({lean: 18, head: 28, ls: 10, le: 20, rs: 15, re: 20, lh: 88, lk: 88, rh: 92, rk: 92, free: 1}),
  type: P({lean: 6, head: 12, ls: 52, le: 55, rs: 58, re: 50, lh: 88, lk: 88, rh: 92, rk: 92, free: 1}),
  sitPhone: P({lean: 6, head: 20, ls: 15, le: 30, rs: 48, re: 118, lh: 88, lk: 88, rh: 92, rk: 92, free: 1}),
  lie: P({rot: -90, ls: -6, le: 4, rs: 6, re: 4, lh: -2, lk: 0, rh: 2, rk: 0, free: 1, dy: 22}),
  lieAwake: P({rot: -90, head: -8, ls: -8, le: 6, rs: 8, re: 6, lh: -2, lk: 0, rh: 2, rk: 0, free: 1, dy: 22}),
  walk: P({}),
  run: P({lean: 14, le: 95, re: 95}),
  jump: P({ls: -138, le: -15, rs: 138, re: 15, lh: 20, lk: 50, rh: 30, rk: 60, free: 1}),
  fly: P({lean: 78, head: -55, rs: 178, re: 0, ls: 150, le: 10, lh: -72, lk: 8, rh: -84, rk: 16, free: 1}),
  float: P({ls: -60, le: -20, rs: 60, re: 20, lh: -14, lk: 25, rh: 10, rk: 35, free: 1}),
  fall: P({lean: -25, head: -20, ls: -130, le: -40, rs: 140, re: 40, lh: 30, lk: 40, rh: -10, rk: 50, free: 1}),
  dance: P({}),
  sweep: P({lean: 18, head: 14, ls: 60, le: 20, rs: 40, re: 30}),
  mic: P({head: 4, rs: 60, re: 100, ls: -10, le: 30}),
  bow: P({lean: 40, head: 20, ls: 10, le: 10, rs: 10, re: 10}),
  kneel: P({lean: 0, ls: -10, le: 10, rs: 40, re: 60, lh: 70, lk: 160, rh: 0, rk: 90, free: 1, dy: 70}),
  push: P({lean: 22, head: -6, ls: 85, le: 5, rs: 95, re: 5, lh: -20, lk: 10, rh: 25, rk: 5}),
  snap: P({rs: 100, re: 95, ls: -10, le: 10, head: -4}),
  catch: P({lean: 18, head: 18, ls: 60, le: 10, rs: 65, re: 10, lh: 15, lk: 30, rh: -10, rk: 20}),
  sneak: P({lean: 14, head: 6, ls: 30, le: 80, rs: 35, re: 85, lh: 18, lk: 30, rh: -12, rk: 30}),
  cane: P({lean: 18, head: 14, rs: 25, re: 10, ls: -5, le: 10, lh: -4, lk: 10, rh: 6, rk: 10}),
  celebrate: P({ls: -40, le: -60, rs: 130, re: 35}),
};

export const CYCLES = new Set(['sneakwalk', 'walk', 'run', 'type', 'wave', 'cheer', 'dance', 'float', 'fly', 'sweep', 'mic', 'shiver', 'celebrate']);

// Movimento cíclico (aditivo) aplicado por cima da pose
export function cycle(name: string, t: number, p: Pose): Pose {
  const q = {...p};
  const s = Math.sin;
  switch (name) {
    case 'walk': {
      const ph = t * Math.PI * 2 * 0.95;
      q.lh = 24 * s(ph);
      q.rh = -24 * s(ph);
      q.lk = Math.max(0, -s(ph)) * 38 + 4;
      q.rk = Math.max(0, s(ph)) * 38 + 4;
      q.ls = -22 * s(ph);
      q.rs = 22 * s(ph);
      q.le = 14;
      q.re = 14;
      q.lean = 3;
      break;
    }
    case 'sneakwalk': {
      const ph = t * Math.PI * 2 * 0.6;
      q.lean = 16;
      q.head = 6;
      q.lh = 18 * s(ph) + 6;
      q.rh = -18 * s(ph) + 6;
      q.lk = Math.max(0, -s(ph)) * 40 + 20;
      q.rk = Math.max(0, s(ph)) * 40 + 20;
      q.ls = 30 + 8 * s(ph);
      q.rs = 35 - 8 * s(ph);
      q.le = 85;
      q.re = 90;
      q.dy = -Math.abs(s(ph)) * 6;
      break;
    }
    case 'run': {
      const ph = t * Math.PI * 2 * 1.5;
      q.lh = 42 * s(ph) + 8;
      q.rh = -42 * s(ph) + 8;
      q.lk = Math.max(0, -s(ph)) * 85 + 12;
      q.rk = Math.max(0, s(ph)) * 85 + 12;
      q.ls = -48 * s(ph);
      q.rs = 48 * s(ph);
      q.dy = -Math.abs(s(ph)) * 14;
      break;
    }
    case 'type':
      q.re += s(t * 26) * 7;
      q.le += s(t * 23 + 1.3) * 7;
      break;
    case 'wave':
      q.re = 52 + s(t * 11) * 26;
      break;
    case 'cheer':
      q.dy = -Math.abs(s(t * 6)) * 26;
      q.free = 1;
      q.rs = 140 + s(t * 12) * 8;
      q.ls = -140 - s(t * 12) * 8;
      break;
    case 'celebrate':
      q.rs = 130 + s(t * 10) * 12;
      q.re = 20 + s(t * 10) * 20;
      q.dy = -Math.abs(s(t * 5)) * 10;
      break;
    case 'dance': {
      const ph = t * Math.PI * 2 * 1.1;
      q.rs = 120 + 50 * s(ph);
      q.ls = -120 + 50 * s(ph);
      q.re = 40 * s(ph * 2);
      q.le = -40 * s(ph * 2);
      q.lh = -10 + 12 * s(ph);
      q.rh = 10 + 12 * s(ph);
      q.lean = 6 * s(ph);
      q.head = 10 * s(ph);
      break;
    }
    case 'float':
      q.dy = p.dy + s(t * 2.4) * 12;
      q.lk = 25 + s(t * 2.4) * 8;
      q.rk = 35 + s(t * 2.4 + 1) * 8;
      break;
    case 'fly':
      q.dy = p.dy + s(t * 3) * 10;
      q.lk = 8 + s(t * 6) * 10;
      q.rk = 16 + s(t * 6 + 1.5) * 10;
      break;
    case 'sweep':
      q.ls = 60 + s(t * 5) * 22;
      q.rs = 40 + s(t * 5) * 22;
      q.lean = 18 + s(t * 5) * 4;
      break;
    case 'mic':
      q.ls = -10 + s(t * 3) * 25;
      q.le = 30 + s(t * 4) * 30;
      q.head = 4 + s(t * 3.5) * 5;
      break;
    case 'shiver':
      q.lean = p.lean + s(t * 50) * 2;
      break;
  }
  return q;
}

export function lerpPose(a: Pose, b: Pose, k: number): Pose {
  const o = {} as Pose;
  (Object.keys(a) as (keyof Pose)[]).forEach((key) => {
    o[key] = a[key] + (b[key] - a[key]) * k;
  });
  o.free = k < 0.5 ? a.free : b.free;
  return o;
}
