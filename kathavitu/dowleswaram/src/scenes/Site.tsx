// The site shots (script v6 lines 3, 7, 8, 15-16): the empty river surveyed in 1847, the crowd at the 1847 peak, the
// dry-season bund turning the river aside, the floods tearing at the half-built wall, and the rough stone added after
// each one. Scenes live in ./site/.
// Facts used (facts.md): work began 1847; dry-season working; about 10,000 at the 1847 peak (men, women, children);
// about 5 lakh tons of rough stone over 20 years. Everything else on screen is illustrative.
import { O } from "../../../polavaram/src/Test";
import { DowLook } from "../kit";
import { SurveyScene } from "./site/Survey";
import { CrowdScene } from "./site/Crowd";
import { CofferScene } from "./site/Coffer";
import { FloodScene, TalusScene } from "./site/Flood";

export const SITE_LOOKS: DowLook[] = [
  {
    id: "survey-1847", Scene: SurveyScene, cam: [4.5, 3.6, -3.8, -22, -0.9, 3.0, 50, 0.08], t: 3, sky: "day", haze: [70, 900], hazeColor: "#D8CDB8", glow: 0.1,
    label: "1847", cap: <>Cotton dora nethruthvamlo <O>1847</O> lo start</>,
    tags: [{ t: "Temporary dam", at: [-27.5, 0.9, -14], dx: -40, dy: -170 }, { t: "River held outside", at: [-70, 0.45, 12], dx: 40, dy: -120 }],
  },
  {
    id: "crowd", Scene: CrowdScene, cam: [26, 11, 32, -6, 0, -10, 40, 0.05], t: 3, sky: "day", haze: [80, 700], hazeColor: "#D8C8AE", glow: 0.1,
    label: "Labour", cap: <>Modhati edaadhi <O>10,000 mandhi</O> dhaaka</>,
    tags: [
      { t: "10,000", at: [-112, 9, -149], k: "big", size: 110 },
      { t: "1847 peak", at: [-112, 9, -149], k: "note", dy: 85 },
    ],
  },
  {
    id: "coffer-wide", Scene: CofferScene, cam: [-25, 78, -150, -22, -1, 24, 50, 0.03], t: 3, sky: "day", haze: [160, 1800], hazeColor: "#D6CAB4", glow: 0.1,
    label: "Dry season", cap: <>Thaathkaalika kattalatho <O>chuttu moosi</O></>,
    tags: [{ t: "Temporary dam", at: [-2, 1.2, -13.2], dx: -60, dy: -150 }, { t: "Pool inside, drained", at: [6, -0.9, 40], dx: 0, dy: -150 }, { t: "River outside", at: [-88, 0.6, 30], dx: 40, dy: -140 }],
  },
  {
    id: "coffer-chain", Scene: CofferScene, cam: [2.5, 4.4, -21, -6.5, 1.5, -10, 40, 0.15], t: 3, sky: "day", haze: [120, 1600], hazeColor: "#D6CAB4", glow: 0.1,
    cap: <>Thaathkaalika kattalatho <O>chuttu moosi</O></>,
  },
  {
    id: "coffer-drain", Scene: CofferScene, cam: [4, 5.5, 37, 24, 0.6, 37, 50, 0.08], t: 3, sky: "day", haze: [120, 1600], hazeColor: "#D6CAB4", glow: 0.1,
    label: "Draining the site", cap: <>Kaaluvalu thavvi - <O>neellu thodesaaru</O></>,
    tags: [{ t: "River outside", at: [36, 0.6, 37], dx: 0, dy: -120 }, { t: "Pool inside, lower", at: [13, -0.9, 35], dx: -40, dy: -120 }],
  },
  {
    id: "flood-hit", Scene: FloodScene, cam: [40, 14.5, 1.5, 2, 1.8, 9.5, 45, 0.03], t: 3, sky: "cloud", haze: [40, 420], hazeColor: "#B9B0A2", glow: 0.08,
    label: "Floods", cap: <>Varadhalu <O>malli malli</O> kottinaa</>,
  },
  {
    id: "talus", Scene: TalusScene, cam: [18, 9, 60, -8, -2.5, 14, 45, 0.04], t: 3, sky: "day", haze: [80, 700], hazeColor: "#D2C6B0", glow: 0.1,
    label: "After 1852", cap: <>Poorthayyaaka kooda - <O>5 lakh tons</O> raallu</>,
    tags: [
      { t: "5 lakh tons", at: [-31, 8.5, -27], k: "big", size: 130 },
      { t: "in 20 years", at: [-31, 8.5, -27], k: "note", dy: 95 },
    ],
  },
];
