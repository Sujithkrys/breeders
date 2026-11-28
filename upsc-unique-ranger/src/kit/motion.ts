// Shared motion helpers for films (same maths as article-1/Film.tsx).
import { Cam } from "./MapShot";
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const sm = (p: number, a: number, b: number) => { const t = clamp01((p - a) / (b - a)); return t * t * (3 - 2 * t); };
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
export const easeIn = (t: number) => Math.pow(clamp01(t), 2.2);
export const drop = (t: number) => { const x = clamp01(t); if (x < 0.75) return 1 - easeIn(x / 0.75); return 0.06 * Math.sin(((x - 0.75) / 0.25) * Math.PI); };
export type V3 = [number, number, number];
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
/** Camera move around a framing (the framing sits at mid-shot). push: fraction towards the subject; orbit: radians; rise: units. */
export const move = (cam: Cam, p: number, o: { push?: number; orbit?: number; rise?: number } = {}): Cam => {
  const e = sm(p, 0, 1) - 0.5;
  const v: V3 = [cam.pos[0] - cam.look[0], cam.pos[1] - cam.look[1], cam.pos[2] - cam.look[2]];
  const k = 1 - (o.push ?? 0) * e, a = (o.orbit ?? 0) * e, c = Math.cos(a), s = Math.sin(a);
  return { ...cam, pos: [cam.look[0] + (v[0] * c + v[2] * s) * k, cam.look[1] + v[1] * k + (o.rise ?? 0) * e, cam.look[2] + (-v[0] * s + v[2] * c) * k] };
};
export const COS22 = Math.cos((22 * Math.PI) / 180);
/** World x, z of a lon/lat on the map. */
export const W = (lon: number, lat: number): [number, number] => [(lon - 62) * COS22 - (38 * COS22) / 2, -(lat - 2) + 19];
export const camAt = (lon: number, lat: number, off: V3, fov = 30, lookY = 0): Cam => {
  const [x, z] = W(lon, lat);
  return { pos: [x + off[0], off[1], z + off[2]], look: [x, lookY, z], fov };
};
