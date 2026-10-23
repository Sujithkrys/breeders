// RajiniFilms type, v2. One idea per frame: a single big word set BEHIND him (he and his auto, cart or cow are cut out
// and laid back on top), or a line alone on the empty stage. Inter Tight Medium in sentence case, tight tracking.
// Each entrance has its own motion (rise, track-in, stretch, split, scramble, slam, stutter), and every word drifts
// slowly forward while it holds, so it sits in depth behind him. Geist Mono only for tiny labels, typed out.
import React, { useLayoutEffect, useRef, useState } from "react";
import { continueRender, delayRender, random } from "remotion";
import { ease, ramp } from "../../utils";

export const INK = "#141312";
const SANS = "'Inter Tight', Inter, sans-serif";
const MONO = "'Geist Mono', monospace";
// measured, not guessed: the word is laid out once at 100 px in the real font (after the fonts are ready) and its
// width scales it to fill 940 px of the 1080 frame. A word that spans the frame stays readable when his body hides a
// letter or two. Widths are cached per word, so only the first frame that shows a word waits for the measurement.
const WIDTH = new Map<string, number>();
const useFit = (text: string, max: number) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [w, setW] = useState(WIDTH.get(text));
  const [handle] = useState(() => (WIDTH.has(text) ? null : delayRender(`fit ${text}`)));
  useLayoutEffect(() => {
    if (WIDTH.has(text)) return;
    document.fonts.ready.then(() => {
      const width = ref.current?.offsetWidth ?? 0;
      WIDTH.set(text, width);
      setW(width);
      if (handle !== null) continueRender(handle);
    });
  }, [text, handle]);
  const probe = (
    <span ref={ref} style={{ position: "absolute", visibility: "hidden", whiteSpace: "pre", fontFamily: SANS, fontWeight: 500, fontSize: 100, letterSpacing: "-0.06em" }}>
      {text}
    </span>
  );
  return { size: w ? Math.min(max, (100 * 940) / w) : max, probe };
};

export type Mode = "rise" | "track" | "stretch" | "split" | "scramble" | "slam" | "stutter";
const GLYPHS = "abcdefghijklmnopqrstuvwxyz0123456789";

