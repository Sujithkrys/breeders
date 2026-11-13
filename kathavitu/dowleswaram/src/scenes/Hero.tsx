// HERO family: the finished anicut (1850-52) in its one world (./hero/): the low weir dead straight across the
// Godavari, the river held at crest level and sheeting over in white lines (refs 03, 04, 31), the under-sluices
// (ref 11, ref 30), palmyras on the lankas. One scene, a different camera and light for every look; extra life per
// look (birds, boats, people). Numbers only from the facts list: 1850, 1852, 3.6 km, ~Rs 9 lakh, ~120 years.
import { O } from "../../../polavaram/src/Test";
import React from "react";
import { DowLook, SceneProps } from "../kit";
import { Action, Labourer } from "../people";
import { HeroScene, heroScene } from "./hero/HeroScene";
import { TodayScene, px as todayPx } from "./hero/Today";
import { Palmyras } from "./hero/palms";
import { BANK_Y, CREST_Y, POND, TAIL, US_D, US_X0, US_X1 } from "./hero/layout";

const RIVER = { pondColor: "#5E5B38", tailColor: "#6B6542", waterEnv: 0.1 };   // Godavari: greenish-brown, not grey sea
const Aerial = heroScene({ ...RIVER, low: true, open: [], crowd: true, bigBank: true, lowSluice: true, grassBank: true, farBank: -700, farW: 300, exposure: 0.64, fill: 3.2, sun: 5.6, birds: [[-30, 16, 4, 16], [-80, 26, -20, 30]] });
const Crest = heroScene({ ...RIVER, crowd: false, spray: [-120, -1.5], birds: [[-90, 9, 6, 14]], foamTile: 3 });
const Hook = heroScene({ ...RIVER, crowd: false, bigBank: true, lowSluice: true, grassBank: true, farBank: -700, farW: 300, spray: [-120, -1.5], foamTile: 3, birds: [[-30, 16, 4, 16], [-80, 26, -20, 30]] });
const SluicesDry = heroScene({ ...RIVER, dry: true, crowd: false, lowSluice: true, open: [0, 1, 2, 3, 4], jet: "#D9E0D8", bigBank: true, grassBank: true, birds: [[2, 12, 20, 12]] });
const AnicutDry = heroScene({ ...RIVER, dry: true, crowd: false, bigBank: true, lowSluice: true, grassBank: true, farBank: -700, farW: 300, birds: [[-30, 16, 4, 16]] });
const Plain = heroScene({ ...RIVER, crowd: false, boats: "none", farBank: -420, az: 0.3, spray: [-60, -1.5], foamTile: 2.5, birds: [[-70, 12, 2, 16]] });
const Front = heroScene({ ...RIVER, low: true, tw: 1.4, cut: -30, az: 0.3, fill: 1.2, fillColor: "#FFD9B0", farBank: -420, crowd: false, boats: "none", birds: [[-70, 12, 2, 16]] });
const HeroLow = heroScene({ lowSluice: true });
const Slope = heroScene({ crowd: false, spray: [-60, -1.5], foamTile: 2.5 });
// people on the near bank looking out over the finished weir
const Watchers: React.FC<SceneProps> = ({ t }) => <>
  <Palmyras at={[[30, BANK_Y, -22, 15], [26, BANK_Y, -34, 17], [44, BANK_Y, -26, 14], [34, BANK_Y, 16, 16], [46, BANK_Y, 22, 13]]} shadow />
  {([[38, 4, -1.5, 31, "idle"], [36.5, 0.5, -2.1, 32, "idle"], [44, -6, 3.0, 33, "walk"], [41.5, 7, -1.1, 34, "idle"]] as [number, number, number, number, Action][]).map(([x, z, ry, sd, a]) => <Labourer key={sd} action={a} p={[x, BANK_Y, z]} ry={ry} t={t} seed={sd} phase={sd * 0.13} />)}
