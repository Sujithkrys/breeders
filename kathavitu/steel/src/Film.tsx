// Vizag Steel film: the shots cut to the voice-over (see timing.ts). Every shot moves: a slow camera push or a set
// move, and its own action driven by the shot's time (the train runs, the cake is pushed, the charge falls, the tap
// is drilled and runs, the bar snaps, the ladle pours, the blow, the strand, the mill, furnaces lighting up). Tags
// come in on the word they explain. Sound: the VO, a quiet bed, and one effect per action (FX below; the preview and
// final mixes are made from this same list by kathavitu/scripts/steel-audio.py).
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFonts } from "../../../src/utils";
import { Label, Output, Ready } from "../../polavaram/src/Test";
import { Shot, SteelMapScene, SteelScene, Tags, Tg, useSteelAssets } from "./Frames";
import { FLOOR, SHELL_Y, TAPY, TUY, prof } from "./furnace";
import { SteelMapIntro } from "./map";
import { useSite } from "./site";
import { TimedCaption } from "./captions";
import { B0, FILM_SECONDS, K, a, b } from "./timing";

loadFonts();
const SY = SHELL_Y, FONT = "Inter, Geist, sans-serif";
const sm = (x: number) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
const c01 = (x: number) => Math.max(0, Math.min(1, x));
// the three furnaces seen along their row (they stand 140 m apart; a 9:16 frame cannot hold them side by side)
const ROW = [-520, 48, 150, 0, 24, 0, 40, 0.02], HERO = [84, 9, 205, 2, 21, 0, 42, 0.03];

