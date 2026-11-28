import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {useFont} from './Cards';
import DATA from './bx.json';

// "Brain explains": the painted Brain mascot hosts a short first-person psychology fact.
// Data (lines with key text + mood, caption chunks, sfx, total) comes from bx.json.

type Line = {id: string; say: string; key: string; mood: string; start: number; dur: number};
type Cap = {text: string; start: number; end: number};
type Fx = {at: number; f: string; v: number};
const D = DATA as unknown as {lines: Line[]; caps: Cap[]; sfx: Fx[]; total: number};
export const BRAINEX_FRAMES = Math.ceil(D.total * 30);

const cl = (x: number) => Math.max(0, Math.min(1, x));
const easeOut = (x: number) => 1 - (1 - cl(x)) ** 3;
const spring = (x: number) => {
  const k = cl(x);
  return 1 - Math.exp(-6 * k) * Math.cos(9 * k);
};

const BG: Record<string, [string, string]> = {
  night: ['#0b1030', '#1d2a5c'],
  sly: ['#161a3d', '#3a2a63'],
  wave: ['#3b2a7a', '#7a4fc9'],
  point: ['#24306e', '#4d63c9'],
  stamp: ['#2b2350', '#5b3d8f'],
  alarm: ['#3a0c18', '#8a1c2c'],
  happy: ['#7a4a12', '#e0a23a'],
};

const lineAt = (t: number) => {
  let cur = D.lines[0];
  for (const l of D.lines) if (t >= l.start - 0.25) cur = l;
  return cur;
};

const Stars: React.FC<{t: number; op: number}> = ({t, op}) => (
  <AbsoluteFill style={{opacity: op}}>
    {Array.from({length: 40}).map((_, i) => {
      const x = (i * 263) % 1080, y = (i * 571) % 1300;
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.3 + i));
      return <div key={i} style={{position: 'absolute', left: x, top: y, width: 5, height: 5, borderRadius: 5, background: '#fff', opacity: tw}} />;
    })}
    <div style={{position: 'absolute', left: 120, top: 640, width: 150, height: 150, borderRadius: 150, boxShadow: '-34px 18px 0 0 #ffe9a8', transform: 'rotate(-15deg)'}} />
  </AbsoluteFill>
);

