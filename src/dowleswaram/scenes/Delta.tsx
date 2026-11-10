// The ending (script lines 15 and 17): what the anicut did. One piece of delta farmland seen from the same spot in a
// failed season of the 1830s and again in the 1890s under canal water (a match cut), then the barrage that stands on the
// line today, from the air, with the delta beyond. Scenes live in ./delta/.
// Facts used (facts.md): the 1832-33 famine; 640,744 acres irrigated by 1893-94; today's barrage has 175 vents in four
// arms. The field, hut, outlet, boat, island outlines and canal lines are illustrative.
import { O } from "../../polavaram/Test";
import { DowLook } from "../kit";
import { CanalScene, FamineScene, FIELD_CAM } from "./delta/FieldScene";
import { WideScene, WIDE_CAM } from "./delta/WideScene";

export const DELTA_LOOKS: DowLook[] = [
  {
    id: "famine-1830s", Scene: FamineScene, cam: FIELD_CAM, t: 3, sky: "clear", haze: [25, 520], hazeColor: "#E4D3B0", glow: 0.08,
    label: "1830s", cap: <>Okappudu <O>karuvutho</O> alladina jilla</>,
    tags: [{ t: "1832-33 famine", at: [-7, 0.3, -34], dx: -30, dy: -190 }],
  },
  {
    id: "delta-canals", Scene: CanalScene, cam: FIELD_CAM, t: 3, sky: "day", haze: [90, 1100], hazeColor: "#DCE6E2", glow: 0.1,
    label: "1890s", cap: <>40 ellalone <O>6 lakh ekaraalaki</O> paiga neellu</>,
    tags: [
      { t: "640,744 acres", at: [1.5, 15, -110], k: "big", size: 96 },
      { t: "1893-94", at: [1.5, 15, -110], k: "note", dy: 80 },
    ],
  },
  {
    id: "delta-wide", Scene: WideScene, cam: WIDE_CAM, t: 3, sky: "cloud", haze: [2500, 15000], hazeColor: "#E8B988", glow: 0.16,
    label: "2026", cap: <>Godavari delta ni <O>annapurna</O> chesindhi</>,
    tags: [{ t: "Sir Arthur Cotton Barrage", at: [-2340, 20, 0], dx: -60, dy: -150 }],
  },
];
