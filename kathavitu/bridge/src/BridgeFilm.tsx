// The sea bridge film (kathavitu): the Dowleswaram film engine at 40 fps, timed by kathavitu/bridge/src/timeline.gen.ts.
// Every shot is a drone view of the build with the finished bridge in frame; the camera drifts and pushes the whole
// time and each step's machines move (scene clock t), so no frame is ever still.
// Dowleswaram anicut film (script v11): the 51 approved look frames cut to the voice (timing.ts). Every shot moves:
// a slow push toward its subject by default, or a set camera move (cam2) where the shot needs it, and its scene clock
// runs (water, people, smoke), centred on the look's own moment so the approved frame is the middle of the shot.
// Captions, labels and the 1847-1852 progress bar are held across shots that share them (no flicker on a cut); tags
// come in one by one after each cut.
import React from "react";
import { AbsoluteFill, Audio, Freeze, getInputProps, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFonts } from "../../../src/utils";
import { Label, O } from "../../polavaram/src/Test";
import { Tags } from "../../steel/src/Frames";
import { DowScene, LOOKS, Progress, dash } from "../../dowleswaram/src/Look";
import { DowLook } from "../../dowleswaram/src/kit";
import { FILM_MOVE } from "./BridgeLooks";
import { CTA_AT, FILM_SECONDS, PHRASES, SHOTS, VO_FILE } from "./timeline.gen";
import { TAKE_LABELS, TAKE_LOOK, takeCam, takeTags } from "./BridgeTake";
// ONE single take (one world, one fixed top camera that only pushes in), instead of shots
const TAKE = false;
export const BRIDGE_FPS = 40;

loadFonts();
const FONT = "Inter, Geist, sans-serif";



// ONE LINE on screen at a time: every spoken phrase is split into one-line chunks (<= MAXC characters, whole words),
// each shown for its share of the phrase's time (by length), so the words on screen follow the voice. Chunks swap
// straight to the next (never two lines, never overlapping); a chunk fades in only after a real pause.
const MAXC = 26;
type Chunk = [number, number, string];
const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  PHRASES.forEach(([a, b, tx]) => {
    const words = tx.split(" "), lines: string[] = []; let cur = "";
    const plain = (w: string) => w.replace(/\*/g, "");
    for (const w of words) { if (cur && plain(cur + " " + w).length > MAXC) { lines.push(cur); cur = w; } else cur = cur ? cur + " " + w : w; }
    if (cur) lines.push(cur);
    // keep *orange* spans balanced on every line
    let open = false; const fixed = lines.map((l) => { let t = (open ? "*" : "") + l; const n = (l.match(/\*/g) || []).length; if (n % 2) open = !open; if (open) t += "*"; return t; });
    const tot = fixed.reduce((k, l) => k + plain(l).length, 0); let t0 = a;
    fixed.forEach((l) => { const d = ((b - a) * plain(l).length) / tot; out.push([t0, t0 + d, l]); t0 += d; });
  });
  return out;
})();
const LIGHT = new Set<string>([]);
const sm1 = (x: number) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };
const Subtitle: React.FC<{ s: number }> = ({ s }) => {
  let i = -1; for (let k = 0; k < CHUNKS.length; k++) if (CHUNKS[k][0] <= s + 0.03) i = k;
  if (i < 0) return null;
  const [a, b, tx] = CHUNKS[i], next = CHUNKS[i + 1]?.[0] ?? Infinity, prev = CHUNKS[i - 1]?.[1] ?? -Infinity;
  const end = Math.min(next - 0.02, b + 0.35); if (s >= end) return null;
  const fin = a - prev > 0.25 ? sm1((s - a + 0.03) / 0.12) : 1, fout = next - b > 0.45 ? 1 - sm1((s - b - 0.12) / 0.2) : 1;
  // on the light paper shots the words sit on a soft dark band so the orange keywords stay readable
  const cur = CUTS.find((c) => s >= c.at && s < c.at + c.dur), band = !!cur && LIGHT.has(cur.L.id);
  return <div style={{ position: "absolute", left: 40, right: 40, top: 1200, textAlign: "center", whiteSpace: "nowrap", opacity: fin * fout, fontFamily: "Inter, Geist, sans-serif", fontWeight: 700, fontSize: 64, lineHeight: 1.2, color: "#fff", textShadow: "0 2px 18px rgba(0,0,0,0.5), 0 1px 3px rgba(0,0,0,0.55)" }}>{band ? <span style={{ background: "rgba(10,12,16,0.55)", borderRadius: 18, padding: "6px 22px", boxDecorationBreak: "clone" }}>{rich(tx)}</span> : rich(tx)}</div>;
};
// the follow card over the last shot, from the moment the voice says it: the channel name, a Follow button that pops
const EndCard: React.FC<{ s: number }> = ({ s }) => {
  const k = sm1(s / 0.4), pop = 1 + 0.08 * Math.sin(Math.min(1, Math.max(0, (s - 0.5) / 0.35)) * Math.PI);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center", opacity: k, transform: `translateY(${(1 - k) * 30}px)`, fontFamily: "Inter, Geist, sans-serif" }}>
      <div style={{ fontWeight: 800, fontSize: 92, color: "#fff", letterSpacing: 1, textShadow: "0 4px 24px rgba(0,0,0,0.45)" }}>kathavitu</div>
      <div style={{ display: "inline-block", marginTop: 26, padding: "18px 56px", borderRadius: 60, background: "#FF5A1F", color: "#fff", fontWeight: 800, fontSize: 48, transform: `scale(${pop})`, boxShadow: "0 8px 30px rgba(0,0,0,0.35)" }}>Follow</div>
    </div>
  );
};
const rich = (t: string) => t.split("*").map((p, i) => (i % 2 ? <O key={i}>{p}</O> : <React.Fragment key={i}>{p}</React.Fragment>));

