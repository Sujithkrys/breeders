// The engineering "why" demos (script v8), IN REALITY: the Godavari bed at Dowleswaram sliced open where it stands -
// the river, its deep layered sand, the work in it - with the real sky, the far bank and its palmyras in the haze.
// One place, one sun for the whole series. Scenes in ./demo/ (real.tsx, apron.tsx, world.tsx).
//  cut-river: the river and the deep sand under it; wall-sinks: a wall on sand sinks, tips, water seeps under it;
//  seep-stop: the real section - seepage dies at the wells, the sand held between the walls;
//  fall-digs / boulder-bed / boulder-fill (Walch pp.29-33): water spilling over the dam digs the sand below it; the
//  loose-boulder apron is the guard - the hole forms under its outer edge, the boulders sink in and fill it, more
//  stone is tipped on top. Labelled numbers: only "6 ft" (wells). No crest posts anywhere (not fixed in 1852).
import { O } from "../../../polavaram/src/Test";
import { DowLook } from "../kit";
import { CREST_Y, slopeY } from "./section/anicut";
import { CutRiverScene, SeepStopScene, WallSinksScene } from "./demo/scenes";
import { BoulderBedScene, BoulderFillScene, FallDigsScene } from "./demo/apron";

// close on the cut, looking nearly straight along the structures (so their length runs away into the distance),
// 12 deg down (the horizon high in frame, the label on the sky), 40 deg lens: [pos, target, fov, dof]
const C_RIVER = [-16.47, 2.93, 2.19, 0, -0.6, 4.5, 40, 0.04];
const C_SINK = [-17.92, 2.85, 1.88, 0, -1.0, 4.4, 40, 0.04];
const C_SEEP = [-46.49, 9.58, -1.53, 0, -0.4, 5.0, 40, 0.03];
const C_DIGS = [-38.75, 6.72, 12.75, 0, -1.6, 18.2, 40, 0.03];
const C_APRON = [-44.56, 7.76, 29.24, 0, -1.8, 35.5, 40, 0.03];
const HAZE: [number, number] = [70, 900], HC = "#CDB89E";
const HOLE = 38.9;   // demo/apron HOLE (AE + 1.7)

export const DEMO_LOOKS: DowLook[] = [
  {
    id: "cut-river", Scene: CutRiverScene, cam: C_RIVER, t: 2.2, sky: "cloud", haze: HAZE, hazeColor: HC,
    label: "Foundation", cap: <>Kindha antha <O>isuke</O></>,
    tags: [{ t: "Godavari", at: [0, 1.6, 2.5], dx: 40, dy: -170 }, { t: "River sand", at: [0, -2.2, 6.5], dx: 0, dy: -60 }, { t: "No rock below", at: [0, -6.5, 4.0], k: "note", dy: 0 }],
  },
  {
    id: "wall-sinks", Scene: WallSinksScene, cam: C_SINK, t: 1.7, sky: "cloud", haze: HAZE, hazeColor: HC,
    label: "The problem", cap: <>Dhaani meedha goda <O>ela nilabaduthundhi?</O></>,
    tags: [{ t: "Water seeps under", at: [0, -1.6, 3.6], dx: -60, dy: 110 }, { t: "Sand heaves", at: [0, 0.55, 6.25], dx: 60, dy: -200 }],
  },
  {
    id: "seep-stop", Scene: SeepStopScene, cam: C_SEEP, t: 2.4, sky: "cloud", haze: HAZE, hazeColor: HC,
    label: "Sand held in", cap: <>Madhyalo <O>isuka</O></>,
    tags: [{ t: "Front wall", at: [0, 2.2, 0.6], dx: 20, dy: -220 }, { t: "6 ft wells", at: [0, -1.0, 0.6], dx: 30, dy: 160 }, { t: "Rear wall", at: [0, 0.8, 13.7], dx: -20, dy: -230 }, { t: "River held up", at: [0, CREST_Y - 0.45, -2.5], k: "note", dx: 60, dy: -60 }, { t: "below the dam", at: [0, 1.9, 16.5], k: "note", dx: -60, dy: -60 }],
  },
  {
    id: "fall-digs", Scene: FallDigsScene, cam: C_DIGS, t: 1.8, sky: "cloud", haze: HAZE, hazeColor: HC,
    label: "Scour", cap: <>Padde neellu <O>isukani thavvesthaayi</O></>,
    tags: [{ t: "Water off the slope", at: [0, slopeY(12.5) + 0.3, 12.5], dx: -40, dy: -230 }, { t: "Scour hole", at: [0, -2.5, 21.1], dx: 60, dy: 130 }],
  },
  {
    id: "boulder-bed", Scene: BoulderBedScene, cam: C_APRON, t: 1.8, sky: "cloud", haze: HAZE, hazeColor: HC,
    label: "Boulder apron", cap: <>Vaalu kindha <O>bandaraalla parupu</O></>,
    tags: [{ t: "Loose boulders", at: [0, 1.0, 30], dx: -40, dy: -230 }, { t: "Hole at the edge", at: [0, -2.6, HOLE], dx: 40, dy: 130 }],
  },
  {
    id: "boulder-fill", Scene: BoulderFillScene, cam: C_APRON, t: 1.8, sky: "cloud", haze: HAZE, hazeColor: HC,
    label: "The hole fills", cap: <>Gunta padithe - <O>raallu kungi poodusthaayi</O></>,
    tags: [{ t: "Boulders sink in", at: [0, -1.0, HOLE], dx: 40, dy: 140 }, { t: "Fresh stone tipped", at: [5.5, 2.6, HOLE - 0.6], dx: -60, dy: -220 }, { t: "after 1852: 5 lakh tons more in 20 years", at: [5.5, 2.6, HOLE - 0.6], k: "note", dx: -60, dy: -140 }],
  },
];
