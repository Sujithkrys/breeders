// "Why your videos get skipped" v2 (4:3, 1440×1080, 24 fps). Same voice-over and story as v1 (SkipReel.tsx), rebuilt
// after the reference study (docs/skipreel-reference-study.md): our chubby Breeders cat shot like real film (small in
// frame, low-key practical light), and a type system measured off the reference but in our own voice —
//   · word    white Inter Tight 500, 76–96 px, each word lands on its spoken syllable with a quick focus-pull
//   · key     one Breeders-blue word per line, Inter Tight 800, 150–190 px, letters drop in one by one
//   · hero    a 280–320 px hit (tip numbers, HOOK): lands white with a horizontal smear, settles to blue
//   · frame   micro type round the edge: a label top-left, the tip counter top-right, a footnote bottom-left, the emblem
// Type sits in the negative space beside the cat (left column) and clears on the cut. Every time is the voice-over
// second a word is spoken (public/skipreel/audio/words.json). Footage: Flow clips from the approved frames, widened to
// 16:9 before Flow so the 4:3 centre here IS the approved framing (scripts/skipreel/widen.py); talking clips re-timed to
// the voice (retime.py). Until a clip exists its approved still stands in (`clip` unset in SHOTS).
import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ease, loadFonts, ramp } from "../utils";
import { Emblem } from "../brand/Breeders";
import { A_HEAD, D_PHONE, O_TIMELINE } from "./track2";

loadFonts();

export const SKIP2 = { fps: 24, width: 1440, height: 1080, seconds: 31.5 };
const FPS = 24;
const BLUE = "#0067FC";
const TYPE = "'Inter Tight', Inter, sans-serif";
const MONO = "'Geist Mono', monospace";
const LEFT = 96;                                      // the type column's left edge

const eo = (t: number, a: number, b: number) => ramp(t, [a, b], [0, 1], ease.out);
const back = (t: number, a: number, b: number) => ramp(t, [a, b], [0, 1], ease.outBack);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const useT = () => useCurrentFrame() / useVideoConfig().fps;
const shadow = "0 4px 28px rgba(0,0,0,0.38)";