// set camera moves: the camera at the END of the shot, as an offset from the look's own camera
// [dpx, dpy, dpz, dtx, dty, dtz] (fov/dof unchanged); everything else gets the default push
const MOVE: Record<string, number[]> = FILM_MOVE;
const PUSH = 0.09;    // the camera stays calm: a slow 6 % push ...
const ARC = 0.06;     // ... and a ~2 degree drift (alternate shots the other way); the motion is in the action
// the river aerials (scaled world: moves must be relative, not metres) drift like a drone: a wider arc, a deeper push
const DRONE: Record<string, [number, number]> = {};

type Cut = { L: DowLook; at: number; dur: number; side: number; fade?: boolean; t0?: number };
const LOOK = (id: string) => { const L = LOOKS.find((l) => l.id === id); if (!L) throw new Error(`no look ${id}`); return L; };
const FADE = 0.8;
const CONTINUOUS = true;
export const CUTS: Cut[] = SHOTS.map(([id, at, o], i) => {
  const L0 = LOOK(id), L = o?.cam ? { ...L0, cam: LOOK(o.cam).cam } : L0, next = SHOTS[i + 1];
  // a shot that the next one dissolves into runs on under it for the length of the dissolve
  const dur = (next ? next[1] : FILM_SECONDS) - at + (!CONTINUOUS && next?.[2]?.fade ? FADE : 0);
  return { L, at, dur, side: i % 2 ? -1 : 1, fade: !CONTINUOUS && !!o?.fade, t0: o?.t0 };
});

