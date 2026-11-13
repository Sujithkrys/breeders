// The ending (script lines 15 and 17): what the anicut did. One piece of delta farmland seen from the same spot in a
// failed season of the 1830s and again in the 1890s under canal water (a match cut), then the barrage that stands on the
// line today, from the air, with the delta beyond. Scenes live in ./delta/.
// Facts used (facts.md): the 1832-33 famine; 640,744 acres irrigated by 1893-94; today's barrage has 175 vents in four
// arms. The field, hut, outlet, boat, island outlines and canal lines are illustrative.
import { O } from "../../../polavaram/src/Test";
import { DowLook } from "../kit";
import { CanalScene, FamineScene, FIELD_CAM } from "./delta/FieldScene";
import { TodayScene, px as todayPx } from "./hero/Today";

export const DELTA_LOOKS: DowLook[] = [
  // "Enduku? ...samudramlo kalisipoyevi, deltalo karuvu": the dry delta field before the anicut, the river water lost
  { id: "famine-why", Scene: FamineScene, cam: FIELD_CAM, t: 3, sky: "clear", haze: [25, 520], hazeColor: "#E4D3B0", glow: 0.08, label: "Before 1847",
    tags: [{ t: "River water lost to the sea", at: [-7, 0.3, -34], dx: -30, dy: -190 }, { t: "fields dry, famine (1832-33)", at: [-7, 0.3, -34], k: "note", dx: -30, dy: -120 }] },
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
    id: "delta-wide", Scene: TodayScene, cam: [95, 62, 75, -420, 0, -70, 50, 0], t: 3, sky: "cloud", haze: [900, 8000], hazeColor: "#E6B88A", glow: 0.14,
    label: "2026", cap: <>Godavari delta ni <O>annapurna</O> chesindhi</>,
  },
];