// ---------- footage ----------
type Shot = { a: number; b: number; still: string; clip?: string; at?: number; zoom?: number; origin?: string; freeze?: number; smear?: boolean };
// `at` = the voice-over second the clip's own t=0 sits at; `zoom` + `origin` = a tighter framing of the same take;
// `freeze` = the picture stops dead from that second ("nothing moves"); `smear` = enters with a sideways motion smear
const SHOTS: Shot[] = [
  { a: 0, b: 7.05, still: "F1", clip: "rt/A.mp4", at: 0 },                                                  // A · hook, at the desk
  { a: 7.05, b: 9.32, still: "F5", clip: "rt/B.mp4", at: 7.05 },                                               // B · "1", low angle
  { a: 9.32, b: 11.75, still: "F5", clip: "rt/B.mp4", at: 7.05, zoom: 1.16, origin: "68% 40%" },               // B · punch-in on "the moment"
  { a: 11.75, b: 14.25, still: "F1", clip: "rt/C.mp4", at: 11.75, zoom: 1.24, origin: "66% 36%", freeze: 12.84 }, // C · "2", tighter; freezes
  { a: 14.25, b: 14.62, still: "F3", clip: "clips/P.mp4", at: 12.25, smear: true },                                // rapid cuts on the words
  { a: 14.62, b: 14.9, still: "F4", clip: "clips/O.mp4", at: 10.62, smear: true },
  { a: 14.9, b: 15.38, still: "F2", clip: "clips/W.mp4", at: 12.9, smear: true },
  { a: 15.38, b: 15.72, still: "F5", clip: "clips/B.mp4", at: 9.38, smear: true, zoom: 1.1, origin: "70% 40%" },
  { a: 15.72, b: 16.6, still: "F3", clip: "clips/P.mp4", at: 10.72, smear: true, zoom: 1.12, origin: "60% 50%" },
  { a: 16.6, b: 22.4, still: "F1", clip: "rt/C.mp4", at: 11.75, zoom: 1.24, origin: "66% 36%" },                // C · "3"
  { a: 22.4, b: 23.55, still: "F4", clip: "clips/O.mp4", at: 21.4 },                                              // payoff b-roll
  { a: 23.55, b: 25.1, still: "F2", clip: "clips/W.mp4", at: 18.55 },
  { a: 25.1, b: 31.5, still: "F6", clip: "rt/D.mp4", at: 25.1 },                                               // D · CTA, phone
];
const ShotView: React.FC<{ s: Shot }> = ({ s }) => {
  const t = useT() + s.a;                                     // inside the shot's Sequence: back to voice-over time
  const sm = s.smear ? 1 - eo(t, s.a, s.a + 0.12) : 0;
  const tt = s.freeze !== undefined ? Math.min(t, s.freeze) : t;
  const life = 1 + 0.015 * Math.min(1, (tt - s.a) / 3);       // a breath of camera life, ≤1.5%
  const style: React.CSSProperties = {
    position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover",
    transform: `translateX(${sm * 70}px) scale(${(s.zoom ?? 1) * life})`, transformOrigin: s.origin ?? "50% 50%",
    filter: sm > 0 ? `blur(${sm * 14}px)` : undefined,
  };
  if (!s.clip) return <Img src={staticFile(`skipreel2/stills/${s.still}.png`)} style={style} />;
  // frozen: the clip's frame at `freeze`, extracted as a still (public/skipreel2/frames/<clip name>-freeze.jpg)
  if (s.freeze !== undefined && t >= s.freeze) return <Img src={staticFile(`skipreel2/frames/${s.clip.replace(/\W+/g, "_")}-freeze.jpg`)} style={style} />;
  return <OffthreadVideo src={staticFile(`skipreel2/${s.clip}`)} trimBefore={Math.max(0, Math.round((s.a - (s.at ?? s.a)) * FPS))} muted style={style} />;
};
const Footage: React.FC = () => (
  <>
    {SHOTS.map((s) => (
      <Sequence key={s.a} from={Math.round(s.a * FPS)} durationInFrames={Math.round(s.b * FPS) - Math.round(s.a * FPS)}>
        <ShotView s={s} />
      </Sequence>
    ))}
  </>
);
// vignette + grain only: the stills/clips are already graded to the reference's range, so no colour wash on top
const Finish: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 75% at 55% 45%, transparent 55%, rgba(0,0,0,0.42))" }} />
      <AbsoluteFill style={{ backgroundImage: `url(${staticFile("catreel/grain.png")})`, backgroundPosition: `${(f * 137) % 512}px ${(f * 251) % 512}px`, mixBlendMode: "overlay", opacity: 0.1 }} />
    </>
  );
};
// brand-blue pixel dissolve over a cut at `at`: blocks fill in, the cut happens under them, they clear
const Pixels: React.FC<{ at: number; cols?: number }> = ({ at, cols = 16 }) => {
  const t = useT();
  const d = 0.16;
  if (t < at - d || t > at + d) return null;
  const rows = Math.round((cols * 3) / 4);
  const k = t < at ? (t - (at - d)) / d : 1 - (t - at) / d;     // 0 → 1 → 0
  const cells = [];
  for (let i = 0; i < cols * rows; i++) {
    if (rnd(i + at * 10) > k) continue;
    const dark = rnd(i * 3.7 + at) < 0.35;
    cells.push(<div key={i} style={{ position: "absolute", left: `${((i % cols) * 100) / cols}%`, top: `${(Math.floor(i / cols) * 100) / rows}%`, width: `${100 / cols + 0.05}%`, height: `${100 / rows + 0.05}%`, background: dark ? "#050608" : BLUE }} />);
  }
  return <AbsoluteFill>{cells}</AbsoluteFill>;
};

