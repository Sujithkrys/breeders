// MustangFlowCut: the MustangBeatMe edit (same verse, same lyric cuts) rebuilt from Google Flow clips.
// Stills were made in ChatGPT, animated with Omni 1.1 Flash (hero: Veo 3.1 Quality); clips live in public/mustang/flow.
// Each cut names its clip, the second of that clip it starts from, and an optional speed.
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BreedersOutro, OUTRO_LEN, Watermark } from "../brand/Breeders";
import { ramp } from "../utils";
import { W } from "./BeatMe";
import { FilmFinish } from "./look";
import { CREAM } from "./world";

export const FLOWCUT = { fps: 30, width: 1920, height: 1080, seconds: W.end + OUTRO_LEN };

type Clip = "v01-hero-veo" | "v02-track" | "v03-desert" | "v04-cliff" | "v05-drag-1080p" | "v06-rain" | "v07-jump" | "v08-final";
type Cut = { from: number; to: number; clip: Clip; at: number; rate?: number; shake?: boolean };

const CUTS: Cut[] = [
  { from: W.beat, to: W.hate, clip: "v05-drag-1080p", at: 6.3 }, // BEAT ME: launch off the line
  { from: W.hate, to: W.never1, clip: "v06-rain", at: 0 }, // HATE ME: spray toward the lens
  { from: W.never1, to: W.will, clip: "v01-hero-veo", at: 0.95 }, // you can never BREAK ME: headlights snap on with the flash
  { from: W.will, to: W.thrill, clip: "v03-desert", at: 7.2 }, // WILL ME: the S-curves from above
  { from: W.thrill, to: W.never2, clip: "v07-jump", at: 2.0 }, // THRILL ME: airborne
  { from: W.never2, to: W.slur1, clip: "v04-cliff", at: 0 }, // you can never KILL ME: smoky drift on the cliff
  { from: W.slur1, to: W.sue, clip: "v02-track", at: 2.2, shake: true }, // [hard cut] drift on the kerbs
  { from: W.sue, to: W.everybody, clip: "v05-drag-1080p", at: 0.3 }, // SUE ME: burnout
  { from: W.everybody, to: W.doMe, clip: "v03-desert", at: 3.5 }, // EVERYBODY: dust trail
  { from: W.doMe, to: W.kick, clip: "v06-rain", at: 4.0 }, // DO ME: side pass in the rain
  { from: W.kick, to: W.slur2, clip: "v07-jump", at: 6.0 }, // KICK ME: the landing
  { from: W.slur2, to: W.black, clip: "v04-cliff", at: 3.2, shake: true }, // [hard cut] rocks falling off the cliff
  { from: W.black, to: W.white, clip: "v02-track", at: 4.5 }, // BLACK: flat out on the track
  { from: W.white, to: W.all, clip: "v05-drag-1080p", at: 7.2 }, // WHITE: into the wall of smoke
  { from: W.all, to: W.care, clip: "v02-track", at: 6.5 }, // ALL I WANNA SAY: gone down the straight
  { from: W.care, to: W.end, clip: "v08-final", at: 1.0, rate: 1.5 }, // THEY DON'T REALLY CARE ABOUT US: the pull-back
];

const shake = (u: number) => {
  if (u > 0.4) return "none";
  const a = 14 * Math.exp(-u * 10);
  return `translate(${Math.sin(u * 91) * a}px, ${Math.sin(u * 77 + 1) * a}px) scale(1.03)`;
};

// a horizontal smear across each cut, strongest right on it
const CUT_TIMES = CUTS.map((c) => c.from).filter((t) => t > 0);
const whipAt = (s: number) => Math.max(0, ...CUT_TIMES.map((t) => 1 - Math.abs(s - t) / 0.07));

export const MustangFlowCut: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = frame / fps;
  const flash = (at: number, peak = 0.8, len = 0.16) => (s >= at ? ramp(s, [at, at + len], [peak, 0]) : 0);
  const white = s >= W.white ? ramp(s, [W.white, W.white + 0.3], [0.85, 0]) : 0;
  const whip = whipAt(s);
  const cur = CUTS.find((c) => s >= c.from && s < c.to);
  return (
    <AbsoluteFill style={{ background: CREAM }}>
      <Audio src={staticFile("mustang/beatme-mix.wav")} />
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id="whip" x="-10%" y="0" width="120%" height="100%">
          <feGaussianBlur stdDeviation={`${whip * 55} 0`} />
        </filter>
      </svg>
      {s < W.end ? (
        <>
          <AbsoluteFill style={{ filter: whip > 0.02 ? "url(#whip)" : undefined, transform: cur?.shake ? shake(s - cur.from) : undefined }}>
            {CUTS.map((c) => {
              const from = Math.round(c.from * fps);
              return (
                <Sequence key={c.from} from={from} durationInFrames={Math.round(c.to * fps) - from}>
                  <OffthreadVideo
                    src={staticFile(`mustang/flow/${c.clip}.mp4`)}
                    muted
                    startFrom={Math.round(c.at * fps)}
                    playbackRate={c.rate ?? 1}
                    style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
                  />
                </Sequence>
              );
            })}
          </AbsoluteFill>
          <AbsoluteFill style={{ background: "#FFFFFF", opacity: Math.max(flash(W.me1), flash(W.slur1, 0.5, 0.1), flash(W.slur2, 0.5, 0.1), white), pointerEvents: "none" }} />
          <FilmFinish frame={frame} grain={0.05} vignette={0.12} />
          <Watermark opacity={1 - ramp(s, [W.end - 0.3, W.end])} />
        </>
      ) : (
        <BreedersOutro t={s - W.end} />
      )}
    </AbsoluteFill>
  );
};
