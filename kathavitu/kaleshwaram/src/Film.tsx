// Kaleshwaram film: two to four shots per script line (46 in all, 2-3 s each, close detail between a few wide reveals), cut on the phrases in timing.ts. Every shot moves: the camera
// travels (a set move from `cam` to `cam2`, or a slow push and arc), and the scene acts on the words - the block of
// piers drops with a jolt, the gates swing shut, the gates lift and the pond drains, the sand washes out from under
// the raft, water runs, trucks drive, men walk. Tags come in on the word they explain; captions follow the voice.
import React from "react";
import { AbsoluteFill, Audio, getInputProps, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFonts } from "../../../src/utils";
import { Label } from "../../polavaram/src/Test";
import { Tags, Tg } from "../../steel/src/Frames";
import { ALL, KalScene, LOOKS, Look, SX } from "./Look";
import { DECK, POND, TAIL, X_END, bayX, pierX } from "./Barrage";
import { FILM_SECONDS, HAVE_VO, SENT, p } from "./timing";

loadFonts();
const FONT = "Inter, Geist, sans-serif";
const c01 = (x: number) => Math.max(0, Math.min(1, x));
const sm = (x: number) => { const t = c01(x); return t * t * (3 - 2 * t); };
const lerp = (a: number[], b: number[], u: number) => a.map((v, i) => v + (b[i] - v) * u);
// a push towards the target over the shot while the camera arcs a few degrees around it
const moveCam = (cam: number[], u: number, push = 0.15, arc = 0.085) => {
  const k = push * u, a = arc * (u - 0.5), dx = (cam[0] - cam[3]) * (1 - k), dz = (cam[2] - cam[5]) * (1 - k), c = Math.cos(a), s = Math.sin(a);
  return [cam[3] + dx * c - dz * s, cam[1] + (cam[4] - cam[1]) * k, cam[5] + dx * s + dz * c, cam[3], cam[4], cam[5], cam[6], cam[7]];
};
// a short damped shake (the bang), `at` seconds into the shot
const shake = (cam: number[], ls: number, at: number, amp: number) => {
  const d = ls - at; if (d < 0 || d > 1.6) return cam;
  const e = amp * Math.exp(-d * 3.2), w = d * 38;
  return [cam[0] + e * Math.sin(w), cam[1] + e * 0.6 * Math.sin(w * 1.3 + 1), cam[2] + e * 0.4 * Math.cos(w * 0.9), cam[3], cam[4] + e * 0.3 * Math.sin(w * 1.1), cam[5], cam[6], cam[7]];
};
const L = (i: number) => LOOKS[i];        // the frame-sheet looks, in script order (see Look.tsx)

type Cut = {
  at: number; look: Look; label?: string;
  cam2?: number[]; push?: number; arc?: number;
  t0?: number; frozen?: boolean;
  live?: (ls: number, u: number) => Record<string, unknown> & { shakeAt?: number; shakeAmp?: number };
  tags?: Tg[];
};
const sinkAt = (ls: number, at: number) => 2.4 * sm((ls - at) / 0.55);
// a barrage look: by default all gates up and the river running through, clear afternoon sky
type BL = Extract<Look, { kind: "barrage" }>;
const bar = (cam: number[], o: Partial<BL> = {}): Look => ({ kind: "barrage", cam, az: 0.8, sky: "clear", exposure: 0.62, open: ALL, lift: 1, pond: TAIL + 0.3, ...o } as Look);
const dusk = (cam: number[], o: Partial<BL> = {}): Look => bar(cam, { sky: undefined, exposure: 0.72, ...o });
const look = (L: Look, cam: number[], o: Partial<Look> = {}): Look => ({ ...L, cam, ...o } as Look);
// a point on the camera's line of sight (for the big numbers: they sit over the middle of the frame)
const aim = (cam: number[]): [number, number, number] => [cam[3], cam[4], cam[5]];
const big = (t: string, cam: number[], inS: number, dy = -430, size = 112, out?: number): Tg => ({ t, at: aim(cam), k: "big", size, dy, in: inS, out, fix: true } as Tg);
const note = (t: string, cam: number[], inS: number, dy = -335, out?: number): Tg => ({ t, at: aim(cam), k: "note", dy, in: inS, out, fix: true } as Tg);
const d = (i: number, j: number, f = 0) => p(j, f) - p(i);      // seconds from phrase i's start to phrase j (+ fraction)
const b17 = bayX(17), b3 = bayX(3), b40 = bayX(40), P18 = pierX(18);

