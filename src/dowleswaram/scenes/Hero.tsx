// HERO family: the finished anicut (1850-52) in its one world (./hero/): the low weir dead straight across the
// Godavari, the river held at crest level and sheeting over in white lines (refs 03, 04, 31), the under-sluices
// (ref 11, ref 30), palmyras on the lankas. One scene, a different camera and light for every look; extra life per
// look (birds, boats, people). Numbers only from the facts list: 1850, 1852, 3.6 km, ~Rs 9 lakh, ~120 years.
import { O } from "../../polavaram/Test";
import { DowLook } from "../kit";
import { HeroScene, heroScene } from "./hero/HeroScene";
import { POND, TAIL, US_D, US_X0, US_X1 } from "./hero/layout";

const Aerial = heroScene({ crowd: true, birds: [[-60, 38, 30, 30], [-140, 30, -40, 40]] });
const Crest = heroScene({ crowd: false, spray: [-120, -1.5], birds: [[-90, 9, 6, 14]], crestMen: [-46, -71], foamTile: 3 });
const Front = heroScene({ crowd: false, boats: "lone", lone: [-82, -22, 1.4, 1], foamTile: 3, birds: [[-70, 12, 2, 16]] });
const Slope = heroScene({ crowd: false, spray: [-60, -1.5], foamTile: 2.5 });
const Wide = heroScene({ crowd: false, az: 0.5, bigBank: true, birds: [[-420, 40, -60, 50]] });
const Sluices = heroScene({ open: [0, 1, 2, 3, 4], birds: [[2, 12, 20, 12]] });
const Dusk = heroScene({ crowd: false, boats: "lone", lone: [-40, 28, 0.9, 0], az: Math.PI - 0.25, exposure: 0.28, foamTile: 2.5, sun: 2.4, fill: 0.7, fillColor: "#E07A50", minEl: 0.04, sky: 0.3, env: 0.4, birds: [[-160, 22, 10, 30]] });

export const HERO_LOOKS: DowLook[] = [
  {
    id: "hook-aerial", Scene: Aerial, cam: [30, 26, 34, -120, -4, -4, 60, 0], t: 3, sky: "cloud", haze: [400, 5000], hazeColor: "#D6A77C", glow: 0.16,
    cap: <>Antha <O>podavaina goda</O> ela kattaaru?</>,
  },
  {
    id: "hook-crest", Scene: Crest, cam: [-22, 4.6, 5.0, -200, -20, 3, 50, 0.12], t: 3.4, sky: "cloud", haze: [150, 2600], hazeColor: "#D6A77C", glow: 0.2,
    cap: <>Godavari nadhi <O>meedha</O></>,
  },
  {
    id: "not-bridge", Scene: Front, cam: [-70, 5.2, 34, -74, 2.0, 4, 44, 0.08], t: 3, sky: "cloud", haze: [120, 2000], hazeColor: "#D6A77C", glow: 0.14,
    label: "Anicut", cap: <>Bridge kaadhu — <O>aanakatta</O></>,
    tags: [{ t: "upstream", at: [-66, POND, -10], dx: 60, dy: -170 }, { t: "downstream", at: [-74, TAIL, 22], dx: -60, dy: 170 }],
  },
  {
    id: "hero-slope", Scene: Slope, cam: [-6.5, 5.6, 20.5, -15, 2.4, 9.5, 42, 0.12], t: 3.2, sky: "cloud", haze: [120, 2400], hazeColor: "#D6A77C", glow: 0.18,
    cap: <>Neellu vaalu meedha <O>jaaruthaayi</O></>,
  },
  {
    id: "bank-to-bank", Scene: Wide, cam: [30, 35, -90, -500, 0, 10, 50, 0], t: 3, sky: "cloud", haze: [600, 9000], hazeColor: "#C9C3B8", glow: 0.14,
    label: "1850", cap: <>Gattu nunchi <O>gattu dhaaka</O></>,
  },
  {
    id: "hero", Scene: HeroScene, cam: [34, 8.5, 14, -63.7, -3.7, -3.3, 66, 0.1], t: 3, sky: "cloud", haze: [120, 2600], hazeColor: "#D6A77C", glow: 0.16,
    label: "1852", cap: <>1852 lo <O>panulu poorthi</O></>,
    tags: [
      { t: "3.6 km", at: [-520, 95, 4], k: "big", size: 150 },
      { t: "four arms, 1847–1852", at: [-520, 95, 4], k: "note", dy: 105 },
    ],
  },
  {
    id: "hero-sluices", Scene: Sluices, cam: [(US_X0 + US_X1) / 2 - 2, 4.4, US_D + 15, (US_X0 + US_X1) / 2, 3.6, US_D, 50, 0.12], t: 3, sky: "cloud", haze: [120, 2400], hazeColor: "#D6A77C", glow: 0.16,
    cap: <>Kharchu dhaadhapu <O>9 lakhs</O></>,
    tags: [{ t: "~₹9 lakh", at: [(US_X0 + US_X1) / 2, 11.5, 0], k: "big", size: 140 }],
  },
  {
    id: "hero-dusk", Scene: Dusk, cam: [-10, 6, 30, -140, 1.5, 0, 42, 0.08], t: 3, haze: [300, 3000], hazeColor: "#9C6E58", glow: 0.12,
    cap: <><O>120 ellu</O> nilichindhi</>,
    tags: [{ t: "~120 years", at: [-150, 30, 2], k: "big", size: 140 }],
  },
];
