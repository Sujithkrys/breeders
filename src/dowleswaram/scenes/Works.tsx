// The works: the timber railway from the sandstone quarry, lime burning (railway); closing the last gap on
// 23 April 1850 (closing). Scenes live in ./works/.
import { O } from "../../polavaram/Test";
import { DowLook } from "../kit";
import { RailwayScene, RailwayWideScene } from "./works/Railway";
import { ClosingScene } from "./works/Closing";

export const WORKS_LOOKS: DowLook[] = [
  {
    id: "railway-wide", Scene: RailwayWideScene, cam: [12, 9.5, 64, -5, 2.0, -25, 36, 0.02], t: 3, haze: [120, 900], hazeColor: "#D2B08A", glow: 0.1,
    label: "Gravity railway", cap: <>Konda nunchi <O>chekka pattala railway</O></>,
    tags: [
      { t: "Quarry Hill", at: [-20, 20, -110], k: "tag", dy: -110 },
      { t: "Loaded: rolls down", at: [0, 3.8, -15], k: "tag", dx: 150, dy: -120 },
      { t: "Empties pushed up", at: [-2.4, 3.6, -27], k: "tag", dx: -150, dy: 60 },
    ],
  },
  {
    id: "railway", Scene: RailwayScene, cam: [1.3, 1.2, 5.8, -0.2, 0.62, -2.2, 36, 0.25], t: 3, haze: [70, 700], hazeColor: "#D2B08A", glow: 0.12,
    label: "Railway", cap: <>Nindina bandlu <O>vaatantata ave</O> jaaruthaayi</>,
    tags: [
      { t: "400 t/day", at: [-0.4, 0.29, 2.3], k: "big", size: 120, dy: -70 },
      { t: "stone carried daily", at: [-0.4, 0.29, 2.3], k: "note", dy: 20 },
      { t: "Timber rails + iron strip", at: [0.5, 0.29, 2.6], k: "tag", dy: 150 },
    ],
  },
  {
    id: "closing-throw", Scene: ClosingScene, cam: [6.5, 4.6, -16, 3, 3.4, -5, 46, 0.2], t: 3.3, sky: "cloud", haze: [90, 650], hazeColor: "#CDB49A", glow: 0.15,
    cap: <>Prathi saari <O>inka raallu</O></>,
  },
  {
    id: "closing", Scene: ClosingScene, cam: [1.5, 12, 38, -0.3, 1.4, 5, 48, 0.03], t: 3, sky: "cloud", haze: [90, 650], hazeColor: "#CDB49A", glow: 0.15,
    label: "1850", cap: <>Chivari gap <O>moosesaaru</O></>,
    tags: [
      { t: "Palmyra frames", at: [3.6, 5.4, 1.0], k: "tag", dy: -120 },
      { t: "Mats + stone", at: [-3.2, 3.2, 2.6], k: "tag", dx: -60, dy: -200 },
    ],
  },
];