// one continuous clock per build step: the wide, closer and other-side views of a step are cuts of ONE operation, so
// the action carries on across them (the cage keeps going down) instead of starting again at every angle
const stageOf = (id: string) => (/^s\d\d/.test(id) ? id.slice(0, 3) : id === "c-holes" ? "6" : id.split("-")[1]);
const STEP_T0: number[] = [];
CUTS.forEach((c, i) => { const p = CUTS[i - 1]; STEP_T0.push(p && stageOf(p.L.id) === stageOf(c.L.id) ? STEP_T0[i - 1] + (c.at - p.at) : 0); });
// ONE camera for the whole film: a smooth Catmull-Rom path through every shot's own framing (taken at the middle of
// the shot), timed to the shots, so the view glides from step to step like a single drone take
const CAM_OVER: Record<string, number[]> = {
  "q-3": [40, 40, 22, -6.6, -14, -3.3, 46, 0], "r-3": [47, 30, -46, -6.6, -14, -3.3, 46, 0],
  "q-4": [44, 40, 22, 1, -12, -3.3, 46, 0], "p-4": [50, 36, 24, 4, -12, -3.3, 46, 0],
};
const lookOf = (L: DowLook): DowLook => (CAM_OVER[L.id] ? { ...L, cam: CAM_OVER[L.id] } : L);
const camKeys = (): { t: number; c: number[] }[] => {
  const k: { t: number; c: number[] }[] = [];
  CUTS.forEach((c0, i) => {
    const c = { ...c0, L: lookOf(c0.L) };
    if (i === 0) k.push({ t: 0, c: roomy(camAt(c.L, 0, c.side)) });
    const end = CUTS[i + 1]?.at ?? FILM_SECONDS;
    // small cutaway sets (only the part they explain is built): arrive on their framing AT the switch and hold it to the end,
    // so the glide in and out always happens inside a full scene and never looks at empty sea
    if (HOLD.has(c.L.id) && i > 0) { k.push({ t: c.at + 0.4, c: roomy(camAt(c.L, 0, c.side)) }); k.push({ t: c.at + (end - c.at) * 0.62, c: roomy(camAt(c.L, 1, c.side)) }); }
    else if (SMALL_SET.has(c.L.id) && i > 0) { k.push({ t: c.at, c: roomy(camAt(c.L, 0, c.side)) }); k.push({ t: end - 0.01, c: roomy(camAt(c.L, 1, c.side)) }); }
    else k.push({ t: c.at + (end - c.at) / 2, c: roomy(camAt(c.L, 0.5, c.side)) });
  });
  const last = CUTS[CUTS.length - 1]; k.push({ t: FILM_SECONDS, c: roomy(camAt(last.L, 1, last.side)) });
  return k;
};
// a little more room around every framing (the camera sits 15 % further back), so the glide between steps stays calm
const ROOM = 1.15;
const SMALL_SET = new Set(["s16b"]);
// the joint close-up holds its framing for most of its time, then glides once to the tendon framing
const HOLD = new Set(["s16a"]);
const roomy = (c: number[]) => [c[3] + (c[0] - c[3]) * ROOM, c[4] + (c[1] - c[4]) * ROOM, c[5] + (c[2] - c[5]) * ROOM, ...c.slice(3)];
let KEYS: { t: number; c: number[] }[] | null = null;
const pathCam = (s: number): number[] => {
  const K = (KEYS ??= camKeys());
  let i = 0; while (i < K.length - 2 && K[i + 1].t <= s) i++;
  const p0 = K[Math.max(0, i - 1)], p1 = K[i], p2 = K[i + 1], p3 = K[Math.min(K.length - 1, i + 2)];
  const h = Math.max(1e-3, p2.t - p1.t), u = Math.max(0, Math.min(1, (s - p1.t) / h)), u2 = u * u, u3 = u2 * u;
  return p1.c.map((_, j) => {
    const m1 = ((p2.c[j] - p0.c[j]) / Math.max(1e-3, p2.t - p0.t)) * h, m2 = ((p3.c[j] - p1.c[j]) / Math.max(1e-3, p3.t - p1.t)) * h;
    return (2 * u3 - 3 * u2 + 1) * p1.c[j] + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * p2.c[j] + (u3 - u2) * m2;
  });
};
// the camera at shot progress u (0..1, linear: constant speed, so no shot ever eases to a stop)
const camAt = (L: DowLook, u: number, side: number): number[] => {
  const c = L.cam, m = MOVE[L.id];
  if (m) return c.map((v, i) => (i < 6 ? v + m[i] * u : v));
  const [P, A] = DRONE[L.id] ?? (L.id.startsWith("q-") ? [0.24, 0.12] : L.id.startsWith("r-") ? [0.16, 0.22] : L.id.startsWith("p-") ? [0.14, 0.18] : [PUSH, ARC]), k = P * u, a = A * side * (u - 0.5), dx = c[0] - c[3], dz = c[2] - c[5];
  const rx = dx * Math.cos(a) - dz * Math.sin(a), rz = dx * Math.sin(a) + dz * Math.cos(a);
  return [c[3] + rx * (1 - k), c[4] + (c[1] - c[4]) * (1 - k), c[5] + rz * (1 - k), c[3], c[4], c[5], c[6], c[7] ?? 0];
};

// extra callouts on some shots (world points of the stage scenes)
const EXTRA_TAGS: Record<string, { t: string; at: [number, number, number]; in: number; dx?: number; dy?: number }[]> = {
  "p-1": [{ t: "Steel platform", at: [0, 4.6, -20], in: 0.4, dx: -120, dy: -80 }], "q-1": [{ t: "Steel platform", at: [0, 4.6, -20], in: 0.4, dx: -120, dy: -80 }],
  "q-3": [{ t: "Hard rock, about 40 m down", at: [-6.6, -40, -3.3], in: 1.2, dx: 130, dy: 60 }],
  "r-3": [{ t: "Bentonite holds the walls", at: [-6.6, -22, -3.3], in: 0.4, dx: 130, dy: 0 }],
  "q-4": [{ t: "Steel cage", at: [0, -6, -3.3], in: 0.4, dx: -130, dy: 0 }], "p-4": [{ t: "Concrete fills from the bottom", at: [6.6, -30, -3.3], in: 0.4, dx: 120, dy: 40 }],
};
const Shot: React.FC<{ c: Cut }> = ({ c }) => {
  const f = useCurrentFrame(), { fps, width, height } = useVideoConfig(), s = f / fps, u = Math.min(1, s / c.dur);
  // the scene clock at full speed, centred on the approved moment; the explanation cutaways and drawings instead PLAY
  // their animation through the shot and land on the approved frame at the cut
  // LOCAL shots (the continuous build) run their own clock from 0 and fly their own camera path
  const local = !!c.L.camFn, t = 1 + STEP_T0[CUTS.indexOf(c)] + s, cam = CONTINUOUS ? pathCam(c.at + s) : local ? c.L.camFn!(t) : camAt(c.L, u, c.side);
  const tags = [...(c.L.tagsFn ? c.L.tagsFn(t).map((g) => ({ ...g, t: dash(g.t) })) : (c.L.tags ?? []).map((g, i) => ({ ...g, t: dash(g.t), in: 0.35 + i * 0.45 }))), ...(EXTRA_TAGS[c.L.id] ?? [])];
  return (
    <AbsoluteFill style={{ opacity: c.fade ? sm1(s / FADE) : 1 }}>
      <DowScene L={c.L} cam={cam} t={t} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 58%, rgba(8,10,14,0.3) 100%)" }} />
      {tags.length ? <Tags cam={cam} tags={tags} site={null} w={width} h={height} s={s} label={!!c.L.label} /> : null}
    </AbsoluteFill>
  );
};

