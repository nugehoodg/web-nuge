import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { EASE, bezier, clamp01, mix } from '../lib/motion';
import { SHOTS, localBeat } from '../timeline';
import { ToyHand, handPose } from '../components/ToyHand';
import { DESIGNS, DesignCard, G, GraphicChrome, Road } from './graphic';
import { BENTO_END_SCALE, HAND_WAIT } from './S3Bento';

// Shot 4 · type-and-filter (click-through part only; no typing — the brief has no search).
// Kept from the card: after the click, the non-target tiles leave in reading order with a tiny
// 0.4f stagger, each a 5f fade + 8px sink; the target stays in its real slot (Q9) and lifts
// (+0.02 scale, wider shadow); the click is confirmed by TWO concentric rings (3f apart, 10f each,
// radius 14→54 / 14→78); then the camera pushes 16f toward zoom 2.2 and a flash covers the page
// change (FlashCut idea: a short white flash straddling the cut). Adapted: rings in ink.
// The project view is the real screenshot of Creatist's view, entering as the site does it
// (fade + 16px rise, 0.22s), then a 1.5% settle while it holds for reading.

const SHOT = SHOTS.s4_open;
const LEN = SHOT.to - SHOT.from;
const TAP = localBeat(SHOT, 119);
const TARGET = DESIGNS[0]; // Creatist, first tile
const C = { x: TARGET.x + TARGET.w / 2, y: TARGET.y + TARGET.h / 2 };
const PUSH0 = TAP + 10, PUSH_LEN = 16;
const CUT = PUSH0 + PUSH_LEN - 2;
const PUSH_EASE = bezier(0.55, 0, 0.6, 1);
const ORDER = DESIGNS.filter((d) => d !== TARGET && d.x < 1920).sort((a, b) => (a.y - b.y) || (a.x - b.x));

export const S4Open: React.FC = () => {
  const f = useCurrentFrame();
  const p = PUSH_EASE(clamp01((f - PUSH0) / PUSH_LEN));
  const zoom = mix(BENTO_END_SCALE, 2.2, p);
  // keep the frame centred on the page, then travel the focus onto the target as we push
  const focus = { x: mix(960, C.x, p), y: mix(540, C.y, p) };
  const camT = `translate(${(960 - focus.x * zoom).toFixed(2)}px, ${(540 - focus.y * zoom).toFixed(2)}px) scale(${zoom.toFixed(4)})`;
  const lift = EASE.out(clamp01((f - TAP - 2) / 10));
  const chromeOut = 1 - clamp01((f - TAP - 3) / 8);
  // FlashCut (assets/lib): 10f, 0 → 0.85 at 40% → 0, radial — never a flat full-white frame
  const fl = (f - (CUT - 4)) / 10;
  const flash = fl <= 0 || fl >= 1 ? 0 : fl < 0.4 ? 0.85 * (fl / 0.4) : 0.85 * (1 - (fl - 0.4) / 0.6);
  const after = f >= CUT;
  // the page is already partly in on the cut frame, so the flash never sits on empty white
  const enter = EASE.out(clamp01((f - CUT + 3) / 9));
  const settle = mix(1, 1.015, EASE.smooth(clamp01((f - CUT - 7) / (LEN - CUT - 7))));
  // hand: from its waiting spot onto Creatist, tap on beat 119, then out of the way of the push
  const tapPt = { x: C.x + 40, y: C.y + 40 };
  const tapS = { x: 960 + (tapPt.x - 960) * BENTO_END_SCALE, y: 540 + (tapPt.y - 540) * BENTO_END_SCALE };
  const pose = handPose(f, [
    { f: 0, x: HAND_WAIT.x, y: HAND_WAIT.y },
    { f: TAP - 2, x: tapS.x, y: tapS.y },
    { f: TAP + 6, x: tapS.x, y: tapS.y },
    { f: TAP + 22, x: 2150, y: 1400 },
  ], [TAP]);
  const ring = (start: number, r1: number) => {
    const t = clamp01((f - start) / 10);
    if (f < start || t >= 1) return null;
    return <circle cx={tapS.x} cy={tapS.y} r={mix(14, r1, EASE.out(t))} fill="none" stroke="#0a0a0a" strokeWidth={3} opacity={1 - t} />;
  };
  return (
    <AbsoluteFill style={{ background: '#fff', overflow: 'hidden' }}>
      {!after && (
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: camT }}>
          {ORDER.map((d, i) => {
            const t = clamp01((f - TAP - 3 - i * 0.4) / 5);
            return <DesignCard key={i} d={d} style={{ left: d.x, top: d.y, opacity: 1 - t, transform: `translateY(${(8 * t).toFixed(2)}px)` }} />;
          })}
          <DesignCard d={TARGET} shadow={`0 ${(4 + 14 * lift).toFixed(1)}px ${(12 + 36 * lift).toFixed(1)}px rgba(0,0,0,${(0.12 + 0.12 * lift).toFixed(3)})`}
            style={{ left: TARGET.x, top: TARGET.y, zIndex: 3, transform: `scale(${(1 + 0.02 * lift).toFixed(4)})` }} />
          {/* the tapped tile shows its hover caption, as on the site */}
          <Img src={staticFile('textures/tile-creatist-hover.png')} style={{ position: 'absolute', left: TARGET.x, top: TARGET.y, width: TARGET.w, height: TARGET.h, zIndex: 4,
            opacity: clamp01((f - TAP) / 5), transform: `scale(${(1 + 0.02 * lift).toFixed(4)})` }} />
          <div style={{ position: 'absolute', inset: 0, opacity: chromeOut }}>
            <GraphicChrome />
            <Road carX={0} A={0} t={f / 30} />
          </div>
        </div>
      )}
      {after && (
        <div style={{ position: 'absolute', inset: 0, opacity: enter, transform: `translateY(${((1 - enter) * 16).toFixed(2)}px) scale(${settle.toFixed(4)})`, transformOrigin: '30% 30%' }}>
          <Img src={staticFile('textures/pv-creatist.png')} style={{ width: 1920, height: 1080 }} />
        </div>
      )}
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>{ring(TAP, 54)}{ring(TAP + 3, 78)}</svg>
      <ToyHand pose={pose} />
      <AbsoluteFill style={{ opacity: flash, pointerEvents: 'none',
        background: 'radial-gradient(ellipse at 50% 45%, rgba(255,255,255,0.98), rgba(255,255,255,0.55) 55%, transparent 80%)' }} />
    </AbsoluteFill>
  );
};
export const S4_G = G;
