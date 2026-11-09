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
    id: "survey-1847", Scene: SurveyScene, cam: [5.0, 1.4, -1.95, -22, -3.4, 2.6, 50, 0.12], t: 3, sky: "day", haze: [70, 900], hazeColor: "#D8CDB8", glow: 0.1,
    label: "1847", cap: <><O>1847</O> — pani modhalu</>,
    tags: [{ t: "Anicut line", at: [-46, 2.4, 0], dx: 0, dy: -170 }],
  },
  {
    id: "crowd", Scene: CrowdScene, cam: [26, 11, 32, -6, 0, -10, 40, 0.05], t: 3, sky: "day", haze: [80, 700], hazeColor: "#D8C8AE", glow: 0.1,
    label: "Labour", cap: <><O>10,000</O> mandhi pani chesaaru</>,
    tags: [
      { t: "10,000", at: [-112, 1, -149], k: "big", size: 150 },
      { t: "men, women, children", at: [-112, 1, -149], k: "note", dy: 105 },
    ],
  },
  {
    id: "coffer-wide", Scene: CofferScene, cam: [44, 17, -34, -2, -0.5, 17, 42, 0.03], t: 3, sky: "day", haze: [90, 800], hazeColor: "#D6CAB4", glow: 0.1,
    label: "Dry season", cap: <>Thaathkaalika kattalatho <O>nadhini pakkaki</O></>,
    tags: [{ t: "Temporary bund", at: [14, 2.2, -5.5], dx: -40, dy: -160 }, { t: "Dry work pit", at: [-12, -0.6, 25], dx: 0, dy: -150 }],
  },
  {
    id: "coffer-chain", Scene: CofferScene, cam: [1.5, 4.8, -16.8, -6.5, 1.6, -9.6, 40, 0.15], t: 3, sky: "day", haze: [60, 700], hazeColor: "#D6CAB4", glow: 0.1,
    cap: <>Endaakaalam lone <O>pani</O></>,
  },
  {
    id: "coffer-water", Scene: CofferScene, cam: [10, 0.85, -14.8, -14, 1.2, -11, 36, 0.1], t: 3, sky: "day", haze: [60, 700], hazeColor: "#D6CAB4", glow: 0.1,
    cap: <>Godavari ni <O>pakkaki</O> thippaaru</>,
  },
  {
    id: "flood-hit", Scene: FloodScene, cam: [34, 12.5, 2.5, 2, 1.8, 9.5, 45, 0.03], t: 3, sky: "cloud", haze: [40, 420], hazeColor: "#B9B0A2", glow: 0.08,
    label: "Floods", cap: <>Varadhalu goda ni <O>malli malli</O></>,
  },
  {
    id: "flood-stones", Scene: FloodScene, cam: [15.5, 2.9, 17, 10, 2.0, 7, 40, 0.15], t: 3, sky: "cloud", haze: [30, 300], hazeColor: "#B9B0A2", glow: 0.08,
    cap: <>Godavari <O>oorukoledhu</O></>,
  },
  {
    id: "talus", Scene: TalusScene, cam: [12, 3.8, 20.5, -30, -0.8, 23, 45, 0.08], t: 3, sky: "day", haze: [80, 700], hazeColor: "#D2C6B0", glow: 0.1,
    label: "More stone", cap: <>Iravai ellalo <O>5 laksha tonnulu</O></>,
    tags: [
      { t: "5 lakh tons", at: [-103, 18, 52], k: "big", size: 130 },
      { t: "in 20 years", at: [-103, 18, 52], k: "note", dy: 95 },
    ],
  },
];
