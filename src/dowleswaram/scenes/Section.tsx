// The cutaway family, drawn from "SECTIONS of GODAVERY ANNICUT as COMPLETED" (1852) and Baird Smith (1853):
// the wells sinking (foundation: ring, cutaway, row, the wall rising on them), why it holds (the sand confined between
// the two rows of wells, and close on it), the wall (a 4 ft skin of rubble in lime under its cut-stone cover over a sand
// core, the 19 ft crest) and the masons on the crest. Scenes in ./section/.
// Labelled numbers are sourced only: 19 ft crest, 6 ft wells.
import { O } from "../../polavaram/Test";
import { DowLook } from "../kit";
import { CREST_Y, Z_CREST } from "./section/anicut";
import { WellsScene } from "./section/Wells";
import { BodyScene, SandCloseScene, SandScene } from "./section/SandBody";
import { WellRingScene, WellsRiseScene, WellsRowScene } from "./section/WellWorks";
import { MasonsCrestScene } from "./section/Crest";

export const SECTION_LOOKS: DowLook[] = [
  {
    id: "wells-ring", Scene: WellRingScene, cam: [2.3, 4.3, 3.4, -0.15, -0.15, -0.3, 38, 0.06], t: 2.2, az: 2.3, sky: "cloud", haze: [40, 420], hazeColor: "#CDB79C",
    label: "Foundation", cap: <>Isuka loki <O>6 adugula baavulu</O></>,
    tags: [{ t: "6 ft well", at: [-0.6, 0.95, -0.7], dx: -120, dy: -150 }],
  },
  {
    id: "wells", Scene: WellsScene, cam: [-6.4, -0.6, 6.9, 1.9, -1.9, 0.0, 38, 0.1], az: 2.6, sky: "cloud", haze: [40, 420], hazeColor: "#CDB79C",
    label: "Foundation", cap: <>Baavulu <O>dhinchi</O>…</>,
    tags: [{ t: "6 ft wells", at: [0.76, -1.3, 0], dx: 220, dy: -90 }, { t: "River sand", at: [3.22, -3.2, 0], dx: 40, dy: 120 }, { t: "Front wall starts", at: [8.6, -1.0, -0.3], dx: -60, dy: -160 }],
  },
  {
    id: "wells-row", Scene: WellsRowScene, cam: [-4.2, 2.4, 3.6, 14, 0.0, -0.9, 30, 0.04], t: 2.6, az: 2.0, sky: "cloud", haze: [50, 500], hazeColor: "#CDB79C",
    label: "Foundation", cap: <>Okko baavi — <O>okko punaadhi</O></>,
  },
  {
    id: "wells-rise", Scene: WellsRiseScene, cam: [-1.8, 3.3, 5.6, 7.6, 0.35, -0.3, 36, 0.05], t: 1.4, az: 2.5, sky: "cloud", haze: [40, 420], hazeColor: "#CDB79C",
    label: "Foundation", cap: <>Vaati meedha <O>godalu</O> kattaaru</>,
    tags: [{ t: "Stone in lime", at: [10.5, 1.2, 0.6], dx: 60, dy: -180 }, { t: "Sunk well", at: [2 * 2.15, 0.03, 0], dx: -40, dy: -200 }],
  },
  {
    id: "sand", Scene: SandScene, cam: [-41.85, 8, 32.77, 5.24, -3.0, 5.4, 34, 0.04], az: 1.82, sky: "cloud", haze: [90, 900], hazeColor: "#C9B6A2", glow: 0.35,
    label: "Why it holds", cap: <>Rendu godala madhya <O>isuka bandhi</O></>,
    tags: [{ t: "Front wall", at: [0, 1.4, 0.6], dx: 60, dy: -200 }, { t: "Sand locked in", at: [0, 0.5, 7], dx: 0, dy: -170 }, { t: "Curtain wall", at: [0, 0.6, 13.7], dx: 0, dy: -200 }],
  },
  {
    id: "sand-close", Scene: SandCloseScene, cam: [-3.3, 1.7, 0.7, 0, 0.9, 1.6, 36, 0.05], t: 2, az: 1.7, sky: "cloud", haze: [60, 600], hazeColor: "#C9B6A2", glow: 0.25,
    label: "Why it holds", cap: <>Isuka <O>bandhi</O></>,
    tags: [{ t: "Front wall", at: [0, 1.6, 0.95], dx: 60, dy: -170 }, { t: "River sand, locked in", at: [0, 0.4, 2.1], dx: 0, dy: 330 }],
  },
  {
    id: "body", Scene: BodyScene, cam: [-10.5, 12.5, 26, 0.5, 0.9, 7.0, 40, 0.05], az: 1.8, sky: "cloud", haze: [60, 700], hazeColor: "#CDB8A0",
    label: "The wall", cap: <>Paina <O>19 adugula</O> vedalpu</>,
    tags: [
      { t: "19 ft", at: [-0.3, CREST_Y + 1.0, Z_CREST / 2], k: "big", dy: -110 }, { t: "broad crest", at: [-0.3, CREST_Y + 1.0, Z_CREST / 2], k: "note", dy: -30 },
      { t: "Cut stone", at: [0, 3.55, 4.6], dx: 150, dy: -10 }, { t: "Rubble in lime", at: [0, 1.4, 0.5], dx: -60, dy: 90 },
      { t: "Sand core", at: [0, 1.2, 6], dx: 60, dy: 60 }, { t: "Concave slope", at: [0, 1.6, 12], dx: 40, dy: -120 },
    ],
  },
  {
    id: "masons-crest", Scene: MasonsCrestScene, cam: [17.9, CREST_Y + 2.1, 8.5, 15.0, CREST_Y + 0.2, 2.0, 38, 0.06], t: 2.4, az: 2.2, sky: "cloud", haze: [60, 600], hazeColor: "#CDB79C",
    label: "The wall", cap: <>Cut stone — <O>chethulatho</O></>,
    tags: [{ t: "Plumb line", at: [15.88, CREST_Y + 0.5, 2.2], dx: 120, dy: -170 }],
  },
];
