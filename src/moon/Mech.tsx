// The two 3D mechanism sequences of the Flow cut, rendered clean (no overlays): how the Moon pulls the ocean into a bulge
// (and the bulge shrinking once it is gone), and Earth spinning like a top that wobbles once the Moon is removed.
// frames 0–222 tide (Moon there) · 222–360 tide (Moon fades) · 360–510 top steady · 510–756 top wobbles
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { V3 } from "../cyclone2/stage";
import { IsoCam, IsoStage, SpinTop, StarDome, TideModel } from "./kit";

export const MOON_MECH = { fps: 30, width: 1080, height: 1920, frames: 756 };
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => { const c = clamp(x); return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2; };
const ramp = (u: number, a: number, b: number) => ease((u - a) / (b - a));
type Cam = { target: V3; dist: number; az: number; el: number; fov: number };
const c = (target: V3, dist: number, az: number, el: number, fov = 34): Cam => ({ target, dist, az, el, fov });
const mix = (a: Cam, b: Cam, k: number): Cam => ({ target: [0, 1, 2].map((i) => a.target[i] + (b.target[i] - a.target[i]) * k) as V3, dist: a.dist + (b.dist - a.dist) * k, az: a.az + (b.az - a.az) * k, el: a.el + (b.el - a.el) * k, fov: a.fov + (b.fov - a.fov) * k });
const SPACE: [string, string, string] = ["#05081A", "#121A3A", "#05081A"];

export const MoonMech: React.FC = () => {
  const f = useCurrentFrame(), s = f / 30;
  let world: React.ReactNode, cam: Cam;
  if (s < 7.4) { const u = s, k = ease(u / 7.4); cam = mix(c([5.5, 0, 0], 62, 0, 0.4), c([5.5, 0, 0], 58, 0.25, 0.45), k); world = <TideModel moon={1} t={u} />; }
  else if (s < 12) { const u = s - 7.4, len = 4.6; cam = mix(c([5.5, 0, 0], 58, 0.25, 0.45), c([1.5, 0, 0], 34, 0.4, 0.5), ease(u / len)); world = <TideModel moon={1 - ramp(u, 0.4, len * 0.6)} t={u} />; }
  else if (s < 17) { const u = s - 12, len = 5; cam = mix(c([1.5, 0.5, 0], 38, 0.3, 0.2), c([1.5, 0.5, 0], 32, 0.6, 0.24), ease(u / len)); world = <SpinTop t={u} moon={1} wobble={0} />; }
  else { const u = s - 17, len = 8.2; cam = mix(c([1.5, 0.5, 0], 32, 0.6, 0.24), c([0, 0.5, 0], 36, 0.9, 0.2), ease(u / len)); world = <SpinTop t={u} moon={1 - ramp(u, 0.3, 1.2)} wobble={ramp(u, 1.0, len * 0.7)} />; }
  return (
    <AbsoluteFill style={{ background: "#05081A" }}>
      <IsoStage bg="#05081A" night={0} sky={SPACE} span={60}>
        <IsoCam {...cam} />
        <StarDome amount={1} t={s} />
        {world}
      </IsoStage>
    </AbsoluteFill>
  );
};
