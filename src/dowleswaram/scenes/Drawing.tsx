// The film's signature move, bookending it: the REAL 1852 drawing ("SECTIONS of GODAVERY ANNICUT as COMPLETED",
// Madras Professional Papers III p.186) on a drafting table; its first section lifts off the paper into stone; the
// anicut taken apart layer by layer (exploded view); and the stone settling back into the drawing at the end.
// Scenes in ./drawing/. Labelled numbers are sourced only: 1847, 19 ft crest, 6 ft wells.
import { O } from "../../polavaram/Test";
import { DowLook } from "../kit";
import { CREST_Y, WELLS, WELL_DEPTH, Z_CREST, Z_TOE, slopeY } from "./section/anicut";
import { EndScene, ExplodedScene, LiftScene, TableScene } from "./drawing/scenes";
import { GAP, siteOffsets } from "./drawing/site";

const o = siteOffsets(0.4);
const add = (a: [number, number, number], b: [number, number, number]): [number, number, number] => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

export const DRAWING_LOOKS: DowLook[] = [
  {
    id: "drawing-table", Scene: TableScene, cam: [23, 24, 17, 1, 0.5, -17, 32, 0.45], t: 2, glow: 0.2,
    label: "1852 drawing", cap: <>Adhi kooda <O>1800s</O> lo!</>,
  },
  {
    id: "drawing-lift", Scene: LiftScene, cam: [-6, 22, 16, 0, -2.2, -16.5, 34, 0.4], t: 2.1, glow: 0.35,
    label: "1847", cap: <>Cotton dora nethruthvamlo <O>1847</O> lo start</>,
  },
  {
    id: "exploded-apart", Scene: ExplodedScene, cam: [4, 34, 52, -15.5, 2.0, 4, 30, 0.02], t: 2.4, az: 1.9, sky: "day", haze: [80, 900], hazeColor: "#D8CDB8", glow: 0.1,
    label: "The anicut, layer by layer", cap: <>Aa tharuvatha <O>aanakatta</O></>,
  },
  {
    id: "exploded-labelled", Scene: ExplodedScene, cam: [-34, 30, 44, -14, 1.0, 6, 30, 0.02], t: 2.5, az: 1.2, sky: "day", haze: [80, 900], hazeColor: "#D8CDB8", glow: 0.1,
    cap: <>Paina <O>19 adugula</O> vedalpu</>,
    tags: [
      { t: "19 ft crest", at: add([GAP.x0 + 4.5, CREST_Y + 0.1, Z_CREST / 2], o.crest!), dx: 40, dy: -150 },
      { t: "Cut stone", at: add([GAP.x0 + 2, slopeY(9), 9], o.slope!), dx: 160, dy: -60 },
      { t: "Rubble in lime", at: add([GAP.x0, 1.2, 0.7], o.body!), dx: -40, dy: -120 },
      { t: "Sand core", at: add([GAP.x0, 0.6, 7], o.sand!), dx: -60, dy: 40 },
      { t: "6 ft wells", at: add([GAP.x0 + 0.3, -WELL_DEPTH / 2, WELLS.rear], o.wells!), dx: -60, dy: 110 },
      { t: "Rough stone apron", at: add([GAP.x0 + 3, 0.7, Z_TOE + 4], o.talus!), dx: 120, dy: 90 },
    ],


  },
  {
    id: "drawing-end", Scene: EndScene, cam: [-30, 40, 22, -1, 0, -12, 34, 0.3], t: 3, glow: 0.3,
    label: "Dowleswaram anicut", cap: <>Ilaa kattaaru <O>Dowleswaram aanakatta</O></>,
  },
];
