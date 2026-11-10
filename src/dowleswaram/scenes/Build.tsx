// The build progression (the film's spine): ONE stretch of the anicut in ONE place in the Godavari bed, seen from
// one elevated three-quarter "progress" camera that orbits a little each time, growing from the empty sand (1847) to
// the finished weir holding the river (1852). Scene in ./build/. Stages: build/world.ts.
// Labelled numbers are sourced only: 19 ft crest, 6 ft wells, 1847, 1850 (v8 fixes: no crest posts, loose-boulder
// apron, women and children in the 1847 looks only, captions per docs/dowleswaram/v8-fixes.md).
import { O } from "../../polavaram/Test";
import { DowLook } from "../kit";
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