export const CUTS: Cut[] = [
  // ===== 1 - the hook =====
  // low on the river below block 7, water roaring out under the gates at the camera
  { at: 0, look: bar([pierX(9), 18, 104, SX, 6, 4, 36, 0.02], { pond: POND, open: [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26], sky: undefined, exposure: 0.72 }), cam2: [pierX(11), 12, 84, SX, 7, 4, 36, 0.02], label: "Medigadda Barrage",
    tags: [big("₹1.5 lakh crore", [b17 + 7, 3.0, 62, b17, 7, 0, 40], 0.4), note("project · CAG estimate", [b17 + 7, 3.0, 62, b17, 7, 0, 40], 0.8)] },
  // up the face of one pier: weathered concrete, the river at its foot
  { at: p(1), look: dusk([P18 + 10, 3.5, 34, P18, 9, 16, 38, 0.04], { pond: POND }), cam2: [P18 + 9, 15, 30, P18, 21, 14, 38, 0.04],
    tags: [big("2019", [P18 + 10, 3.5, 34, P18, 9, 16, 38], 0.2, -470, 110), note("opened · within 4½ years…", [P18 + 10, 3.5, 34, P18, 9, 16, 38], 0.6, -375)] },
  // on the road deck: the block drops under the camera's eye, cracks race up the piers
  { at: p(2), look: dusk([pierX(13), DECK + 4, 44, pierX(19), DECK - 1.5, 16, 30, 0.02], { pond: POND, sink: 0 }), push: 0.05, arc: 0.02,
    live: (ls) => ({ sink: sinkAt(ls, d(2, 2, 0.35)), cracks: sm((ls - d(2, 2, 0.4)) / 1.2), bang: ls - d(2, 2, 0.35), shakeAt: d(2, 2, 0.35), shakeAmp: 0.5 }),
    tags: [{ t: "Pillars sank", at: [SX, DECK - 2, 16], dy: -200, in: d(2, 2, 0.6) }] },

  // ===== 2 - this is Kaleshwaram =====
  // the one big reveal: rising off the river until the whole barrage is in frame
  { at: p(3), look: bar([946, 40, 150, 834, 6, -14, 40, 0.02], { open: [2, 3, 4, 5], pond: POND }), cam2: [1110, 150, 420, 650, 0, -40, 40, 0.01], label: "Kaleshwaram Project",
    tags: [big("85 gates", [1060, 140, 350, 700, 3, -40, 40], 0.9, -470), note("1.6 km across the Godavari", [1060, 140, 350, 700, 3, -40, 40], 1.3, -375)] },
  // under one gate: the jet tearing out, spray
  { at: p(4), look: bar([b3 + 11, 2.6, 34, b3, 5, 0, 40, 0.06], { open: [2, 3, 4, 5], pond: POND }), push: 0.2, arc: 0.12,
    tags: [big("₹1,47,427 crore", [b3 + 11, 2.6, 34, b3, 5, 0, 40], 0.5, -470, 104), note("CAG: cost likely to exceed this", [b3 + 11, 2.6, 34, b3, 5, 0, 40], 0.9, -380)] },
  // along the hoist bridge: rope drums and hoist houses over every gate, a man walking it
  { at: p(5), look: bar([pierX(4), DECK + 2.4, 8, pierX(10), DECK + 4, -5, 44, 0.04], { open: [2, 3, 4, 5], pond: POND }), cam2: [pierX(6), DECK + 2.6, 8.5, pierX(12), DECK + 4, -5, 44, 0.04],
    tags: [big("“World's largest”", [pierX(4), DECK + 2.4, 8, pierX(10), DECK + 4, -5, 44], 0.4, -470, 100), note("multi-stage lift · the govt and builder's claim", [pierX(4), DECK + 2.4, 8, pierX(10), DECK + 4, -5, 44], 0.9, -380)] },
  // the name on the bank
  { at: p(7), look: bar([X_END + 1, DECK + 2.2, 12, X_END + 24, DECK + 3.4, 36, 40, 0.04], { open: [2, 3, 4, 5], pond: POND }), push: 0.16, arc: 0.12 },

  // ===== 3 - held at 100 m; the highest reservoir at 618 m; 200 km between =====
  // the staff gauge on a pier: the river reads 100
  { at: p(8), look: bar([pierX(2) - 9, POND + 2.6, -17.5, pierX(2) - 1.95, POND + 0.4, -9, 34, 0.08], { open: [], pond: POND, gauge: true }), push: 0.25, arc: 0.1, label: "The Problem",
    tags: [big("100 m", [pierX(2) - 9, POND + 2.6, -17.5, pierX(2) - 1.95, POND + 0.4, -9, 34], 0.8, -470, 120), note("the pond it was built to hold · above sea level", [pierX(2) - 9, POND + 2.6, -17.5, pierX(2) - 1.95, POND + 0.4, -9, 34], 1.2, -370)] },
  // up the hill: the mains climbing out of sight
  { at: p(9), look: look(L(3), [30, 36, -62, -8, 62, -420, 40, 0.02]), cam2: [34, 46, -96, -8, 72, -460, 40, 0.02], label: "Uphill",
    tags: [big("618 m", [30, 36, -62, -8, 62, -420, 40], d(9, 10), -470, 120), note("the highest reservoir", [30, 36, -62, -8, 62, -420, 40], d(9, 10, 0.3), -370)] },
  // along the steel: riding just over the pipes
  { at: p(11), look: look(L(3), [-8, 33.5, -86, -8, 34.5, -200, 52, 0.03]), cam2: [-8, 37, -150, -8, 42, -270, 52, 0.03],
    tags: [big("200+ km", [-8, 33.5, -86, -8, 34.5, -200, 52], 0.3, -470, 120), note("between the two", [-8, 33.5, -86, -8, 34.5, -200, 52], 0.7, -370)] },

  // ===== 4 - lift it 500 m: a staircase of steps; step one is Medigadda =====
  { at: p(12), look: L(3), cam2: [140, 120, -60, -20, 70, -400, 40, 0.02],
    tags: [big("500+ m up", [0, 120, -420], 0.6, 0, 110)] },
  // the top of a step: a delivery cistern pours into the next canal
  { at: p(13), look: look(L(9), [64, 26, 64, 0, 13, -22, 40, 0.03]), cam2: [44, 20, 50, 0, 14, -22, 40, 0.03], label: "Step by Step",
    tags: [note("lift · canal · lift again", [64, 26, 64, 0, 13, -22, 40], 0.5, -420)] },
  // step one: the barrage from upstream, gates down, the pond calm
  { at: p(14), look: bar([pierX(5) - 8, POND + 5, -74, pierX(6), POND + 4, -4, 40, 0.03], { open: [3], pond: POND }), push: 0.16, label: "Step 1 · Medigadda" },
  // a gate comes down onto its sill and the jet dies
  { at: p(15), look: bar([b3 + 24, 6.5, 58, b3, 6, 0, 40, 0.04], { open: [3], pond: POND }), push: 0.1, arc: 0.04,
    live: (ls) => ({ lift: 1 - sm((ls - 0.2) / 1.3) }),
    tags: [{ t: "Gates close", at: [b3, 9, -1], dy: -230, in: 0.3 }] },
  // and the river rises up the gauge
  { at: p(15, 0.55), look: bar([pierX(2) - 8, POND - 1.4, -16, pierX(2) - 1.95, POND - 2, -9, 34, 0.08], { open: [], pond: POND - 5, gauge: true }), cam2: [pierX(2) - 8, POND + 1.6, -16.5, pierX(2) - 1.95, POND + 0.6, -9, 34, 0.08],
    live: (ls) => ({ pond: POND - 5 + 5 * sm(ls / 2.2) }),
    tags: [{ t: "The river is held back", at: [pierX(2) - 1.95, POND + 2, -9], dy: -240, in: 0.4 }] },

  // ===== 5 - pumps lift it barrage to barrage =====
  { at: p(16), look: look(L(5), [64, 7, 118, 0, 11, 0, 40, 0.02]), cam2: [48, 9, 100, -4, 12, -4, 40, 0.02], label: "Pump House",
    tags: [{ t: "Pumps lift the river", at: [0, 24, -20], dy: -220, in: 0.4 }] },
  // into the next barrage's pond
  { at: p(17), look: look(L(9), [-24, 11, 16, -6.6, 15, -25, 40, 0.04]), cam2: [-21, 12, 8, -6.6, 15.5, -25, 40, 0.04], label: "",
    tags: [note("…into the next barrage", [-14, 19.5, 4, -6.6, 19, -27, 46], 0.3, -420)] },
  { at: p(18), look: bar([pierX(42), 34, 240, pierX(30), 4, 0, 40, 0.02], { sky: "cloud", open: [28, 29, 30, 31], pond: POND }), push: 0.12, label: "Annaram Barrage" },
  { at: p(19), look: bar([pierX(62), 42, -250, pierX(50), 6, 0, 40, 0.02], { sky: "day", open: [], pond: POND }), push: 0.12, label: "Sundilla Barrage",
    tags: [big("3 barrages", [pierX(62), 42, -250, pierX(50), 6, 0, 40], d(19, 19, 0.5), -470, 104)] },

  // ===== 6 - past Yellampalli, into the twin tunnels =====
  { at: p(20), look: { kind: "portal", cam: [34, 20, 120, 0, 8, -4, 40, 0.02], az: 1.1, sky: "clear", label: "Twin Tunnels" } as Look, cam2: [14, 9, 54, 0, 8, -4, 40, 0.03],
    tags: [note("after Yellampalli", [34, 20, 120, 0, 8, -4, 40], 0.4, -420)] },
  { at: p(21), look: L(6), cam2: [-0.6, 0.4, -30, 0.4, 0.3, -140, 62, 0.02], tags: [{ t: "Under the ground", at: [0, 2.2, -90], k: "note", in: 0.4 }] },
  { at: p(22), look: look(L(6), [1.2, -1.5, -40, 0.8, -1.4, -200, 64, 0.02]), cam2: [1.2, -1.5, -150, 0.8, -1.3, -320, 64, 0.02] },

  // ===== 7 - the cavern, seven pumps, one pump =====
  { at: p(23), look: look(L(7), [0, 25, 16, 0, 6, -70, 52, 0.02]), cam2: [0, 18, -6, 0, 6, -90, 52, 0.02], label: "Underground Pump House",
    tags: [note("a cavern deep under the ground", [0, 25, 16, 0, 6, -70, 52], 0.5, -420)] },
  { at: p(24), look: L(7), cam2: [-10.5, 4.6, -36, 2.5, 7.5, -110, 52, 0.02],
    tags: [big("7 pumps", [0, 17, -40], 0.4, -200), { t: "nicknamed 'Bahubali'", at: [0, 17, -40], k: "note", dy: -105, in: 0.8 }] },
  { at: p(25), look: look(L(7), [9, 6.5, 2, 0, 7.5, -12, 40, 0.06]), arc: 0.3, push: 0.12, label: "One Pump",
    tags: [big("139 MW", [0, 12, -12], 0.2, -300, 120), { t: "power for lakhs of homes", at: [0, 12, -12], k: "note", dy: -205, in: 0.5 }] },

  // ===== 8 - May 2020: Kondapochamma Sagar =====
  { at: p(26), look: L(9), cam2: [-30, 9, 70, 2, 11, -12, 44, 0.02],
    tags: [big("May 2020", [0, 34, -22], 0.3, -60, 110)] },
  { at: p(27), look: look(L(9), [10, 2.6, 42, -6.6, 15, -27, 44, 0.06]), cam2: [6, 3, 32, -6.6, 16, -27, 44, 0.06],
    tags: [big("618 m", [10, 2.6, 42, -6.6, 15, -27, 44], d(27, 27, 0.4), -470, 120), note("Kondapochamma Sagar", [10, 2.6, 42, -6.6, 15, -27, 44], d(27, 27, 0.6), -370)] },

  // ===== 9 - the power bill =====
  { at: p(29), look: look(L(10), [-14, 4, 62, -34, 38, 40, 46, 0.03]), cam2: [-22, 4, 64, -34, 40, 38, 46, 0.03], label: "The Power Bill" },
  { at: p(30), look: look(L(10), [22, 3.6, 78, 2, 4.5, 62, 40, 0.06]), arc: 0.2, push: 0.12,
    tags: [big("₹10,000+ crore", [22, 3.6, 78, 2, 4.5, 62, 40], d(30, 31, 0.3), -470, 104), note("a year · if run at full capacity", [22, 3.6, 78, 2, 4.5, 62, 40], d(30, 31, 0.6), -375)] },
  { at: p(32), look: L(10), cam2: [30, 3.5, 92, -14, 34, 40, 44, 0.03],
    tags: [note("CAG estimate", [-30, 64, 40], 0.2, 0)] },

  // ===== 10 - 21 October 2023 =====
  { at: p(33), look: dusk([pierX(8), 30, 170, SX, 12, 0, 36, 0.02], { open: [3, 4], pond: POND }), push: 0.1, label: "21 October 2023",
    tags: [note("evening", [pierX(8), 30, 170, SX, 12, 0, 36], 0.6, -420)] },
  // the bang
  { at: p(34), look: dusk([SX + 34, 12, 62, SX, 15, 14, 36, 0.03], { open: [3, 4], pond: POND, sink: 0 }), push: 0.04,
    live: (ls) => ({ sink: sinkAt(ls, 0.25), bang: ls - 0.25, cracks: sm((ls - 0.4) / 1.4), shakeAt: 0.25, shakeAmp: 1.3 }) },
  // along the road: the deck now runs down into the block, the old level in red
  { at: p(35), look: dusk([pierX(12), DECK + 5, 50, pierX(19), DECK - 1.5, 16, 30, 0.02], { open: [3, 4], pond: POND, sink: 2.4, cracks: 1 }), cam2: [pierX(12) + 6, DECK + 7, 58, pierX(19), DECK - 1.5, 16, 30, 0.02],
    live: (ls) => ({ refLine: ls > 0.6 }),
    tags: [big("1.25 m", [pierX(17), DECK + 6, 16], d(35, 36), -260, 130), { t: "Block 7", at: [SX, DECK - 2.6, 16], dy: 170, in: 0.6 }] },
  // cracks across the piers around it
  { at: p(37), look: dusk([P18 + 13, 8, 30, P18 + 1.3, 13, 9, 36, 0.05], { open: [3, 4], pond: POND, sink: 2.4, cracks: 0 }), push: 0.12,
    live: (ls) => ({ cracks: 0.2 + 0.8 * sm(ls / 2) }),
    tags: [{ t: "Cracks", at: [P18 + 1.3, 15, 6], dy: -260, in: 0.5 }] },

  // ===== 11 - why: the sand =====
  { at: p(38), look: L(12), push: 0.08, live: (_ls, u) => ({ u: 0.1 + 0.35 * u }), label: "Why It Sank",
    tags: [{ t: "Raft", at: [-30, -2, 16], dy: -110, dx: -60, in: 0.6 }, { t: "River sand", at: [-90, -30, 16], in: 1.0 }] },
  { at: p(40), look: look(L(12), [-44, -9, 52, -58, -16, 16, 36, 0.05]), cam2: [-30, -8, 50, -40, -12, 16, 36, 0.05], live: (_ls, u) => ({ u: 0.45 + 0.3 * u }),
    tags: [{ t: "Water seeps under", at: [-56, -18.5, 16.5], dy: 150, dx: 40, in: 0.4 }, { t: "…and carries sand away", at: [-40, -8, 16.2], dy: -170, in: 1.6 }] },
  { at: p(41), look: look(L(12), [26, -1, 50, 14, -5.5, 16, 36, 0.05]), push: 0.15, live: (_ls, u) => ({ u: 0.75 + 0.25 * u }),
    tags: [{ t: "A void under the raft", at: [14, -5.4, 16.2], dy: 170, in: 0.4 }] },

  // ===== 12 - the verdict =====
  { at: p(42), look: dusk([P18 + 19, DECK - 0.5, 16.5, P18 + 4, DECK - 1.0, 14.2, 30, 0.05], { open: [3, 4], pond: POND, sink: 2.4, cracks: 1, crew: true }), arc: 0.18, push: 0.1, label: "Dam Safety Authority",
    tags: [big("Lapses found", [P18 + 4, DECK + 4, 14], d(42, 43), -300, 96), { t: "planning · design · quality · upkeep", at: [P18 + 4, DECK + 4, 14], k: "note", dy: -205, in: d(42, 43, 0.3) }] },
  { at: p(44), look: dusk([P18 + 10, 6, 34, P18 + 1.3, 12, 8, 36, 0.05], { open: [3, 4], pond: POND, sink: 2.4, cracks: 1 }), push: 0.12,
    tags: [{ t: "All 3 barrages need repairs", at: [P18 + 1.3, 18, 8], dy: -280, in: 0.3 }] },
  { at: p(45), look: dusk([SX + 60, 44, 110, SX, 10, 8, 38, 0.02], { open: [3, 4], pond: POND, sink: 2.4, cracks: 1, refLine: true }), push: 0.12,
    tags: [{ t: "Block 7", at: [SX, DECK - 2, 16], dy: -170, in: 0.2 }, { t: "Remove it — or stabilise it", at: [SX, DECK - 2, 16], k: "note", dy: -270, in: d(45, 46, 0.2) }] },

  // ===== 13 - today =====
  { at: p(47), look: bar([b40 + 36, 7, 96, b40, 5, 0, 40, 0.03], { sky: "day" }), push: 0.18, arc: 0.08, label: "Today",
    tags: [{ t: "All gates open", at: [b40, 14, 0], dy: -240, in: 0.4 }] },
  { at: p(48), look: look(L(5), [-72, 9, 118, -4, 11, 0, 40, 0.02]), cam2: [-60, 10, 102, -4, 12, -2, 40, 0.02], label: "Medigadda Pump House",
    tags: [{ t: "Idle since October 2023", at: [0, 26, -10], dy: -220, in: 0.3 }] },
  { at: p(49), look: bar([SX - 46, DECK + 3.5, 44, SX, DECK - 2, 16, 34, 0.02], { sky: "day", sink: 2.4, cracks: 1 }), arc: 0.12, push: 0.1,
    tags: [big("₹4,193 crore", [SX - 46, DECK + 3.5, 44, SX, DECK - 2, 16, 34], d(49, 50), -430, 104), note("repair plan cleared · Nov 2026", [SX - 46, DECK + 3.5, 44, SX, DECK - 2, 16, 34], d(49, 50, 0.3), -335)] },
  { at: p(51), look: bar([P18 - 13, 8, 34, P18 - 2.2, 13, 9, 36, 0.05], { sky: "day", sink: 2.4, cracks: 1 }), push: 0.12,
    tags: [{ t: "Work due to start · Dec 2026", at: [P18 - 2.2, 17, 8], dy: -260, in: 0.3 }] },

  // ===== 14 - the question =====
  { at: p(52), look: bar([SX + 34, 30, 96, SX, 4, 8, 38, 0.02], { sky: undefined, exposure: 0.72, sink: 2.4, cracks: 1 }), cam2: [SX + 360, 300, 820, SX - 40, 0, -20, 38, 0.01],
    tags: [{ t: "Block 7", at: [SX, 26, 16], dy: -170, in: 0.5, out: 3.5 }] },
  { at: p(55), look: dusk([pierX(-1) + 12, 36, 150, pierX(22), 6, 0, 40, 0.01], { sink: 2.4, cracks: 1 }), push: 0.1 },
];

