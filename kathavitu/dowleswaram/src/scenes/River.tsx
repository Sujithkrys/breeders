// The whole river, one aerial per stage of the works (1847 -> 1852): where the water goes that season and where the
// works stand. The camera of each film shot starts here and dives into the close shots. Scenes in ./river/.
// Facts (facts.md 3c, 3d, 4, 5): the four arms, west to east Vijeswaram, Maddur, Ralli, Dowleswaram; 1847 preparation
// (camps, kilns, quarry, railways, wells begun); 1848 Dowleswaram + Maddur built in the dry, Ralli shut by a rough-stone
// temporary dam; 1849 temporary dams at the head of Wadava lanka turn the whole stream east, Vijeswaram built dry;
// monsoon floods over everything; Feb-Apr 1850 the whole river through the last gap in the Ralli arm; 1852 complete.
import { O } from "../../../polavaram/src/Test";
import { DowLook } from "../kit";
import { RAIL_A, SC, Y, riverScene, RiverOpt } from "./river/RiverScene";
import type { P2 } from "./river/assets";

type P3 = [number, number, number];
// the four arms (= Branches.tsx ARMS, local metres)
const ARMS: Record<string, [P2, P2]> = {
  Vijeswaram: [[-3524.7, 1075.9], [-2651.5, 1048.2]],
  Maddur: [[-2129.7, 1034.9], [-1671.8, 1034.9]],
  Ralli: [[-1096.7, 975.2], [-202.2, 966.3]],
  Dowleswaram: [[479.3, 929.8], [1916.9, 884.5]],
};
const at = (x: number, asl: number, z: number): P3 => [x * SC, Y(asl) * SC, z * SC];
const arm = (n: string, f = 0.5, asl = 12): P3 => { const [a, b] = ARMS[n]; return at(a[0] + (b[0] - a[0]) * f, asl, a[1] + (b[1] - a[1]) * f); };
const armP = (n: string, f: number): P2 => { const [a, b] = ARMS[n]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; };
// camera: from (x, height above the bed, z) to (x, z) on the bed, fov (deg)
const cam = (px: number, h: number, pz: number, tx: number, tz: number, fov: number, ty = 10): number[] => [px * SC, (Y(ty) + h) * SC, pz * SC, tx * SC, Y(ty) * SC, tz * SC, fov, 0];
const seg = (n: string, f0: number, f1: number, dz = 0): P2[] => [armP(n, f0), armP(n, f1)].map(([x, z]) => [x, z + dz] as P2);

// ---------------------------------------------------------------- shared pieces
const KILNS: P2[] = [[2600, 1060], [2680, 1130], [2540, 1660], [2760, -320], [2830, -260]];
const CAMP_E = { at: [2420, 1380] as P2, n: 64, ry: 0.15 }, CAMP_E2 = { at: [2650, 520] as P2, n: 40, ry: -0.1 }, CAMP_W = { at: [-4150, 1650] as P2, n: 36, ry: 0.05 };
const CAMP_L = { at: [180, 1350] as P2, n: 24, ry: 0.3, spread: 10 };
const HEAPS_Q: [number, number, number][] = [[3120, -1620, 26], [3020, -1520, 16], [3240, -1720, 18]];
const HEAPS_BANK: [number, number, number][] = [[2060, 960, 18], [1960, 1080, 14], [2140, 1100, 12]];
const QUARRY_CROWD = { pts: [[3050, -1700], [3150, -1600], [3260, -1760], [3120, -1820]] as P2[], n: 220, spread: 40, speed: 0.6, work: true, seed: 3 };
const CAMP_CROWD = (c: { at: P2 }, n: number, seed: number) => ({ pts: [[c.at[0] - 120, c.at[1]], [c.at[0] + 120, c.at[1] + 30]] as P2[], n, spread: 90, speed: 1, seed });
// each tag dot sits on the low-water channel of its arm, just upstream of the line
const onCh = (n: string, x: number): P3 => { const [a, b] = ARMS[n], f = (x - a[0]) / (b[0] - a[0]); return at(x, 9.5, a[1] + (b[1] - a[1]) * f - 70); };
const TAGS4 = [
  { t: "Vijeswaram", at: onCh("Vijeswaram", -3170), dy: -120 }, { t: "Maddur", at: onCh("Maddur", -1880), dy: 120 },
  { t: "Ralli", at: onCh("Ralli", -645), dy: -130 }, { t: "Dowleswaram", at: onCh("Dowleswaram", 1280), dy: 140 },
];

