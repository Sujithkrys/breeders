// Article 1, the film: 30 shots in script order (films/article-1/v1-shotlist.md), every shot in motion.
// Timed to the voice-over (films/article-1/audio/article-1-vo.mp3, line times in audio/line-times.md):
// each cut sits at the pause just before the caption's phrase is spoken (line 5: Andhra Pradesh map before the seat, as spoken). Frames at 30 fps.
// Each shot takes its framing from the frame sheet (looks.tsx) and animates the camera and the scene around it.
import React from "react";
import { AbsoluteFill, random, Sequence, useCurrentFrame } from "remotion";
import { DocShot, DocSpec } from "../kit/DocShot";
import { HallShot, HallSpec } from "../kit/HallShot";
import { Cam, MapShot, MapShotSpec } from "../kit/MapShot";
import { US_CAM, USShot } from "../kit/USShot";
import { Caption, Grain, Label, PageMark, Scrim, SANS, Tag } from "../kit/ui";
import { DOC, HALL, LOOKS, MAP, Plate, TABLE_Z } from "./looks";

export const FPS = 30;

// ---------- motion helpers ----------
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
/** 0 → 1 between a and b, smooth (ease in-out). */
const sm = (p: number, a: number, b: number) => { const t = clamp01((p - a) / (b - a)); return t * t * (3 - 2 * t); };
const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
const easeIn = (t: number) => Math.pow(clamp01(t), 2.2);
/** drop with one small bounce, 1 → 0 */
const drop = (t: number) => {
  const x = clamp01(t);
  if (x < 0.75) return 1 - easeIn(x / 0.75);
  const b = (x - 0.75) / 0.25; return 0.06 * Math.sin(b * Math.PI);
};
type V3 = [number, number, number];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

/**
 * Camera move around a still's framing. The still's framing sits at the middle of the shot (e = 0).
 * push: fraction of the distance travelled towards the subject over the shot (negative = pull back);
 * orbit: radians swung around the subject; rise: world units the camera climbs over the shot.
 */
const move = (cam: Cam, p: number, o: { push?: number; orbit?: number; rise?: number; ease?: boolean } = {}): Cam => {
  const e = (o.ease === false ? p : sm(p, 0, 1)) - 0.5;
  const v: V3 = [cam.pos[0] - cam.look[0], cam.pos[1] - cam.look[1], cam.pos[2] - cam.look[2]];
  const k = 1 - (o.push ?? 0) * e;
  const a = (o.orbit ?? 0) * e, c = Math.cos(a), s = Math.sin(a);
  const x = v[0] * c + v[2] * s, z = -v[0] * s + v[2] * c;
  return { ...cam, pos: [cam.look[0] + x * k, cam.look[1] + v[1] * k + (o.rise ?? 0) * e, cam.look[2] + z * k] };
};
/** The same move expressed on a document camera (offset from the aim point). */
const moveDoc = (d: DocSpec, p: number, o: { push?: number; orbit?: number; rise?: number }): DocSpec => {
  const c = move({ pos: d.off, look: [0, 0, 0], fov: d.fov ?? 30 }, p, o);
  return { ...d, off: c.pos };
};

// ---------- shots ----------
type Shot = { id: string; dur: number; render: (p: number, f: number) => React.ReactNode };
const map = (id: string, f: (s: MapShotSpec, p: number) => MapShotSpec) => (p: number) => <MapShot spec={f(MAP[id], p)} fast />;
const doc = (id: string, f: (s: DocSpec, p: number) => DocSpec) => (p: number) => <DocShot spec={f(DOC[id], p)} fast />;
const hall = (id: string, f: (s: HallSpec, p: number) => HallSpec) => (p: number) => <HallShot spec={f(HALL[id], p)} fast />;

const NAMES = ["BHARAT", "HINDUSTAN", "HIND", "BHARATVARSH"];