type Cut = {
  at: number; shot: Shot; label?: string;
  cam2?: number[];                                  // camera at the end of the shot (else a slow push in)
  t0?: number;                                      // the scene clock at the start of the shot
  uFn?: (u: number, s: number) => number;           // the action's progress, if not simply the shot's
  tags?: Tg[] | ((s: number) => Tg[]);              // s = seconds into the shot
  patch?: (s: number, u: number) => Record<string, unknown>;   // per-frame changes to the shot (lit furnaces...)
  grade?: string;                                   // CSS filter on the picture
  map?: { kicker: string; te: string };             // header for a re-used map
  over?: (s: number) => React.ReactNode;            // extra overlay
};
export const CUTS: Cut[] = [
  // ----- the hook: by the sea, no mine; ore by rail, coal by ship -----
  { at: 0, shot: { kind: "map", which: "intro" } },
  { at: a(2), shot: { kind: "real", cam: [11500, 6400, 9000, 1500, 0, 250, 36, 0] }, cam2: [9700, 5300, 7700, 1100, 0, 500, 36, 0],
    tags: [{ t: "Vizag Steel Plant", at: "plant", dy: -150, in: 0.25 }, { t: "Gangavaram Port", at: "port", dy: -30, dx: 210, in: 0.8 }, { t: "Bay of Bengal", at: "sea", k: "note", in: 0.2 }] },
  { at: a(3), shot: { kind: "map", which: "ore" } },
  { at: a(5), shot: { kind: "train", cam: [15, 5.6, 46, 0.5, 0.9, 10, 38, 0.12] }, cam2: [14, 5.4, 46, 0.5, 1.5, 22, 38, 0.12], t0: 0, label: "Kirandul – Kottavalasa line",
    tags: (s) => [{ t: "Iron ore", at: [0, 4.9, -36 + s * 11], dy: -150, dx: 60, in: 0.5 }] },
  { at: a(7), shot: { kind: "map", which: "coal" } },
  { at: a(9), shot: { kind: "port", cam: [238, 54, -222, 12, -8, -40, 40, 0.02] }, cam2: [206, 46, -196, 12, -5, -40, 40, 0.02], label: "Gangavaram Port",
    tags: [{ t: "Ship · from Australia", at: [30, 6, -62], dy: 170, dx: -40, in: 0.3 }, { t: "Unloader", at: [35, 44, -40], dy: -20, dx: 170, in: 1.0 }, { t: "Coal yard", at: [-40, 16, 120], dy: -30, dx: -150, in: 1.7 }] },
  // ----- coke -----
  { at: a(11), shot: { kind: "coke", cam: [25, 9.5, 46, 0, 2.4, 9, 40, 0.15] }, label: "Coke Ovens", uFn: (u) => u * 0.8,
    tags: [{ t: "No air · 1,000 °C", at: [0.7, 7.5, 10.5], dy: -230, dx: 150, in: 1.1 }, { t: "Coke", at: [-1.5, 4.6, 14.4], dy: -150, dx: -110, in: 2.9 }] },
  { at: a(13), shot: { kind: "coke", cam: [13, 13.5, 31, 0.7, 3.0, 13.2, 40, 0.1] }, label: "Coke Ovens", uFn: () => 1, t0: 6 },
  // ----- the blast furnace -----
  { at: a(14), shot: { kind: "furnace", cam: [96, 12, 232, 8, 19, 0, 44, 0.03], scale: true }, cam2: [96, 15, 232, 8, 38, 0, 44, 0.03], label: "Blast Furnace",
    tags: [{ t: "30 floors", at: [-20, 90, 16], k: "big", dy: 110, dx: 190, in: 1.8, size: 104 }, { t: "10", at: [-20, 30, 16], k: "note", dx: -60, in: 0.5 }, { t: "20", at: [-20, 60, 16], k: "note", dx: -60, in: 1.1 }] },
  { at: a(16), shot: { kind: "cut", mode: "layers", cam: [0, 26, 88, 0, 18, 0, 40, 0] }, cam2: [0, 31, 76, 0, 26, 0, 40, 0], label: "Charging",
    tags: [{ t: "Iron ore", at: [3.5, SY + 27.5, 0.3], dx: 210, dy: -40, in: 0.3 }, { t: "Coke", at: [-3.5, SY + 24.4, 0.3], dx: -200, dy: -40, in: 1.2 }, { t: "Limestone", at: [0.8, SY + 33.5, 0.4], dx: 200, dy: 40, in: 1.7 }] },
  { at: a(18), shot: { kind: "cut", mode: "blast", cam: [0, 19, 52, 0, 13.5, 0, 40, 0] }, label: "Hot Blast",
    tags: [{ t: "Hot air", at: [prof(TUY) + 4.5, SY + TUY, 1.2], dx: 40, dy: -190, in: 0.3 }, { t: "1,200 °C", at: [0, SY + 9.5, 0.5], k: "big", in: 0.9 }] },
  { at: a(19), shot: { kind: "cut", mode: "melt", cam: [0, 16, 52, 0, 7.5, 0, 40, 0] }, cam2: [0, 15, 46, 0, 7.2, 0, 40, 0], label: "Melting Zone",
    tags: [{ t: "2,000 °C", at: [0, SY + 9.6, 0.5], k: "big", in: 0.2 }, { t: "Molten iron", at: [1, SY + 1.8, 0.4], dx: 330, dy: 0, in: 1.5 }, { t: "Slag", at: [-2, SY + 3.7, 0.4], dx: -330, dy: 0, in: 2.5 }] },
  { at: a(22), shot: { kind: "yard", cam: HERO, lit: 3 }, patch: (_s, u) => ({ dim: 1 - 0.78 * sm((u - 0.1) / 0.2) * (1 - sm((u - 0.62) / 0.2)) }),
    tags: [{ t: "24 × 7", at: [2, 86, 0], k: "big", in: 0.5 }, { t: "for years, without a stop", at: [2, 86, 0], k: "note", dy: 96, in: 1.4 }] },
  { at: a(23), shot: { kind: "cut", mode: "frozen", cam: [0, 16, 52, 0, 7.5, 0, 40, 0] }, label: "If it stops…",
    tags: [{ t: "Iron freezes solid", at: [-1, SY + 1.9, 0.4], dx: 0, dy: -110, in: 1.6 }] },
  // ----- tapping -----
  { at: a(25), shot: { kind: "cast", mode: "drill", cam: [7.6, FLOOR + 8.2, 21, 0.2, FLOOR + 0.4, 9.2, 42, 0.06] }, label: "Cast House",
    tags: [{ t: "Tap hole", at: [0, SY + TAPY, 7.9], dy: -190, dx: -120, in: 1.6 }, { t: "Drill", at: [4.4, FLOOR + 2.2, 11.3], dy: -150, dx: 150, in: 2.3 }] },
  { at: a(26), shot: { kind: "cast", mode: "tap", cam: [7.5, FLOOR + 8.5, 30, -0.6, FLOOR - 1.2, 14, 42, 0.1] }, label: "Tapping",
    tags: [{ t: "Molten iron", at: [0.3, FLOOR + 1.1, 15], dy: -230, dx: 200, in: 0.3 }, { t: "1,500 °C", at: [-1.5, FLOOR + 4.4, 11], k: "big", in: 1.7, size: 110 }] },
  { at: a(28), shot: { kind: "cast", mode: "pour", cam: [10, 6.2, 55.5, 0, 6.5, 42, 40, 0.1] }, cam2: [8.5, 6.4, 53.5, 0, 6.7, 42, 40, 0.1], label: "Torpedo Ladle",
    tags: [{ t: "Torpedo ladle", at: [-2.6, 6.6, 43.6], dy: 150, dx: -90, in: 0.5 }] },
  { at: a(28, 0.55), shot: { kind: "torpedo", cam: [17, 4.6, 27, -2, 3.6, 0, 40, 0.2] }, t0: 0, label: "Torpedo Ladle Car",
    tags: (s) => [{ t: "300 tonnes of iron", at: [-4 + s * 4, 7, 0], dy: -130, in: 0.3 }] },
  // ----- iron is not steel -----
  { at: a(29), shot: { kind: "iron", press: true, cam: [5.6, 3.6, 9.5, 0, 1.4, 0, 38, 0.2] }, label: "Iron ≠ Steel", uFn: (u) => c01((u - 0.35) / 0.6),
    tags: [{ t: "Iron · 4% carbon", at: [-0.9, 1.75, 0.2], dy: -330, dx: -110, in: 1.6, out: 3.3 }, { t: "Snaps", at: [0, 1.8, 0.2], k: "big", dy: -330, in: 3.75 }] },
  { at: a(33), shot: { kind: "converter", mode: "charge", cam: [22, 12, 43, -1.5, 8.2, 0, 40, 0.06] }, label: "LD Converter",
    tags: [{ t: "Converter", at: [3.6, 6, 2], dx: 180, dy: 70, in: 1.9 }, { t: "Molten iron", at: [-1.3, 15, 0.3], dx: -210, dy: -40, in: 1.1 }] },
  { at: a(34), shot: { kind: "converter", mode: "blow", cam: [19, 10, 37, 0, 6.0, 0, 40, 0.08] }, cam2: [17, 10, 33.5, 0, 6.6, 0, 40, 0.08], label: "Oxygen Blow",
    tags: [{ t: "Pure oxygen", at: [0.3, 14.5, 0], dx: 210, dy: 0, in: 0.7 }, { t: "Carbon burns off", at: [-2.2, 13.2, 0], dx: -150, dy: -150, in: 2.3 }] },
  { at: a(36), shot: { kind: "iron", steel: true, press: true, cam: [5.6, 3.6, 9.5, 0, 1.4, 0, 38, 0.2] }, label: "Now it's Steel", uFn: (u) => c01(u * 1.3),
    tags: [{ t: "20 min", at: [0, 4.2, 0.5], k: "big", in: 0.15, size: 110 }, { t: "Steel bends, never snaps", at: [0.6, 1.72, 0.2], dy: -170, dx: 0, in: 1.4 }] },
  // ----- casting and rolling -----
  { at: a(37), shot: { kind: "caster", cam: [17, 21, 31, 0, 15, 0, 40, 0.06] }, cam2: [15, 17, 28, 0, 12, 1, 40, 0.06], label: "Continuous Caster",
    tags: [{ t: "Liquid steel", at: [0, 20.6, 1.2], dx: 200, dy: -60, in: 0.3 }, { t: "Mould · water-cooled", at: [1.3, 13, 0.8], dx: 170, dy: 130, in: 1.9 }] },
  { at: a(39), shot: { kind: "caster", cam: [17, 9.5, 45, 0, 2.6, 23, 40, 0.05] }, cam2: [16, 8.5, 47, 0, 2.4, 26, 40, 0.05], label: "Continuous Caster", t0: 6,
    tags: (s) => [{ t: "Torch cut", at: [0, 3.4, 14 + (((6 + s) * 0.5) % 6)], dy: -150, dx: -120, in: 0.4 }, { t: "Bloom", at: [0, 2.0, 31.5 + s * 1.3], dy: -190, dx: 60, in: 1.7 }] },
  { at: a(41), shot: { kind: "mill", cam: [10.5, 7, -15, 0, 0, 14, 40, 0.1] }, label: "Rolling Mill",
    tags: [{ t: "Red hot again", at: [0, 1.9, -1.5], dy: -260, dx: -120, in: 0.9 }, { t: "Rolls", at: [0.3, 2.5, 6], dy: -250, dx: 90, in: 2.2 }] },
  { at: a(42), shot: { kind: "mill", cam: [10, 5.2, -1, 0, 1.2, 8, 40, 0.08] }, cam2: [10, 5.2, 20, 0, 1.2, 29, 40, 0.08], label: "Rolling Mill", t0: 6,
    tags: [{ t: "Thinner", at: [0, 2.4, 19], dy: -170, dx: -60, in: 1.0, out: 2.25 }, { t: "Longer", at: [0, 2.4, 33], dy: -170, dx: -60, in: 2.35 }] },
  { at: a(44), shot: { kind: "products", cam: [8.5, 4.6, 12.5, 0.6, 0.4, 0, 40, 0.2] }, label: "Finished Steel",
    tags: [{ t: "TMT bars", at: [-2.4, 1.3, 0], dy: -230, dx: 40, in: 0.85 }, { t: "Wire rod", at: [3.4, 1.0, 0.6], dy: -240, dx: 60, in: 2.5 }] },
  // ----- the problem, the sale, the fight, the revival -----
  { at: a(47), shot: { kind: "map", which: "cost" } },
  { at: a(51), shot: { kind: "yard", cam: ROW, lit: 1, dim: 0.62, focus: [-330, 125] }, label: "The Problem",
    tags: [{ t: "Running", at: [-140, 86, 0], in: 0.5 }, { t: "Shut", at: [0, 86, 0], in: 1.5 }, { t: "Shut", at: [140, 86, 0], in: 1.8 }] },
  { at: b(0), shot: { kind: "gate", mode: "sale", cam: [0, 2.4, 42, 0, 4, -12, 40, 0.05] }, label: "Privatisation",
    tags: [{ t: "2021", at: [0, 15.0, -12], k: "big", in: 0.2 }, { t: "100% SALE APPROVED", at: [0, 4.6, -12], k: "big", in: 3.2, size: 84 }] },
  { at: b(2), shot: { kind: "gate", mode: "protest", cam: [-3, 2.8, 41.5, -9, 0.3, 16, 40, 0.06] }, cam2: [-4.2, 2.6, 38.5, -9, 0.3, 16, 40, 0.06], label: "Ukku Porata",
    tags: [{ t: "1,000+ days", at: [-9, 5.4, 16], k: "big", in: 2.1, size: 110 }] },
  { at: b(4), shot: { kind: "yard", cam: ROW, lit: 1, focus: [-330, 125] }, label: "Revival",
    patch: (s) => ({ lit: 1 + sm((s - 3.9) / 0.7) + sm((s - 4.7) / 0.7), dim: 0.62 + 0.38 * sm((s - 3.6) / 2.2) }),
    tags: [{ t: "₹11,440 crore", at: [0, 120, 0], k: "big", in: 0.6, out: 3.7, size: 110 }, { t: "Revival package · 2025", at: [0, 96, 0], k: "note", in: 1.2, out: 3.7 },
      { t: "1", at: [-140, 86, 0], in: 3.9, out: 5.6 }, { t: "2", at: [0, 86, 0], in: 4.4, out: 5.6 }, { t: "3", at: [140, 86, 0], in: 5.1, out: 5.6 }, { t: "All 3 running", at: [-60, 100, 0], k: "big", in: 5.8, size: 84 }] },
  { at: b(7), shot: { kind: "gate", mode: "paper", cam: [-9, 2.2, 26, 0, 5.2, -12, 40, 0.05] }, label: "Still on Paper",
    tags: [{ t: "Sale decision: not withdrawn", at: [0, 5.4, -12], dy: 0, in: 0.9 }] },
  { at: b(9), shot: { kind: "map", which: "intro" }, grade: "sepia(0.9) contrast(1.05) brightness(0.92)", map: { kicker: "1966 · THE AGITATION", te: "విశాఖ ఉక్కు – ఆంధ్రుల హక్కు" },
    over: (s) => (
      <div style={{ position: "absolute", left: 0, right: 0, top: 372, textAlign: "center", fontFamily: FONT, opacity: sm((s - 2.3) / 0.3) }}>
        <div style={{ fontWeight: 900, fontSize: 300, lineHeight: 1, color: "#FF2A1F", letterSpacing: -6, textShadow: "8px 9px 0 #2A0500, 0 14px 40px rgba(0,0,0,0.5)" }}>32</div>
        <div style={{ fontWeight: 700, fontSize: 46, color: "#fff", marginTop: 14, textShadow: "0 3px 14px rgba(0,0,0,0.7)" }}>lives given for this plant</div>
      </div>
    ) },
  { at: b(13), shot: { kind: "yard", cam: HERO, lit: 3 }, cam2: [78, 12, 190, 2, 26, 0, 42, 0.03], label: "Visakha Ukku · Andhrula Hakku" },
];
export const STEEL_FILM = { fps: 30, seconds: FILM_SECONDS };