// ---------------------------------------------------------------- 1847: preparation; the line pegged across all four arms
const O1847: RiverOpt = {
  stage: "1847", full: { up: 20.5, color: "#5B6E74" }, pegs: true, families: true, rail: 0.62, railWagons: true, kilns: KILNS, heaps: [...HEAPS_Q, ...HEAPS_BANK],
  camps: [CAMP_E, CAMP_E2, CAMP_W, CAMP_L], wellsAt: [{ arm: "Dowleswaram", f0: 0.55, f1: 0.97 }],
  smokeAt: [[2380, 1330], [2470, 1420], [-4120, 1620], [2640, 560]],
  crowds: [
    QUARRY_CROWD,
    { pts: RAIL_A.slice(2, 5), n: 160, spread: 14, speed: 0.4, work: true, seed: 5 },       // laying the line
    { pts: seg("Dowleswaram", 0.5, 1, 8), n: 380, spread: 26, speed: 0.3, work: true, seed: 7 },
    { pts: [[2050, 960], [1700, 920], [1300, 935]], n: 160, spread: 16, speed: 1.1, seed: 9 },
    { pts: seg("Maddur", 0.1, 0.9, 6), n: 80, spread: 20, speed: 0.4, work: true, seed: 11 },
    CAMP_CROWD(CAMP_E, 120, 13), CAMP_CROWD(CAMP_W, 50, 15), CAMP_CROWD(CAMP_E2, 60, 17),
  ],
  boats: [{ x: 600, z: -2700, ry: 0.25, load: true }, { x: 470, z: -2350, ry: 0.4 }, { x: 260, z: -1850, ry: 0.5, load: true }, { x: -60, z: -1250, ry: 0.55 }, { x: -380, z: -480, ry: 0.4, load: true }],
};
// ---------------------------------------------------------------- 1848: Dowleswaram + Maddur dry behind sand dams
const O1848: RiverOpt = {
  stage: "1848", full: { up: 20.5, color: "#5B6E74" }, rail: 1, kilns: KILNS, heaps: [...HEAPS_Q, ...HEAPS_BANK, [1100, 1010, 14], [-1950, 1110, 12]], camps: [CAMP_E, CAMP_E2, CAMP_W, CAMP_L],
  spur: [[1990, 900], [1700, 975], [1200, 990], [700, 1000]],
  smokeAt: [[2380, 1330], [2470, 1420], [-4120, 1620]],
  sluices: [{ at: [1880, 886], len: 28, dep: 16, ry: -0.03 }],
  crowds: [
    QUARRY_CROWD,
    { pts: seg("Dowleswaram", 0.0, 0.85, 10), n: 650, spread: 34, speed: 0.25, work: true, seed: 21 },
    { pts: [[1990, 905], [1200, 995], [600, 1005]], n: 200, spread: 18, speed: 1, seed: 23 },
    { pts: seg("Maddur", 0, 0.95, 10), n: 260, spread: 30, speed: 0.25, work: true, seed: 25 },
    { pts: [[470, 700], [1000, 650], [1600, 640], [1960, 700]], n: 90, spread: 14, speed: 0.3, work: true, seed: 27 },
    CAMP_CROWD(CAMP_E, 100, 29), CAMP_CROWD(CAMP_W, 40, 31),
  ],
  boats: [{ x: -2800, z: -150, ry: 1.3, load: true }, { x: -3120, z: 300, ry: 0.1 }, { x: -700, z: 700, ry: 1.5, load: true }, { x: -450, z: 640, ry: 1.6, load: true }, { x: -2450, z: -2900, ry: 0.05 }],
};
// ---------------------------------------------------------------- 1849: the stream turned east; Vijeswaram dry
const O1849: RiverOpt = {
  stage: "1849", rail: 1, kilns: KILNS, heaps: [...HEAPS_BANK, [-3700, 1150, 16], [-3600, 1250, 12]], camps: [CAMP_E, CAMP_W, { at: [-4000, 1100], n: 30, ry: 0.1 }],
  smokeAt: [[-4120, 1620], [-3980, 1080], [2380, 1330]],
  sluices: [{ at: [1880, 886], len: 28, dep: 16, ry: -0.03 }],
  crowds: [
    { pts: seg("Vijeswaram", 0, 0.8, 10), n: 700, spread: 36, speed: 0.25, work: true, seed: 41 },
    { pts: [[-3700, 1150], [-3450, 1100], [-3100, 1090]], n: 200, spread: 18, speed: 1, seed: 43 },
    { pts: [[-2650, -3700], [-2300, -3880], [-1950, -4020], [-1620, -4250]], n: 120, spread: 12, speed: 0.3, work: true, seed: 45 },
    { pts: [[-1720, -740], [-1950, -400], [-2200, -120], [-2350, 130]], n: 90, spread: 12, speed: 0.3, work: true, seed: 47 },
    { pts: seg("Dowleswaram", 0.1, 0.9, -2), n: 90, spread: 10, speed: 0.3, work: true, seed: 49 },
    CAMP_CROWD(CAMP_W, 60, 51), QUARRY_CROWD,
  ],
  boats: [{ x: -600, z: 200, ry: 0.3, load: true }, { x: 300, z: -300, ry: 0.6 }, { x: 900, z: 350, ry: 1.4, load: true }, { x: -1200, z: 700, ry: 1.2 }],
};
// ---------------------------------------------------------------- monsoon: the river bank to bank; nobody on the bed
const OFLOOD: RiverOpt = {
  stage: "flood", full: { up: 20.5, color: "#7E6B52", rough: 0.36, ripple: 1.0 }, surf: true, rail: 1, railWagons: false, kilns: KILNS, camps: [CAMP_E, CAMP_E2, CAMP_W], sun: 2.6, exposure: 0.8,
  sluices: [{ at: [1880, 886], len: 28, dep: 16, ry: -0.03 }],
  crowds: [
    { pts: [[2050, 700], [2100, 1300], [2180, 1800]], n: 160, spread: 30, speed: 0.1, work: true, seed: 61 },
    { pts: [[-3800, 900], [-3900, 1500]], n: 60, spread: 30, speed: 0.1, work: true, seed: 63 },
  ],
};
// ---------------------------------------------------------------- Feb-Apr 1850: the last gap, in the Ralli arm
const GAP = armP("Ralli", 0.485);
const O1850: RiverOpt = {
  stage: "1850", rail: 1, kilns: KILNS, heaps: [...HEAPS_BANK, [-1050, 860, 16], [-250, 860, 16], [-1140, 820, 12]], camps: [CAMP_E, CAMP_W, CAMP_L],
  sluices: [{ at: [1880, 886], len: 28, dep: 16, ry: -0.03 }],
  frames: [-36, -24, -12, 0, 12, 24, 36].map((d) => [GAP[0] + d, GAP[1] - 70] as P2),
  crowds: [
    { pts: [[-1100, 900], [-690, 885]], n: 260, spread: 18, speed: 0.6, seed: 71 },
    { pts: [[-590, 884], [-190, 893]], n: 260, spread: 18, speed: 0.6, seed: 73 },
    { pts: [[-700, 884], [-670, 890]], n: 70, spread: 12, speed: 0.1, work: true, seed: 75 },
    { pts: [[-610, 884], [-580, 888]], n: 70, spread: 12, speed: 0.1, work: true, seed: 77 },
    { pts: seg("Ralli", 0, 0.42, 14), n: 160, spread: 18, speed: 0.3, work: true, seed: 79 },
    { pts: seg("Ralli", 0.56, 1, 14), n: 160, spread: 18, speed: 0.3, work: true, seed: 81 },
    CAMP_CROWD(CAMP_L, 50, 83),
  ],
  boats: [
    { x: GAP[0] - 90, z: GAP[1] - 190, ry: 1.4, load: true }, { x: GAP[0] + 70, z: GAP[1] - 230, ry: 1.7, load: true }, { x: GAP[0] - 20, z: GAP[1] - 300, ry: 1.5, load: true },
    { x: GAP[0] - 260, z: GAP[1] - 160, ry: 1.6, load: true }, { x: GAP[0] + 230, z: GAP[1] - 150, ry: 1.5, load: true }, { x: GAP[0] + 40, z: GAP[1] - 420, ry: 0.2 },
  ],
};
// ---------------------------------------------------------------- 1852: complete
const O1852: RiverOpt = {
  stage: "1852", full: { up: 20.5, down: 19.7, color: "#5B6E74" }, surf: true,
  sluices: [
    { at: [1880, 886], len: 28, dep: 16, ry: -0.03 }, { at: [-1060, 975], len: 28, dep: 16, ry: 0 }, { at: [-3490, 1075], len: 28, dep: 16, ry: 0.03 },   // under-sluices at the ends
    { at: [2060, 700], len: 30, dep: 12, ry: 0.9 }, { at: [-1380, 1120], len: 22, dep: 12, ry: 0 }, { at: [-3700, 940], len: 26, dep: 12, ry: -0.8 },     // head sluices
  ],
  boats: [{ x: -300, z: 300, ry: 0.4 }, { x: 900, z: 500, ry: 1.1, load: true }, { x: 2350, z: 1100, ry: 0.8 }],
  crowds: [{ pts: [[2050, 700], [2100, 1100]], n: 30, spread: 20, speed: 0.4, seed: 91 }],
};

