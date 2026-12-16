// Workbench manifest (video-shotcraft references/workbench.md §2). Same-source rule: every table
// is imported from timeline.ts / sfx.ts; nothing here is a second copy of the timing.
import React from 'react';
import { AUDIO_START_SEC, FPS, H, SHOTS, TOTAL, W, beatF } from './timeline';
import { CUES, cueFrom } from './sfx';
import { Promo } from './Promo';
import { S1Orbit } from './shots/S1Orbit';
import { S2Line } from './shots/S2Line';
import { S3Drive } from './shots/S3Drive';
import { S4Destroy } from './shots/S4Destroy';
import { S6Scrub } from './shots/S6Scrub';
import { S8Box } from './shots/S8Box';
import { S9Stamp } from './shots/S9Stamp';
import { RodCut } from './components/RodCut';
import { S3Bento } from './shots/S3Bento';
import { S4Open } from './shots/S4Open';
import { S8Pdf } from './shots/S8Pdf';

const len = (k: keyof typeof SHOTS) => SHOTS[k].to - SHOTS[k].from;
export const CutOpenToDrive: React.FC = () =>
  React.createElement(RodCut, { before: React.createElement(S4Open), beforeFrame: len('s4_open') - 1, after: React.createElement(S3Drive), afterFrame: 0 });
export const CutPdfToScrub: React.FC = () =>
  React.createElement(RodCut, { before: React.createElement(S8Pdf), beforeFrame: len('s8_pdf') - 1, after: React.createElement(S6Scrub), afterFrame: 0 });
export const CutScrubToBox: React.FC = () =>
  React.createElement(RodCut, { before: React.createElement(S6Scrub), beforeFrame: len('s10_scrub') - 1, after: React.createElement(S8Box), afterFrame: 0 });

const shot = (id: keyof typeof SHOTS, label: string, component: React.FC) => ({ id, label, from: SHOTS[id].from, duration: len(id), component });

export const WORKBENCH = {
  name: 'Anugerah · portfolio promo v2 (Hands-on, bento)',
  fps: FPS, width: W, height: H,
  total: TOTAL,
  background: '#ffffff',
  shots: [
    shot('s1_orbit', 'S1 Orbit (carousel-3d)', S1Orbit),
    shot('s2_line', 'S2 Divider line (line-carry)', S2Line),
    shot('s3_bento', 'S3 Bento lights up (bento-light-up)', S3Bento),
    shot('s4_open', 'S4 Open Creatist (type-and-filter)', S4Open),
    shot('s6_drive', 'S6 Car drive (multiplane)', S3Drive),
    shot('s7_destroy', 'S7 Destroy (bullet-time)', S4Destroy),
    shot('s8_pdf', 'S8 PDF guide (card-stack)', S8Pdf),
    shot('s10_scrub', 'S10 Scrub (timeline-travel)', S6Scrub),
    shot('s12_box', 'S12 Box (contact-shadow-lift)', S8Box),
    shot('s13_stamp', 'S13 Stamp (misregistration-hit)', S9Stamp),
  ],
  transitions: [
    { id: 'cut1', label: 'Rod cut 1 (invisible-cut)', from: SHOTS.s5_cut.from, duration: len('s5_cut'), component: CutOpenToDrive },
    { id: 'cut2', label: 'Rod cut 2 (invisible-cut)', from: SHOTS.s9_cut.from, duration: len('s9_cut'), component: CutPdfToScrub, cardId: 'cut1' },
    { id: 'cut3', label: 'Rod cut 3 (invisible-cut)', from: SHOTS.s11_cut.from, duration: len('s11_cut'), component: CutScrubToBox, cardId: 'cut1' },
  ],
  captions: [],
  overlays: [],
  sfx: CUES.map((c) => ({ from: cueFrom(c), duration: Math.round((c.dur ?? 1.2) * FPS), src: c.src, volume: c.volume * 0.75, label: c.note })),
  bgm: [{ from: 0, duration: TOTAL, src: 'audio/house-vibez.mp3', volume: 0.36 * 0.75, startFrom: Math.round(AUDIO_START_SEC * FPS), fadeOutFrom: beatF(181) }],
  original: Promo,
};
