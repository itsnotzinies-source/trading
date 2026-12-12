import {createContext} from 'react';
import type {Word} from './types';

export const SceneCtx = createContext<{t: number; words: Word[]; dur: number; fps: number; accent: string}>({
  t: 0,
  words: [],
  dur: 1,
  fps: 30,
  accent: '#f2a541',
});