const S1847 = riverScene(O1847), S1848 = riverScene(O1848), S1849 = riverScene(O1849), SFLOOD = riverScene(OFLOOD), S1850 = riverScene(O1850), S1852 = riverScene(O1852);
const HAZE = "#D2C2A6";
// L4 (1847): the same river as every other aerial - the four arms between the lankas, then the four planned walls
const OBR: RiverOpt = { ...O1847, full: { up: 16.05, color: "#5B6E74" } };   // lankas stand above the water here
const SBR = riverScene(OBR), S1847P = riverScene({ ...OBR, planLine: true });
const LANKA_X = [-2390, -1385, 138];
// the four channels from straight above (a clean map), the planned walls drawing on one channel after another
const SMAP = riverScene({ ...OBR, planLine: true, planReveal: true, divert: true });
const ARM_X: [string, number][] = [["Vijeswaram", -3090], ["Maddur", -1900], ["Ralli", -650], ["Dowleswaram", 1200]];

export const RIVER_LOOKS: DowLook[] = [
  // "neellanni samudramlo kalisipoyevi": the river running away downstream, toward the sea
  { id: "river-sea", Scene: S1847, cam: cam(-800, 1500, -3600, -800, 7000, 58), az: 2.3, t: 3, sky: "clear", haze: [11000 * SC, 80000 * SC], hazeColor: HAZE, glow: 0.12,
    tags: [{ t: "To the sea, unused", at: at(-800, 21, 9000), dy: -160 }] },
  {
    id: "arms-map", Scene: SMAP, cam: cam(-900, 7400, 1700, -900, 1000, 62), az: 2.3, t: 3, sky: "clear", haze: [14000 * SC, 90000 * SC], hazeColor: HAZE, glow: 0.12,
    label: "Four channels", tags: [...ARM_X.map(([t], i) => ({ t, at: arm(t, 0.5), dy: i % 2 ? 160 : -160 })), ...LANKA_X.map((x) => ({ t: "Lanka", at: at(x, 17, 300), k: "note" as const, dy: 0 }))],
  },
  {
    id: "branches", Scene: SBR, cam: cam(3600, 2100, 5900, -900, 700, 62), az: 2.7, t: 3, sky: "clear", haze: [11000 * SC, 80000 * SC], hazeColor: HAZE, glow: 0.12,
    label: "The Site", tags: LANKA_X.map((x, i) => ({ t: "Lanka", at: at(x, 16, 700), dy: i % 2 ? 130 : -130 })),
    cap: <>Ikkada Godavari <O>naalugu paayalu</O></>,
  },
  {
    id: "branches-walls", Scene: S1847P, cam: cam(1500, 2400, -5600, -800, 950, 66), az: 2.3, t: 3, sky: "clear", haze: [11000 * SC, 80000 * SC], hazeColor: HAZE, glow: 0.2,
    label: "Four walls", tags: [...TAGS4, { t: "≈3.6 km in all", at: at(-800, 14, 1500), k: "note" as const, dy: 0 }],
    cap: <>Okko paaya ki <O>okko goda</O></>,
  },
  {
    id: "river-1847", Scene: S1847, cam: cam(-800, 2300, -5800, -800, 800, 70), az: 2.3, t: 3, sky: "clear", haze: [11000 * SC, 80000 * SC], hazeColor: HAZE, glow: 0.12,
    label: "1847", progress: { year: "1847", k: 0.02 }, tags: TAGS4,
    cap: <>Cotton dora nethruthvamlo <O>1847</O> lo start</>,
  },
  {
    id: "river-1848", Scene: S1848, cam: cam(-300, 1500, -4200, -900, 950, 60), az: 2.7, t: 3, sky: "clear", haze: [11000 * SC, 80000 * SC], hazeColor: HAZE, glow: 0.12,
    label: "1848", progress: { year: "1848", k: 0.3 },
    cap: <>Thaathkaalika kattalatho <O>chuttu moosi</O></>,
  },
  {
    id: "river-flood", Scene: SFLOOD, sky: "cloud", cam: cam(-1500, 330, 2150, -650, 960, 50), az: 2.4, t: 3, haze: [9000 * SC, 60000 * SC], hazeColor: "#B9AE9C", glow: 0.08,
    label: "Monsoon", progress: { year: "1849", k: 0.6 },
    cap: <>Varadhalu <O>malli malli</O> kottinaa</>,
  },
  {
    id: "river-1852", Scene: S1852, cam: cam(-2600, 1500, -2700, -500, 950, 62), az: 2.2, t: 3, sky: "clear", haze: [11000 * SC, 80000 * SC], hazeColor: HAZE, glow: 0.12,
    label: "1852", progress: { year: "1852", k: 1 },
    cap: <>1852 lo <O>panulu poorthi</O></>,
    tags: [{ t: "Anicut", at: arm("Ralli", 0.5), dy: -150 }],
  },
  {
    // 1850: the masonry closed from bank to bank - low along the line from the east bank, all four walls in one row
    id: "bank-to-bank", Scene: S1852, cam: cam(3300, 650, 1750, -3600, 980, 50), az: 2.6, t: 3, sky: "clear", haze: [11000 * SC, 80000 * SC], hazeColor: HAZE, glow: 0.12,
    label: "1850", progress: { year: "1850", k: 0.9 },
    tags: [{ t: "East bank", at: at(2050, 18, 880), dy: -150 }, { t: "West bank", at: at(-3600, 18, 1080), dy: -150 }],
    cap: <>1850 lo <O>gattu nunchi gattu dhaaka</O></>,
  },
];
// cut in script v10 (kept for reference, not in the sheet)
export const RIVER_CUT_LOOKS: DowLook[] = [
  {
    id: "river-1849", Scene: S1849, cam: cam(2497, 2100, 7230, -1200, -700, 64), az: 2.0, t: 3, sky: "clear", haze: [11000 * SC, 80000 * SC], hazeColor: HAZE, glow: 0.12,
    label: "1849", progress: { year: "1849", k: 0.55 },
    tags: [{ t: "Temporary dam", at: at(-2100, 13, -3930), dy: -120 }, { t: "Work: dry", at: arm("Vijeswaram", 0.4), dy: 150 }],
    cap: <>Nadhini <O>pakkaki thippi</O> kattaaru</>,
  },
  {
    id: "river-1850", Scene: S1850, cam: cam(1291, 2500, 8044, -650, 800, 64), az: 2.6, t: 3, sky: "clear", haze: [11000 * SC, 80000 * SC], hazeColor: HAZE, glow: 0.12,
    label: "1850", progress: { year: "1850", k: 0.9 },
    tags: [{ t: "Ralli", at: at(GAP[0], 12, GAP[1]), dy: -150 }],
    cap: <>1850 — <O>gattu nunchi gattu dhaaka</O></>,
  },
];
