// "Chandrudu maayam aithe?" — the Flow cut. Google Flow clips (first/last-frame animations of our illustrated scenes,
// prepared by scripts/moon/prep.py to 1620×2880 with Flow's mark cropped out) are laid on the VO timeline together with
// the two 3D mechanism sequences (public/moon/clips/mech.mp4, from Mech.tsx). Over them: the timeline badge, place, hook,
// one-line subtitles (same design as the code cut), small labels on the mechanism shots, a light grade, vignette and
// dissolves between shots. Sound is public/moon/mix.wav (VO + music + effects, built by scripts/moon/mix.py).
import React from "react";
import { AbsoluteFill, Audio, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TeluguFont } from "../cyclone/ui";
import { SANS, TE } from "../cyclone2/overlay";
import { SHOTS, STARTS } from "./Film";
import { CHUNK_AT } from "./chunks";
import { LINE_AT, VO_LEN } from "./timing";

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => { const c = clamp(x); return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2; };
export const FLOW_FILM = { fps: 30, width: 1080, height: 1920, seconds: Math.ceil(VO_LEN + 2.2) };

// a segment: film seconds [a, b) plays source seconds [s0, s1) of a clip (rate = source length / film length);
// zoom = [from, to, originX%, originY%] adds a slow push; label = a small caption (mechanism shots)
type Seg = { a: number; b: number; clip: string; s0: number; s1: number; zoom?: [number, number, number, number]; label?: [string, string]; flash?: number };
// clips that exist in public/moon/clips (the rest show a plain placeholder until their Flow download is added)
const READY = new Set(["CH-open", "A-hy-rev", "A-hy", "B-stars", "D-forest", "E-rk", "K-kak", "L-storm", "N-god", "O-snow", "C-araku", "G-cor", "H-turtle", "H-turtle-rev", "M-aband", "mech"]);
export const SEGS: Seg[] = [
  { a: 0, b: 7.15, clip: "A-hy", s0: 0, s1: 7.15, flash: 3.45 },
  { a: 7.15, b: 15.65, clip: "B-stars", s0: 0, s1: 8.6 },
  { a: 15.65, b: 18.05, clip: "C-araku", s0: 1, s1: 3.6 },
  { a: 18.05, b: 22.37, clip: "D-forest", s0: 2, s1: 6.3 },
  { a: 22.37, b: 25.57, clip: "E-rk", s0: 2.5, s1: 6.7 },
  { a: 25.57, b: 33.22, clip: "mech", s0: 0, s1: 7.4, label: ["Moon pulls the ocean", "#FFD23F"] },
  { a: 33.22, b: 37.59, clip: "mech", s0: 7.4, s1: 12, label: ["Tides → ⅓", "#FF7A2A"] },
  { a: 37.59, b: 41.0, clip: "K-kak", s0: 1.5, s1: 7.5 },
  { a: 41.0, b: 43.16, clip: "K-kak", s0: 7.5, s1: 9.9 },
  { a: 43.16, b: 48.29, clip: "G-cor", s0: 1.5, s1: 8.5 },
  { a: 48.29, b: 54.53, clip: "H-turtle-rev", s0: 0.3, s1: 9.7, zoom: [1.3, 1.3, 50, 96] },
  { a: 54.53, b: 64.05, clip: "CH-open", s0: 0, s1: 9.9 },
  { a: 64.05, b: 73.48, clip: "L-storm", s0: 0, s1: 8 },
  { a: 73.48, b: 78.44, clip: "M-aband", s0: 0.5, s1: 9.5 },
  { a: 78.44, b: 83.58, clip: "mech", s0: 12, s1: 17, label: ["Moon keeps the tilt steady", "#FFD23F"] },
  { a: 83.58, b: 91.62, clip: "mech", s0: 17, s1: 25.2, label: ["Wobble!", "#FF5A3A"] },
  { a: 91.62, b: 97.35, clip: "N-god", s0: 0.3, s1: 9.7 },
  { a: 97.35, b: 99.64, clip: "O-snow", s0: 4, s1: 9.5 },
  { a: 99.64, b: 125, clip: "A-hy-rev", s0: 2.5, s1: 28 },
];
const ENDS = [0, ...SEGS.map((s) => s.b)];

