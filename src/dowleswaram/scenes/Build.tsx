// The build progression (the film's spine): ONE stretch of the anicut in ONE place in the Godavari bed, seen from
// one elevated three-quarter "progress" camera that orbits a little each time, growing from the empty sand (1847) to
// the finished weir holding the river (1852). Scene in ./build/. Stages: build/world.ts.
// Labelled numbers are sourced only: 19 ft crest, 6 ft wells, 1847, 1852.
import { O } from "../../polavaram/Test";
import { DowLook } from "../kit";
import { CREST_Y, WELLS, Z_CREST, Z_TOE } from "./section/anicut";
import { buildScene } from "./build/BuildScene";
import { BUND_X } from "./build/world";

// the progress camera: orbit the work's near end; a = azimuth from the -x axis toward downstream (deg), e = elevation
// (deg), r = distance; T = target
const T: [number, number, number] = [4, 0.3, 6];
function pc(a: number, e: number, r: number, fov = 52, dof = 0.04, tgt = T): number[] {
  const A = (a * Math.PI) / 180, E = (e * Math.PI) / 180;
  return [tgt[0] - r * Math.cos(E) * Math.cos(A), tgt[1] + r * Math.sin(E), tgt[2] + r * Math.cos(E) * Math.sin(A), tgt[0], tgt[1], tgt[2], fov, dof];
}
const base = { t: 3, sky: "day" as const, haze: [90, 1100] as [number, number], hazeColor: "#D8CDB8", glow: 0.1 };

export const BUILD_LOOKS: DowLook[] = [
  {
    id: "build-1", Scene: buildScene(0), cam: pc(11, 15, 40), ...base, az: 2.35,
    progress: { year: "1847", k: 0 }, label: "The line", cap: <>Ikkada nunchi <O>aavali gattu</O> dhaaka</>,
    tags: [{ t: "Anicut line", at: [38, 2.4, 0], dx: 40, dy: -150 }],
  },
  {
    id: "build-2", Scene: buildScene(1), cam: pc(13, 16, 41), ...base, az: 2.35,
    progress: { year: "1847", k: 0.08 }, label: "Dry season", cap: <>Endaakaalam — <O>pani modhalu</O></>,
    tags: [{ t: "Temporary bund", at: [BUND_X, 1.6, -8], dx: 30, dy: -150 }],
  },
  {
    id: "build-3", Scene: buildScene(2), cam: pc(10, 15, 39), ...base, az: 2.35,
    progress: { year: "1847", k: 0.2 }, label: "Foundation", cap: <>Isuka loki <O>baavulu</O></>,
    tags: [{ t: "6 ft wells", at: [0, -0.9, WELLS.front], dx: -60, dy: 170 }],
  },
  {
    id: "build-4", Scene: buildScene(3), cam: pc(13, 16, 40), ...base, az: 2.35,
    progress: { year: "1848", k: 0.38 }, label: "Front wall", cap: <>Baavula meedha <O>goda</O></>,
    tags: [{ t: "Front wall", at: [0, 2.0, 0.6], dx: -40, dy: -170 }],
  },
  {
    id: "build-5", Scene: buildScene(4), cam: pc(9, 15, 39), ...base, az: 2.35,
    progress: { year: "1848", k: 0.5 }, label: "Sand locked in", cap: <>Madhyalo <O>isuka bandhi</O></>,
    tags: [{ t: "Curtain wall", at: [0, 1.0, Z_TOE - 0.6], dx: 60, dy: -170 }, { t: "Sand locked in", at: [0, 0.6, 7], dx: -20, dy: 190 }],
  },
  {
    id: "build-6", Scene: buildScene(5.5), cam: pc(12, 16, 40), ...base, az: 2.35,
    progress: { year: "1849", k: 0.7 }, label: "The wall", cap: <>Paina <O>19 adugula</O> vedalpu</>,
    tags: [{ t: "19 ft", at: [-0.4, CREST_Y + 1.0, Z_CREST / 2], k: "big", dy: -110 }, { t: "broad crest", at: [-0.4, CREST_Y + 1.0, Z_CREST / 2], k: "note", dy: -30 }],
  },
  {
    id: "build-7", Scene: buildScene(7), cam: pc(14, 15, 42), ...base, az: 2.35,
    progress: { year: "1850", k: 0.9 }, label: "Almost there", cap: <>Chivari <O>gap</O> maathrame</>,
    tags: [{ t: "Last gap", at: [78, 3.4, 1], dx: 0, dy: -150 }],
  },
  {
    id: "build-8", Scene: buildScene(8), cam: pc(12, 14, 41), ...base, az: 2.35,
    progress: { year: "1852", k: 1 }, label: "Complete", cap: <><O>1852</O> — poorthi</>,
  },
];
