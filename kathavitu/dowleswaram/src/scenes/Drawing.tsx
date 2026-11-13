// The film's signature move, bookending it: the REAL 1847 plan ("PROPOSED SECTIONS of the GODAVERY ANNICUT") on a
// drafting table; its section lifts off the paper into stone; the
// anicut taken apart layer by layer (exploded view); and the stone settling back into the 1852 "as completed" drawing at the end.
// Scenes in ./drawing/. Labelled numbers are sourced only: 1847, 19 ft crest, 6 ft wells.
import { O } from "../../../polavaram/src/Test";
import { DowLook } from "../kit";
import { CREST_Y, WELLS, Z_CREST, Z_TOE, slopeY } from "./section/anicut";
import { EndScene, ExplodedScene, LiftScene, TableScene } from "./drawing/scenes";
import { GAP, siteOffsets } from "./drawing/site";

const o = siteOffsets(1), X1 = GAP.x0 + GAP.len;
const add = (a: [number, number, number], b: [number, number, number]): [number, number, number] => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

export const DRAWING_LOOKS: DowLook[] = [
    // "Cotton dora nethruthvamlo 1847 lo start": close on the 1847 plan itself, who and when
  {
    id: "cotton-sheet", Scene: TableScene, cam: [9, 13, 13, 0, 0.3, -7, 30, 0.35], t: 2, glow: 0.2, label: "1847",
    tags: [{ t: "Engineer: Arthur Cotton", at: [0, 0.3, -7], dy: -200 }, { t: "Work starts: 1847", at: [0, 0.3, -7], k: "note", dy: -130 }],
  },
  // "neellani aapi, mattam penchi, kaaluvalloki - idhe plan": the section rising out of the drawing, the plan in three words
  {
    id: "plan-lift", Scene: LiftScene, cam: [-2.5, 22, 43, 3.5, -2.2, 10.5, 34, 0.4], t: 2.1, glow: 0.35, label: "The plan",
    tags: [{ t: "Hold the river", at: [3.5, 2, 6], dy: -230 }, { t: "Raise the level", at: [3.5, 2, 6], dy: -160 }, { t: "Into the canals", at: [3.5, 2, 6], dy: -90 }],
  },
{
    id: "drawing-table", Scene: TableScene, cam: [23, 24, 29, 1, 0.5, -5, 32, 0.45], t: 2, glow: 0.2,
    label: "1847 plan", cap: <>Adhi kooda <O>1800s</O> lo!</>,
  },
  {
    id: "drawing-lift", Scene: LiftScene, cam: [-2.5, 22, 43, 3.5, -2.2, 10.5, 34, 0.4], t: 2.1, glow: 0.35,
    label: "1847", cap: <>Cotton dora nethruthvamlo <O>1847</O> lo start</>,
  },
  {
    id: "exploded-apart", Scene: ExplodedScene, cam: [14.75, 3, 51.9, -15.5, 3.0, 6, 35, 0.02], t: 2.4, az: 1.9, sky: "day", haze: [90, 1100], hazeColor: "#D8CDB8", glow: 0.1,
    label: "Layer by layer", cap: <>Paina raathi kattadam - <O>19 adugula</O> vedalpu</>,
    tags: [
      { t: "19 ft crest", at: add([GAP.x0 + 3.5, CREST_Y + 0.1, Z_CREST / 2], o.crest!), dx: -110, dy: -70 },
      { t: "Cut stone", at: add([X1 - 1, slopeY(10), 10], o.slope!), dx: 130, dy: -50 },
      { t: "Rubble in lime", at: add([X1, 2.0, 0.8], o.body!), dx: 120, dy: -30 },
      { t: "Sand core", at: add([X1, 0.8, 7], o.sand!), dx: 120, dy: 20 },
      { t: "6 ft wells", at: add([X1 - 0.9, -0.9, WELLS.rear], o.wells!), dx: 110, dy: 50 },
      { t: "Rough stone apron", at: add([X1 - 2, 1.0, Z_TOE + 4], o.talus!), dx: 60, dy: 90 },
    ],
  },
  {
    id: "drawing-end", Scene: EndScene, cam: [-30, 40, 22, -1, 0, -12, 34, 0.3], t: 3, glow: 0.3,
    label: "1852", cap: <>Chethulatho, <O>isuka meedha</O> kattina aanakatta</>,
  },
];
