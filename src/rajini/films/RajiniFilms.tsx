// RajiniFilms: a fan tribute to Rajinikanth told through ten of his films, 1980 to Jailer 2 (2026). Each film is one small,
// real-looking figure in that film's iconic look on the same plain warm-white stage, so a cut between films reads as one
// man changing across the decades. Stills made in ChatGPT, animated in Google Flow (Omni 1.1 Flash); clips live in
// public/rajini/films. Whole-subject cut-outs (him with his auto, cart or cow; scripts/rajini/fgmatte.py) live in
// public/rajini/films/fg, so one big word per frame can sit behind him (type2.tsx). In-points avoid the AI glitches found
// frame by frame (warped props, a vanishing rider, a swing through a body).
// Music: our "Hukum" remix (scripts/compose-rajini-films.mjs → public/rajini/films-mix.wav); the drop lands on Jailer.
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BreedersOutro, OUTRO_LEN, Watermark } from "../../brand/Breeders";
import { ease, ramp } from "../../utils";
import { BEAT, END, rb } from "./timing";
import { BigWord, Label, LyricLine, type Mode, StageLine, type Sung } from "./type2";

export const RAJINI_FILMS = { fps: 30, width: 1080, height: 1920, seconds: END + OUTRO_LEN };
export const STAGE = "#F9F4EC"; // the clips' own background, so empty moments match them

export type Film = "billa" | "annamalai" | "baasha" | "muthu" | "padayappa" | "chandramukhi" | "sivaji" | "enthiran" | "kabali" | "jailer";
// `y` is his neck height in that clip, where a word behind him loses the fewest letters
export const FILMS: Record<Film, { file: string; title: string; year: number; n: number; y: number }> = {
  billa: { file: "v01-billa", title: "Billa", year: 1980, n: 1, y: 830 },
  annamalai: { file: "v02-annamalai", title: "Annamalai", year: 1992, n: 2, y: 800 },
  baasha: { file: "v03-baasha", title: "Baasha", year: 1995, n: 3, y: 860 },
  muthu: { file: "v04-muthu", title: "Muthu", year: 1995, n: 4, y: 760 },
  padayappa: { file: "v05-padayappa", title: "Padayappa", year: 1999, n: 5, y: 800 },
  chandramukhi: { file: "v06-chandramukhi", title: "Chandramukhi", year: 2005, n: 6, y: 800 },
  sivaji: { file: "v07-sivaji", title: "Sivaji", year: 2007, n: 7, y: 820 },
  enthiran: { file: "v08-enthiran", title: "Enthiran", year: 2010, n: 8, y: 800 },
  kabali: { file: "v09-kabali", title: "Kabali", year: 2016, n: 9, y: 980 },
  jailer: { file: "v10-jailer", title: "Jailer 2", year: 2026, n: 10, y: 640 }, // Muthuvel Pandian, as in Jailer 2 (15 Oct 2026); close to the lens, so his neck sits high
};

// ---------- the picture: which clip, from which second, how it arrives ----------
type In = "whip" | "punch" | "drop" | "none";
type Cut = { from: number; to: number; film?: Film; at: number; rate?: number; in: In };
const CUTS: Cut[] = [
  { from: 0, to: rb(0, 2), at: 0, in: "none" }, // "Since 1975." on the empty stage
  { from: rb(0, 2), to: rb(1, 2), film: "billa", at: 4.3, in: "none" }, // smirk, turn, walk right
  { from: rb(1, 2), to: rb(2), film: "annamalai", at: 2.6, in: "whip" }, // pats the cow, smiles
  { from: rb(2), to: rb(3), film: "baasha", at: 2.0, rate: 2, in: "whip" }, // swings in, the auto moves off
  { from: rb(3), to: rb(4), film: "muthu", at: 2.0, rate: 1.3, in: "whip" }, // trotting, grin
  { from: rb(4), to: rb(5), film: "padayappa", at: 0.3, rate: 1.5, in: "whip" }, // the shawl flick
  { from: rb(5), to: rb(5, 2), film: "chandramukhi", at: 1.0, rate: 1.5, in: "whip" }, // moustache twirl
  { from: rb(5, 2), to: rb(6), film: "sivaji", at: 0, rate: 1.5, in: "whip" }, // coin up and caught
  { from: rb(6), to: rb(6, 2), film: "enthiran", at: 2.6, rate: 1.5, in: "whip" }, // the salute
  { from: rb(6, 2), to: rb(6, 3), film: "kabali", at: 0.3, in: "whip" }, // seated, smiling
  { from: rb(6, 3), to: rb(7), at: 0, in: "none" }, // the silent beat: "One man."
  { from: rb(7), to: rb(9), film: "jailer", at: 1.5, rate: 1.15, in: "drop" }, // DROP: walks in, pushes up his spectacles
  // the verse: the flashback, one film per beat
  ...([["billa", 4.4], ["annamalai", 3.3], ["baasha", 1.0], ["muthu", 2.4], ["padayappa", 7.0], ["chandramukhi", 3.6], ["sivaji", 0.6], ["enthiran", 3.2]] as [Film, number][]).map(
    ([film, at], i): Cut => ({ from: rb(9, i), to: rb(9, i + 1), film, at, in: "punch" }),
  ),
  // the stutter: call-and-response with Jailer on every eighth
  ...([["kabali", 0.5], ["jailer", 3.0], ["sivaji", 0.2], ["jailer", 3.5], ["baasha", 0.5], ["jailer", 4.0], ["billa", 4.6], ["jailer", 4.6]] as [Film, number][]).map(
    ([film, at], i): Cut => ({ from: rb(11, i / 2), to: rb(11, (i + 1) / 2), film, at, in: "punch" }),
  ),
  { from: rb(12), to: END + 0.1, film: "jailer", at: 4.8, rate: 0.5, in: "none" }, // tape stop: the spectacles push, slow
];