</>;
const Wide = heroScene({ ...RIVER, crowd: false, az: 0.6, bigBank: true, lowSluice: true, grassBank: true, farBank: -420, exposure: 0.62, fill: 2.6, birds: [[-200, 34, -40, 40]], extra: Watchers });
const WideDry = heroScene({ ...RIVER, dry: true, crowd: false, az: 0.6, bigBank: true, lowSluice: true, grassBank: true, farBank: -420, exposure: 0.62, fill: 2.6, birds: [[-200, 34, -40, 40]], extra: Watchers });
const Sluices = heroScene({ crowd: false, lowSluice: true, open: [0, 1, 2, 3, 4], jet: "#D9E0D8", birds: [[2, 12, 20, 12]] });
const Dusk = heroScene({ ...RIVER, lowSluice: true, crowd: false, boats: "lone", lone: [-80, 45, 0.9, 0], az: Math.PI - 0.6, exposure: 0.28, foamTile: 2.5, sun: 2.4, fill: 0.7, fillColor: "#E07A50", minEl: 0.04, sky: 0.3, env: 0.4, birds: [[-160, 22, 10, 30]] });

export const HERO_LOOKS: DowLook[] = [
  // the 1852 anicut seen low from the riverbed below it: the stone wall reads tall, the river held behind it
  { id: "anicut-low", Scene: AnicutDry, cam: [-4, 5.5, 34, -42, 2.0, 6, 40, 0.03], t: 3, sky: "cloud", haze: [400, 5000], hazeColor: "#E2A86E", glow: 0.14,
    label: "1852 anicut", tags: [{ t: "Stone wall across the river", at: [-40, CREST_Y, 6], dy: -190 }, { t: "River held behind it", at: [-60, CREST_Y, -20], k: "note", dy: -110 }] },
  // the plan: hold the river high, send it out through the openings into the canal
  { id: "plan-sluice", Scene: SluicesDry, cam: [(US_X0 + US_X1) / 2 + 9, 8, US_D + 24, (US_X0 + US_X1) / 2 - 6, 1, 0, 50, 0.02], t: 3, sky: "cloud", haze: [300, 4000], hazeColor: "#D6A77C", glow: 0.14,
    label: "The plan", tags: [{ t: "River held high", at: [-30, CREST_Y, -8], dy: -150 }, { t: "Out into the canal", at: [(US_X0 + US_X1) / 2, 1.5, US_D + 2], dy: -150 }] },
  // dry season: the wall dry on top, the pool held behind it, the river leaving only through the under-sluice vents
  { id: "sluices-dry", Scene: SluicesDry, cam: [(US_X0 + US_X1) / 2 + 9, 8, US_D + 24, (US_X0 + US_X1) / 2 - 6, 1, 0, 50, 0.02], t: 3, sky: "cloud", haze: [300, 4000], hazeColor: "#D6A77C", glow: 0.14,
    label: "Under-sluices", tags: [{ t: "Water only through the vents", at: [(US_X0 + US_X1) / 2, 1.5, US_D], dy: -170 }, { t: "Wall: dry on top", at: [-40, CREST_Y, 3], dy: -120, k: "note" }] },
  // "nadiki addanga kattina raathi goda": the 1852 anicut clearly a stone wall across the river (two candidate angles)
  { id: "anicut-a", Scene: AnicutDry, cam: [16, 12, 30, -60, 1.2, 4, 46, 0.02], t: 3, sky: "cloud", haze: [500, 6000], hazeColor: "#E2A86E", glow: 0.14,
    label: "Anicut", tags: [{ t: "Stone wall across the river", at: [-40, CREST_Y, 3], dy: -170 }] },
  { id: "anicut-b", Scene: WideDry, cam: [36, 15, 44, -150, 0, 4, 46, 0.02], t: 3, sky: "cloud", haze: [500, 6000], hazeColor: "#E2A86E", glow: 0.14,
    label: "1852", tags: [{ t: "Complete", at: [-60, CREST_Y, 3], dy: -170 }, { t: "cost ~₹9 lakh", at: [-60, CREST_Y, 3], k: "note", dy: -100 }] },
  // the film opens on the real Sir Arthur Cotton Barrage: a long aerial along the piers ("antha podavaina goda")
  { id: "hook-barrage", Scene: TodayScene, cam: [70, 34, 62, -340, 2, -40, 50, 0], t: 3, sky: "cloud", haze: [900, 8000], hazeColor: "#E6B88A", glow: 0.14,
    label: "Today", tags: [{ t: "Cotton Barrage, Dhavaleswaram", at: [-200, 18, -30], dy: -150 }, { t: "Rajahmundry", at: [-200, 18, -30], k: "note", dy: -80 }] },
  // "manam bridge antaam": the barrage's road deck from the bank, it does look like a bridge
  { id: "bridge-barrage", Scene: TodayScene, cam: [40, 12, 26, -90, 2, -40, 48, 0.015], t: 3, sky: "cloud", haze: [700, 7000], hazeColor: "#E6B88A", glow: 0.1 },
  {
    id: "hook-aerial", Scene: Hook, cam: [24, 11, 30, -110, 1.5, 2, 50, 0.03], t: 3, sky: "cloud", haze: [500, 6000], hazeColor: "#E2A86E", glow: 0.16,
    cap: <>Antha <O>podavaina goda</O> ela kattaaru?</>,
  },
  {
    id: "hook-crest", Scene: Crest, cam: [-22, 4.6, 5.0, -200, -20, 3, 50, 0.12], t: 3.4, sky: "cloud", haze: [150, 2600], hazeColor: "#D6A77C", glow: 0.2,
    cap: <>Godavari nadhi <O>meedha</O></>,
  },
  {
    // high enough that the cut section sits low in the frame (under the caption) and the sand face is only a strip
    id: "not-bridge", Scene: Plain, cam: [-12, 8, 40, -36, 2.4, -2, 46, 0.03], t: 3, sky: "cloud", haze: [300, 4000], hazeColor: "#E2A86E", glow: 0.14,
    label: "Anicut", cap: <>Bridge kaadhu - <O>neellani aape aanakatta</O></>,
    tags: [{ t: "River held back - high", at: [-44, POND, -30], dx: 0, dy: -160 }, { t: "Spills over the top", at: [-24, CREST_Y, 3], dx: 60, dy: -110 }, { t: "Lower river", at: [-32, 1.3, 16], dx: -60, dy: 170 }],
  },
  {
    id: "hero-slope", Scene: Slope, cam: [-6.5, 5.6, 20.5, -15, 2.4, 9.5, 42, 0.12], t: 3.2, sky: "cloud", haze: [120, 2400], hazeColor: "#D6A77C", glow: 0.18,
    cap: <>Gunta padithe - <O>raallu kungi poodusthaayi</O></>,
  },
  {
    id: "hero", Scene: HeroLow, cam: [34, 8.5, 14, -63.7, -3.7, -3.3, 66, 0.1], t: 3, sky: "cloud", haze: [120, 2600], hazeColor: "#D6A77C", glow: 0.16,
    label: "1852", cap: <>1852 lo <O>panulu poorthi</O></>,
    tags: [
      { t: "≈3.6 km of masonry", at: [-60, CREST_Y, 2], dy: -170 },
    ],
  },
  {
    id: "hero-sluices", Scene: Sluices, cam: [(US_X0 + US_X1) / 2 + 4, 7, US_D + 19, (US_X0 + US_X1) / 2, 0, 0, 46, 0.1], t: 3, sky: "cloud", haze: [120, 2400], hazeColor: "#D6A77C", glow: 0.16,
    cap: <>Kharchu <O>~₹9 lakh</O> - Company prabhuthvam</>,
    tags: [{ t: "~₹9 lakh", at: [(US_X0 + US_X1) / 2, 6, 0], dy: -190 }],
  },
  {
    id: "hero-dusk", Scene: Dusk, cam: [-10, 6, 60, -140, -4, 20, 42, 0.08], t: 3, haze: [300, 3000], hazeColor: "#9C6E58", glow: 0.03,
    cap: <><O>Vandhellaki paiga</O> delta ni pandinchindhi</>,
  },
  {
    id: "today", Scene: TodayScene, cam: [40, 12, 26, -90, 2, -40, 48, 0.015], t: 3, sky: "cloud", haze: [700, 7000], hazeColor: "#E6B88A", glow: 0.1,
    label: "2026", cap: <>Konchem paina <O>kotha barrage</O></>,
    tags: [
      { t: "Cotton Barrage, 1970s–80s", at: [todayPx(5) - 11, 32, -37], dy: -150 },
      { t: "built a little upstream of the 1852 anicut", at: [todayPx(5) - 11, 32, -37], k: "note", dy: -70 },
    ],
  },
];