// shots join with a plain dissolve so the film reads as one continuous scene: the next clip starts XF seconds early and
// fades in over the outgoing one. No zooms or pushes anywhere (they read as shaking); consecutive pieces of the same clip
// (the mechanism, Kakinada) join directly.
const XF = 0.7;
const pre = (i: number) => (i > 0 && SEGS[i - 1].clip !== SEGS[i].clip ? XF : 0);
const Shot: React.FC<{ i: number }> = ({ i }) => {
  const G = SEGS[i], { fps } = useVideoConfig(), t = useCurrentFrame() / fps - pre(i);
  const len = G.b - G.a, rate = (G.s1 - G.s0) / len;
  const zoom = G.zoom ? G.zoom[0] + (G.zoom[1] - G.zoom[0]) * ease(t / len) : 1;
  const kin = pre(i) ? ease((t + pre(i)) / pre(i)) : 1;
  return (
    <AbsoluteFill style={{ opacity: kin, transform: `scale(${zoom})`, transformOrigin: G.zoom ? `${G.zoom[2]}% ${G.zoom[3]}%` : "50% 50%" }}>
      {READY.has(G.clip) ? <OffthreadVideo src={staticFile(`moon/clips/${G.clip}.mp4`)} startFrom={Math.round(Math.max(0, G.s0 - pre(i) * rate) * fps)} playbackRate={rate} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <AbsoluteFill style={{ background: "linear-gradient(180deg,#0B1030,#1A2550)" }} />}
    </AbsoluteFill>
  );
};

// the place pin follows the picture (it changes on the cut), not the VO line
const PLACE: Record<string, number> = { "A-hy": 0, "B-stars": 0, "C-araku": 4, "D-forest": 5, "E-rk": 6, "K-kak": 9, "G-cor": 11, "H-turtle-rev": 12, "CH-open": 13, "L-storm": 15, "M-aband": 17, "N-god": 21, "O-snow": 22, "A-hy-rev": 0 };
const placeOf = (i: number) => (PLACE[SEGS[i].clip] === undefined ? undefined : SHOTS[PLACE[SEGS[i].clip]].place);
const pkey = (i: number) => placeOf(i)?.[1] ?? "";
const END = FLOW_FILM.seconds;

// one subtitle line at a time, at a fixed spot over a band that never moves: the text swaps in place between lines (no
// blink in the short VO pauses) and only fades when the voice is silent for a while
const FlowSub: React.FC<{ s: number }> = ({ s }) => {
  let d = 0;
  for (let k = 0; k < LINE_AT.length; k++) if (s >= LINE_AT[k][0] - 0.05) d = k;
  const at = LINE_AT[d], next = LINE_AT[d + 1], prev = LINE_AT[d - 1];
  const held = next && next[0] - at[1] < 1.2;
  const out = held ? 1 : clamp(1 - (s - at[1] - 0.35) / 0.3);
  const inn = !prev || at[0] - prev[1] >= 1.2 ? clamp((s - at[0] + 0.05) / 0.2) : 1;
  const text = SHOTS[d].sub, words = text.split(" "), chunks: string[][] = [[]];
  for (const w of words) { const cur = chunks[chunks.length - 1]; if (cur.length && (cur.join(" ") + " " + w).replace(/\*/g, "").length > 32) chunks.push([w]); else cur.push(w); }
  if (chunks.length > 1 && chunks[chunks.length - 1].join(" ").length < 12) { const last = chunks.pop()!; chunks[chunks.length - 1].push(...last); }
  // each chunk starts where the voice resumes after a pause (scripts/moon/chunks.py)
  let ci = 0;
  for (let k = 0; k < chunks.length; k++) if (s >= (CHUNK_AT[d][k] ?? Infinity) - 0.05) ci = k;
  const text2 = chunks[ci].join(" "), open = (chunks.slice(0, ci).join(" ").match(/\*/g) || []).length % 2 === 1;
  const line = (open ? "*" : "") + text2 + (((open ? 1 : 0) + (text2.match(/\*/g) || []).length) % 2 === 1 ? "*" : "");
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1500, height: 220, background: "linear-gradient(180deg, rgba(6,8,16,0) 0%, rgba(6,8,16,0.5) 45%, rgba(6,8,16,0.5) 60%, rgba(6,8,16,0) 100%)" }} />
      <div style={{ position: "absolute", left: 30, right: 30, top: 1585, textAlign: "center", whiteSpace: "nowrap", opacity: Math.min(out, inn), fontFamily: SANS, fontWeight: 600, fontSize: 48, letterSpacing: "-0.02em", color: "#fff", textShadow: "0 2px 14px rgba(0,0,0,0.6)" }}>
        {line.split(/(\*[^*]+\*)/).map((w, i) => w.startsWith("*") ? <span key={i} style={{ color: "#FF7A2A" }}>{w.slice(1, -1)}</span> : <span key={i}>{w}</span>)}
      </div>
    </>
  );
};

