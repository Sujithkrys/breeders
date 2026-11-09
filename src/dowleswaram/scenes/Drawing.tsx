// The film's signature move, bookending it: the REAL 1852 drawing ("SECTIONS of GODAVERY ANNICUT as COMPLETED",
// Madras Professional Papers III p.186) on a drafting table; its first section lifts off the paper into stone; the
// anicut taken apart layer by layer (exploded view); and the stone settling back into the drawing at the end.
// Scenes in ./drawing/. Labelled numbers are sourced only: 1847, 19 ft crest, 6 ft wells.
import { O } from "../../polavaram/Test";
import { DowLook } from "../kit";
import { CREST_Y, WELLS, WELL_D, WELL_DEPTH, Z_CREST, Z_TOE } from "./section/anicut";
import { EndScene, ExplodedScene, LiftScene, TableScene } from "./drawing/scenes";
import { GAP, siteOffsets } from "./drawing/site";

const o = siteOffsets(0.4), X1 = GAP.x0 + GAP.len;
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
    id: "exploded-apart", Scene: ExplodedScene, cam: [6, 15, -44, -16, 1.0, 7, 30, 0.02], t: 2.4, sky: "day", haze: [80, 900], hazeColor: "#D8CDB8", glow: 0.1,
    label: "The anicut, layer by layer", cap: <>Aa tharuvatha <O>aanakatta</O></>,
  },
  {
    id: "exploded-labelled", Scene: ExplodedScene, cam: [14, 26, -34, -15, 0.5, 7, 30, 0.02], t: 2.5, sky: "day", haze: [80, 900], hazeColor: "#D8CDB8", glow: 0.1,
    cap: <>Paina <O>19 adugula</O> vedalpu</>,
    tags: [
      { t: "19 ft crest", at: add([GAP.x0 + 4.5, CREST_Y + 0.1, Z_CREST / 2], o.crest!), dx: -60, dy: -150 },
      { t: "Cut stone", at: add([GAP.x0 + 7.5, CREST_Y, 0.5], o.crest!), dx: 120, dy: -60 },
      { t: "Rubble in lime", at: add([X1, 1.4, 0.7], o.body!), dx: 170, dy: -60 },
      { t: "Sand core", at: add([X1, 0.9, 7], o.sand!), dx: 170, dy: 10 },
      { t: "6 ft wells", at: add([X1 - WELL_D / 2, -WELL_DEPTH / 2, WELLS.front], o.wells!), dx: 150, dy: 60 },
      { t: "Rough stone apron", at: add([GAP.x0 + 4.5, 0.6, Z_TOE + 5], o.talus!), dx: 0, dy: 110 },
    ],

  },
  {
    id: "drawing-end", Scene: EndScene, cam: [-30, 40, 22, -1, 0, -12, 34, 0.3], t: 3, glow: 0.3,
    label: "Dowleswaram anicut", cap: <>Ilaa kattaaru <O>Dowleswaram aanakatta</O></>,
  },
];
