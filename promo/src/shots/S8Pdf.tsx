import React from 'react';
import { AbsoluteFill, Freeze, Img, spring, staticFile, useCurrentFrame } from 'remotion';
import { EASE, clamp01, mix } from '../lib/motion';
import { mulberry32 } from '../lib/rand';
import { SHOTS, localBeat } from '../timeline';
import { ToyHand, handPose } from '../components/ToyHand';
import { G, StillMedia } from './graphic';
import { S4Destroy } from './S4Destroy';

// Shot 8 · card-stack, with nine real A4 pages of the site's brand-guideline PDF.
// Kept from CardStack: two separate motions composed — each card's own entrance spring
// (damping 13, stiffness 150, from below the frame, alternating ±9° tilt that settles, vertical
// motion blur ≤10px) and ONE shared fan spring (damping 20, stiffness 95, single slight overshoot);
// entrance starts spaced with EASE.out over the stagger span (faster and faster); every landing
// presses the stack 5px (sin, 9f); stacked cards sit with deterministic ±3.2° / ±11px jitter;
// the stack tightens 2% just before the fan; fan k = i−4, rot = k·6.5°, shift = k·Δ, with the
// rotation axis at 50% 130% (a hand of cards); zIndex = i throughout; tz = i·2, perspective 1800;
// camera 1→1.06 while stacking, out to 0.88 as it fans; ground shadow 220→760; the centre card
// (the cover with the stamp) is pulled 72px along its own axis with an overshoot and a 2px ink edge;
// then it holds. Adapted: landscape A4 cards (480×339), stagger span 32f (card: 40f) and shift
// 170px so the entrance ends before the fan, which lands on beat 156; pull on beat 157.

const SHOT = SHOTS.s8_pdf;
const DESTROY_LEN = SHOTS.s7_destroy.to - SHOTS.s7_destroy.from;
const TAP = localBeat(SHOT, 152);
const FAN = localBeat(SHOT, 156);
const PULL = localBeat(SHOT, 157);
const N = 9, CW = 560, CH = 396, SPAN = 32, DX = 190; // review v2 #4/#10: cover text readable
const CX = 960, CY = 500; // review v2 #11: fan sits higher, no empty top third
const FPS = 30;
const rnd = mulberry32(80);
const JIT = Array.from({ length: N }, () => ({ r: (rnd() - 0.5) * 6.4, x: (rnd() - 0.5) * 22 }));
const startOf = (i: number) => TAP + 2 + EASE.out(i / (N - 1)) * SPAN;
/** absolute frames where each page lands on the stack (≈6f after its jump) — for the sound table */
export const PDF_LANDINGS = Array.from({ length: N }, (_, i) => SHOT.from + Math.round(startOf(i) + 6));

export const S8Pdf: React.FC = () => {
  const f = useCurrentFrame();
  const fan = spring({ frame: f - FAN, fps: FPS, config: { damping: 20, stiffness: 95 } });
  const prep = f < FAN ? 1 - 0.02 * Math.sin(Math.PI * clamp01((f - (FAN - 8)) / 8)) : 1;
  let press = 0;
  for (let i = 0; i < N; i++) {
    const land = startOf(i) + 6;
    const k = (f - land) / 9;
    if (k > 0 && k < 1) press = Math.max(press, 5 * Math.sin(k * Math.PI));
  }
  const cam = f < FAN ? mix(1, 1.06, EASE.smooth(clamp01((f - TAP) / (FAN - TAP)))) : mix(1.06, 0.88, clamp01(fan));
  const pull = spring({ frame: f - PULL, fps: FPS, config: { damping: 12, stiffness: 140 } });
  const backdrop = 1 - EASE.out(clamp01((f - TAP - 2) / 14));
  const pdfPt = { x: G.pdf.x + G.pdf.w * 0.35, y: G.pdf.y + G.pdf.h * 0.6 };
  const pose = handPose(f, [
    { f: 0, x: 1500, y: 700 },
    { f: TAP - 2, x: pdfPt.x, y: pdfPt.y },
    { f: TAP + 6, x: pdfPt.x, y: pdfPt.y },
    { f: TAP + 22, x: 2150, y: 1400 },
  ], [TAP]);
  return (
    <AbsoluteFill style={{ background: '#fff', overflow: 'hidden' }}>
      {backdrop > 0.01 && (
        <AbsoluteFill style={{ opacity: backdrop, filter: `blur(${((1 - backdrop) * 8).toFixed(1)}px)` }}>
          <StillMedia.Provider value><Freeze frame={DESTROY_LEN - 1}><S4Destroy /></Freeze></StillMedia.Provider>
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ perspective: 1800, transform: `scale(${(cam * prep).toFixed(4)})`, transformOrigin: `${CX}px ${CY + 80}px` }}>
        {/* ground contact shadow widening with the fan */}
        <div style={{ position: 'absolute', left: CX - mix(110, 380, clamp01(fan)), top: CY + CH / 2 + 26, width: 2 * mix(110, 380, clamp01(fan)), height: 34,
          borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(0,0,0,.18), rgba(0,0,0,0))', opacity: clamp01((f - TAP) / 10) }} />
        {Array.from({ length: N }, (_, i) => {
          const st = startOf(i);
          if (f < st) return null;
          const e = spring({ frame: f - st, fps: FPS, config: { damping: 13, stiffness: 150 } });
          const y = (1 - e) * 820 - press;
          const vy = Math.abs(((1 - spring({ frame: f - st + 0.5, fps: FPS, config: { damping: 13, stiffness: 150 } })) - (1 - spring({ frame: f - st - 0.5, fps: FPS, config: { damping: 13, stiffness: 150 } }))) * 820);
          const tilt = (i % 2 ? 9 : -9) * (1 - clamp01(e));
          const k = i - 4;
          const fanRot = k * 6.5 * fan, fanX = k * DX * fan;
          const stackR = JIT[i].r * (1 - clamp01(fan)), stackX = JIT[i].x * (1 - clamp01(fan));
          const isCover = i === 4;
          const out = isCover ? 72 * pull : 0;
          return (
            <div key={i} style={{
              position: 'absolute', left: CX - CW / 2, top: CY - CH / 2, width: CW, height: CH, zIndex: i,
              transformOrigin: '50% 130%',
              transform: `translate3d(${(fanX + stackX).toFixed(2)}px, ${y.toFixed(2)}px, ${i * 2}px) rotate(${(fanRot + stackR + tilt).toFixed(3)}deg) translateY(${(-out).toFixed(2)}px)`,
              boxShadow: '0 2px 6px rgba(0,0,0,.08), 0 14px 30px rgba(0,0,0,.12)',
              outline: isCover && pull > 0.02 ? `${(2 * clamp01(pull * 2)).toFixed(2)}px solid #0a0a0a` : undefined,
              filter: vy > 1 ? `blur(${Math.min(10, vy * 0.12).toFixed(1)}px)` : undefined,
              background: '#fff',
            }}>
              <Img src={staticFile(`textures/pdf/page${i}.jpg`)} style={{ width: '100%', height: '100%', display: 'block' }} />
            </div>
          );
        })}
      </AbsoluteFill>
      <ToyHand pose={pose} ripples={[{ x: pdfPt.x, y: pdfPt.y, t: (f - TAP) / 18 }]} />
    </AbsoluteFill>
  );
};
