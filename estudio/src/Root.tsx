import React from 'react';
import {AbsoluteFill, Audio, Composition, Img, Sequence, Still, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {SceneView} from './Scene';
import {Captions} from './Captions';
import type {EpisodeProps, SceneData} from './types';
import {RRect} from './rough';

loadFont({family: 'Luckiest Guy', url: staticFile('fonts/LuckiestGuy-Regular.ttf')});
loadFont({family: 'Kalam', url: staticFile('fonts/Kalam-Bold.ttf'), weight: '700'});
loadFont({family: 'Patrick Hand', url: staticFile('fonts/PatrickHand-Regular.ttf')});

const DEMO: EpisodeProps = {
  id: 'demo',
  title: 'Demo',
  fps: 30,
  audio: '',
  captions: 'long',
  accent: '#f2a541',
  scenes: [
    {
      id: 'd1',
      start: 0,
      dur: 4,
      voiceStart: 0,
      bg: 'room',
      ground: 900,
      words: [],
      items: [
        {type: 'window', x: 1350, y: 380, sky: 'night'},
        {type: 'guy', x: 760, y: 900, pose: 'wave', face: 'happy'},
        {type: 'guy', x: 1150, y: 900, pose: 'shock', face: 'shock', dir: -1, acc: ['cap'], color: '#5b8def'},
      ],
    },
  ],
};

function totalSeconds(p: EpisodeProps) {
  const last = p.scenes[p.scenes.length - 1];
  return last ? last.start + last.dur : 1;
}

const SceneWithCaptions: React.FC<{sc: SceneData; accent: string; mode: 'long' | 'short' | 'none'}> = ({sc, accent, mode}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <SceneView sc={sc} accent={accent}>
      {mode === 'long' && sc.caption !== false ? <Captions words={sc.words} t={frame / fps} mode="long" y={985} width={1920} /> : null}
    </SceneView>
  );
};

export const Episode: React.FC<EpisodeProps> = (p) => {
  const {fps} = useVideoConfig();
  const starts = p.scenes.map((s) => Math.round(s.start * fps));
  const end = Math.round(totalSeconds(p) * fps);
  return (
    <AbsoluteFill style={{background: '#f6efe1'}}>
      {p.scenes.map((sc, i) => (
        <Sequence key={sc.id} from={starts[i]} durationInFrames={Math.max(1, (starts[i + 1] ?? end) - starts[i])} layout="none">
          <SceneWithCaptions sc={sc} accent={p.accent ?? '#f2a541'} mode={p.captions ?? 'long'} />
        </Sequence>
      ))}
      {p.audio ? <Audio src={staticFile(p.audio)} /> : null}
    </AbsoluteFill>
  );
};

// ---------- Short / TikTok (1080x1920) ----------
const PANEL_W = 1080 * 1.34;
const PANEL_H = (PANEL_W * 9) / 16;
const PANEL_Y = 470;

const ShortScene: React.FC<{sc: SceneData; accent: string}> = ({sc, accent}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <>
      <div style={{position: 'absolute', left: (1080 - PANEL_W) / 2, top: PANEL_Y, width: PANEL_W, height: PANEL_H, overflow: 'hidden'}}>
        <SceneView sc={sc} accent={accent} />
      </div>
      <Captions words={sc.words} t={frame / fps} mode="short" y={PANEL_Y + PANEL_H + 190} width={1080} />
    </>
  );
};