// ---------- the type: one cue at a time, each with its own entrance ----------
// big words sit behind him at `y` (default: his neck height in the clip on screen); `label` is the small typed mono line
type Cue = { at: number; to: number; word?: string; stage?: string; mode?: Mode; y?: number; from?: string; hits?: number[]; speed?: number; label?: string };
const L = (f: Film) => `${FILMS[f].year} — ${String(FILMS[f].n).padStart(2, "0")} / 10`;
const V1 = "his walk — a storm";
const V2 = "even the way he sets his hair is style";
const V3 = "not a dream — this is real";
const CUES: Cue[] = [
  { at: 0, to: rb(0, 2), stage: "Since 1975." },
  { at: rb(0, 2), to: rb(1, 2), word: "Billa", mode: "rise", label: L("billa") },
  { at: rb(1, 2), to: rb(2), word: "Annamalai", mode: "rise", speed: 1.6, label: L("annamalai") },
  { at: rb(2), to: rb(3), word: "Baasha", mode: "track", label: L("baasha") },
  { at: rb(3), to: rb(4), word: "Muthu", mode: "stretch", label: L("muthu") },
  { at: rb(4), to: rb(5), word: "Padayappa", mode: "split", label: L("padayappa") },
  // the build: each title scrambles into the next
  { at: rb(5), to: rb(5, 2), word: "Chandramukhi", mode: "scramble", from: "Padayappa", speed: 1.4, label: L("chandramukhi") },
  { at: rb(5, 2), to: rb(6), word: "Sivaji", mode: "scramble", from: "Chandramukhi", speed: 1.4, label: L("sivaji") },
  { at: rb(6), to: rb(6, 2), word: "Enthiran", mode: "scramble", from: "Sivaji", speed: 1.4, label: L("enthiran") },
  { at: rb(6, 2), to: rb(6, 3), word: "Kabali", mode: "scramble", from: "Enthiran", speed: 2, label: L("kabali") },
  { at: rb(6, 3), to: rb(7), stage: "One man." },
  // DROP: HU on the hit, KUM on the next beat (the voice's "Hukum")
  { at: rb(7), to: rb(9), word: "Hukum", mode: "slam", hits: [0, 0.07, BEAT, BEAT + 0.06, BEAT + 0.12], label: L("jailer") },
  // the verse: no big word; the small sung line plays above his head (LYRICS below) and its meaning types out here
  { at: 15.9, to: 17.58, label: V1 },
  { at: 17.58, to: 19.99, label: V2 },
  { at: 19.99, to: rb(12), label: V3 },
  // the end: his name rises behind his head
  { at: rb(12), to: END, word: "Rajinikanth", mode: "rise", y: 700, label: "superstar — since 1975" },
];
// the sung lines (onsets from scripts/rajini/align.py; the user supplied the lyrics). Our cut joins the verse at "Nada".
const LYRICS: Sung[] = [
  { words: [["Nada", 15.9], ["puyalam", 16.04], ["iche", 16.74]], end: 17.55 },
  { words: [["Mudi", 17.58], ["odhukkura", 17.9], ["style'ah", 18.44], ["iche", 19.02]], end: 19.96 },
  { words: [["Kannavilla", 19.99], ["ithu", 20.51], ["real'ah", 20.85], ["iche", 21.0]], end: 21.6, stutter: true },
];
// a label keeps typing across cues that share it, instead of restarting
const labelStart = (i: number) => {
  let j = i;
  while (j > 0 && CUES[j - 1].label === CUES[i].label) j--;
  return CUES[j].at;
};