// a big word behind him. `t` is seconds since its cue. `from` is the word a scramble starts from; `hits` are the
// seconds (from the cue) at which a slam's letters land, one entry per letter
export const BigWord: React.FC<{ text: string; t: number; mode?: Mode; y?: number; max?: number; from?: string; hits?: number[]; speed?: number; seed?: string; color?: string }> = ({
  text, t, mode = "rise", y = 860, max = 520, from = "", hits, speed = 1, seed = "w", color = INK,
}) => {
  const { size, probe } = useFit(text, max);
  const u = t * speed;
  const letters = text.split("");
  const n = letters.length;
  // the slow push forward while it holds
  const drift = 1 + 0.03 * ease.out(Math.min(1, u / 2.2));
  // the whole word's own entrance, for the modes that move it as one piece
  let whole: React.CSSProperties = {};
  if (mode === "stretch") {
    const k = ramp(u, [0, 0.3], [0, 1], ease.out);
    whole = { transform: `scaleY(${0.05 + 0.95 * k})`, transformOrigin: "50% 92%", filter: k < 0.98 ? `blur(${(1 - k) * 10}px)` : undefined };
  }
  if (mode === "stutter") {
    // jumps a few pixels and doubles on each eighth of a beat, then settles
    const step = Math.floor(u / 0.055);
    const j = u < 0.33 ? (random(`${seed}s${step}`) - 0.5) * 34 : 0;
    whole = { transform: `translateX(${j}px)` };
  }
  const track = mode === "track" ? (1 - ramp(u, [0, 0.42], [0, 1], ease.out)) * 0.5 : 0;
  return (
    <>
    {probe}
    <div style={{ position: "absolute", left: 0, right: 0, top: y - size * 0.55, display: "flex", justifyContent: "center", transform: `scale(${drift})`, transformOrigin: `50% ${size * 0.55}px` }}>
      <div style={{ display: "flex", fontFamily: SANS, fontWeight: 500, fontSize: size, letterSpacing: `${-0.06 + track}em`, lineHeight: 1, color, whiteSpace: "pre", ...whole }}>
        {letters.map((ch, i) => {
          const c = ch === " " ? " " : ch;
          if (mode === "scramble") {
            // each letter flickers through random glyphs, then locks, left to right
            const lock = 0.05 + i * 0.028;
            if (u >= lock) return <span key={i}>{c}</span>;
            const g = GLYPHS[Math.floor(random(`${seed}${i}${Math.floor(u * 40)}`) * GLYPHS.length)];
            return <span key={i} style={{ opacity: 0.8 }}>{u < 0.02 && from[i] ? from[i] : i === 0 ? g.toUpperCase() : g}</span>;
          }
          if (mode === "slam") {
            const at = hits?.[i] ?? i * 0.05;
            const k = ramp(u, [at, at + 0.12], [0, 1], ease.out);
            return (
              <span key={i} style={{ display: "inline-block", opacity: u < at ? 0 : 1, transform: `scale(${1.7 - 0.7 * k})`, filter: k < 0.98 ? `blur(${(1 - k) * 16}px)` : undefined }}>
                {c}
              </span>
            );
          }
          if (mode === "split") {
            // the first half slides in from the left, the second from the right, and they lock in the middle
            const k = ramp(u, [0, 0.34], [0, 1], ease.out);
            const dir = i < n / 2 ? -1 : 1;
            return (
              <span key={i} style={{ display: "inline-block", transform: `translateX(${dir * (1 - k) * 260}px)`, opacity: k, filter: k < 0.98 ? `blur(${(1 - k) * 12}px)` : undefined }}>
                {c}
              </span>
            );
          }
          if (mode === "stutter") {
            const step = Math.floor(u / 0.055);
            const on = u > 0.33 || random(`${seed}o${i}${step}`) > 0.18;
            return <span key={i} style={{ opacity: on ? 1 : 0 }}>{c}</span>;
          }
          if (mode === "track" || mode === "stretch") {
            const k = ramp(u, [i * 0.02, i * 0.02 + 0.3], [0, 1], ease.out);
            return <span key={i} style={{ opacity: 0.25 + 0.75 * k }}>{c}</span>;
          }
          // rise: out of a mask, settling out of a blur
          const k = ramp(u, [i * 0.035, i * 0.035 + 0.32], [0, 1], ease.out);
          return (
            <span key={i} style={{ display: "inline-block", overflow: "hidden", height: size * 1.05, verticalAlign: "top" }}>
              <span style={{ display: "inline-block", transform: `translateY(${(1 - k) * size * 0.9}px)`, filter: k < 0.98 ? `blur(${(1 - k) * 14}px)` : undefined, opacity: 0.3 + 0.7 * k }}>{c}</span>
            </span>
          );
        })}
      </div>
    </div>
    </>
  );
};

// a line alone on the empty stage (the opening, the silent beat): it rises, holds, and drifts forward
export const StageLine: React.FC<{ text: string; t: number; size?: number; y?: number }> = ({ text, t, size = 150, y = 960 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: y - size * 0.55, display: "flex", justifyContent: "center", fontFamily: SANS, fontWeight: 500, fontSize: size, letterSpacing: "-0.055em", lineHeight: 1, color: INK, whiteSpace: "pre", transform: `scale(${1 + 0.05 * ease.out(Math.min(1, t / 1.2))})` }}>
    {text.split("").map((ch, i) => {
      const k = ramp(t, [i * 0.03, i * 0.03 + 0.34], [0, 1], ease.out);
      return (
        <span key={i} style={{ display: "inline-block", overflow: "hidden", height: size * 1.05, verticalAlign: "top" }}>
          <span style={{ display: "inline-block", transform: `translateY(${(1 - k) * size * 0.9}px)`, filter: k < 0.98 ? `blur(${(1 - k) * 14}px)` : undefined }}>{ch === " " ? " " : ch}</span>
        </span>
      );
    })}
  </div>
);