export const SHOTS: Shot[] = [
  // L1
  { id: "hook-map", dur: 188, render: map("hook-map", (s, p) => {
    const t = easeOut(p);
    return { ...s, cam: { ...s.cam, pos: lerp3([s.cam.pos[0] - 4, s.cam.pos[1] + 22, s.cam.pos[2] + 18], s.cam.pos, t), look: lerp3([s.cam.look[0], 0, s.cam.look[2] - 4], s.cam.look, t) },
      outline: { ...s.outline!, opacity: sm(p, 0.3, 0.7) } };
  }) },
  { id: "book-cover", dur: 75, render: doc("book-cover", (s, p) => moveDoc(s, p, { orbit: 0.45, push: 0.25 })) },
  { id: "book-part1", dur: 72, render: doc("book-part1", (s, p) => moveDoc(s, p, { push: 0.35, orbit: -0.12 })) },
  // L2: the camera reads along clause (1)
  { id: "art1-line", dur: 140, render: doc("art1-line", (s, p) => ({ ...s, aim: { ...s.aim, u: lerp(0.24, 0.6, sm(p, 0.05, 0.95)) }, off: [s.off[0], s.off[1] * lerp(1.12, 0.95, p), s.off[2] * lerp(1.12, 0.95, p)] })) },
  // L3
  { id: "hall-wide", dur: 190, render: hall("hall-wide", (s, p) => ({ ...s, cam: { ...s.cam, pos: lerp3([s.cam.pos[0] + 2.5, s.cam.pos[1] + 2.2, s.cam.pos[2] + 2.5], [s.cam.pos[0] - 0.8, s.cam.pos[1] - 0.6, s.cam.pos[2] - 1.2], sm(p, 0, 1)) } })) },
  { id: "hall-desk", dur: 89, render: hall("hall-desk", (s, p) => ({ ...s, cam: move(s.cam, p, { orbit: 0.3, push: 0.15 }) })) },
  // L4: the four names arrive one by one
  { id: "name-plates", dur: 124, render: hall("name-plates", (s, p) => ({ ...s, cam: move(s.cam, p, { push: 0.18, orbit: 0.08 }),
    extra: () => ({ table: (
      <>
        {NAMES.map((t, k) => {
          const a = easeOut((p - 0.06 - k * 0.16) / 0.2);
          if (a <= 0) return null;
          const x = (k % 2 ? 1 : -1) * 0.265, z = -0.08 + Math.floor(k / 2) * 0.34;
          return <Plate key={t} text={t} w={0.46} position={[x + (k % 2 ? 1 : -1) * (1 - a) * 0.5, 0.84 + (1 - a) * 0.25, z + (1 - a) * 0.4]} rotation={[-Math.PI / 2 + (1 - a) * 0.5, 0, (k % 2 ? -1 : 1) * 0.03 + (1 - a) * 0.4]} />;
        })}
      </>
    ) }) })) },
  // L5
  { id: "ap-dot", dur: 164, render: map("ap-dot", (s, p) => ({ ...s, cam: move(s.cam, p, { orbit: 0.4, push: 0.25 }),
    hiBorders: { ...s.hiBorders!, opacity: sm(p, 0.12, 0.45) }, labels: s.labels!.map((l) => ({ ...l, opacity: sm(p, 0.35, 0.6) })) })) },
  { id: "seat-kvr", dur: 30, render: hall("seat-kvr", (s, p) => ({ ...s, cam: move(s.cam, p, { push: 0.4 }) })) },
  { id: "kvr-quote", dur: 87, render: doc("kvr-quote", (s, p) => ({ ...moveDoc(s, p, { push: 0.2, orbit: 0.1 }), marker: { sheet: 0, progress: sm(p, 0.18, 0.85) } })) },
  // L6
  { id: "amend-sheet", dur: 216, render: doc("amend-sheet", (s, p) => ({ ...moveDoc(s, p, { push: 0.25, orbit: -0.1 }), marker: { sheet: 0, progress: sm(p, 0.2, 0.8) } })) },
  // L7
  { id: "hands", dur: 45, render: hall("hands", (s, p) => ({ ...s, cam: move(s.cam, p, { push: 0.15, rise: -0.3 }), armsUp: sm(p, 0.08, 0.75) })) },
  { id: "tally", dur: 96, render: doc("tally", (s, p) => ({ ...s, lookShift: [0, 0, lerp(-2.6, 0.6, sm(p, 0, 0.6))], marker: { sheet: 0, progress: sm(p, 0.5, 0.92) } })) },
  // L8
  { id: "ambedkar-sheet", dur: 116, render: doc("ambedkar-sheet", (s, p) => ({ ...moveDoc(s, p, { push: 0.22 }), marker: { sheet: 0, progress: sm(p, 0.2, 0.8) } })) },
  { id: "adopted-line", dur: 49, render: doc("adopted-line", (s, p) => ({ ...s, aim: { ...s.aim, u: lerp(0.22, 0.38, sm(p, 0, 1)) }, marker: { sheet: 0, progress: sm(p, 0.12, 0.7) } })) },
  // L9: the two words arrive; then FEDERATION falls
  { id: "two-words", dur: 126, render: doc("two-words", (s, p) => ({ ...moveDoc(s, p, { orbit: 0.3, push: 0.12 }),
    blocks: { words: s.blocks!.words.map((w, k) => ({ ...w, lift: 7 * drop((p - 0.04 - k * 0.22) / 0.42) })) } })) },
  { id: "federation-out", dur: 58, render: doc("federation-out", (s, p) => {
    const t = easeIn((p - 0.1) / 0.45), fed = DOC["two-words"].blocks!.words[0], fell = s.blocks!.words[0];
    return { ...moveDoc(s, p, { push: 0.3 }), blocks: { words: [
      { ...fed, pos: lerp3(fed.pos, fell.pos, t), rot: lerp(fed.rot ?? 0, fell.rot ?? 0, t), tilt: lerp(0, fell.tilt ?? 0, t) },
      s.blocks!.words[1],
    ] } };
  }) },
  // L10
  { id: "quote-card", dur: 183, render: doc("quote-card", (s, p) => ({ ...moveDoc(s, p, { push: 0.18, orbit: 0.08 }), marker: { sheet: 0, progress: sm(p, 0.12, 0.9) } })) },
  { id: "map-base", dur: 30, render: map("map-base", (s, p) => ({ ...s, cam: move(s.cam, p, { orbit: 0.35, push: 0.1 }),
    tiles: { ...s.tiles!, liftFn: (name, _ut, i) => 9 * drop((p - 0.04 - random(`drop${name}`) * 0.4) / 0.38) + i * 0 } })) },
  { id: "tile-locked", dur: 40, render: map("tile-locked", (s, p) => ({ ...s, cam: move(s.cam, p, { push: 0.25, orbit: 0.12 }), tiles: { ...s.tiles!, seamOpacity: sm(p, 0.12, 0.55) } })) },
  // L11
  { id: "usa-1861", dur: 131, render: (p) => <USShot split={sm(p, 0.2, 0.75)} cam={move(US_CAM, p, { push: 0.18, orbit: 0.1 })} fast /> },
  { id: "india-whole", dur: 61, render: map("india-whole", (s, p) => ({ ...s, cam: move(s.cam, p, { orbit: 0.22, push: -0.18 }) })) },
  // L12
  { id: "layer-states", dur: 165, render: map("layer-states", (s, p) => ({ ...s, cam: move(s.cam, p, { orbit: 0.18 }), tiles: { ...s.tiles!, liftStates: 4.5 * sm(p, 0.1, 0.7) } })) },
  { id: "layer-uts", dur: 42, render: map("layer-uts", (s, p) => ({ ...s, cam: move(s.cam, p, { orbit: 0.18 }), tiles: { ...s.tiles!, liftStates: 4.5 * (1 - sm(p, 0, 0.45)), liftUts: 4.5 * sm(p, 0.3, 0.85) } })) },
  { id: "layer-acquired", dur: 90, render: map("layer-acquired", (s, p) => {
    const g = s.tiles!.ghost!;
    return { ...s, cam: move(s.cam, p, { orbit: -0.15, push: 0.1 }), tiles: { ...s.tiles!, ghost: { ...g, opacity: sm(p, 0.1, 0.45), pos: [g.pos[0], lerp(7.5, g.pos[1], easeOut((p - 0.1) / 0.6)), g.pos[2]] } } };
  }) },
  // L13
  { id: "goa", dur: 117, render: map("goa", (s, p) => ({ ...s, cam: move(s.cam, p, { push: 0.35, orbit: 0.15 }),
    hiBorders: { ...s.hiBorders!, opacity: sm(p, 0.15, 0.45) }, labels: s.labels!.map((l) => ({ ...l, opacity: sm(p, 0.35, 0.6) })) })) },
  // L14
  { id: "schedule", dur: 88, render: doc("schedule", (s, p) => moveDoc(s, p, { push: 0.32, orbit: 0.08 })) },
  { id: "count", dur: 118, render: map("count", (s, p) => ({ ...s, cam: move(s.cam, p, { push: 0.12, orbit: 0.1 }), borders: { ...s.borders!, opacity: 0.7 * sm(p, 0.05, 0.5) } })) },
  // L15
  { id: "admin-lines", dur: 144, render: map("admin-lines", (s, p) => ({ ...s, cam: move(s.cam, p, { orbit: 0.3, push: 0.1 }), borders: { ...s.borders!, opacity: 0.85 * sm(p, 0.05, 0.55) } })) },
  { id: "one-nation", dur: 73, render: map("one-nation", (s, p) => ({ ...s, cam: move(s.cam, p, { push: -0.4, rise: 6, orbit: 0.15 }),
    borders: { color: "#5CC8FF", width: 1.3, opacity: 0.85 * (1 - sm(p, 0.05, 0.45)) } })) },
];

