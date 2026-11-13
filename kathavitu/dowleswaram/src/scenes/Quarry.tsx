// Stone, railway, lime (script v6 lines 5-7): the sandstone quarry on Quarry Hill (~800 yd from the works), squared
// blocks moved by hand, the gravity railway's wheel on a timber rail capped with iron, the lime kilns built for the
// works (outside and cut open), and the lime-mortar pit. Scenes live in ./quarry/.
import { O } from "../../../polavaram/src/Test";
import { DowLook } from "../kit";
import { QuarryBlocksScene, QuarryFaceScene } from "./quarry/Face";
import { WheelScene } from "./quarry/Wheel";
import { KilnCutScene, KilnOutScene } from "./quarry/Kiln";
import { MortarScene } from "./quarry/Mortar";

export const QUARRY_LOOKS: DowLook[] = [
  {
    id: "quarry-face", Scene: QuarryFaceScene, cam: [-5.2, 2.5, 3.4, 0.2, 1.8, -1.0, 40, 0.1], t: 3.1, haze: [30, 240], hazeColor: "#DCC4A2", glow: 0.12,
    label: "Quarry Hill", cap: <>Raayi, kankara — <O>rojuki 400 tonnulu</O></>,
    tags: [{ t: "Oct 1847", at: [1.3, 3.5, -1.8], k: "note", dy: 0 }],
  },
  {
    id: "quarry-blocks", Scene: QuarryBlocksScene, cam: [1.0, 0.5, 6.2, -0.2, 0.45, 0.6, 42, 0.12], t: 3, haze: [30, 240], hazeColor: "#DCC4A2", glow: 0.12,
    label: "By hand", cap: <>Raayi, kankara - <O>rojuki 400 tonnulu</O></>,
  },
  {
    id: "railway-wheel", Scene: WheelScene, cam: [1.75, 0.95, 1.4, 0.45, 0.2, -0.85, 38, 0.32], t: 3, haze: [20, 160], hazeColor: "#DCC4A2", glow: 0.12,
    label: "Gravity railway", cap: <>Engine ledhu - <O>vaaluke bandlu jaarevi</O></>,
    tags: [{ t: "Iron strip", at: [0.5, 0.21, -1.6], dx: -60, dy: -120 }, { t: "Timber rail", at: [0.56, 0.13, -0.35], dx: 90, dy: 170 }],
  },
  {
    id: "kiln-out", Scene: KilnOutScene, cam: [2.7, 1.6, 6.7, 0.0, 1.55, 0.3, 42, 0.1], t: 3, sky: "day", haze: [30, 220], hazeColor: "#DCC4A2", glow: 0.25,
    label: "Lime kilns", cap: <>Battillo <O>sunnam</O> kaalchaaru</>,
  },
  {
    id: "kiln-cut", Scene: KilnCutScene, cam: [7.6, 3.7, 9.2, 0.0, 0.5, 0.0, 38, 0.05], t: 3, sky: "day", haze: [30, 220], hazeColor: "#DCC4A2", glow: 0.3,
    label: "Limestone → lime", cap: <>Battillo <O>sunnam</O> kaalchaaru</>,
    tags: [
      { t: "Limestone", at: [0.45, 1.68, 0.0], dx: 230, dy: -60 }, { t: "Fuel", at: [0.45, 1.47, 0.0], dx: 230, dy: 30 },
      { t: "Fire", at: [0.3, 0.2, 0.0], dx: 220, dy: -40 }, { t: "White lime out", at: [-0.1, 0.15, 1.9], dx: -40, dy: 300 },
    ],
  },
  {
    id: "mortar", Scene: MortarScene, cam: [-1.17, 1.3, 2.76, 0.0, 0.8, -0.3, 40, 0.08], t: 3, haze: [30, 220], hazeColor: "#DCC4A2", glow: 0.12,
    label: "Lime mortar", cap: <>Ee sunname <O>goda ki pattu</O></>,
  },
];