const Tag: React.FC<{ text: string; color: string; k: number }> = ({ text, color, k }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 1330, textAlign: "center", opacity: k, transform: `scale(${0.9 + 0.1 * k})`, fontFamily: SANS, fontWeight: 800, fontSize: 64, letterSpacing: "-0.02em", color, textShadow: "0 4px 24px rgba(0,0,0,0.6)" }}>{text}</div>
);

// overlay = true draws only the graphics over a transparent background (the 4K render composites them onto the clips in ffmpeg)
export const MoonFlow: React.FC<{ overlay?: boolean }> = ({ overlay = false }) => {
  const frame = useCurrentFrame(), { fps } = useVideoConfig(), s = frame / fps;
  let si = 0;
  for (let k = 0; k < SEGS.length; k++) if (s >= SEGS[k].a) si = k;
  const G = SEGS[si], u = s - G.a;
  // overlay content follows the VO line, not the cut
  let li = 0;
  for (let k = 0; k < STARTS.length; k++) if (s >= STARTS[k]) li = k;
  const S = SHOTS[li], lu = s - STARTS[li], k = (a: number) => clamp((lu - a) / 0.5);
  // badge and pin stay put while their text is unchanged; they only fade out/in when it changes
  let j0 = li, j1 = li + 1;
  while (j0 > 0 && SHOTS[j0 - 1].stage[1] === S.stage[1]) j0--;
  while (j1 < SHOTS.length && SHOTS[j1].stage[1] === S.stage[1]) j1++;
  const badge = Math.min(clamp((s - STARTS[j0]) / 0.4), clamp(((j1 < SHOTS.length ? STARTS[j1] : END) - s) / 0.25));
  let p0 = si, p1 = si + 1;
  while (p0 > 0 && pkey(p0 - 1) === pkey(si)) p0--;
  while (p1 < SEGS.length && pkey(p1) === pkey(si)) p1++;
  const place = placeOf(si), pin = Math.min(clamp((s - SEGS[p0].a - 0.15) / 0.4), clamp(((p1 < SEGS.length ? SEGS[p1].a : END) - s) / 0.25));
  const hookK = Math.min(k(0.3), clamp(((li + 1 < STARTS.length ? STARTS[li + 1] : END) - s) / 0.4));
  const fadeIn = clamp(1 - s / 0.4);
  const flash = G.flash !== undefined ? Math.max(0, 1 - Math.abs(s - G.a - G.flash) / 0.35) : 0;
  const end = interpolate(s, [FLOW_FILM.seconds - 1.4, FLOW_FILM.seconds - 0.3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const label = G.label ? clamp((u - 0.9) / 0.6) : 0;
  return (
    <AbsoluteFill style={{ background: overlay ? "transparent" : "#05060C" }}>
      <TeluguFont />
      {overlay ? null : <Audio src={staticFile("moon/mix.wav")} />}
      {overlay ? null : <AbsoluteFill style={{ overflow: "hidden" }}>
        {/* a Sequence per shot (so each clip starts at its own first frame), overlapping the previous one by its dissolve */}
        {SEGS.map((Q, i) => (
          <Sequence key={i} from={Math.round((Q.a - pre(i)) * fps)} durationInFrames={Math.round((Q.b - Q.a + pre(i)) * fps) + 2} layout="none">
            <Shot i={i} />
          </Sequence>
        ))}
      </AbsoluteFill>}
      {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,250,235,${0.45 * flash})` }} /> : null}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 50%, rgba(0,0,0,0) 55%, rgba(4,6,16,0.35) 100%)" }} />
      {G.label ? <Tag text={G.label[0]} color={G.label[1]} k={label} /> : null}
      {li === 23 ? <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: k(1.2) }}><line x1={520} y1={315} x2={520 + 300 * k(1.2)} y2={315} stroke="#FF5A1F" strokeWidth={6} strokeDasharray="14 10" /><polygon points={`${520 + 300 * k(1.2)},301 ${546 + 300 * k(1.2)},315 ${520 + 300 * k(1.2)},329`} fill="#FF5A1F" /><text x={680} y={420} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={44} fill="#FFFFFF">+3.8 cm / year</text></svg> : null}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,8,14,0.5) 0%, rgba(8,8,14,0) 18%)" }} />
      <div style={{ position: "absolute", left: 56, top: 64, padding: "8px 18px", borderRadius: 14, background: "#FF5A1F", color: "#fff", boxShadow: "0 8px 24px rgba(255,90,31,0.35)", opacity: badge, transform: `translateY(${(1 - badge) * -10}px)` }}>
        <div style={{ fontFamily: TE, fontWeight: 800, fontSize: 32, lineHeight: 1.15 }}>{S.stage[0]}</div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 14, letterSpacing: "0.16em", opacity: 0.9 }}>{S.stage[1]}</div>
      </div>
      {place ? <div style={{ position: "absolute", right: 56, top: 70, display: "flex", alignItems: "center", gap: 10, textAlign: "right", textShadow: "0 2px 12px rgba(0,0,0,0.55)", opacity: pin, transform: `translateY(${(1 - pin) * -10}px)` }}>
        <div><div style={{ fontFamily: TE, fontWeight: 800, fontSize: 28, color: "#FFD23F" }}>{place[0]}</div><div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 13, letterSpacing: "0.16em", color: "rgba(255,255,255,0.85)" }}>{place[1]}</div></div>
        <svg width={22} height={28} viewBox="0 0 24 30"><path d="M12 0C5.4 0 0 5.2 0 11.6 0 20.3 12 30 12 30s12-9.7 12-18.4C24 5.2 18.6 0 12 0z" fill="#FFD23F" /><circle cx={12} cy={11.5} r={4.5} fill="#1A1A1A" /></svg>
      </div> : null}
      {S.hook ? <div style={{ position: "absolute", left: 60, right: 60, top: 190, textShadow: "0 4px 24px rgba(0,0,0,0.6)", opacity: hookK, transform: `translateY(${(1 - k(0.3)) * 18}px)` }}>
        <div style={{ fontFamily: TE, fontWeight: 800, fontSize: 72, lineHeight: 1.2, color: "#FFFFFF" }}>{S.hook[0]}</div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 22, letterSpacing: "0.14em", color: "#FF9A5A", marginTop: 6 }}>{S.hook[1]}</div>
      </div> : null}
      <FlowSub s={s} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 50, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 28, letterSpacing: "0.14em", color: "rgba(255,255,255,0.8)", textShadow: "0 1px 8px rgba(0,0,0,0.7)" }}>kathavitu</div>
      {fadeIn > 0 ? <AbsoluteFill style={{ background: "#05060C", opacity: fadeIn }} /> : null}
      {end > 0 ? <AbsoluteFill style={{ background: "#05060C", opacity: end }} /> : null}
    </AbsoluteFill>
  );
};
export { ENDS, Sequence, pre };