// ---------- type ----------
// one word: lands on its syllable with a quick focus-pull (blurred + slightly large → sharp)
type Fx = "drop" | "smear" | "freeze" | "stutter" | "stretch" | "scatter" | "slam";
const Word: React.FC<{ text: string; at: number; out: number; size: number; color?: string; weight?: number; fx?: Fx; strike?: number }> = ({ text, at, out, size, color = "#fff", weight = 500, fx, strike }) => {
  const t = useT();
  const f = useCurrentFrame();
  const vis = t >= at && t < out;
  const base: React.CSSProperties = { display: "inline-block", fontFamily: TYPE, fontWeight: weight, fontSize: size, lineHeight: 0.95, letterSpacing: weight >= 700 ? "-0.045em" : "-0.025em", color, whiteSpace: "pre", textShadow: shadow, position: "relative" };
  const leave = eo(t, out - 0.1, out);                          // every word clears with its cluster
  const exit = { opacity: 1 - leave, filter: leave > 0 ? `blur(${leave * 10}px)` : undefined };
  if (!vis) return <span style={{ ...base, opacity: 0 }}>{text}</span>;   // keeps its place in the line
  if (fx === "drop" || fx === "stretch" || fx === "scatter") {
    // letters drop in one by one; "stretch" then slowly spreads them; "scatter" blows them away before `out`
    const spread = fx === "stretch" ? eo(t, at + 0.3, at + 1.5) * 0.16 : 0;
    const gone = fx === "scatter" ? eo(t, out - 0.38, out - 0.02) : 0;
    return (
      <span style={{ ...base, letterSpacing: `${-0.045 + spread}em`, opacity: 1 - (fx === "scatter" ? 0 : leave) }}>
        {[...text].map((ch, i) => {
          const p = back(t, at + i * 0.028, at + i * 0.028 + 0.26);
          const g = gone * (0.6 + rnd(i) * 0.8);
          return (
            <span key={i} style={{ display: "inline-block", whiteSpace: "pre", opacity: Math.min(1, p * 2) * (1 - gone), transform: `translate(${g * (120 + rnd(i + 9) * 260)}px, ${(1 - p) * -0.45 * size + g * (rnd(i + 3) - 0.6) * 200}px) rotate(${g * (rnd(i + 5) - 0.5) * 90}deg)`, filter: p < 0.9 || g > 0 ? `blur(${(1 - p) * 8 + g * 10}px)` : undefined }}>{ch}</span>
          );
        })}
      </span>
    );
  }
  if (fx === "smear") {
    // hero: lands white with a horizontal smear, then settles into Breeders blue
    const p = eo(t, at, at + 0.2);
    const c = eo(t, at + 0.14, at + 0.42);
    return <span style={{ ...base, ...exit, color: c >= 1 ? BLUE : mix("#ffffff", BLUE, c), transform: `scaleX(${lerp(1.55, 1, p)})`, transformOrigin: "0 50%", filter: p < 1 ? `blur(${(1 - p) * 18}px)` : exit.filter }}>{text}</span>;
  }
  if (fx === "freeze") return <span style={{ ...base, ...exit }}>{text}</span>;   // "moves.": appears stiff, no motion at all
  if (fx === "stutter" || fx === "slam") {
    // stutter: the word skips frames (jumps between offsets) for a beat; slam: hits big and settles hard
    const j = fx === "stutter" && t < at + 0.4 ? [[0, 0], [14, -6], [-10, 4], [6, 8]][Math.floor(f / 2) % 4] : [0, 0];
    const s = fx === "slam" ? lerp(1.3, 1, eo(t, at, at + 0.14)) : 1;
    return <span style={{ ...base, ...exit, transform: `translate(${j[0]}px, ${j[1]}px) scale(${s})`, transformOrigin: "0 60%" }}>{text}</span>;
  }
  const p = eo(t, at, at + 0.14);
  const sk = strike !== undefined ? eo(t, strike, strike + 0.22) : 0;
  return (
    <span style={{ ...base, ...exit, transform: `scale(${lerp(1.08, 1, p)})`, transformOrigin: "0 70%", filter: p < 1 ? `blur(${(1 - p) * 9}px)` : exit.filter, opacity: Math.min(1, p * 1.8) * (1 - leave) }}>
      {text}
      {sk > 0 ? <span style={{ position: "absolute", left: 0, top: "54%", height: Math.max(6, size * 0.085), width: `${sk * 100}%`, background: BLUE, borderRadius: 3 }} /> : null}
    </span>
  );
};
const mix = (a: string, b: string, k: number) => {
  const h = (s: string, i: number) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16);
  return `rgb(${[0, 1, 2].map((i) => Math.round(lerp(h(a, i), h(b, i), k))).join(",")})`;
};
// a line of words at (x, y); kind sets the default look; each entry = [text, spoken at, options]
type W = [string, number, Partial<{ fx: Fx; color: string; strike: number }>?];
const Line: React.FC<{ x?: number; y: number; words: W[]; out: number; kind?: "word" | "key" | "hero"; size?: number; gap?: number; rot?: number }> = ({ x = LEFT, y, words, out, kind = "word", size, gap = 0.26, rot = 0 }) => {
  const sz = size ?? (kind === "word" ? 84 : kind === "key" ? 150 : 300);
  const weight = kind === "word" ? 500 : 800;
  const color = kind === "word" ? "#fff" : BLUE;
  const fx: Fx | undefined = kind === "key" ? "drop" : kind === "hero" ? "smear" : undefined;
  const t = useT();
  if (t < words[0][1] - 0.05 || t >= out) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, display: "flex", gap: sz * gap, alignItems: "baseline", transform: rot ? `rotate(${rot}deg)` : undefined, transformOrigin: "0 50%" }}>
      {words.map(([w, at, o], i) => <Word key={i} text={w} at={at} out={out} size={sz} weight={weight} color={o?.color ?? color} fx={o?.fx ?? fx} strike={o?.strike} />)}
    </div>
  );
};
// a key phrase curved round the cat's head (the beanie makes the arc): it sweeps in along the curve
const Arc: React.FC<{ text: string; at: number; out: number; cx: number; cy: number; r: number; size?: number }> = ({ text, at, out, cx, cy, r, size = 104 }) => {
  const t = useT();
  if (t < at || t >= out) return null;
  const p = eo(t, at, at + 0.5);
  const leave = eo(t, out - 0.1, out);
  return (
    <svg width={1440} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: 1 - leave, filter: leave ? `blur(${leave * 8}px)` : undefined }}>
      <defs><path id={`arc${at}`} d={`M ${cx - r} ${cy} A ${r} ${r * 0.92} 0 1 1 ${cx + r} ${cy}`} /></defs>
      <text fontFamily={TYPE} fontWeight={800} fontSize={size} letterSpacing={-3} fill={BLUE} opacity={Math.min(1, p * 2)} style={{ filter: "drop-shadow(0 4px 22px rgba(0,0,0,0.4))" }}>
        <textPath href={`#arc${at}`} startOffset={`${lerp(16, 50, p)}%`} textAnchor="middle">{text}</textPath>
      </text>
    </svg>
  );
};
// "1 ✓  2 ✓  3 ✓": the payoff, one tick per tip
const Ticks: React.FC<{ at: number[]; out: number; y: number }> = ({ at, out, y }) => {
  const t = useT();
  if (t < at[0] || t >= out) return null;
  return (
    <div style={{ position: "absolute", left: LEFT, top: y, display: "flex", gap: 44 }}>
      <div style={{ position: "absolute", left: 20, top: "50%", height: 4, marginTop: -2, borderRadius: 2, background: BLUE, width: 440 * eo(t, at[0], at[2] + 0.25) }} />
      {at.map((a, i) => {
        const p = back(t, a, a + 0.24);
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, opacity: t < a ? 0 : Math.min(1, p * 2) * (1 - eo(t, out - 0.1, out)), transform: `scale(${lerp(0.6, 1, p)})`, transformOrigin: "0 50%" }}>
            <span style={{ fontFamily: TYPE, fontWeight: 800, fontSize: 104, letterSpacing: "-0.05em", color: "#fff", textShadow: shadow }}>{i + 1}</span>
            <svg width={64} height={64} viewBox="0 0 64 64"><circle cx={32} cy={32} r={30} fill={BLUE} /><path d="M18 33 l9 9 l19 -20" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
        );
      })}
    </div>
  );
};
// the micro frame: label top-left, tip counter top-right, a footnote that types itself bottom-left, emblem bottom-right
const NOTES: [number, number, string][] = [
  [0.3, 7.0, "*A 30-second guide to hooks, by Breeders."],
  [7.05, 25.0, "*Three reasons people scroll past — and the fix for each."],
  [25.1, 30.3, "*Free guide. Comment HOOK below."],
];
const TIPS: [number, number, string][] = [[7.05, 11.75, "01"], [11.75, 16.6, "02"], [16.6, 22.4, "03"]];
const MicroFrame: React.FC = () => {
  const t = useT();
  const note = NOTES.find(([a, b]) => t >= a && t < b);
  const tip = TIPS.find(([a, b]) => t >= a && t < b);
  const small: React.CSSProperties = { position: "absolute", fontFamily: MONO, fontWeight: 500, fontSize: 19, letterSpacing: "0.08em", color: "rgba(255,255,255,0.78)", textTransform: "uppercase" };
  if (t >= 30.3) return null;
  return (
    <>
      <div style={{ ...small, left: LEFT - 40, top: 44 }}>Breeders · Hook school</div>
      {tip ? <div style={{ ...small, right: 56, top: 44, opacity: eo(t, tip[0], tip[0] + 0.2) }}>Tip <span style={{ color: "#fff" }}>{tip[2]}</span> / 03</div> : null}
      {note ? (
        <div style={{ position: "absolute", left: LEFT - 40, bottom: 44, fontFamily: TYPE, fontWeight: 500, fontSize: 22, letterSpacing: "-0.01em", color: "rgba(255,255,255,0.82)" }}>
          {note[2].slice(0, Math.round(note[2].length * eo(t, note[0], note[0] + note[2].length * 0.03)))}
        </div>
      ) : null}
      <div style={{ position: "absolute", right: 56, bottom: 40, opacity: 0.85 }}><Emblem height={30} color="#fff" /></div>
    </>
  );
};