export const Short: React.FC<EpisodeProps> = (p) => {
  const {fps} = useVideoConfig();
  const frame = useCurrentFrame();
  const starts = p.scenes.map((s) => Math.round(s.start * fps));
  const end = Math.round(totalSeconds(p) * fps);
  const accent = p.accent ?? '#f2a541';
  const header = p.header ?? p.title;
  const wob = Math.sin(frame / 9) * 1.2;
  return (
    <AbsoluteFill style={{background: '#f6efe1'}}>
      <Img src={staticFile('paper.png')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', mixBlendMode: 'multiply', opacity: 0.5}} />
      <div style={{position: 'absolute', top: 90, height: 330, left: 50, right: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', transform: `rotate(${wob}deg)`}}>
        <span
          style={{
            fontFamily: 'Luckiest Guy',
            fontSize: header.length > 30 ? 104 : 120,
            lineHeight: 1.05,
            color: accent,
            WebkitTextStroke: '14px #1f1d1a',
            paintOrder: 'stroke fill',
            textShadow: '0 8px 0 rgba(0,0,0,0.2)',
          }}
        >
          {header.toUpperCase()}
        </span>
      </div>
      {p.scenes.map((sc, i) => (
        <Sequence key={sc.id} from={starts[i]} durationInFrames={Math.max(1, (starts[i + 1] ?? end) - starts[i])} layout="none">
          <ShortScene sc={sc} accent={accent} />
        </Sequence>
      ))}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
        <RRect x={(1080 - PANEL_W) / 2 + 2} y={PANEL_Y} w={PANEL_W - 4} h={PANEL_H} o={{strokeWidth: 10, roughness: 1.4}} k={7} />
      </svg>
      <div style={{position: 'absolute', bottom: 150, left: 0, right: 0, textAlign: 'center', fontFamily: 'Kalam', fontWeight: 700, fontSize: 48, color: '#1f1d1a', opacity: 0.75}}>
        {p.footer ?? 'follow for more what-ifs'}
      </div>
      <div style={{position: 'absolute', left: 0, bottom: 0, height: 14, width: `${(frame / Math.max(1, end)) * 100}%`, background: accent}} />
      {p.audio ? <Audio src={staticFile(p.audio)} /> : null}
    </AbsoluteFill>
  );
};

// ---------- Miniatura (1280x720) ----------
type ArtProps = {scene: SceneData; vb: number[]; accent?: string; frame?: number};
const ART_DEMO: ArtProps = {scene: {id: 'art', start: 0, dur: 5, voiceStart: 0, bg: 'tblue', words: [], items: [{type: 'guy', x: 400, y: 900, s: 2, pose: 'wave', face: 'happy'}]}, vb: [0, 140, 800, 800]};

export const Art: React.FC<ArtProps> = ({scene, vb, accent, frame}) => <SceneView sc={scene} accent={accent ?? '#f2a541'} frameOverride={frame ?? 45} vb={vb} />;

export const Thumb: React.FC<EpisodeProps> = (p) => {
  const th = p.thumb ?? {items: [], bg: 'yellow'};
  const sc: SceneData = {id: 'thumb', start: 0, dur: 10, voiceStart: 0, bg: th.bg ?? 'yellow', ground: th.ground, items: th.items, words: [], cam: {z0: 1, z1: 1}};
  return (
    <AbsoluteFill>
      <SceneView sc={sc} accent={p.accent ?? '#f2a541'} frameOverride={45} />
    </AbsoluteFill>
  );
};

import {POSES} from './poses';
const SheetC: React.FC = () => {
  const names = Object.keys(POSES);
  const faces = ['neutral', 'happy', 'grin', 'wow', 'shock', 'excited', 'sad', 'worried', 'scared', 'sleepy', 'tired', 'asleep', 'think', 'smirk', 'angry', 'determined', 'blank', 'cry', 'dizzy', 'love', 'proud'];
  const per = 8;
  const items = names.map((n, i) => ({type: 'guy', x: 130 + (i % per) * 235, y: 330 + Math.floor(i / per) * 255, s: 0.45, pose: n, face: faces[i % faces.length], label: `${n}/${faces[i % faces.length]}`, shirt: i % 2 ? '#5b8def' : undefined, acc: i % 3 === 0 ? ['beanie'] : i % 3 === 1 ? ['cap'] : ['glasses', 'hair'], hold: n === 'phone' ? 'phone' : n === 'read' ? 'book' : n === 'sweep' ? 'broom' : n === 'mic' ? 'mic' : n === 'hold' ? 'mug' : undefined}));
  const sc: SceneData = {id: 'sheet', start: 0, dur: 10, voiceStart: 0, bg: 'paper', items, words: [], cam: {z0: 1, z1: 1}};
  return <SceneView sc={sc} accent="#f2a541" frameOverride={20} />;
};

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="Episode"
      component={Episode}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={120}
      defaultProps={DEMO}
      calculateMetadata={({props}) => ({durationInFrames: Math.max(1, Math.round(totalSeconds(props) * props.fps)), fps: props.fps})}
    />
    <Composition
      id="Short"
      component={Short}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={120}
      defaultProps={DEMO}
      calculateMetadata={({props}) => ({durationInFrames: Math.max(1, Math.round(totalSeconds(props) * props.fps)), fps: props.fps})}
    />
    <Still id="Sheet" component={SheetC} width={1920} height={1080} />
    <Still id="Avatar" component={Art} width={800} height={800} defaultProps={ART_DEMO} />
    <Still id="Banner" component={Art} width={2560} height={1440} defaultProps={{...ART_DEMO, vb: [0, 0, 2560, 1440]}} />
    <Still id="Thumb" component={Thumb} width={1280} height={720} defaultProps={DEMO} />
  </>
);
