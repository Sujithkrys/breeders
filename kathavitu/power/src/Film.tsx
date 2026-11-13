// "Mana deshanni nadipisthunnadhi evaru?" — the film. One continuous camera through the premium Tower: it opens close on
// the summit and pulls back to the whole tower (as in the reference), then goes one by one through the 25 in the Table of
// Precedence order, each in a frontal, chest-height close-up with the tier behind softly out of focus. No title cards, no
// group lines: the camera simply moves from name to name.
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TeluguFont } from "../../../src/cyclone/ui";
import { ORANGE, SANS, TE } from "../../../src/cyclone2/overlay";
import { CamCfg, keyed, rampOut, sm, V3 } from "../../../src/cyclone2/stage";
import { loadFonts } from "../../../src/utils";
import { PremiumCanvas, PremiumTower, seatPos, THRONE_Z, TIERS, tierY, usePremiumAssets } from "./Premium";

loadFonts();
type Beat = { kind: "intro" | "person" | "cta"; seat?: [number, number] };
const P = (i: number, k: number): Beat => ({ kind: "person", seat: [i, k] });
const BEATS: Beat[] = [{ kind: "intro" }, ...TIERS.flatMap((row, i) => row.map((_, k) => P(i, k))), { kind: "cta" }];
// the VO take's lines: whisper word times on the 1.0x take, snapped to the pause before (0.1 s early), then divided by
// SPEED because the film plays the 1.2x take (kathavitu/power/public/vo12.mp3). Lines that aren't a name are cut: "these two share
// one rank" (32.14) and the three group lines (35.65 ministers, 70.38 institutions, 88.25 armed forces)
const SPEED = 1.2;
const CUTS = [0, 7.19, 15.52, 20.98, 25.58, 29.58, 32.14, 35.65, 40.64, 42.87, 44.75, 47.39, 49.87, 52.71, 55.45, 58.11, 60.55, 62.86, 65.47,
  70.38, 76.48, 79.57, 82.76, 85.23, 88.25, 91.18, 95.21, 97.95, 100.92, 104.66, 112.23, 119.88];
const DROP = new Set([32.14, 35.65, 70.38, 88.25]);
const LINES = CUTS.slice(0, -1).map((t, k) => [t / SPEED, CUTS[k + 1] / SPEED]).filter((_, k) => !DROP.has(CUTS[k]));
// silence added before a beat's line: after the opening line, before "chivaraga" and before the ending
const GAP: Record<number, number> = { 1: 0.35, 25: 0.5, 26: 0.6 };
const V: number[] = [], A: number[] = [];                       // a beat's picture starts at its gap, its line after it
let at = 0;
LINES.forEach(([a, b], k) => { V.push(at); A.push(at + (GAP[k] ?? 0)); at = A[k] + (b - a); });
const END = at + 2.4;
export const POWER_FILM = { fps: 30, seconds: Math.ceil(END) };
const ORDER = new Map<string, number>(); TIERS.flat().forEach((s, n) => ORDER.set(s.id, n + 1));

// ---------- camera: [pos, target, fov, blur] per beat start/end, eased 0.6 s moves between beats ----------
type C = [number, number, number, number, number, number, number, number];
const WIDE: C = [0, 7.4, 34, 0, 6.6, 0, 40, 0];
const frame = (b: Beat, end: boolean): C => {
  const d = end ? 1 : 0;
  if (b.kind === "cta") return end ? [0, 8.2, 41, 0, 6.8, 0, 40, 0] : WIDE;
  const [i, k] = b.seat!, [x, y, z] = seatPos(i, k);
  if (i === 0) return [0, y + 3.0, 5.6 - 0.6 * d, 0, y + 2.7, THRONE_Z + 0.4, 34, 0.25];
  return [x, y + 1.0, z + 3.85 - 0.35 * d, x, y + 0.62, z - 0.2, 30, 1];
};
const KEYS: number[][] = [
  // opening, as in the reference: close on the summit, pull back to the whole tower, hold
  [0, 0, tierY(0) + 2.9, 4.8, 0, tierY(0) + 2.6, THRONE_Z, 40, 0],
  [2.2, ...WIDE], [V[1], 0, 7.2, 32.5, 0, 6.6, 0, 40, 0],
  ...BEATS.flatMap((b, n) => (n === 0 ? [] : [[V[n] + 0.6, ...frame(b, false)], [n + 1 < V.length ? V[n + 1] : END, ...frame(b, true)]])),
];
const camAt = (s: number) => { const v = keyed(KEYS, s); return { c: { pos: [v[0], v[1], v[2]] as V3, target: [v[3], v[4], v[5]] as V3, fov: v[6] } as CamCfg, blur: v[7], focus: Math.hypot(v[0] - v[3], v[1] - v[4], v[2] - v[5]) - 0.3 }; };   // focus on the plate and the person, not behind them

// ---------- entrances: everyone is seen in the opening wide; then each seat shows only its plate until the person is
// named, when they rise from behind it as the camera arrives, and the name types on below the post ----------
const BEAT_OF = new Map<string, number>();
BEATS.forEach((b, k) => { if (b.kind === "person") BEAT_OF.set(TIERS[b.seat![0]][b.seat![1]].id, k); });
const PRES = TIERS[0][0].id;
const riseAt = (s: number) => (id: string) => {
  if (s < V[1]) return 1;
  const k = BEAT_OF.get(id)!;
  if (id === PRES) return 1;
  if (s < V[1] + 0.3 && s < V[k]) return 1 - sm((s - V[1]) / 0.3);         // they step down as the camera leaves the wide
  return s < V[k] + 0.3 ? 0 : (s - (V[k] + 0.3)) / 0.55;
};
const charsAt = (s: number) => (id: string) => { const k = BEAT_OF.get(id)!; return s < A[k] + 0.35 ? 0 : (s - (A[k] + 0.35)) * 24; };