const clipStyle: React.CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" };
// one layer of every cut: the clip itself, or its cut-out (transparent VP9) laid back over the type
const Layer: React.FC<{ matte?: boolean }> = ({ matte }) => {
  const { fps } = useVideoConfig();
  return (
    <>
      {CUTS.map((c) => {
        if (!c.film) return null;
        const from = Math.round(c.from * fps);
        const f = FILMS[c.film].file;
        return (
          <Sequence key={`${c.from}`} from={from} durationInFrames={Math.round(c.to * fps) - from}>
            <OffthreadVideo
              src={staticFile(matte ? `rajini/films/fg/${f}.webm` : `rajini/films/${f}.mp4`)}
              transparent={matte}
              muted
              startFrom={Math.round(c.at * fps)}
              playbackRate={c.rate ?? 1}
              style={clipStyle}
            />
          </Sequence>
        );
      })}
    </>
  );
};

export const RajiniFilms: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = frame / fps;
  const cur = CUTS.find((c) => s >= c.from && s < c.to);
  const u = cur ? s - cur.from : 0;
  // whip: blur and a slide from the left as the new film arrives
  const whip = cur?.in === "whip" ? 1 - ramp(u, [0, 0.12], [0, 1], ease.out) : 0;
  // punch: a quick zoom settling on the beat
  const punch = cur?.in === "punch" ? 1 - ramp(u, [0, BEAT * 0.5], [0, 1], ease.out) : 0;
  // drop: white flash, a hard punch and a shake
  const drop = cur?.in === "drop" ? 1 - ramp(u, [0, 0.5], [0, 1], ease.out) : 0;
  const shake = drop > 0 ? Math.sin(u * 90) * 18 * drop : 0;
  // tape stop: the picture slows with the music and drains a little
  const tape = s >= rb(12) && s < END ? ramp(s, [rb(12), rb(12) + BEAT * 1.6], [0, 1]) : 0;
  const scale = 1 + 0.06 * punch + 0.12 * drop + 0.04 * tape;
  const move: React.CSSProperties = {
    transform: `translate(${-120 * whip + shake}px, ${shake * 0.4}px) scale(${scale})`,
    filter: [whip > 0.02 ? "url(#rf-whip)" : "", tape > 0 ? `saturate(${1 - 0.35 * tape})` : ""].join(" ").trim() || undefined,
  };
  const ci = CUES.findIndex((c) => s >= c.at && s < c.to);
  const cue = CUES[ci];
  const y = cue?.y ?? (cur?.film ? FILMS[cur.film].y : 900);
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      <Audio src={staticFile("rajini/films-mix.wav")} />
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id="rf-whip" x="-10%" y="0" width="120%" height="100%">
          <feGaussianBlur stdDeviation={`${whip * 40} 0`} />
        </filter>
      </svg>
      {s < END ? (
        <>
          <AbsoluteFill style={move}>
            <Layer />
            {/* the one big word sits between the clip and its cut-out, so he stands in front of it */}
            {cue?.word ? <BigWord key={ci} text={cue.word} t={s - cue.at} mode={cue.mode} y={y} from={cue.from} hits={cue.hits} speed={cue.speed} seed={`c${ci}`} /> : null}
            <Layer matte />
          </AbsoluteFill>
          {LYRICS.map((l, k) => <LyricLine key={k} line={l} t={s} />)}
          {cue?.stage ? <StageLine text={cue.stage} t={s - cue.at} /> : null}
          {cue?.label ? <Label text={cue.label} t={s - labelStart(ci)} /> : null}
          <AbsoluteFill style={{ background: "#FFFFFF", opacity: Math.max(drop * 0.9, punch * 0.22), pointerEvents: "none" }} />
          <Watermark opacity={(1 - ramp(s, [END - 0.3, END])) * 0.6} />
        </>
      ) : (
        <BreedersOutro t={s - END} />
      )}
    </AbsoluteFill>
  );
};