// captions timed to the voice: 2-4 word chunks, keywords orange
type W = { w: string; key: boolean };
type Chunk = { a: number; b: number; words: W[] };
const CHUNKS: Chunk[] = SENT.flatMap(([a, b, text]) => {
  let on = false;
  const words: W[] = text.split(" ").map((raw) => { if (raw.startsWith("*") || raw.startsWith("'*") || raw.startsWith("*'")) on = true; const w = { w: raw.replace(/\*/g, ""), key: on }; if (/\*[,.?!;']?$/.test(raw)) on = false; return w; });
  const groups: W[][] = []; let cur: W[] = [];
  for (const w of words) { cur.push(w); const len = cur.map((x) => x.w).join(" ").length; if (cur.length >= 4 || len >= 22 || /[,.?!;]$/.test(w.w)) { groups.push(cur); cur = []; } }
  if (cur.length) { if (cur.length === 1 && cur[0].w === "—" && groups.length) groups[groups.length - 1].push(cur[0]); else groups.push(cur); }
  const size = (g: W[]) => g.map((x) => x.w).join(" ").length, total = groups.reduce((n, g) => n + size(g), 0);
  let t = a;
  return groups.map((g) => { const d = ((b - a) * size(g)) / total, c = { a: t, b: t + d, words: g }; t += d; return c; });
});
const TimedCaption: React.FC<{ s: number }> = ({ s }) => {
  let c: Chunk | null = null;
  for (const k of CHUNKS) if (s >= k.a - 0.03 && s < k.b + 0.2) c = k;
  if (!c) return null;
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: 1180, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: 68, lineHeight: 1.2, color: "#fff", textShadow: "0 2px 18px rgba(0,0,0,0.5), 0 1px 3px rgba(0,0,0,0.6)" }}>
      {c.words.map((w, i) => <span key={i} style={{ color: w.key ? "#FF7A1A" : "#fff" }}>{w.w}{i < c!.words.length - 1 ? " " : ""}</span>)}
    </div>
  );
};

export const KalFilm: React.FC = () => {
  const f = useCurrentFrame(), { fps, width, height } = useVideoConfig();
  const board = (getInputProps() as { at?: number[] }).at;          // storyboard stills: frame i shows film time at[i]
  const s = board ? board[Math.min(f, board.length - 1)] : f / fps;
  let k = 0;
  while (k < CUTS.length - 1 && s >= CUTS[k + 1].at) k++;
  const c = CUTS[k], t0 = c.at, t1 = k < CUTS.length - 1 ? CUTS[k + 1].at : FILM_SECONDS, ls = s - t0, u = c01(ls / (t1 - t0));
  const lv = c.live ? c.live(ls, u) : {};
  let cam = c.cam2 ? lerp(c.look.cam, c.cam2, sm(u)) : moveCam(c.look.cam, u, c.push, c.arc);
  if (lv.shakeAt !== undefined) cam = shake(cam, ls, lv.shakeAt, lv.shakeAmp ?? 0.6);
  const look = { ...c.look, ...lv } as Look;
  return (
    <AbsoluteFill style={{ background: "#B9B3AC" }}>
      <KalScene key={k} L={look} cam={cam} t={(c.t0 ?? 2) + (c.frozen ? 0 : ls)} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 58%, rgba(8,10,14,0.3) 100%)", pointerEvents: "none" }} />
      {c.tags ? <Tags cam={cam} tags={c.tags.map((g) => ((g as { fix?: boolean }).fix ? { ...g, at: aim(cam) } : g))} site={null} w={width} h={height} s={ls} label={!!(c.label ?? c.look.label)} /> : null}
      {c.label ?? c.look.label ? <Label s={ls} a={0.12} b={t1 - t0 + 1} text={(c.label ?? c.look.label)!} /> : null}
      <TimedCaption s={s} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 70, textAlign: "center", fontFamily: FONT, fontWeight: 600, fontSize: 26, color: "rgba(255,255,255,0.75)" }}>kathavitu</div>
      {board ? null : <Sound />}
    </AbsoluteFill>
  );
};

