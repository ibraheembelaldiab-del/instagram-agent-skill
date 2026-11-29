import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {useFont} from './Cards';
import DATA from './bx.json';

// "Brain explains" v2: painted Brain host + free stock clips (Pixabay, free for commercial use, no
// attribution needed) behind some lines, more Brain motion (spin, squash, shake, sticker mode) and props.

type Line = {id: string; say: string; key: string; mood: string; start: number; dur: number};
type Cap = {text: string; start: number; end: number};
type Fx = {at: number; f: string; v: number};
const D = DATA as unknown as {lines: Line[]; caps: Cap[]; sfx: Fx[]; total: number};
export const BRAINEX2_FRAMES = Math.ceil(D.total * 30);

const ST = (id: string) => D.lines.find((l) => l.id === id)!.start;
// Stock clips: [file, from, to, playbackRate, tint]
const CLIPS: [string, number, number, number, string][] = [
  ['bx/c169445.mp4', 0, 1.4, 1, 'rgba(10,15,40,0.35)'],
  ['bx/c345078.mp4', 1.4, 3.1, 1, 'rgba(10,15,40,0.35)'],
  ['bx/c272238.mp4', 3.1, ST('03') - 0.3, 0.8, 'rgba(10,15,50,0.45)'],
  ['bx/c202753.mp4', ST('06') + 4.2, ST('07') - 0.3, 0.9, 'rgba(120,0,20,0.35)'],
  ['bx/c263011.mp4', ST('07') - 0.3, ST('08') - 0.3, 0.6, 'rgba(10,15,50,0.4)'],
  ['bx/c183448.mp4', ST('08') - 0.3, ST('09') - 0.2, 1, 'rgba(60,30,0,0.25)'],
  ['bx/c379540.mp4', ST('09') - 0.2, ST('10') - 0.3, 1, 'rgba(20,10,40,0.3)'],
];

const cl = (x: number) => Math.max(0, Math.min(1, x));
const easeOut = (x: number) => 1 - (1 - cl(x)) ** 3;
const easeIO = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const spring = (x: number) => {
  const k = cl(x);
  return 1 - Math.exp(-6 * k) * Math.cos(9 * k);
};

const BG: Record<string, [string, string]> = {
  night: ['#0b1030', '#1d2a5c'], sly: ['#161a3d', '#3a2a63'], wave: ['#3b2a7a', '#7a4fc9'], point: ['#24306e', '#4d63c9'],
  stamp: ['#2b2350', '#5b3d8f'], alarm: ['#3a0c18', '#8a1c2c'], happy: ['#7a4a12', '#e0a23a'],
};

const lineAt = (t: number) => {
  let cur = D.lines[0];
  for (const l of D.lines) if (t >= l.start - 0.25) cur = l;
  return cur;
};

