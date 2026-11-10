// The one piece of delta farmland used by both field shots: the ground as a height function, dry (1830s) or wet (1890s).
// Metres. The camera looks toward -z. A field channel runs straight away from the camera at x = CX, from its head at
// z = Z0 back to a larger channel that crosses at z = ZC. Low mud bunds divide the fields. Layout is illustrative.
import { ss } from "./common";

export const CX = 0.6, Z0 = -10.5, ZC = -69;
export const PADDY_W = 0.05, CHAN_W = 0.36, CANAL_W = 0.42;   // water levels in the wet version: canal > channel > fields
export const HUT: [number, number] = [7.6, -41];
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const bund = (d: number) => 1 - ss(0.3, 0.9, Math.abs(d));
export const chanD = (x: number, z: number) => Math.hypot(x - CX, Math.max(0, z - Z0));

export function bundK(x: number, z: number) {
  return Math.max(bund(z + 8.2), bund(z + 34), bund(x + 13), bund(x - 15.5), bund(x + 39), bund(x - 41), z < -80 ? bund(z + 106) : 0);
}
export function fieldH(x: number, z: number, wet: boolean) {
  let h = wet ? 0.012 * Math.sin(x * 1.7 + z * 0.9) : 0.04 * Math.sin(x * 0.7 + 1) * Math.cos(z * 0.9) + 0.02 * Math.sin(x * 2.3 + z * 1.7);
  const er = 0.75 + 0.25 * Math.sin(x * 0.5 + z * 0.43) * Math.sin(z * 0.21 + 1.7);   // dry bunds are worn down unevenly
  h += (wet ? 0.36 : 0.27 * er) * bundK(x, z);
  if (z > -66) {
    const d = chanD(x, z);
    h = lerp(h, wet ? 0.64 : 0.44 * er, ss(0.9, 1.5, d) * (1 - ss(2.0, 2.9, d)));
    h = lerp(h, wet ? -0.5 : -0.62 + 0.05 * Math.sin(z * 0.8) * Math.sin(x * 2.1), 1 - ss(0.6, 1.5, d));
  }
  if (wet) h = lerp(h, 0, (1 - ss(1.3, 1.9, Math.abs(x - CX))) * ss(Z0 + 1.5, Z0 + 1.8, z));   // the outlet's apron cuts the end bank
  const dc = Math.abs(z - ZC);
  h = lerp(h, wet ? 0.66 : 0.4 * er, ss(5.6, 7, dc) * (1 - ss(8.4, 10, dc)) * (z > ZC ? ss(1.0, 2.2, Math.abs(x - CX)) : 1));
  h = lerp(h, wet ? -1.0 : -0.6 + 0.06 * Math.sin(x * 0.3 + z), 1 - ss(4.2, 6.6, dc));
  h += 0.5 * (1 - ss(2.6, 5.2, Math.hypot(x - HUT[0], z - HUT[1])));
  return h;
}
export const hDry = (x: number, z: number) => fieldH(x, z, false);
export const hWet = (x: number, z: number) => fieldH(x, z, true);
export const isField = (x: number, z: number) => { const h = fieldH(x, z, true); return h < 0.035 && h > -0.05; };

// vertex colours (multiplied into the cracked-clay photo texture)
export function colDry(x: number, z: number, y: number) {
  const v = 0.92 + 0.08 * Math.sin(x * 0.9 + z * 0.6) * Math.sin(z * 0.37), up = ss(0.1, 0.3, y), low = 1 - ss(-0.3, -0.05, y);
  return [v * (1 - 0.14 * up - 0.24 * low), v * (0.97 - 0.18 * up - 0.25 * low), v * (0.93 - 0.26 * up - 0.24 * low)];
}
export function colWet(x: number, z: number, y: number) {
  const up = ss(0.08, 0.3, y), far = ss(60, 110, 8 - z), v = 0.92 + 0.08 * Math.sin(x * 1.3 + z * 0.8);
  const mud = [0.5, 0.41, 0.31], bank = [0.6 - 0.16 * v, 0.62, 0.3], green = [0.36, 0.66, 0.2];
  const c = mud.map((m, i) => lerp(lerp(m, bank[i], up), green[i], far * (1 - up * 0.5)));
  return c.map((k) => k * v);
}