// a sung line, small, in the empty band above his head. Each word rises out of a blur on its sung onset; the word being
// sung is ink, earlier ones fall back to grey, and a hairline glides under the current word. The line lifts away
// blurred, gone by `end`. `stutter` jitters it on every eighth (the chopped audio). `t` is film seconds.
export type Sung = { words: [string, number][]; end: number; stutter?: boolean };
export const LyricLine: React.FC<{ line: Sung; t: number; y?: number; size?: number }> = ({ line, t, y = 420, size = 64 }) => {
  const first = line.words[0][1];
  // it is fully gone by `end`, so the next line never shares the band with it
  if (t < first - 0.05 || t >= line.end) return null;
  const out = ramp(t, [line.end - 0.14, line.end], [0, 1], ease.in);
  const cur = line.words.reduce((k, [, at], i) => (t >= at ? i : k), 0);
  const step = Math.floor(t / (BEAT_EIGHTH));
  const jitter = line.stutter && t < line.end - 0.1 ? (random(`ly${step}`) - 0.5) * 18 : 0;
  const widths = line.words.map(([w]) => w.length);
  const total = widths.reduce((a, b) => a + b, 0) + (line.words.length - 1) * 0.6;
  // the underline's position, as a share of the line, glides between words
  const at = (i: number) => (widths.slice(0, i).reduce((a, b) => a + b, 0) + i * 0.6) / total;
  const glide = ramp(t, [line.words[cur][1], line.words[cur][1] + 0.14], [0, 1], ease.out);
  const prev = Math.max(0, cur - 1);
  const x0 = at(prev) + (at(cur) - at(prev)) * (cur === 0 ? 1 : glide);
  const w = widths[cur] / total;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: 1 - out, filter: out > 0.02 ? `blur(${out * 10}px)` : undefined, transform: `translate(${jitter}px, ${-out * 40}px)` }}>
      <div style={{ position: "relative", display: "flex", gap: size * 0.26, fontFamily: SANS, fontWeight: 500, fontSize: size, letterSpacing: "-0.035em", lineHeight: 1.1, whiteSpace: "pre" }}>
        {line.words.map(([word, on], i) => {
          const k = ramp(t, [on, on + 0.22], [0, 1], ease.out);
          const active = i === cur;
          return (
            <span key={i} style={{ display: "inline-block", overflow: "hidden", height: size * 1.15, verticalAlign: "top" }}>
              <span style={{ display: "inline-block", color: INK, opacity: t < on ? 0 : active ? 1 : 0.38, transform: `translateY(${(1 - k) * size * 0.8}px)`, filter: k < 0.98 ? `blur(${(1 - k) * 8}px)` : undefined }}>{word}</span>
            </span>
          );
        })}
        <div style={{ position: "absolute", left: `${x0 * 100}%`, width: `${w * 100}%`, bottom: -10, height: 3, background: INK, opacity: t >= first ? 0.85 : 0 }} />
      </div>
    </div>
  );
};
const BEAT_EIGHTH = 60 / 136.02 / 2;

// a tiny mono label that types itself out: the film's year and number, or a lyric's meaning
export const Label: React.FC<{ text: string; t: number; y?: number; cps?: number }> = ({ text, t, y = 1772, cps = 60 }) => {
  const shown = Math.max(0, Math.min(text.length, Math.floor((t - 0.05) * cps)));
  if (shown <= 0) return null;
  return (
    <div style={{ position: "absolute", top: y, left: 0, right: 0, textAlign: "center", fontFamily: MONO, fontWeight: 400, fontSize: 30, letterSpacing: "0.02em", color: INK, opacity: 0.62, whiteSpace: "pre" }}>
      {text.slice(0, shown)}
      <span style={{ opacity: shown < text.length ? 1 : 0 }}>▍</span>
    </div>
  );
};