export const BrainEx: React.FC = () => {
  useFont();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const L = lineAt(t);
  const li = D.lines.indexOf(L);
  const lt = t - L.start + 0.25;
  const prev = li > 0 ? D.lines[li - 1] : L;
  const mix = easeOut(lt / 0.5);
  const [a0, b0] = BG[prev.mood] ?? BG.point;
  const [a1, b1] = BG[L.mood] ?? BG.point;
  const speaking = t >= L.start && t < L.start + L.dur;

  // Brain placement: hidden low during the 3 AM hook, peeking at "sly", full size from line 03.
  const appear = D.lines[2].start - 0.2;
  const peek = t < appear ? (li === 1 ? 0.55 * easeOut((t - L.start) / 0.8) : 0) : 1;
  const pop = t >= appear ? spring((t - appear) / 0.9) : 0;
  const rise = t < appear ? peek : 1;
  let y = 1950 - rise * 1000;
  let sc = 1 + (speaking ? Math.sin(t * 14) * 0.012 : 0);
  let rot = Math.sin(t * 1.6) * 3;
  let x = t >= appear ? 430 * (1 - easeOut((t - appear) / 0.55)) : 0;
  if (t >= appear) sc *= 0.8 + 0.2 * pop;
  if (t < appear && li === 1) { const k = easeOut((t - L.start) / 0.8); y = 900; x = 760 - 330 * k; rot = -22 + Math.sin(t * 1.6) * 3; }
  if (L.mood === 'sly') rot += 10;
  if (L.mood === 'alarm') { x = Math.sin(t * 40) * 10 * cl(1 - (lt - 0.3) / 1.6); rot += Math.sin(t * 35) * 2; }
  if (L.mood === 'happy') y -= Math.abs(Math.sin(lt * 5)) * 50 * cl(1 - lt / 1.5);
  if (L.mood === 'wave') sc *= 1 + 0.06 * Math.max(0, Math.sin(lt * 6)) * cl(1 - lt / 1.2);
  if (L.mood === 'point') rot -= 6;
  y += Math.sin(t * 2.1) * 12;

  const keyIn = spring((t - L.start + 0.1) / 0.6);
  const cap = D.caps.find((c) => t >= c.start && t < c.end);
  const fade = cl((t - (D.total - 0.9)) / 0.8);
  const nightOp = L.mood === 'night' ? mix : prev.mood === 'night' ? 1 - mix : 0;
  const alarmPulse = L.mood === 'alarm' ? (0.35 + 0.35 * Math.abs(Math.sin(t * 6))) * mix : 0;

  const keyStyle: React.CSSProperties = {
    position: 'absolute', left: 60, right: 60, top: 300, textAlign: 'center', color: '#fff', fontWeight: 900,
    fontSize: L.key.length > 16 ? 82 : 112, lineHeight: 1.1, letterSpacing: 1,
    transform: `scale(${0.6 + 0.4 * keyIn}) rotate(${L.mood === 'sly' ? -3 : 0}deg)`, opacity: cl(keyIn * 1.5),
    textShadow: '0 6px 0 rgba(0,0,0,0.25), 0 0 40px rgba(0,0,0,0.35)',
  };

  return (
    <AbsoluteFill style={{fontFamily: '"Noto Sans SC", sans-serif', overflow: 'hidden'}}>
      <AbsoluteFill style={{background: `linear-gradient(170deg, ${a0}, ${b0})`}} />
      <AbsoluteFill style={{background: `linear-gradient(170deg, ${a1}, ${b1})`, opacity: mix}} />
      <Stars t={t} op={nightOp} />
      <AbsoluteFill style={{boxShadow: `inset 0 0 160px 40px rgba(255,40,60,${alarmPulse})`}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,0.45) 100%)'}} />

      <div style={{position: 'absolute', top: 120, left: 0, right: 0, textAlign: 'center', color: 'rgba(255,255,255,0.7)', fontSize: 34, fontWeight: 700, letterSpacing: 4}}>脑子说明书 · BRAIN MANUAL</div>

      {L.id === '01' ? (
        <div style={{...keyStyle, top: 330, fontSize: 190, fontVariantNumeric: 'tabular-nums', color: '#ffe9a8', textShadow: '0 0 50px rgba(255,220,120,0.6)'}}>{L.key}</div>
      ) : L.id === '05' ? (
        <div style={{position: 'absolute', left: 140, right: 140, top: 260, height: 330, background: '#f4ecd8', borderRadius: 18, transform: `rotate(-3deg) scale(${0.7 + 0.3 * keyIn})`, opacity: cl(keyIn * 1.5), boxShadow: '0 20px 40px rgba(0,0,0,0.35)'}}>
          <div style={{position: 'absolute', top: 34, left: 40, right: 40, color: '#5a4a35', fontSize: 40, fontWeight: 700}}>📁 memory_2015.cringe</div>
          {[0, 1, 2].map((k) => <div key={k} style={{position: 'absolute', top: 120 + k * 50, left: 40, right: 80 + k * 60, height: 18, borderRadius: 9, background: '#d8ccb0'}} />)}
          <div style={{position: 'absolute', right: 20, bottom: 30, color: '#d8243a', border: '8px solid #d8243a', borderRadius: 14, padding: '4px 18px', fontSize: 54, fontWeight: 900,
            transform: `rotate(-14deg) scale(${t > L.start + 1.2 ? 1 + 1.5 * (1 - easeOut((t - L.start - 1.2) / 0.18)) : 0})`}}>SAVED IN BOLD</div>
        </div>
      ) : L.id === '10' ? (
        <div style={{position: 'absolute', left: 90, right: 90, top: 270, padding: '40px 40px', background: '#fff', color: '#1d2a5c', borderRadius: 50, textAlign: 'center', fontSize: 86, fontWeight: 900, lineHeight: 1.1,
          transform: `scale(${0.6 + 0.4 * keyIn})`, opacity: cl(keyIn * 1.5), boxShadow: '0 16px 40px rgba(0,0,0,0.3)'}}>THANKS, BRAIN.<br />NOT NOW. ✋</div>
      ) : (
        <div style={keyStyle}>{L.mood === 'alarm' ? '🚨 ' : ''}{L.key}</div>
      )}

      <Img src={staticFile('bx/brain.png')} style={{position: 'absolute', left: 540 - 330 + x, top: y, width: 660, transform: `rotate(${rot}deg) scale(${sc})`, transformOrigin: '50% 80%', filter: 'drop-shadow(0 24px 30px rgba(0,0,0,0.4))'}} />

      {cap ? (
        <div style={{position: 'absolute', left: 60, right: 60, top: 1560, textAlign: 'center', color: '#fff', fontSize: 54, fontWeight: 700, lineHeight: 1.3, textShadow: '0 3px 8px rgba(0,0,0,0.9), 0 0 20px rgba(0,0,0,0.6)'}}>{cap.text}</div>
      ) : null}

      <AbsoluteFill style={{background: '#000', opacity: fade}} />
      <Audio src={staticFile('bx/voice.wav')} />
      {D.sfx.map((s, j) => (
        <Sequence key={j} from={Math.max(0, Math.round(s.at * fps))} durationInFrames={Math.round(3 * fps)}>
          <Audio src={staticFile(`sfx2/${s.f}.wav`)} volume={s.v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
