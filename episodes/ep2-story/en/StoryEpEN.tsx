import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {useFont} from './Cards';
import DATA from './ep2e.json';

// Picture-story episode (the format of the 36.7k-like "ساعة الموت" reel): AI storybook pictures with slow
// camera moves and soft crossfades, one storyteller narrator plus character voices, plain white captions,
// recorded CC0 sound effects. Data comes from ep2s.json (segments, caption chunks, sfx, total).

type Seg = {img: string; start: number; dur: number; a: [number, number, number]; b: [number, number, number]};
type Cap = {text: string; start: number; end: number};
type Fx = {at: number; f: string; v: number};
const D = DATA as unknown as {segs: Seg[]; caps: Cap[]; sfx: Fx[]; total: number; voice: string};
export const STORYEP_EN_FRAMES = Math.ceil(D.total * 30);

const cl = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);
const XF = 0.45;

const Shot: React.FC<{s: Seg; t: number}> = ({s, t}) => {
  const k = ease(cl((t - s.start) / (s.dur + XF)));
  const sc = s.a[0] + (s.b[0] - s.a[0]) * k;
  const x = s.a[1] + (s.b[1] - s.a[1]) * k;
  const y = s.a[2] + (s.b[2] - s.a[2]) * k;
  const op = cl((t - s.start) / XF);
  return (
    <AbsoluteFill style={{opacity: op}}>
      <Img src={staticFile(s.img)} style={{width: 1080, height: 1920, objectFit: 'cover', transform: `scale(${sc}) translate(${x}px, ${y}px)`, transformOrigin: '50% 50%'}} />
    </AbsoluteFill>
  );
};

export const StoryEpEN: React.FC = () => {
  useFont();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const vis = D.segs.filter((s) => t >= s.start - 0.01 && t < s.start + s.dur + XF + 0.05);
  const cap = D.caps.find((c) => t >= c.start && t < c.end);
  const fade = cl((t - (D.total - 0.8)) / 0.7);
  return (
    <AbsoluteFill style={{background: '#000', fontFamily: '"Noto Sans SC", sans-serif'}}>
      {vis.map((s, k) => <Shot key={`${s.img}${s.start}`} s={s} t={t} />)}
      {cap ? (
        <div style={{position: 'absolute', left: 70, right: 70, top: 1330, textAlign: 'center', color: '#fff', fontSize: 50, fontWeight: 700, lineHeight: 1.35, textShadow: '0 2px 6px rgba(0,0,0,0.85), 0 0 18px rgba(0,0,0,0.6)'}}>{cap.text}</div>
      ) : null}
      <AbsoluteFill style={{background: '#000', opacity: fade}} />
      <Audio src={staticFile(D.voice)} />
      {D.sfx.map((x, j) => (
        <Sequence key={j} from={Math.max(0, Math.round(x.at * fps))} durationInFrames={Math.round(3 * fps)}>
          <Audio src={staticFile(`sfx2/${x.f}.wav`)} volume={x.v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