// ---------- tracked labels (motion-tracked points: scripts/skipreel/track.py → track2.ts) ----------
type Track = { from: number; pts: [number, number][] };
// where the tracked point is at voice-over second t; `clipAt` = the voice-over second of the clip's own t=0
const trackAt = (tr: Track, clipAt: number, t: number) => tr.pts[Math.max(0, Math.min(tr.pts.length - 1, Math.round((t - clipAt - tr.from) * FPS)))];
// a tag pinned to something in the shot: a ring on the point, a hairline that draws out to the label, mono text typing on
const TrackTag: React.FC<{ tr: Track; clipAt: number; at: number; out: number; dx: number; dy: number; lines: [string, string]; off?: [number, number] }> = ({ tr, clipAt, at, out, dx, dy, lines, off = [0, 0] }) => {
  const t = useT();
  if (t < at || t >= out) return null;
  const [tx, ty] = trackAt(tr, clipAt, t);
  const x = tx + off[0], y = ty + off[1];                    // pinned to a spot that moves with the track
  const ring = back(t, at, at + 0.25);
  const line = eo(t, at + 0.12, at + 0.45);
  const leave = eo(t, out - 0.15, out);
  const ex = x + dx * line, ey = y + dy * line;
  const typed = (str: string, a: number) => str.slice(0, Math.round(str.length * eo(t, a, a + str.length * 0.035)));
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - leave }}>
      <svg width={1440} height={1080} style={{ position: "absolute", inset: 0 }}>
        <circle cx={x} cy={y} r={10 * ring} fill="none" stroke="#fff" strokeWidth={2.5} />
        <circle cx={x} cy={y} r={3.5 * ring} fill={BLUE} />
        <line x1={x + (dx > 0 ? 10 : -10) * Math.sign(line)} y1={y - 10 * Math.sign(line) * (dy < 0 ? 1 : -1)} x2={ex} y2={ey} stroke="rgba(255,255,255,0.85)" strokeWidth={1.6} />
      </svg>
      {line >= 1 ? (
        <div style={{ position: "absolute", left: dx > 0 ? x + dx + 14 : undefined, right: dx > 0 ? undefined : 1440 - (x + dx) + 14, top: y + dy - 26, display: "flex", gap: 10 }}>
          <div style={{ width: 4, background: BLUE, borderRadius: 2 }} />
          <div style={{ fontFamily: MONO, fontWeight: 500, fontSize: 19, letterSpacing: "0.08em", textTransform: "uppercase", lineHeight: 1.35, color: "#fff", textShadow: shadow }}>
            <div>{typed(lines[0], at + 0.45)}&nbsp;</div>
            <div style={{ color: "rgba(255,255,255,0.7)" }}>{typed(lines[1], at + 0.75)}&nbsp;</div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
// the CTA: a comment box pinned to the cat's phone, typing HOOK and sending it
const CommentBox: React.FC<{ at: number; out: number }> = ({ at, out }) => {
  const t = useT();
  if (t < at || t >= out) return null;
  const [px, py] = trackAt(D_PHONE, 25.1, t);
  const bx = 1010, by = 770;                                   // the box sits on the dark couch, right of the paws
  const pop = back(t, at + 0.15, at + 0.45);
  const word = "HOOK".slice(0, Math.max(0, Math.min(4, Math.floor((t - 25.7) / 0.11) + 1)));
  const sent = t >= 26.9;
  const press = sent ? 1 - 0.1 * (1 - eo(t, 26.9, 27.05)) : 1;
  const leave = eo(t, out - 0.15, out);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - leave }}>
      <svg width={1440} height={1080} style={{ position: "absolute", inset: 0 }}>
        <circle cx={px} cy={py} r={9 * Math.min(1, pop)} fill="none" stroke="#fff" strokeWidth={2.5} />
        <line x1={px + 8} y1={py + 8} x2={lerp(px, bx, eo(t, at, at + 0.2))} y2={lerp(py, by + 42, eo(t, at, at + 0.2))} stroke="rgba(255,255,255,0.85)" strokeWidth={1.6} />
      </svg>
      <div style={{ position: "absolute", left: bx, top: by, width: 370, height: 84, borderRadius: 42, background: "rgba(12,14,18,0.86)", border: "1px solid rgba(255,255,255,0.14)", display: "flex", alignItems: "center", gap: 16, padding: "0 16px", boxSizing: "border-box", transform: `scale(${lerp(0.7, 1, pop)})`, transformOrigin: "0 50%", opacity: Math.min(1, pop * 2) }}>
        <div style={{ width: 52, height: 52, borderRadius: 26, background: BLUE, display: "flex", alignItems: "center", justifyContent: "center" }}><Emblem height={24} color="#fff" /></div>
        <div style={{ flex: 1, fontFamily: TYPE, fontWeight: 600, fontSize: 34, letterSpacing: "-0.01em", color: word ? "#fff" : "rgba(255,255,255,0.4)" }}>
          {word || "Add a comment…"}{!sent && Math.floor(t * 2.5) % 2 === 0 ? <span style={{ color: BLUE }}>|</span> : null}
        </div>
        <div style={{ width: 52, height: 52, borderRadius: 26, background: word.length === 4 ? BLUE : "rgba(255,255,255,0.12)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${press})` }}>
          {sent && t > 27.05
            ? <svg width={26} height={26} viewBox="0 0 26 26"><path d="M6 13.5 l5 5 l10 -11" fill="none" stroke="#fff" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" /></svg>
            : <svg width={26} height={26} viewBox="0 0 26 26"><path d="M13 21 V6 M6.5 12 L13 5.5 L19.5 12" fill="none" stroke="#fff" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" /></svg>}
        </div>
      </div>
    </div>
  );
};

// ---------- the film: type per line, in voice-over seconds ----------
const Type: React.FC = () => {
  const t = useT();
  return (
    <>
      {/* hook — at the desk; the cat's head sits right of centre, so the type takes the left column */}
      <Line y={600} words={[["Your", 0], ["video", 0.18], ["gets", 0.48]]} out={2.0} />
      <Arc text="three seconds." at={0.78} out={2.0} cx={938} cy={455} r={290} />
      <Line y={300} words={[["After", 2.04], ["that,", 2.34]]} out={3.9} />
      <Line y={392} kind="key" words={[["they're", 2.88]]} out={3.9} />
      <Line y={540} kind="key" words={[["gone.", 3.18, { fx: "scatter" }]]} out={3.9} />
      <Line y={250} words={[["Here's", 4.02], ["why", 4.3], ["people", 4.44]]} out={7.05} />
      <Line y={340} kind="key" words={[["skip", 4.7, { fx: "stutter" }]]} out={7.05} />
      <Line y={560} words={[["and", 5.1], ["how", 5.62], ["to", 5.84]]} out={7.05} />
      <TrackTag tr={A_HEAD} clipAt={0} at={4.1} out={7.0} dx={230} dy={-110} off={[-27, -122]} lines={["Breeders cat", "Editor · 3 tips"]} />
      <Line y={650} kind="hero" words={[["stop", 5.96], ["it.", 6.24]]} out={7.05} size={210} gap={0.2} />
      <Pixels at={7.05} />

      {/* 1 — you start slow: open on the moment */}
      <Line y={120} kind="hero" words={[["1", 7.14]]} out={9.3} size={320} />
      <Line y={470} words={[["You", 7.94], ["start", 8.02]]} out={9.3} />
      <Line y={560} kind="key" words={[["slow.", 8.32, { fx: "stretch" }]]} out={9.3} size={170} />
      <Line y={180} words={[["Open", 9.32], ["on", 9.62]]} out={11.75} />
      <Line y={270} kind="key" words={[["the", 9.8, { fx: "slam" }]]} out={11.75} size={140} />
      <Line y={395} kind="key" words={[["moment,", 9.9, { fx: "slam" }]]} out={11.75} size={140} />
      <Line y={600} words={[["not", 10.66], ["the", 10.86], ["intro.", 11.06, { strike: 11.12 }]]} out={11.75} />

      {/* 2 — nothing moves (the picture freezes), then the shot changes on every word */}
      <Line y={120} kind="hero" words={[["2", 11.94]]} out={14.25} size={320} />
      <Line y={560} words={[["Nothing", 12.84, { fx: "freeze" }]]} out={14.25} />
      <Line y={650} kind="key" words={[["moves.", 13.02, { fx: "freeze" }]]} out={14.25} />
      {t >= 12.84 && t < 14.25 ? <div style={{ position: "absolute", right: 60, top: 96, display: "flex", gap: 9 }}><div style={{ width: 12, height: 40, background: "#fff" }} /><div style={{ width: 12, height: 40, background: "#fff" }} /></div> : null}
      <Line y={420} kind="key" words={[["Change", 14.28]]} out={14.62} />
      <Line y={420} kind="key" words={[["the", 14.44], ["shot", 14.66]]} out={14.9} gap={0.2} />
      <Line y={420} kind="key" words={[["every", 14.92]]} out={15.38} />
      <Line y={420} kind="key" words={[["second", 15.4]]} out={15.72} />
      <Line y={420} kind="key" words={[["or", 15.74], ["two.", 15.96]]} out={16.6} gap={0.2} />
      <Pixels at={16.6} />

      {/* 3 — they can't hear you: every word on screen, big and bold */}
      <Line y={120} kind="hero" words={[["3", 16.68]]} out={19.05} size={320} />
      <Line y={500} words={[["They", 17.58], ["can't", 17.68]]} out={19.05} />
      <Line y={590} kind="key" words={[["hear", 18.08]]} out={19.05} />
      <Line y={725} kind="key" words={[["you.", 18.38]]} out={19.05} />
      {t >= 19.05 && t < 22.4 ? <AbsoluteFill style={{ background: "rgba(0,0,0,0.42)", opacity: eo(t, 19.05, 19.3) }} /> : null}
      <Line y={130} words={[["Put", 19.1]]} out={20.9} size={110} />
      <Line y={250} kind="key" words={[["every", 19.28]]} out={20.9} size={170} />
      <Line y={430} words={[["word", 19.78], ["on", 20.08]]} out={20.9} size={110} />
      <Line y={550} kind="key" words={[["screen,", 20.24]]} out={20.9} size={170} />
      <Line y={160} kind="hero" words={[["big", 20.92]]} out={22.4} size={320} />
      <Line y={480} words={[["and", 21.28]]} out={22.4} size={96} />
      <Line y={570} kind="key" words={[["bold.", 21.62, { fx: "slam" }]]} out={22.4} size={200} />

      {/* payoff — the video did all three */}
      <Line y={300} words={[["And", 22.52], ["this", 22.7], ["video?", 22.86]]} out={23.55} size={96} />
      <TrackTag tr={O_TIMELINE} clipAt={21.4} at={22.45} out={23.55} dx={210} dy={240} lines={["0:00 – 0:03", "The hook lives here"]} />
      <Line y={300} words={[["It", 23.6], ["just", 23.78], ["did", 24.0]]} out={25.1} />
      <Line y={390} kind="key" words={[["all", 24.18], ["three.", 24.46]]} out={25.1} gap={0.2} size={140} />
      <Ticks at={[24.0, 24.18, 24.46]} out={25.1} y={640} />
      <Pixels at={25.1} />

      {/* CTA — on the couch with the phone */}
      <Line y={190} words={[["Comment", 25.34]]} out={27.8} />
      <CommentBox at={25.45} out={27.8} />
      <Line y={268} kind="hero" words={[["“HOOK”", 25.66]]} out={27.8} size={200} />
      <Line y={560} words={[["and", 26.16], ["I'll", 26.58], ["send", 26.76], ["you", 26.96]]} out={27.8} size={80} />
      <Line y={650} kind="key" words={[["the", 27.1], ["full", 27.22]]} out={27.8} size={130} gap={0.2} />
      <Line y={770} kind="key" words={[["guide", 27.52]]} out={27.8} size={130} />
      <Line y={250} words={[["so", 27.84], ["your", 28.14], ["videos", 28.4]]} out={30.3} />
      <Line y={340} words={[["never", 28.74], ["get", 29.2]]} out={30.3} />
      <Line y={455} kind="key" words={[["skipped", 29.42, { fx: "stutter" }]]} out={30.3} size={160} />
      <Line y={640} words={[["again.", 29.66]]} out={30.3} />
      <Pixels at={30.3} />
    </>
  );
};
const EndCard: React.FC = () => {
  const t = useT();
  if (t < 30.3) return null;
  return (
    <AbsoluteFill style={{ background: BLUE, display: "flex", alignItems: "center", justifyContent: "center", gap: 30 }}>
      <div style={{ transform: `scale(${lerp(0.75, 1, back(t, 30.35, 30.8))})`, opacity: eo(t, 30.32, 30.5) }}><Emblem height={150} color="#fff" /></div>
      <div style={{ fontFamily: TYPE, fontWeight: 800, fontSize: 132, letterSpacing: "-0.05em", color: "#fff", opacity: eo(t, 30.5, 30.85), transform: `translateX(${(1 - eo(t, 30.5, 30.9)) * -30}px)` }}>Breeders</div>
    </AbsoluteFill>
  );
};

export const SkipReel2: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Footage />
    <Finish />
    <Type />
    <MicroFrame />
    <EndCard />
    <Audio src={staticFile("skipreel2/audio/mix.wav")} />
  </AbsoluteFill>
);