// a slow push towards the target over the shot, with a touch of drift
const lerp = (a: number[], c: number[], u: number) => a.map((v, i) => v + (c[i] - v) * u);
// a push towards the target over the shot while the camera arcs a few degrees around it, so the picture has depth
const moveCam = (cam: number[], u: number) => {
  const k = 0.15 * u, a = 0.085 * (u - 0.5), dx = (cam[0] - cam[3]) * (1 - k), dz = (cam[2] - cam[5]) * (1 - k), c = Math.cos(a), s = Math.sin(a);
  return [cam[3] + dx * c - dz * s, cam[1] + (cam[4] - cam[1]) * k, cam[5] + dx * s + dz * c, cam[3], cam[4], cam[5], cam[6], cam[7]];
};

export const SteelFilm: React.FC = () => {
  const f = useCurrentFrame(), { fps, width, height } = useVideoConfig(), s = f / fps;
  let k = 0;
  while (k < CUTS.length - 1 && s >= CUTS[k + 1].at) k++;
  const c = CUTS[k], t0 = c.at, t1 = k < CUTS.length - 1 ? CUTS[k + 1].at : FILM_SECONDS, ls = s - t0, u = c01(ls / (t1 - t0));
  const ks = ls / K;   // the shot clock at the pace its tag times were written for
  const { a, h } = useSteelAssets();
  const site = useSite();
  const mark = <div style={{ position: "absolute", left: 0, right: 0, bottom: 70, textAlign: "center", fontFamily: FONT, fontWeight: 600, fontSize: 26, color: "rgba(255,255,255,0.75)" }}>kathavitu</div>;
  if (c.shot.kind === "map") return (
    <AbsoluteFill style={{ background: "#03070d" }}>
      <AbsoluteFill style={{ filter: c.grade }}>
        {c.map ? <SteelMapIntro u={0.55 + 0.45 * u} t={ls} kicker={c.map.kicker} te={c.map.te} pin={false} /> : <SteelMapScene which={c.shot.which} u={u} t={ls} />}
      </AbsoluteFill>
      {c.over ? c.over(ks) : null}
      <TimedCaption s={s} />
      {mark}
      <Ready h={h} />
      <Sound />
    </AbsoluteFill>
  );
  const cam = c.cam2 ? lerp(c.shot.cam, c.cam2, sm(u)) : moveCam(c.shot.cam, u), focus = Math.hypot(cam[0] - cam[3], cam[1] - cam[4], cam[2] - cam[5]);
  const live = { ...c.shot, ...(c.patch ? c.patch(ks, u) : {}), cam, u: c.uFn ? c.uFn(u, ls) : u, t: (c.t0 ?? 2) + ls } as Exclude<Shot, { kind: "map" }>;
  const tags = typeof c.tags === "function" ? c.tags(ls) : c.tags;
  return (
    <AbsoluteFill style={{ background: "#B9B3AC" }}>
      <AbsoluteFill style={{ filter: c.grade }}>
        {a ? (
          <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} style={{ position: "absolute", inset: 0 }}>
            <SteelScene key={k} a={a} site={site} shot={live} />
            <Output focus={focus} blur={cam[7]} ao={c.shot.kind !== "real"} />
            <Ready h={h} />
          </ThreeCanvas>
        ) : null}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 58%, rgba(8,10,14,0.3) 100%)", pointerEvents: "none" }} />
      {tags ? <Tags cam={cam} tags={tags} site={site} w={width} h={height} s={ks} label={!!c.label} /> : null}
      {c.label ? <Label s={ls} a={0.12} b={t1 - t0 + 1} text={c.label} /> : null}
      {c.over ? c.over(ks) : null}
      <TimedCaption s={s} />
      {mark}
      <Sound />
    </AbsoluteFill>
  );
};