const Drop: React.FC<{x: number; y: number; k: number}> = ({x, y, k}) => (
  <div style={{position: 'absolute', left: x, top: y + k * 60, width: 34, height: 48, opacity: 1 - k, background: 'linear-gradient(#bfe6ff,#5fb4f0)', borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%', transform: 'rotate(180deg)', borderTopLeftRadius: 0, boxShadow: '0 0 0 3px #2a6fa8'}} />
);

export const BrainEx2: React.FC<{silent?: boolean}> = ({silent = false}) => {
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
  const clip = CLIPS.find((c) => t >= c[1] && t < c[2]);
  const onClip = !!clip;

  // ---- Brain motion ----
  const appear = ST('03') - 0.2;
  let x = 0, y = 950, rot = Math.sin(t * 1.6) * 3, sc = 1, sx = 1, sy = 1, op = 1;
  if (t < appear) {
    if (L.id === '02') { const k = easeOut((t - L.start) / 0.8); y = 930; x = 760 - 330 * k; rot = -22 + Math.sin(t * 1.6) * 3; }
    else op = 0;
  } else {
    const pop = spring((t - appear) / 0.9);
    x = 430 * (1 - easeOut((t - appear) / 0.55));
    sc = 0.8 + 0.2 * pop;
  }
  if (speaking) sc *= 1 + Math.sin(t * 14) * 0.012;
  if (L.id === '03') sy *= 1 + 0.08 * Math.sin(lt * 9) * cl(1 - lt / 1.2);
  if (L.id === '04') rot += 360 * easeIO(cl((t - L.start) / 0.7));
  if (L.id === '05') { sx = -1; const b = t - (L.start + 1.2); if (b > 0 && b < 0.35) { sy *= 1 - 0.15 * Math.sin((b / 0.35) * Math.PI); sx *= 1 + 0.1 * Math.sin((b / 0.35) * Math.PI); } }
  if (L.mood === 'alarm') { x += Math.sin(t * 40) * 12 * cl(1 - (lt - 0.3) / 2); rot += Math.sin(t * 35) * 2; }
  if (L.id === '10') rot += Math.sin(lt * 5) * 6;
  if (L.id === '11') { const j = Math.abs(Math.sin(lt * 4.5)) * cl(1 - lt / 1.6); y -= j * 90; sy *= 1 + 0.12 * (j - 0.5) * cl(1 - lt / 1.6); sx *= 1 - 0.08 * (j - 0.5) * cl(1 - lt / 1.6); }
  y += Math.sin(t * 2.1) * 12;
  // Sticker mode over clips: small Brain in the bottom-right corner.
  const sticker = onClip && t >= appear;
  if (sticker) { x = 250; y = 1080; sc *= 0.5; }

  const keyIn = spring((t - L.start + 0.1) / 0.6);
  const cap = D.caps.find((c) => t >= c.start && t < c.end);
  const fade = cl((t - (D.total - 0.9)) / 0.8);
  const alarmPulse = L.mood === 'alarm' && !onClip ? (0.35 + 0.35 * Math.abs(Math.sin(t * 6))) * mix : 0;

  const keyStyle: React.CSSProperties = {
    position: 'absolute', left: 60, right: 60, top: 300, textAlign: 'center', color: '#fff', fontWeight: 900,
    fontSize: L.key.length > 16 ? 82 : 112, lineHeight: 1.1, letterSpacing: 1,
    transform: `scale(${0.6 + 0.4 * keyIn}) rotate(${L.mood === 'sly' ? -3 : 0}deg)`, opacity: cl(keyIn * 1.5),
    textShadow: '0 6px 0 rgba(0,0,0,0.3), 0 0 40px rgba(0,0,0,0.5)',
  };

  return (
    <AbsoluteFill style={{fontFamily: '"Noto Sans SC", sans-serif', overflow: 'hidden'}}>
      <AbsoluteFill style={{background: `linear-gradient(170deg, ${a0}, ${b0})`}} />
      <AbsoluteFill style={{background: `linear-gradient(170deg, ${a1}, ${b1})`, opacity: mix}} />
      <AbsoluteFill style={{boxShadow: `inset 0 0 160px 40px rgba(255,40,60,${alarmPulse})`}} />

      {CLIPS.map(([src, from, to, rate, tint], k) => {
        const f0 = Math.round(from * fps), n = Math.round((to - from) * fps);
        const lt2 = t - from;
        const zoom = 1.04 + 0.08 * cl(lt2 / (to - from));
        const fin = cl(lt2 / 0.25);
        return (
          <Sequence key={k} from={f0} durationInFrames={n}>
            <AbsoluteFill style={{opacity: fin}}>
              <OffthreadVideo src={staticFile(src)} muted playbackRate={rate} style={{width: 1080, height: 1920, objectFit: 'cover', transform: `scale(${zoom})`}} />
              <AbsoluteFill style={{background: tint}} />
              <AbsoluteFill style={{background: 'linear-gradient(rgba(0,0,0,0.55) 0%, transparent 30%, transparent 62%, rgba(0,0,0,0.7) 100%)'}} />
            </AbsoluteFill>
          </Sequence>
        );
      })}

      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,0.45) 100%)'}} />
      <div style={{position: 'absolute', top: 120, left: 0, right: 0, textAlign: 'center', color: 'rgba(255,255,255,0.75)', fontSize: 34, fontWeight: 700, letterSpacing: 4, textShadow: '0 2px 6px rgba(0,0,0,0.6)'}}>脑子说明书 · BRAIN MANUAL</div>

      {L.id === '01' ? (
        <div style={{...keyStyle, top: 330, fontSize: 190, color: '#ffe9a8', textShadow: '0 0 50px rgba(255,200,80,0.7), 0 6px 0 rgba(0,0,0,0.4)'}}>{L.key}</div>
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

      {/* props around the Brain */}
      {L.id === '04' && !sticker ? [0, 1, 2].map((k) => {
        const p = cl((t - L.start - 0.3 - k * 0.15) / 0.6);
        return <div key={k} style={{position: 'absolute', left: 230 + k * 280, top: 880 - p * 80 - (k === 1 ? 60 : 0), fontSize: 120, fontWeight: 900, color: '#ffe9a8', opacity: p * (1 - cl((t - L.start - 1.4) / 0.4)), transform: `rotate(${(k - 1) * 18}deg)`}}>?</div>;
      }) : null}
      {L.mood === 'alarm' && !onClip ? [0, 1].map((k) => <Drop key={k} x={300 + k * 430} y={930} k={((t * 1.3 + k * 0.5) % 1)} />) : null}
      {(L.id === '03' || L.id === '11') ? [0, 1, 2, 3].map((k) => {
        const tw = Math.abs(Math.sin(t * 3 + k * 1.7));
        return <div key={k} style={{position: 'absolute', left: [190, 830, 240, 860][k], top: [860, 900, 1380, 1340][k], fontSize: 70, color: '#ffe9a8', opacity: tw, transform: `scale(${0.6 + tw * 0.6})`}}>✦</div>;
      }) : null}

      <Img src={staticFile('bx/brain.png')} style={{position: 'absolute', left: 540 - 330 + x, top: y, width: 660, opacity: op,
        transform: `rotate(${rot}deg) scale(${sc * sx}, ${sc * sy})`, transformOrigin: L.id === '04' ? '50% 50%' : '50% 80%', filter: sticker ? 'drop-shadow(0 0 0 #fff) drop-shadow(0 10px 20px rgba(0,0,0,0.6))' : 'drop-shadow(0 24px 30px rgba(0,0,0,0.4))'}} />

      {cap && !silent ? (
        <div style={{position: 'absolute', left: 60, right: 60, top: 1560, textAlign: 'center', color: '#fff', fontSize: 54, fontWeight: 700, lineHeight: 1.3, textShadow: '0 3px 8px rgba(0,0,0,0.9), 0 0 20px rgba(0,0,0,0.6)'}}>{cap.text}</div>
      ) : null}

      <AbsoluteFill style={{background: '#000', opacity: fade}} />
      {silent ? null : <Audio src={staticFile('bx/voice.wav')} />}
      {(silent ? [] : D.sfx).map((s, j) => (
        <Sequence key={j} from={Math.max(0, Math.round(s.at * fps))} durationInFrames={Math.round(3 * fps)}>
          <Audio src={staticFile(`sfx2/${s.f}.wav`)} volume={s.v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
