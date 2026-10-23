// The type for RajiniFilms, set in Inter Tight on the warm-white stage: a year ticker that rolls through his career,
// each film's title huge behind him (he is matted out and stands in front of it), "ONE MAN." in the silent beat,
// and HUKUM slamming in on the drop. `t` is always seconds since that element's cue.
import React from "react";
import { ease, ramp } from "../../utils";

export const INK = "#141312";
const FONT = "'Inter Tight', Inter, sans-serif";

// four digits, each rolling up from the previous year's digit, staggered left to right
export const YearTicker: React.FC<{ year: number; prev?: number; t: number; top?: number }> = ({ year, prev, t, top = 210 }) => {
  const now = String(year).split(""), was = String(prev ?? year).split("");
  const H = 132;
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", fontFamily: FONT, fontWeight: 500, fontSize: H, letterSpacing: "-0.05em", color: INK, fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>
      {now.map((d, i) => {
        const k = was[i] === d ? 1 : ramp(t, [i * 0.04, i * 0.04 + 0.26], [0, 1], ease.out);
        return (
          <div key={i} style={{ height: H, overflow: "hidden", width: H * 0.58, textAlign: "center" }}>
            <div style={{ transform: `translateY(${-k * H}px)` }}>
              <div style={{ height: H }}>{was[i]}</div>
              <div style={{ height: H }}>{d}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

// the film's title, as wide as the frame allows, letters rising out of a mask one after another
// it sits in the band above his head (the cut-out only finds people, so lower down it would cover his auto or cart)
export const TitleBehind: React.FC<{ text: string; t: number; y?: number; out?: number }> = ({ text, t, y = 560, out = 0 }) => {
  const letters = text.split("");
  // Inter Tight 800 caps average about 0.72 em wide at this tracking; fit inside 960 px of the 1080 frame
  const size = Math.min(300, 960 / (letters.length * 0.72));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y - size * 0.5, display: "flex", justifyContent: "center", fontFamily: FONT, fontWeight: 800, fontSize: size, letterSpacing: "-0.05em", lineHeight: 1, color: INK, opacity: 1 - out }}>
      {letters.map((ch, i) => {
        const k = ramp(t, [i * 0.025, i * 0.025 + 0.22], [0, 1], ease.out);
        return (
          <div key={i} style={{ overflow: "hidden", height: size * 1.02 }}>
            <div style={{ transform: `translateY(${(1 - k) * size * 1.05}px)` }}>{ch === " " ? " " : ch}</div>
          </div>
        );
      })}
    </div>
  );
};

// a quiet line set in the middle of the empty stage
export const Line: React.FC<{ text: string; t: number; size?: number; y?: number; weight?: number }> = ({ text, t, size = 120, y = 900, weight = 600 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: y - size * 0.5, textAlign: "center", fontFamily: FONT, fontWeight: weight, fontSize: size, letterSpacing: "-0.045em", lineHeight: 1, color: INK, opacity: ramp(t, [0, 0.12]), transform: `translateY(${(1 - ramp(t, [0, 0.3], [0, 1], ease.out)) * 24}px)` }}>
    {text}
  </div>
);

// a sung line in the lower-middle band below his feet, built word by word on each word's onset (times from scripts/rajini/align.py), with an
// optional English line beneath. `t` is film seconds; words are [word, onset]; the line clears at `end`.
export type Lyric = { words: [string, number][]; end: number; en?: string };
export const LyricLine: React.FC<{ lyric: Lyric; t: number; y?: number }> = ({ lyric, t, y = 1500 }) => {
  const out = ramp(t, [lyric.end - 0.12, lyric.end], [1, 0]);
  if (t < lyric.words[0][1] - 0.05 || out <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: y, textAlign: "center", fontFamily: FONT, color: INK, opacity: out }}>
      <div style={{ fontWeight: 700, fontSize: 62, letterSpacing: "-0.035em", lineHeight: 1.08 }}>
        {lyric.words.map(([w, at], i) => {
          const k = ramp(t, [at, at + 0.12], [0, 1], ease.out);
          return (
            <span key={i} style={{ display: "inline-block", marginRight: "0.24em", opacity: k, transform: `translateY(${(1 - k) * 18}px)` }}>
              {w}
            </span>
          );
        })}
      </div>
      {lyric.en ? (
        <div style={{ marginTop: 14, fontWeight: 400, fontSize: 30, letterSpacing: "-0.01em", opacity: 0.6 * ramp(t, [lyric.words[0][1], lyric.words[0][1] + 0.3]) }}>{lyric.en}</div>
      ) : null}
    </div>
  );
};

// his career as a line along the bottom, 1975 (debut) to 2026: a tick at each film's year, the line filled up to the
// current film and a dot gliding there from the previous one
const SPAN: [number, number] = [1975, 2026];
const TICKS = [1980, 1992, 1995, 1999, 2005, 2007, 2010, 2016, 2026];
export const CareerLine: React.FC<{ year: number; prev?: number; t: number; y?: number }> = ({ year, prev, t, y = 1730 }) => {
  const x0 = 150, x1 = 930;
  const at = (yr: number) => x0 + ((yr - SPAN[0]) / (SPAN[1] - SPAN[0])) * (x1 - x0);
  const k = ramp(t, [0, 0.28], [0, 1], ease.inOut);
  const x = at(prev ?? year) + (at(year) - at(prev ?? year)) * k;
  const label: React.CSSProperties = { position: "absolute", top: y + 18, fontFamily: FONT, fontWeight: 500, fontSize: 24, letterSpacing: "-0.01em", color: INK, opacity: 0.55, fontVariantNumeric: "tabular-nums" };
  return (
    <>
      <div style={{ position: "absolute", left: x0, width: x1 - x0, top: y, height: 2, background: INK, opacity: 0.15 }} />
      <div style={{ position: "absolute", left: x0, width: x - x0, top: y, height: 2, background: INK }} />
      {TICKS.map((yr) => (
        <div key={yr} style={{ position: "absolute", left: at(yr) - 1, top: y - 6, width: 2, height: 14, background: INK, opacity: yr <= year ? 0.9 : 0.25 }} />
      ))}
      <div style={{ position: "absolute", left: x - 9, top: y - 8, width: 18, height: 18, borderRadius: 9, background: INK }} />
      <div style={{ ...label, left: x0 - 30 }}>1975</div>
      <div style={{ ...label, left: x1 - 30 }}>2026</div>
    </>
  );
};

// HU on the first hit, KUM on the second: each half lands oversized and snaps to the frame's width
export const Hukum: React.FC<{ t: number; second: number; y?: number }> = ({ t, second, y = 1000 }) => {
  const size = 300; // HUKUM edge to edge within the 1080 frame
  const half = (s: string, at: number) => {
    const u = t - at;
    if (u < 0) return <span style={{ opacity: 0 }}>{s}</span>;
    const k = ramp(u, [0, 0.14], [0, 1], ease.out);
    return <span style={{ display: "inline-block", transform: `scale(${1.5 - 0.5 * k})`, opacity: k }}>{s}</span>;
  };
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y - size * 0.5, display: "flex", justifyContent: "center", fontFamily: FONT, fontWeight: 800, fontSize: size, letterSpacing: "-0.06em", lineHeight: 1, color: INK }}>
      {half("HU", 0)}
      {half("KUM", second)}
    </div>
  );
};
