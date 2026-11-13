// The build progression (the film's spine): ONE stretch of the anicut in ONE place in the Godavari bed, seen from
// one elevated three-quarter "progress" camera that orbits a little each time, growing from the empty sand (1847) to
// the finished weir holding the river (1852). Scene in ./build/. Stages: build/world.ts.
// Labelled numbers are sourced only: 19 ft crest, 6 ft wells, 1847, 1850 (v8 fixes: no crest posts, loose-boulder
// apron, women and children in the 1847 looks only, captions per kathavitu/dowleswaram/docs/v8-fixes.md).
import { O } from "../../../polavaram/src/Test";
import { DowLook } from "../kit";
import { Tg } from "../../../steel/src/Frames";
import { CREST_Y, WELLS, Z_CREST, Z_TOE } from "./section/anicut";
import { buildScene } from "./build/BuildScene";

// the progress camera: orbit the work's near end; a = azimuth from the -x axis toward downstream (deg), e = elevation
// (deg), r = distance; T = target
const T: [number, number, number] = [10, 0.6, 4];
function pc(a: number, e: number, r: number, fov = 44, dof = 0.03, tgt: [number, number, number] = T): number[] {
  const A = (a * Math.PI) / 180, E = (e * Math.PI) / 180;
  return [tgt[0] - r * Math.cos(E) * Math.cos(A), tgt[1] + r * Math.sin(E), tgt[2] + r * Math.cos(E) * Math.sin(A), tgt[0], tgt[1], tgt[2], fov, dof];
}
const base = { t: 3, sky: "clear" as const, haze: [160, 1700] as [number, number], hazeColor: "#DCCDB4", glow: 0.1 };

// THE ENGINEERING TIME-LAPSE: one site, one fixed camera, the work growing stage by stage (the film dissolves between them)
const LC = pc(14, 26, 66, 44, 0.02, [24, 0.4, 14]);
const lapse = (id: string, st: number, year: string, k: number, label: string, tags: DowLook["tags"] = []): DowLook =>
  ({ id, Scene: buildScene(st), cam: LC, ...base, az: 2.5, progress: { year, k }, label, tags });
export const LAPSE_LOOKS: DowLook[] = [
  lapse("lapse-a", 0.9, "1847", 0.04, "Temporary dam", [{ t: "Sand + clay bund", at: [34, 1.6, -11.5], dx: -20, dy: -150 }, { t: "River outside", at: [90, 0.4, -30], dy: -150 }]),
  lapse("lapse-b", 1, "1847", 0.08, "Water baled out", [{ t: "Baling", at: [57.7, 1.2, 10], dx: 20, dy: -150 }, { t: "Sand bed", at: [20, 0.2, 14], dy: 140 }]),
  lapse("lapse-c", 2, "1847", 0.2, "Wells sunk", [{ t: "6 ft wells", at: [23.4, 0.75, WELLS.front], dx: -60, dy: -150 }]),
  lapse("lapse-d", 3.6, "1848", 0.38, "Front + rear walls", [{ t: "Front wall", at: [8, 2.5, 0.6], dx: -40, dy: -170 }, { t: "Rear wall", at: [6, 1.4, Z_TOE - 0.6], dx: 40, dy: -150 }]),
  lapse("lapse-e", 5.5, "1849", 0.7, "Stone crest", [{ t: "19 ft crest", at: [0.3, CREST_Y + 0.4, Z_CREST / 2], dx: -60, dy: -160 }]),
  lapse("lapse-f", 7, "1850", 0.9, "Last gap", [{ t: "Last gap", at: [78, 4.2, 1], dx: 0, dy: -160 }]),
  { ...lapse("lapse-g", 8, "1852", 1, "Complete"), Scene: buildScene(8, true) },
];
export const BUILD_LOOKS: DowLook[] = [
  {
    // 1847: from over the river upstream - the river in front, the temporary dam holding it back, the line pegged inside
    id: "build-1", Scene: buildScene(0.9), cam: pc(-90, 30, 150, 44, 0.0, [30, 0.4, 24]), ...base, az: 2.5,
    progress: { year: "1847", k: 0 }, label: "1847", cap: <>Cotton dora nethruthvamlo <O>1847</O> lo start</>,
    tags: [{ t: "Temporary dam", at: [30, 1.5, -11.5], dx: -40, dy: -170 }, { t: "Anicut line", at: [40, 0.6, 0], dx: 40, dy: -140 }],
  },
  {
    id: "build-2", Scene: buildScene(1), cam: pc(11, 19, 61), ...base, az: 2.5,
    progress: { year: "1847", k: 0.08 }, label: "Dry season", cap: <>Lopala <O>endina isuka</O> - pani modhalu</>,
    tags: [{ t: "Temporary dam", at: [34, 1.6, -11.5], dx: -20, dy: -150 }, { t: "Baling out", at: [57.7, 1.2, 10], dx: 20, dy: -150 }],
  },
  {
    id: "build-3", Scene: buildScene(2), cam: pc(9, 18, 59), ...base, az: 2.5,
    progress: { year: "1847", k: 0.2 }, label: "Foundation", cap: <>Isuka loki <O>6 adugula baavulu</O></>,
    tags: [{ t: "6 ft wells", at: [23.4, 0.75, WELLS.front], dx: -90, dy: -150 }],
  },
  {
    id: "build-4", Scene: buildScene(3.6), cam: pc(11, 19, 60), ...base, az: 2.5,
    progress: { year: "1848", k: 0.38 }, label: "The walls", cap: <>Baavula meedha <O>mundhu goda, venaka goda</O></>,
    tags: [{ t: "Front wall", at: [8, 2.5, 0.6], dx: -40, dy: -170 }, { t: "Rear wall", at: [6, 1.4, Z_TOE - 0.6], dx: 40, dy: -150 }],
  },
  {
    id: "build-6", Scene: buildScene(5.5), cam: pc(10, 19, 60), ...base, az: 2.5,
    progress: { year: "1849", k: 0.7 }, label: "The wall", cap: <>Paina raathi kattadam - <O>19 adugula</O> vedalpu</>,
    tags: [{ t: "19 ft crest", at: [0.3, CREST_Y + 0.4, Z_CREST / 2], dx: -60, dy: -160 }],
  },
  {
    id: "build-7", Scene: buildScene(7), cam: pc(14, 20, 58, 42, 0.03, [72, 1.5, 3]), ...base, az: 2.5,   // along the wall to the last gap, the apron boulders off to the side
    progress: { year: "1850", k: 0.9 }, label: "Almost there", cap: <>1850 lo <O>gattu nunchi gattu dhaaka</O></>,
    tags: [{ t: "Last gap", at: [78, 4.2, 1], dx: 0, dy: -160 }],
  },
  {
    id: "build-8", Scene: buildScene(8), cam: pc(10, 19, 60), ...base, az: 2.5,
    progress: { year: "1852", k: 1 }, label: "Complete", cap: <>1852 lo <O>panulu poorthi</O></>,
  },
];

