import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile } from 'remotion';
import { AUDIO_START_SEC, FPS, SHOTS, TOTAL, beatF } from './timeline';
import { loadFonts } from './lib/fonts';
import { CUES, cueFrom } from './sfx';
import { S1Orbit } from './shots/S1Orbit';
import { S2Line } from './shots/S2Line';
import { S3Drive } from './shots/S3Drive';
import { S4Destroy } from './shots/S4Destroy';
import { S6Scrub } from './shots/S6Scrub';
import { RodCut } from './components/RodCut';
import { S8Box } from './shots/S8Box';
import { S9Stamp } from './shots/S9Stamp';
import { S3Bento } from './shots/S3Bento';
import { S4Open } from './shots/S4Open';
import { S8Pdf } from './shots/S8Pdf';

loadFonts();

export type PromoProps = { bgm: boolean };
// master gain: keeps the summed music + SFX under -1 dBFS (final review A1: v2 peaked at +0.2 dBFS)
export const MASTER = 0.75;
// music gain: lowered so taps, ticks and the car read over it (final review A6)
export const MUSIC = 0.36;
// Taps and ticks land on kick drums and were masked (final review v2 #7): duck the music −6 dB
// for ~80ms around each one (1f ramp in, 3f hold, 2f ramp out).
const DUCK_AT = CUES.filter((c) => /tap|grab|tick|clip [234]|poke/.test(c.note)).map((c) => c.at);
const duck = (f: number) => {
  let g = 1;
  for (const at of DUCK_AT) {
    const d = f - at;
    // −6 dB for ~80ms (measured over 30ms windows, −3 dB still left clicks 2–9 dB under the kick)
    if (d >= -1 && d <= 5) g = Math.min(g, d < 0 ? 0.7 : d <= 3 ? 0.5 : 0.5 + 0.5 * ((d - 3) / 2));
  }
  return g;
};

export const Promo: React.FC<PromoProps> = ({ bgm = true }) => {
  const len = (k: keyof typeof SHOTS) => SHOTS[k].to - SHOTS[k].from;
  const seq = (k: keyof typeof SHOTS, el: React.ReactNode) => (
    <Sequence from={SHOTS[k].from} durationInFrames={SHOTS[k].to - SHOTS[k].from} name={k}>{el}</Sequence>
  );
  return (
    <AbsoluteFill style={{ background: '#fff' }}>
      {bgm && (
        <Audio src={staticFile('audio/house-vibez.mp3')} startFrom={Math.round(AUDIO_START_SEC * FPS)}
          volume={(f) => interpolate(f, [0, 4, beatF(181), TOTAL], [0, MUSIC * MASTER, MUSIC * MASTER, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) * duck(f)} />
      )}
      {CUES.map((c, i) => (
        <Sequence key={'sfx' + i} from={cueFrom(c)} durationInFrames={Math.round((c.dur ?? 1.2) * FPS)} name={'sfx: ' + c.note} layout="none">
          <Audio src={staticFile(c.src)} volume={c.volume * MASTER} />
        </Sequence>
      ))}
      {seq('s1_orbit', <S1Orbit />)}
      {seq('s2_line', <S2Line />)}
      {seq('s3_bento', <S3Bento />)}
      {seq('s4_open', <S4Open />)}
      {seq('s5_cut', <RodCut before={<S4Open />} beforeFrame={len('s4_open') - 1} after={<S3Drive />} afterFrame={0} />)}
      {seq('s6_drive', <S3Drive />)}
      {seq('s7_destroy', <S4Destroy />)}
      {seq('s8_pdf', <S8Pdf />)}
      {seq('s9_cut', <RodCut before={<S8Pdf />} beforeFrame={len('s8_pdf') - 1} after={<S6Scrub />} afterFrame={0} />)}
      {seq('s10_scrub', <S6Scrub />)}
      {seq('s11_cut', <RodCut before={<S6Scrub />} beforeFrame={len('s10_scrub') - 1} after={<S8Box />} afterFrame={0} />)}
      {seq('s12_box', <S8Box />)}
      {seq('s13_stamp', <S9Stamp />)}
    </AbsoluteFill>
  );
};
