import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { bezier, clamp01, mix } from '../lib/motion';
import { SHOTS } from '../timeline';
import { ToyHand, handPose } from '../components/ToyHand';
import { DESIGNS, DesignCard, G, GraphicChrome, ROAD_Y, Road } from './graphic';

// Shot 3 · wall-reveal-moves · bento-light-up, on the real bento grid.
// Kept from BentoLightUp: in-place reveal only (no fly-in), cells activate one after another at an
// even interval (card: 12f for 6 cells, 8–10f when there are more — here 9f), each cell's outline is
// drawn by a comet segment (pathLength 100, ~22% long, 8f) that leaves a thin edge behind; halfway
// round (+6f) the content pops up with a back-out (0.3,1.4,0.5,1) over 8f from 20px below; when all
// are lit the camera pushes 1→1.04 over 25f (bezier .33,0,.2,1); everything then holds still.
// Adapted (card pitfall: the 0.18 dark state reads as a fault on light backgrounds): cells wait as
// the site's #f2f2f2 chip grey, and the comet is ink instead of an amber glow.

const SHOT = SHOTS.s3_bento;
const LEN = SHOT.to - SHOT.from;
const STEP = 8, FIRST = 10, TRACE = 8; // review v2 #8: a real hold before the cascade (cells fade in over it)
const BACK_OUT = bezier(0.3, 1.4, 0.5, 1);
const PUSH_EASE = bezier(0.33, 0, 0.2, 1);
const VISIBLE = DESIGNS.filter((d) => d.x < 1860) // tiles that are actually on screen (no 4px sliver).sort((a, b) => (a.x - b.x) || (a.y - b.y));
const startOf = (d: (typeof DESIGNS)[number]) => FIRST + VISIBLE.indexOf(d) * STEP;
const LAST_LIT = FIRST + (VISIBLE.length - 1) * STEP + TRACE + 8;
/** frames (absolute) where each visible tile's outline starts — the sound table pins ticks here */
export const BENTO_TICKS = VISIBLE.map((d) => SHOT.from + startOf(d));
export const BENTO_PUSH_START = Math.min(LAST_LIT, LEN - 25);
/** camera scale of the reveal; shot 4 starts from where this one ends */
export const bentoScale = (f: number) => mix(1, 1.04, PUSH_EASE(clamp01((f - BENTO_PUSH_START) / 25)));
export const BENTO_END_SCALE = bentoScale(LEN);
// the hand waits beside Creatist, ready for the tap in shot 4
export const HAND_WAIT = { x: 560, y: 600 };

export const S3Bento: React.FC = () => {
  const f = useCurrentFrame();
  const s = bentoScale(f);
  const pdfIn = clamp01((f - Math.min(LAST_LIT - 4, LEN - 12)) / 10);
  const cellsIn = clamp01(f / 8);
  const pose = handPose(f, [
    { f: 0, x: G.road.x, y: G.road.y + ROAD_Y },
    { f: 22, x: HAND_WAIT.x, y: HAND_WAIT.y },
  ]);
  return (
    <AbsoluteFill style={{ background: '#fff', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `scale(${s.toFixed(4)})`, transformOrigin: '50% 50%' }}>
        {VISIBLE.map((d, i) => {
          const st = startOf(d);
          const t = f - st;
          const trace = clamp01(t / TRACE);
          const pop = t >= 6 ? BACK_OUT(clamp01((t - 6) / 8)) : 0;
          const edgeFade = 1 - clamp01((t - 20) / 10);
          const L = 2 * (d.w + d.h);
          return (
            <React.Fragment key={i}>
              {/* waiting cell: the site's chip grey, fades as the content arrives */}
              <div style={{ position: 'absolute', left: d.x, top: d.y, width: d.w, height: d.h, background: '#f2f2f2', borderRadius: 2, opacity: cellsIn * (1 - clamp01(pop)) }} />
              {pop > 0 && (
                <DesignCard d={d} style={{ left: d.x, top: d.y, opacity: clamp01(pop * 1.2), transform: `translateY(${((1 - pop) * 20).toFixed(2)}px)` }} />
              )}
              {t >= 0 && edgeFade > 0 && (
                <svg style={{ position: 'absolute', left: d.x - 2, top: d.y - 2, width: d.w + 4, height: d.h + 4, overflow: 'visible' }}>
                  {/* thin edge left behind the comet */}
                  <rect x={1} y={1} width={d.w + 2} height={d.h + 2} fill="none" stroke="#0a0a0a" strokeWidth={1.5} pathLength={100}
                    strokeDasharray={`${(trace * 100).toFixed(2)} 100`} opacity={edgeFade} />
                  {/* comet head: ~22% of the perimeter, 3px ink */}
                  {trace < 1 && (
                    <rect x={1} y={1} width={d.w + 2} height={d.h + 2} fill="none" stroke="#0a0a0a" strokeWidth={3} strokeLinecap="round" pathLength={100}
                      strokeDasharray={`22 78`} strokeDashoffset={(-(trace * 100) + 22).toFixed(2)} opacity={0.9} />
                  )}
                  <title>{`${d.title} ${L}`}</title>
                </svg>
              )}
            </React.Fragment>
          );
        })}
        <GraphicChrome pdfAlpha={pdfIn} />
        <Road carX={0} A={0} t={f / 30} />
      </AbsoluteFill>
      <ToyHand pose={pose} />
    </AbsoluteFill>
  );
};