// ---------- sound: VO, a quiet bed, one effect per action. [file, start s, length s, volume] ----------
// each effect is tied to a phrase of the voice: [file, part, phrase index, delay after its start (s, at the first pace), length s, volume]
export const FX: [string, "A" | "B", number, number, number, number][] = [
  ["whoosh.wav", "A", 0, 0.0, 1.6, 0.22],
  ["whoosh.wav", "A", 3, -0.2, 1.6, 0.18],
  ["train.wav", "A", 5, -0.1, 2.6, 0.34],
  ["whoosh.wav", "A", 7, -0.2, 1.6, 0.18],
  ["waves.wav", "A", 9, -0.1, 3.4, 0.3],
  ["fire.wav", "A", 12, -0.14, 3.3, 0.24],
  ["steam.wav", "A", 13, -0.06, 1.6, 0.26],
  ["roar.wav", "A", 14, -0.1, 3.4, 0.15],
  ["rocks.wav", "A", 16, -0.03, 2.6, 0.2],
  ["blast.wav", "A", 18, -0.06, 2.9, 0.26],
  ["flame.wav", "A", 19, -0.1, 3.9, 0.2],
  ["hum.wav", "A", 22, -0.1, 3.5, 0.2],
  ["down.wav", "A", 23, 0.15, 3.2, 0.28],
  ["drill.wav", "A", 25, 0.09, 3.0, 0.22],
  ["pour.wav", "A", 26, -0.1, 2.9, 0.28],
  ["flame.wav", "A", 28, -0.1, 2.3, 0.24],
  ["rattle.wav", "A", 28, 2.2, 1.95, 0.3],
  ["hum.wav", "A", 29, -0.1, 3.4, 0.1],
  ["hit.wav", "A", 32, 0.12, 1.4, 0.5],
  ["pour.wav", "A", 33, 0.89, 2.4, 0.28],
  ["blast.wav", "A", 34, 0.35, 3.4, 0.28],
  ["sparks.wav", "A", 34, 0.85, 1.2, 0.18],
  ["clang.wav", "A", 36, 1.28, 0.8, 0.3],
  ["hum.wav", "A", 37, -0.1, 6.2, 0.14],
  ["steam.wav", "A", 38, -0.12, 1.6, 0.22],
  ["mill.wav", "A", 41, -0.1, 6.5, 0.24],
  ["plate.wav", "A", 45, -0.03, 1.2, 0.32],
  ["clang.wav", "A", 46, -0.01, 0.8, 0.26],
  ["whoosh.wav", "A", 47, -0.19, 1.6, 0.18],
  ["down.wav", "A", 51, -0.05, 3.3, 0.28],
  ["hit.wav", "B", 1, 0.19, 1.4, 0.4],
  ["crowd.wav", "B", 2, -0.1, 3.7, 0.26],
  ["whoosh.wav", "B", 4, -0.17, 1.6, 0.18],
  ["ignite.wav", "B", 5, -0.01, 2.2, 0.3],
  ["ignite.wav", "B", 5, 0.54, 2.2, 0.3],
  ["ignite.wav", "B", 5, 1.19, 2.2, 0.3],
  ["roar.wav", "B", 5, 0.24, 3.0, 0.14],
  ["hit.wav", "B", 10, 0.62, 1.4, 0.34],
  ["whoosh.wav", "B", 13, -0.15, 1.6, 0.18],
];
export const MUSIC_VOL = 0.09;
const Sound: React.FC = () => {
  const { fps } = useVideoConfig(), end = Math.round((FILM_SECONDS - 1.6) * fps);
  return (
    <>
      <Audio src={staticFile("steel/vo/vo.mp3")} volume={1} />
      <Sequence from={Math.round(B0 * fps)} layout="none"><Audio src={staticFile("steel/vo/voB.mp3")} volume={1} /></Sequence>
      <Audio src={staticFile("steel/sfx/music.mp3")} volume={(fr) => MUSIC_VOL * interpolate(fr, [0, fps, end, end + 1.5 * fps], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      {FX.map(([file, part, ph, delay, dur, vol], i) => <Sequence key={i} from={Math.max(0, Math.round(((part === "A" ? a(ph) : b(ph)) + 0.08 + delay * K) * fps))} durationInFrames={Math.round(dur * fps)} layout="none"><Audio src={staticFile(`steel/sfx/${file}`)} volume={vol} /></Sequence>)}
    </>
  );
};
