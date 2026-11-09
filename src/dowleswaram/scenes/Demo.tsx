// The engineering "why" demos (lines 9-14 of script v6), IN REALITY: the Godavari bed at Dowleswaram sliced open
// where it stands - the river, its deep layered sand, the walls in it - with the real sky, the far bank and its
// palmyras in the haze. One place, one sun for the whole series. Scenes in ./demo/ (real.tsx, world.tsx).
//  cut-river: the river and the deep sand under it; wall-sinks: a wall on sand sinks, tips, water seeps under it;
//  seep-stop: the real section - seepage dies at the wells, the sand locked between the walls; drop-wall / drop-scour:
//  a straight wall, the flood falling over it, the hole it digs; slope-water: the long slope, the sand stays flat;
//  slope-vs-drop: the two side by side in the same river. Labelled numbers: only "6 ft" (wells).
import { O } from "../../polavaram/Test";
import { DowLook } from "../kit";
import { CREST_Y, slopeY } from "./section/anicut";
import { CutRiverScene, DropScourScene, DropWallScene, SeepStopScene, SlopeVsDropScene, SlopeWaterScene, VS, WallSinksScene } from "./demo/scenes";

type P3 = [number, number, number];
// all from the cut's upstream side, 13 deg down, 40 deg lens: [pos, target, fov, dof]
const C_RIVER = [-23.17, 4.82, -2.53, 0, -0.8, 5, 40, 0.04];
const C_SINK = [-22.24, 4.1, -2.83, 0, -1.3, 4.4, 40, 0.04];
const C_DROP = [-23.17, 5.22, -2.33, 0, -0.4, 5.2, 40, 0.04];
const C_SEEP = [-41.41, 8.9, -4.9, 0, -1.0, 6.2, 40, 0.03];
const C_SLOPE = [-39.53, 9.05, -4.19, 0, -0.4, 6.4, 40, 0.03];
const C_VS = [-80.06, 18.1, -18.02, 0, -0.8, -1.0, 40, 0.02];
const HAZE: [number, number] = [70, 900], HC = "#CDB89E";
const vl = (z: number, y: number): P3 => [0, y, z + VS.shift];

export const DEMO_LOOKS: DowLook[] = [
  {
    id: "cut-river", Scene: CutRiverScene, cam: C_RIVER, t: 2.2, sky: "cloud", haze: HAZE, hazeColor: HC,
    label: "Foundation", cap: <>Kindha antha <O>isuke</O></>,
    tags: [{ t: "Godavari", at: [0, 1.6, 2.5], dx: 40, dy: -170 }, { t: "River sand", at: [0, -2.2, 6.5], dx: 0, dy: -60 }, { t: "No rock below", at: [0, -6.5, 4.0], k: "note", dy: 0 }],
  },
  {
    id: "wall-sinks", Scene: WallSinksScene, cam: C_SINK, t: 1.7, sky: "cloud", haze: HAZE, hazeColor: HC,
    label: "The problem", cap: <>Isuka meedha goda <O>ela nilabaduthundhi?</O></>,
    tags: [{ t: "Water seeps under", at: [0, -1.9, 3.6], dx: -40, dy: 120 }, { t: "Sand heaves", at: [0, 0.55, 6.25], dx: 80, dy: -220 }],
  },
  {
    id: "seep-stop", Scene: SeepStopScene, cam: C_SEEP, t: 2.4, sky: "cloud", haze: HAZE, hazeColor: HC,
    label: "Sand locked in", cap: <>Rendu godala madhya <O>isuka bandhi</O></>,
    tags: [{ t: "Front wall", at: [0, 2.2, 0.6], dx: 20, dy: -220 }, { t: "6 ft wells", at: [0, -1.0, 0.6], dx: 30, dy: 160 }, { t: "Curtain wall", at: [0, 0.8, 13.7], dx: -20, dy: -230 }],
  },
  {
    id: "drop-wall", Scene: DropWallScene, cam: C_DROP, t: 1.35, sky: "cloud", haze: HAZE, hazeColor: HC,
    label: "If the wall were straight", cap: <>Varadha goda meedha nunchi <O>dhookithe?</O></>,
    tags: [{ t: "Falling jet", at: [0, 2.0, 6.0], dx: 150, dy: -260 }, { t: "Straight wall", at: [0, 1.6, 3.6], dx: -120, dy: -300 }],
  },
  {
    id: "drop-scour", Scene: DropScourScene, cam: C_DROP, t: 1.6, sky: "cloud", haze: HAZE, hazeColor: HC,
    label: "Scour", cap: <>Kindha isuka <O>kottukupothundhi</O></>,
    tags: [{ t: "Scour hole", at: [0, -1.8, 6.2], dx: 150, dy: 140 }, { t: "Wall tips in", at: [0, 2.6, 4.0], dx: -120, dy: -300 }],
  },
  {
    id: "slope-water", Scene: SlopeWaterScene, cam: C_SLOPE, t: 2.0, sky: "cloud", haze: HAZE, hazeColor: HC,
    label: "The long slope", cap: <>Neellu <O>jaaruthaayi</O>, isuka kadhaladhu</>,
    tags: [{ t: "Water slides down", at: [0, slopeY(10) + 0.3, 10], dx: 40, dy: -240 }, { t: "Sand stays flat", at: [0, -1.4, 19], dx: -40, dy: 120 }, { t: "Long slope", at: [0, CREST_Y - 2.2, 9.5], k: "note", dy: 0 }],
  },
  {
    id: "slope-vs-drop", Scene: SlopeVsDropScene, cam: C_VS, t: 1.6, sky: "cloud", haze: HAZE, hazeColor: HC,
    label: "Why the slope", cap: <>Andhuke venaka <O>podavaina vaalu</O></>,
    tags: [{ t: "Straight wall", at: vl(3.9, 3.0), dx: -20, dy: -230 }, { t: "Long slope", at: [0, slopeY(9), 9], dx: 20, dy: -230 }, { t: "Scour", at: vl(6.2, -2.0), k: "note", dy: 150 }, { t: "Flat sand", at: [0, -1.2, 17], k: "note", dy: 150 }],
  },
];