// ---------- sound: the voice (when recorded), a quiet bed, and one effect per action [file, start s, length s, volume]
export const FX: [string, number, number, number][] = [
  ["waves.wav", 0, 4.0, 0.22], ["roar.wav", p(2, 0.3), 2.6, 0.32], ["hit.wav", p(2, 0.35), 1.4, 0.5], ["rocks.wav", p(2, 0.45), 2.4, 0.3],
  ["whoosh.wav", p(3) - 0.2, 1.6, 0.18], ["pour.wav", p(3), 3.2, 0.3], ["waves.wav", p(8), 3.6, 0.22],
  ["whoosh.wav", p(12) - 0.2, 1.6, 0.18], ["clang.wav", p(15, 0.3), 0.8, 0.3], ["down.wav", p(15, 0.05), 2.0, 0.16], ["pour.wav", p(15, 0.55), 2.4, 0.18],
  ["hum.wav", p(16), 4.0, 0.2], ["whoosh.wav", p(20) - 0.2, 1.6, 0.2], ["pour.wav", p(20), 3.6, 0.22],
  ["hum.wav", p(23), 5.6, 0.26], ["hit.wav", p(25, 0.1), 1.4, 0.26], ["pour.wav", p(26), 4.2, 0.34], ["waves.wav", p(27), 3.4, 0.2],
  ["hum.wav", p(29), 4.4, 0.18], ["sparks.wav", p(31), 1.2, 0.14],
  ["hit.wav", p(34) + 0.25, 1.4, 0.6], ["roar.wav", p(34) + 0.2, 3.0, 0.36], ["rocks.wav", p(34) + 0.35, 2.6, 0.38], ["down.wav", p(35), 3.2, 0.26],
  ["pour.wav", p(40), 3.6, 0.2], ["whoosh.wav", p(42) - 0.2, 1.6, 0.18], ["clang.wav", p(47, 0.3), 0.8, 0.24], ["pour.wav", p(47, 0.5), 3.6, 0.26],
  ["whoosh.wav", p(52) - 0.2, 1.6, 0.18],
];
export const MUSIC_VOL = 0.11;
const Sound: React.FC = () => {
  const { fps } = useVideoConfig(), end = Math.round((FILM_SECONDS - 1.6) * fps);
  return (
    <>
      {HAVE_VO ? <Sequence from={Math.round(0.6 * fps)} layout="none"><Audio src={staticFile("kaleshwaram/vo/vo.mp3")} volume={1} /></Sequence> : null}
      <Audio src={staticFile("steel/sfx/music.mp3")} volume={(fr) => MUSIC_VOL * interpolate(fr, [0, fps, end, end + 1.5 * fps], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      {FX.map(([file, at, dur, vol], i) => <Sequence key={i} from={Math.max(0, Math.round(at * fps))} durationInFrames={Math.round(dur * fps)} layout="none"><Audio src={staticFile(`steel/sfx/${file}`)} volume={vol} /></Sequence>)}
    </>
  );
};
