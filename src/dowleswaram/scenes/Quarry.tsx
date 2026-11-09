// Stone, railway, lime (script v6 lines 5-7): the sandstone quarry on Quarry Hill (~800 yd from the works), squared
// blocks moved by hand, the gravity railway's wheel on a timber rail capped with iron, the lime kilns built for the
// works (outside and cut open), and the lime-mortar pit. Scenes live in ./quarry/.
import { O } from "../../polavaram/Test";
import { DowLook } from "../kit";
import { QuarryBlocksScene, QuarryFaceScene } from "./quarry/Face";
import { WheelScene } from "./quarry/Wheel";
import { KilnCutScene, KilnOutScene } from "./quarry/Kiln";
import { MortarScene } from "./quarry/Mortar";

export const QUARRY_LOOKS: DowLook[] = [
  {
    id: "quarry-face", Scene: QuarryFaceScene, cam: [-5.2, 2.5, 3.4, 0.2, 1.8, -1.0, 40, 0.1], t: 3.1, haze: [30, 240], hazeColor: "#DCC4A2", glow: 0.12,
    label: "Quarry Hill", cap: <>Rojuki <O>400 tonnula</O> raayi</>,
  },
  {
    id: "quarry-blocks", Scene: QuarryBlocksScene, cam: [1.0, 0.8, 6.4, -0.2, 0.95, 0.6, 42, 0.12], t: 3, haze: [30, 240], hazeColor: "#DCC4A2", glow: 0.12,
    label: "No machines", cap: <>Machines lekunda <O>ela?</O></>,
  },
  {
    id: "railway-wheel", Scene: WheelScene, cam: [1.4, 0.48, -0.05, 0.5, 0.5, -0.85, 46, 0.45], t: 3, haze: [20, 160], hazeColor: "#DCC4A2", glow: 0.12,
    label: "Gravity railway", cap: <>Chekka pattala meedha <O>iron strip</O></>,
    tags: [{ t: "Iron strip", at: [0.5, 0.21, -1.9], dx: -120, dy: -150 }, { t: "Timber rail", at: [0.5, 0.12, -0.2], dx: -60, dy: 140 }],
  },
  {
    id: "kiln-out", Scene: KilnOutScene, cam: [2.6, 1.3, 6.4, 0.0, 1.65, 0.3, 42, 0.1], t: 3, haze: [30, 220], hazeColor: "#DCC4A2", glow: 0.25,
    label: "Lime kilns", cap: <>Battillo <O>sunnam</O> kaalchaaru</>,
  },
  {
    id: "kiln-cut", Scene: KilnCutScene, cam: [5.8, 3.0, 7.3, 0.0, 1.05, 0.0, 40, 0.06], t: 3, haze: [30, 220], hazeColor: "#DCC4A2", glow: 0.3,
    label: "Limestone → lime", cap: <>Limestone kaalisthe — <O>sunnam</O></>,
    tags: [
      { t: "Limestone", at: [0.45, 1.68, 0.0], dx: 230, dy: -60 }, { t: "Fuel", at: [0.45, 1.47, 0.0], dx: 230, dy: 30 },
      { t: "Fire", at: [0.3, 0.2, 0.0], dx: 220, dy: -40 }, { t: "White lime out", at: [-0.1, 0.15, 1.9], dx: -40, dy: 230 },
    ],
  },
  {
    id: "mortar", Scene: MortarScene, cam: [-2.4, 3.1, 4.3, 0.05, 0.55, -0.4, 40, 0.08], t: 3, haze: [30, 220], hazeColor: "#DCC4A2", glow: 0.12,
    label: "Lime mortar", cap: <>Ee sunname <O>goda ki pattu</O></>,
  },
];
