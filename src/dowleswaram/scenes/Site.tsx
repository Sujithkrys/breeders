// The site shots (script v6 lines 3, 7, 8, 15-16): the empty river surveyed in 1847, the crowd at the 1847 peak, the
// dry-season bund turning the river aside, the floods tearing at the half-built wall, and the rough stone added after
// each one. Scenes live in ./site/.
// Facts used (facts.md): work began 1847; dry-season working; about 10,000 at the 1847 peak (men, women, children);
// about 5 lakh tons of rough stone over 20 years. Everything else on screen is illustrative.
import { O } from "../../polavaram/Test";
import { DowLook } from "../kit";
import { SurveyScene } from "./site/Survey";
import { CrowdScene } from "./site/Crowd";
import { CofferScene } from "./site/Coffer";
import { FloodScene, TalusScene } from "./site/Flood";

export const SITE_LOOKS: DowLook[] = [
  {
    id: "survey-1847", Scene: SurveyScene, cam: [2.2, 1.25, -1.6, -22, -2.2, 3.0, 50, 0.12], t: 3, sky: "day", haze: [70, 900], hazeColor: "#D8CDB8", glow: 0.1,
    label: "1847", cap: <><O>1847</O> — pani modhalu</>,
    tags: [{ t: "Anicut line", at: [-46, 2.4, 0], dx: 0, dy: -170 }],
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
    id: "coffer-wide", Scene: CofferScene, cam: [-8, 40, -112, 6, 0, 8, 50, 0.03], t: 3, sky: "day", haze: [140, 1600], hazeColor: "#D6CAB4", glow: 0.1,
    label: "Dry season", cap: <>Thaathkaalika kattalatho <O>nadhini pakkaki</O></>,
    tags: [{ t: "Temporary bund", at: [-2, 1.2, -13.2], dx: -60, dy: -150 }, { t: "Dry work pit", at: [-8, -0.6, 25], dx: 0, dy: -150 }, { t: "River turned aside", at: [39, 0.7, 30], dx: -40, dy: -140 }],
  },
  {
    id: "coffer-chain", Scene: CofferScene, cam: [2.5, 4.4, -21, -6.5, 1.5, -10, 40, 0.15], t: 3, sky: "day", haze: [60, 700], hazeColor: "#D6CAB4", glow: 0.1,
    cap: <>Endaakaalam lone <O>pani</O></>,
  },
  {
    id: "coffer-water", Scene: CofferScene, cam: [10, 0.85, -14.8, -14, 1.2, -11, 36, 0.1], t: 3, sky: "day", haze: [60, 700], hazeColor: "#D6CAB4", glow: 0.1,
    cap: <>Godavari ni <O>pakkaki</O> thippaaru</>,
  },
  {
    id: "flood-hit", Scene: FloodScene, cam: [40, 14.5, 1.5, 2, 1.8, 9.5, 45, 0.03], t: 3, sky: "cloud", haze: [40, 420], hazeColor: "#B9B0A2", glow: 0.08,
    label: "Floods", cap: <>Varadhalu <O>malli malli</O> kottaayi</>,
  },
  {
    id: "flood-stones", Scene: FloodScene, cam: [24, 9.6, -10, 7, 2, 8, 50, 0.05], t: 3, sky: "cloud", haze: [30, 300], hazeColor: "#B9B0A2", glow: 0.08,
    cap: <>Godavari <O>oorukoledhu</O></>,
  },
  {
    id: "talus", Scene: TalusScene, cam: [18, 9, 60, -8, -2.5, 14, 45, 0.04], t: 3, sky: "day", haze: [80, 700], hazeColor: "#D2C6B0", glow: 0.1,
    label: "After 1852", cap: <>Poorthayyaaka kooda — <O>5 lakh tons</O> raallu</>,
    tags: [
      { t: "5 lakh tons", at: [-31, 8.5, -27], k: "big", size: 130 },
      { t: "in 20 years", at: [-31, 8.5, -27], k: "note", dy: 95 },
    ],
  },
];