// ---------- overlays ----------
const Counter: React.FC<{ n: number; k: number }> = ({ n, k }) => (
  <div style={{ position: "absolute", top: 70, right: 60, fontFamily: "'Geist Mono', monospace", fontWeight: 700, fontSize: 40, color: "#fff", letterSpacing: 2, opacity: k }}>
    {n ? <><span style={{ color: ORANGE }}>{String(n).padStart(2, "0")}</span> / 25</> : <span style={{ color: ORANGE }}>25</span>}
  </div>
);
const fadeIO = (u: number, dur: number, a = 0.15, b = 0.6) => rampOut(u, a, b) * (1 - sm((u - (dur - 0.45)) / 0.4));
// the opening title, over the whole tower
const Opening: React.FC<{ u: number; dur: number }> = ({ u, dur }) => {
  const k = fadeIO(u, dur, 1.4, 2.1);
  return (
    <>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,5,7,0.9) 0%, rgba(5,5,7,0.6) 20%, rgba(5,5,7,0) 36%)", opacity: k }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 220, textAlign: "center", opacity: k, transform: `translateY(${(1 - k) * 30}px)` }}>
        <div style={{ fontFamily: "'Geist Mono', monospace", fontWeight: 700, fontSize: 28, letterSpacing: 6, color: "#E8B44C" }}>GOVERNMENT OF INDIA · OFFICIAL ORDER</div>
        <div style={{ fontFamily: TE, fontWeight: 800, fontSize: 92, lineHeight: 1.25, color: "#fff", marginTop: 10 }}>25 అత్యున్నత పదవులు</div>
      </div>
    </>
  );
};
const EndCard: React.FC<{ u: number }> = ({ u }) => {
  const k = rampOut(u, 0.6, 1.4), k2 = rampOut(u, 2.6, 3.4);
  return (
    <>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,5,7,0.85) 0%, rgba(5,5,7,0.2) 38%, rgba(5,5,7,0) 60%)", opacity: k }} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 210, textAlign: "center", opacity: k, transform: `translateY(${(1 - k) * 30}px)` }}>
        <div style={{ fontFamily: TE, fontWeight: 800, fontSize: 86, lineHeight: 1.3, color: "#fff" }}>మీకు ఇష్టమైన<br />నాయకుడు ఎవరు?</div>
        <div style={{ fontFamily: TE, fontWeight: 700, fontSize: 46, color: "#E8B44C", marginTop: 18 }}>కామెంట్ చేయండి</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 230, display: "flex", justifyContent: "center", opacity: k2, transform: `scale(${0.9 + 0.1 * k2})` }}>
        <div style={{ padding: "22px 48px", borderRadius: 999, background: ORANGE, color: "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 44 }}>Follow kathavitu</div>
      </div>
    </>
  );
};

export const PowerFilm: React.FC = () => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), s = f / fps, { a, h } = usePremiumAssets();
  let n = 0;
  for (let k = 0; k < BEATS.length; k++) if (s >= V[k]) n = k;
  const b = BEATS[n], u = s - V[n], dur = (n + 1 < V.length ? V[n + 1] : END) - V[n];
  let count = 0;
  for (let k = 0; k <= n; k++) { const bk = BEATS[k]; if (bk.kind === "person") count = ORDER.get(TIERS[bk.seat![0]][bk.seat![1]].id)!; }
  const cam = camAt(s);
  return (
    <AbsoluteFill style={{ background: "#050507" }}>
      <TeluguFont />
      {/* the VO, line by line, with the added pauses between */}
      {LINES.map(([t, e], k) => (
        <Sequence key={k} from={Math.round(A[k] * fps)} durationInFrames={Math.max(1, Math.round((e - t + (k === LINES.length - 1 ? 0.3 : 0)) * fps))}>
          <Audio src={staticFile("power/vo12.mp3")} startFrom={Math.round(t * fps)} />
        </Sequence>
      ))}
      {a ? <PremiumCanvas c={cam.c} h={h} focus={cam.focus} blur={cam.blur}><PremiumTower a={a} t={s} rise={riseAt(s)} chars={charsAt(s)} /></PremiumCanvas> : null}
      <AbsoluteFill style={{ background: "#050507", opacity: 1 - rampOut(s, 0, 0.5) }} />
      <div style={{ position: "absolute", left: 60, top: 76, fontFamily: SANS, fontWeight: 700, fontSize: 30, color: "rgba(255,255,255,0.85)" }}>kathavitu</div>
      {b.kind === "person" ? <Counter n={count} k={1} /> : null}
      {b.kind === "intro" ? <Opening u={u} dur={dur} /> : null}
      {b.kind === "cta" ? <EndCard u={u} /> : null}
    </AbsoluteFill>
  );
};
// stills for checking: frame k shows 60% into beat k (a shifted Sequence, so the film runs at its own time)
export const PowerFilmCheck: React.FC = () => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), k = Math.min(f, BEATS.length - 1);
  const target = Math.round((V[k] + ((k + 1 < V.length ? V[k + 1] : END) - V[k]) * 0.6) * fps);
  return <Sequence from={f - target} layout="none"><PowerFilm /></Sequence>;
};
export const BEAT_COUNT = BEATS.length;
