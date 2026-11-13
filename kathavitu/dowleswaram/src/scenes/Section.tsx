// The cutaway family, drawn from "SECTIONS of GODAVERY ANNICUT as COMPLETED" (1852) and Baird Smith (1853):
// the wells sinking (foundation: ring, cutaway, row, the wall rising on them), why it holds (the sand confined between
// the two rows of wells, and close on it), the wall (a 4 ft skin of rubble in lime under its cut-stone cover over a sand
// core, the 19 ft crest) and the masons on the crest. Scenes in ./section/.
// Labelled numbers are sourced only: 19 ft crest, 6 ft wells.
import { O } from "../../../polavaram/src/Test";
import { DowLook } from "../kit";
import { CREST_Y, Z_CREST } from "./section/anicut";
import { WellsScene } from "./section/Wells";
import { BodyScene, SandScene } from "./section/SandBody";
import { WellRingScene, WellsRiseScene, WellsRowScene } from "./section/WellWorks";
import { MasonsCrestScene } from "./section/Crest";

const CAM_A = [-8, 9, 32, 0.5, 1.0, 10, 40, 0.05];
const BODY_TAGS = [
  { t: "19 ft", at: [-0.3, CREST_Y + 1.0, Z_CREST / 2] as [number, number, number], k: "big" as const, dy: -110 }, { t: "broad crest", at: [-0.3, CREST_Y + 1.0, Z_CREST / 2] as [number, number, number], k: "note" as const, dy: -30 },
  { t: "Cut stone", at: [0, 3.55, 4.6] as [number, number, number], dx: 150, dy: -10 }, { t: "Rubble in lime", at: [0, 1.4, 0.5] as [number, number, number], dx: -60, dy: 90 },
  { t: "Sand core", at: [0, 1.2, 6] as [number, number, number], dx: 60, dy: 60 }, { t: "Loose-boulder apron", at: [0.5, 0.6, 22] as [number, number, number], dx: 40, dy: -120 },
];
export const SECTION_LOOKS: DowLook[] = [
  {
    id: "wells-ring", Scene: WellRingScene, cam: [2.3, 4.3, 3.4, -0.15, -0.15, -0.3, 38, 0.06], t: 2.2, az: 2.3, sky: "cloud", haze: [40, 420], hazeColor: "#CDB79C",
    label: "Foundation", cap: <>Isuka loki <O>6 adugula baavulu</O></>,
    tags: [{ t: "6 ft well", at: [-0.6, 0.95, -0.7], dx: -120, dy: -150 }],
  },
  {
    id: "wells", Scene: WellsScene, cam: [-6.4, -0.6, 6.9, 1.9, -2.6, 0.0, 38, 0.1], az: 2.6, sky: "cloud", haze: [40, 420], hazeColor: "#CDB79C",
    label: "Foundation", cap: <>Isuka loki <O>6 adugula baavulu</O></>,
    tags: [{ t: "6 ft wells", at: [0.76, -1.3, 0], dx: 200, dy: -110 }],
  },
  {
    id: "wells-row", Scene: WellsRowScene, cam: [-4.2, 2.4, 3.6, 14, 0.0, -0.9, 30, 0.04], t: 2.6, az: 2.0, sky: "cloud", haze: [50, 500], hazeColor: "#CDB79C",
    label: "Foundation", cap: <>Isuka loki <O>6 adugula baavulu</O></>,
  },
  {
    id: "wells-rise", Scene: WellsRiseScene, cam: [-3.2, 3.4, 7.0, 8.5, -0.2, -4.0, 38, 0.05], t: 1.4, az: 2.5, sky: "cloud", haze: [40, 420], hazeColor: "#CDB79C",
    label: "Foundation", cap: <>Baavula meedha <O>mundhu goda, venaka goda</O></>,
    tags: [{ t: "Front wall", at: [10.5, 1.6, 0.6], dx: 60, dy: -180 }, { t: "Rear wall", at: [12, 0.9, -9.5], dx: 40, dy: -150 }, { t: "Sunk well", at: [2 * 2.15, 0.03, 0], dx: -120, dy: -330 }],
  },
  {
    id: "sand", Scene: SandScene, cam: [-41.85, 8, 32.77, 5.24, -3.0, 5.4, 34, 0.04], az: 1.82, sky: "cloud", haze: [90, 900], hazeColor: "#C9B6A2", glow: 0.35,
    label: "Sand held in", cap: <>Rendu godala madhya <O>isuka</O></>,
    tags: [{ t: "Front wall", at: [0, 1.4, 0.6], dx: 60, dy: -200 }, { t: "Sand held in", at: [0, 0.5, 7], dx: 0, dy: -170 }, { t: "Curtain wall", at: [0, 0.6, 13.7], dx: 0, dy: -200 }],
  },
  {
    id: "body", Scene: BodyScene, cam: CAM_A, az: 1.8, sky: "cloud", haze: [60, 700], hazeColor: "#CDB8A0",
    label: "The wall", cap: <>Paina aanakatta — <O>19 adugula</O> vedalpu</>,
    tags: BODY_TAGS,
  },
  {
    id: "masons-crest", Scene: MasonsCrestScene, cam: [17.9, CREST_Y + 2.4, 8.9, 15.0, CREST_Y - 0.9, 2.0, 38, 0.06], t: 2.4, az: 2.2, sky: "cloud", haze: [60, 600], hazeColor: "#CDB79C",
    label: "The wall", cap: <>Paina raathi kattadam - <O>19 adugula</O> vedalpu</>,
    tags: [{ t: "Plumb line", at: [15.88, CREST_Y + 0.5, 2.2], dx: 120, dy: -170 }],
  },
];