// text of a caption node, to tell when two shots share one caption
const text = (n: React.ReactNode): string => typeof n === "string" || typeof n === "number" ? String(n) : Array.isArray(n) ? n.map(text).join("") : React.isValidElement(n) ? text((n.props as { children?: React.ReactNode }).children) : "";
type Span = { a: number; b: number; i: number };
const end = (i: number) => CUTS[i + 1]?.at ?? FILM_SECONDS;   // a label ends at the cut (its shot runs on under the dissolve)
const spans = (key: (L: DowLook) => string): Span[] => {
  const out: Span[] = [];
  CUTS.forEach((c, i) => { const k = key(c.L); const last = out[out.length - 1]; if (!k) return; if (last && key(CUTS[last.i].L) === k && Math.abs(last.b - c.at) < 0.01) last.b = end(i); else out.push({ a: c.at, b: end(i), i }); });
  return out;
};
const LABELS = spans((L) => L.label ?? "");
const PROG = spans((L) => (L.progress ? `${L.progress.year}|${L.progress.k}` : ""));

export const BridgeFilm: React.FC = () => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), s = f / fps;
  return (
    <AbsoluteFill style={{ background: "#0D2F3B" }}>
      {TAKE ? <TakeView s={s} /> : null}
      {!TAKE && CUTS.map((c, i) => (
        <Sequence key={i} premountFor={20} from={Math.round(c.at * fps)} durationInFrames={Math.max(1, Math.round((c.at + c.dur) * fps) - Math.round(c.at * fps))}>
          <Shot c={c} />
        </Sequence>
      ))}
      {!TAKE && LABELS.map((p, i) => <Label key={i} s={s} a={p.a + 0.1} b={p.b - 0.15} text={dash(CUTS[p.i].L.label!)} />)}
      {TAKE && TAKE_LABELS.map(([a, b, tx], i) => <Label key={i} s={s} a={a + 0.1} b={b - 0.15} text={tx} />)}
      {!TAKE && PROG.map((p, i) => (s >= p.a && s < p.b ? <Progress key={i} {...CUTS[p.i].L.progress!} /> : null))}
      <Subtitle s={s} />
      {CTA_AT !== null && s >= CTA_AT ? <EndCard s={s - CTA_AT} /> : null}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 70, textAlign: "center", fontFamily: FONT, fontWeight: 600, fontSize: 26, color: "rgba(255,255,255,0.75)" }}>kathavitu</div>
      {VO_FILE ? <Audio src={staticFile(VO_FILE)} /> : null}
    </AbsoluteFill>
  );
};
const TakeView: React.FC<{ s: number }> = ({ s }) => {
  const { width, height } = useVideoConfig(), cam = takeCam(s), tags = takeTags(s);
  return <AbsoluteFill>
    <DowScene L={TAKE_LOOK} cam={cam} t={s} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 58%, rgba(8,10,14,0.3) 100%)" }} />
    {tags.length ? <Tags cam={cam} tags={tags} site={null} w={width} h={height} s={s} label /> : null}
  </AbsoluteFill>;
};
export const BRIDGE_FILM_FRAMES = Math.round(FILM_SECONDS * BRIDGE_FPS);

// QA stills: frame i of this composition shows the film at frame props.frames[i] (kathavitu/scripts/dow-film-check.sh)
export const BridgeFilmCheck: React.FC = () => {
  // props: { frames: [film frame, ...] } or { shots: [cut index, ...], u: 0..1 } (that point of each shot)
  const f = useCurrentFrame(), p = getInputProps() as { frames?: number[]; shots?: number[]; u?: number };
  const fr = p.shots ? p.shots.map((i) => Math.round((CUTS[i].at + CUTS[i].dur * (p.u ?? 0.97)) * BRIDGE_FPS)) : p.frames ?? [0];
  // each target is asked for twice (kathavitu/scripts/dow-film-check.sh): the first of the pair is the frame before it, as in a real render
  return <Freeze frame={Math.max(0, fr[Math.min(f, fr.length - 1)] - (f % 2 ? 0 : 1))}><BridgeFilm /></Freeze>;
};