// THE CONTINUOUS BUILD (premium world): one site, one gliding camera over the whole sequence (seq seconds), the work
// advancing through fine stages that the film dissolves between (no hard cuts). SEQ: [look id, start second, stage].
export const SEQ: [string, number, number][] = [
  ["seq-00", 0, 0.9], ["seq-01", 3, 1.0], ["seq-02", 6, 1.7], ["seq-03", 8.5, 2.3], ["seq-04", 11, 3.0], ["seq-05", 13.5, 3.4],
  ["seq-06", 16, 3.8], ["seq-07", 18.5, 4.4], ["seq-08", 21, 5.0], ["seq-09", 23.5, 5.5], ["seq-10", 26, 6.2], ["seq-11", 29, 6.8],
  ["seq-12", 32, 7.0], ["seq-13", 35, 8],
];
export const SEQ_END = 40;
// camera keys as orbit parameters (azimuth, elevation, distance, target): eased, so the move never stops or jumps
const SK: [number, number, number, number, [number, number, number]][] = [
  [0, -55, 32, 120, [30, 0, 18]], [6, -25, 26, 82, [26, 0, 12]], [11, 2, 20, 54, [16, 0, 4]], [16, 10, 18, 50, [18, 0.8, 4]],
  [21, 14, 20, 54, [22, 1.2, 6]], [26, 18, 22, 52, [24, 2, 4]], [31, 26, 20, 60, [36, 1.5, 6]], [35, 32, 24, 66, [46, 1.5, 8]], [40, 40, 30, 92, [44, 1, 10]],
];
export const seqCam = (t: number): number[] => {
  let i = 0; while (i < SK.length - 2 && SK[i + 1][0] <= t) i++;
  const a = SK[i], b = SK[i + 1], u = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))), e = u * u * (3 - 2 * u), m = (x: number, y: number) => x + (y - x) * e;
  return pc(m(a[1], b[1]), m(a[2], b[2]), m(a[3], b[3]), 44, 0.02, [m(a[4][0], b[4][0]), m(a[4][1], b[4][1]), m(a[4][2], b[4][2])]);
};
const seqTag = (t: number): Tg[] => {
  const T: [number, number, Tg][] = [
    [0, 6, { t: "Temporary sand dam", at: [34, 1.6, -11.5], dy: -150 }], [3, 7, { t: "Water baled out", at: [57.7, 1.2, 10], dy: -150 }],
    [7, 15, { t: "6 ft wells, two rows", at: [23.4, 0.75, WELLS.front], dy: -150 }], [15, 21, { t: "Front wall + rear wall", at: [8, 2.5, 0.6], dy: -170 }],
    [21, 26, { t: "Sand locked between", at: [10, 2, 6], dy: -160 }], [26, 31, { t: "Stone crest - 19 ft", at: [0.3, CREST_Y + 0.4, Z_CREST / 2], dy: -160 }],
    [31, 35, { t: "Slope + boulders", at: [40, 1, Z_TOE + 4], dy: -160 }], [35, 41, { t: "Complete", at: [30, CREST_Y, 2], dy: -160 }],
  ];
  return T.filter(([a, b]) => t >= a + 0.3 && t < b).map(([, , g]) => g);
};
export const SEQ_LOOKS: DowLook[] = SEQ.map(([id, at, st]) => ({ id, Scene: st >= 7.95 ? buildScene(8, true) : buildScene(st), cam: seqCam(at + 1), camFn: seqCam, tagsFn: seqTag, ...base, az: 2.5, t: at + 1, label: "The build" }));
