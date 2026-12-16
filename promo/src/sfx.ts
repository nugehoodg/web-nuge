// Central SFX table. Every entry is pinned so the sample's measured energy peak
// (public/audio/sfx/audio-manifest.json → analysis.energy_peak_seconds) lands on the action frame.
// Action frames derive from SHOTS / beatF only — never bare numbers.
import { AUDIO_CHAIN_DELAY_SEC, FPS, SHOTS, beatF } from './timeline';
import { BENTO_TICKS } from './shots/S3Bento';
import { PDF_LANDINGS } from './shots/S8Pdf';

export type Cue = { at: number; src: string; peak: number; volume: number; note: string; dur?: number };
const TAP = { src: 'audio/sfx/fs-670000.norm.mp3', peak: 0.035 }; // Lego click (short) — toy-hand tap
const TICK = { src: 'audio/sfx/fs-233653.norm.mp3', peak: 0.025 }; // LEGO click 5 — light ticks
const SWOOSH = { src: 'audio/sfx/fs-264591.norm.mp3', peak: 0.105 }; // belt swoosh — rod past the lens
const AIR = { src: 'audio/sfx/fs-878248.norm.mp3', peak: 0.035 }; // micro swish — ring opens / push-in
const MARKER = { src: 'audio/sfx/fs-321137.norm.mp3', peak: 0.215 }; // Sharpie drawing — the line
const CAR = { src: 'audio/sfx/fs-745182.norm.mp3', peak: 0.665 }; // toy car rolling
const BOING = { src: 'audio/sfx/fs-472478.norm.mp3', peak: 0.175 }; // battery spring boing — road hop
const FLAP = { src: 'audio/sfx/fs-676456.norm.mp3', peak: 0.235 }; // paper flapping — designs take off
const REWIND = { src: 'audio/sfx/fs-842582.norm.mp3', peak: 0.155 }; // vinyl rewind — time freezes
const REVERSE = { src: 'audio/sfx/fs-503813.norm.mp3', peak: 0.335 }; // reverse fx — swell into landing
const PILE = { src: 'audio/sfx/fs-416416.norm.mp3', peak: 0.085 }; // paper stack drop — landing
const RUSTLE = { src: 'audio/sfx/fs-334212.norm.mp3', peak: 0.095 }; // cardboard rustle — lift
const THUMP = { src: 'audio/sfx/fs-683031.norm.mp3', peak: 0.185 }; // thump — stamp hit

const DEAL = { src: 'audio/sfx/fs-571577.norm.mp3', peak: 0.335 }; // playing card deal — a page lands on the stack
const SLIDE = { src: 'audio/sfx/fs-648387.norm.mp3', peak: 0.335 }; // paper on paper — the cover slides out

const s = SHOTS;
// v2 storyboard cues (DESIGN-SPEC "v2 update")
export const CUES: Cue[] = [
  { at: beatF(97), ...TAP, volume: 1.0, note: 's1 hand taps, ring blooms' },
  { at: beatF(97) + 3, ...AIR, volume: 0.9, note: 's1 ring opens' },
  { at: s.s2_line.from + 6, ...MARKER, volume: 1, note: 's2 divider drawn (pen scratch 1)' },
  { at: s.s2_line.from + 30, ...MARKER, volume: 1, note: 's2 line turns down (2)' },
  { at: s.s2_line.from + 54, ...MARKER, volume: 0.9, note: 's2 descent (3)' },
  { at: s.s2_line.from + 84, ...TICK, volume: 1.0, note: 's2 line closes onto the road (light knock)' },
  // s3: a soft pen tick as each tile's outline starts; quieter each time (anti machine-gun)
  ...BENTO_TICKS.filter((_, i) => i % 2 === 0).map((at, k) => ({ at, ...TICK, volume: +(1.0 - k * 0.07).toFixed(2), note: 's3 tile outline tick ' + (k + 1) })),
  { at: beatF(119), ...TAP, volume: 1.0, note: 's4 hand taps Creatist' },
  { at: beatF(119) + 10, ...AIR, volume: 0.9, note: 's4 push into the project' },
  { at: s.s5_cut.from + 7, ...SWOOSH, volume: 0.6, note: 's5 rod sweeps past the lens' },
  { at: s.s6_drive.from + 4, ...TAP, volume: 1.0, note: 's6 hand grabs the car' },
  { at: s.s6_drive.from + 40, ...CAR, volume: 0.9, note: 's6 car rolls', dur: 1.4 },
  { at: beatF(132), ...BOING, volume: 0.85, note: 's6 road hop 1' },
  { at: beatF(136), ...BOING, volume: 0.7, note: 's6 road hop 2 (quieter)' },
  { at: beatF(140), ...TAP, volume: 1.0, note: 's7 hand taps Destroy' },
  { at: beatF(140) + 4, ...FLAP, volume: 0.9, note: 's7 tiles take off' },
  { at: beatF(142), ...REWIND, volume: 0.8, note: 's7 time freezes' },
  { at: beatF(148), ...REVERSE, volume: 0.6, note: 's7 swell peaks into the landing' },
  { at: beatF(148), ...PILE, volume: 0.75, note: 's7 tiles land on the road (impact #1)' },
  { at: beatF(152), ...TAP, volume: 1.0, note: 's8 hand taps Print PDF' },
  // s8: pages landing on the stack, every other page, quieter as they speed up
  // landings closer than 5f merge into one (the last pages arrive almost together)
  ...PDF_LANDINGS.filter((at, i, all) => i === 0 || at - all[i - 1] >= 5).map((at, k) => ({ at, ...DEAL, volume: +(0.9 - k * 0.1).toFixed(2), note: 's8 page lands ' + (k + 1) })),
  { at: beatF(156), ...AIR, volume: 0.9, note: 's8 the stack fans out' },
  { at: beatF(157), ...SLIDE, volume: 0.9, note: 's8 the cover slides out' },
  { at: s.s9_cut.from + 7, ...SWOOSH, volume: 0.6, note: 's9 rod sweeps past the lens' },
  { at: s.s10_scrub.from + 1, ...TAP, volume: 1.0, note: 's10 hand grabs the playhead' },
  { at: beatF(161), ...TICK, volume: 1.0, note: 's10 clip 2' },
  { at: beatF(162), ...TICK, volume: 0.9, note: 's10 clip 3' },
  { at: beatF(163), ...TICK, volume: 0.8, note: 's10 clip 4' },
  { at: beatF(164), ...AIR, volume: 0.9, note: 's10 push into the preview' },
  { at: s.s11_cut.from + 7, ...SWOOSH, volume: 0.55, note: 's11 rod sweeps past the lens' },
  { at: beatF(168), ...TAP, volume: 1.0, note: 's12 poke camera' },
  { at: beatF(168) + 4, ...RUSTLE, volume: 1, note: 's12 camera lifts' },
  { at: beatF(170), ...TAP, volume: 0.9, note: 's12 poke controller' },
  { at: beatF(170) + 4, ...RUSTLE, volume: 0.9, note: 's12 controller lifts' },
  { at: beatF(172), ...TAP, volume: 0.95, note: 's12 poke photo' },
  { at: beatF(172) + 4, ...RUSTLE, volume: 1, note: 's12 photo lifts (About Me)' },
  { at: beatF(178), ...THUMP, volume: 0.9, note: 's13 stamp hits (impact #2)' },
];
// peak lands on the action frame, minus the measured audio-chain delay of the encoded output
export const cueFrom = (c: Cue) => Math.max(0, Math.round(c.at - (c.peak + AUDIO_CHAIN_DELAY_SEC) * FPS));