export const FILM_FRAMES = SHOTS.reduce((a, s) => a + s.dur, 0);

// ---------- on-screen type, animated per shot ----------
const Count: React.FC<{ p: number }> = ({ p }) => {
  const k = sm(p, 0.2, 0.7), a = sm(p, 0.12, 0.3);
  const n = (v: number) => String(Math.round(v * k));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center", gap: 90, opacity: a, fontFamily: SANS, color: "#fff", textShadow: "0 2px 18px rgba(0,0,0,0.6)" }}>
      {[[28, "states"], [8, "union territories"]].map(([v, l]) => (
        <div key={l as string} style={{ textAlign: "center" }}>
          <div style={{ fontSize: 150, fontWeight: 600, lineHeight: 1, letterSpacing: "-0.03em", color: v === 8 ? "#5CC8FF" : "#fff" }}>{n(v as number)}</div>
          <div style={{ fontSize: 34, fontWeight: 500, opacity: 0.85 }}>{l}</div>
        </div>
      ))}
    </div>
  );
};

const Overlay: React.FC<{ id: string; dur: number; f: number }> = ({ id, dur, f }) => {
  const look = LOOKS.find((l) => l.id === id)!;
  const inK = easeOut((f - 4) / 12), outK = 1 - clamp01((f - (dur - 7)) / 6);
  const capA = inK * outK, labA = easeOut((f - 2) / 10) * outK;
  return (
    <>
      {look.scrim ? <Scrim /> : null}
      {look.label ? <div style={{ opacity: labA }}><Label text={look.label} /></div> : null}
      {look.tag ? <div style={{ opacity: labA }}><Tag text={look.tag} /></div> : null}
      <PageMark />
      <div style={{ position: "absolute", inset: 0, opacity: capA, transform: `translateY(${(1 - inK) * 26}px)` }}>
        <Caption>{look.cap}</Caption>
      </div>
      {id === "count" ? <Count p={f / (dur - 1)} /> : null}
    </>
  );
};

const ShotView: React.FC<{ shot: Shot }> = ({ shot }) => {
  const f = useCurrentFrame();
  const p = clamp01(f / (shot.dur - 1));
  return (
    <AbsoluteFill>
      {shot.render(p, f)}
      <Grain frame={f} />
      <Overlay id={shot.id} dur={shot.dur} f={f} />
    </AbsoluteFill>
  );
};

export const A1Film: React.FC = () => {
  let from = 0;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {SHOTS.map((s) => {
        const el = (
          <Sequence key={s.id} from={from} durationInFrames={s.dur} name={s.id}>
            <ShotView shot={s} />
          </Sequence>
        );
        from += s.dur;
        return el;
      })}
    </AbsoluteFill>
  );
};

/** Start frame of each shot (for chunked renders and retiming). */
export const SHOT_STARTS = SHOTS.reduce<{ id: string; from: number; dur: number }[]>((a, s) => {
  const from = a.length ? a[a.length - 1].from + a[a.length - 1].dur : 0;
  return [...a, { id: s.id, from, dur: s.dur }];
}, []);
