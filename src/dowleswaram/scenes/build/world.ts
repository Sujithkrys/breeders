// The build-progression world: ONE place in the Godavari bed and ONE stretch of the anicut, built stage by stage.
// Axes as scenes/section/anicut.tsx: x along the anicut (+x toward the far bank), z downstream (the front wall's
// upstream face at z = 0), y up from the deep bed. The near end of the work is x = 0; in the stages with an open
// foundation pit the ground in front of it (x < 0) is dug out, so the riverbed is cut clean at x = 0 like an
// excavation face, showing the wells and sand underground.
// Stage 0..8 (fractional allowed): 0 survey line, 1 bund + wells marked, 2 wells sinking, 3 front wall, 4 curtain wall +
// sand fill, 5-6 rubble body / slope / cut-stone cover, 7 talus + the last gap, 8 complete with the river held.
// The section is the 1852 one (anicut.tsx); fronts, crews, levels and the layout of the place are illustrative.
import { CREST_Y, FRONT, SKIN, COVER, TOE_Y, WELLS, WELL_DEPTH, Z_CREST, Z_TOE, slopeY } from "../section/anicut";
import type { P2 } from "../section/parts";

export const S = 1.95;                 // well spacing along a row (6 ft wells, nearly touching)
export const NW = 32;                  // wells per row: i = W0 .. NW-1, x = i * S (from the island's foot to 60.45)
export const W0 = -10;                 // first well index (x = -19.5, at the island's foot)
export const XS = -21;                 // where the anicut leaves the island
export const LN = 62;                  // the detailed stretch (near end x = 0 to the bund)
export const CH0 = 69, CH1 = 93;       // the low-water channel: the last gap
export const FAR1 = 138;               // the far end of this stretch (into the lanka)
export const PIT = { x0: -13, z0: -4.5, z1: 40, F: -2.4 };
export const R0 = WELLS.r, RI = WELLS.r - 0.3;
export const ROWS = [WELLS.front, WELLS.rear];
export const WATER = 0.35;             // the river's level outside the dam (dry season)
export const BUND_X = 64.2;
export const DRAIN_Z = 47;            // the drainage channel below the site
// the dewatering canal (stage 1): from the middle of the site, trending downstream, to the sump by the side dam
export const CANAL: [number, number][] = [[6, 3.5], [22, 5.5], [38, 7.5], [52, 9.5]];
export const SUMP: [number, number] = [55.5, 10];
export function canalD(x: number, z: number) {
  let best = 1e9;
  for (let i = 0; i < CANAL.length - 1; i++) { const [ax, az] = CANAL[i], [bx, bz] = CANAL[i + 1], dx = bx - ax, dz = bz - az, k = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); best = Math.min(best, Math.hypot(x - ax - dx * k, z - az - dz * k)); }
  return best;
}

const cl = (v: number) => Math.max(0, Math.min(1, v));
export const ss = (a: number, b: number, x: number) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const ramp = (s: number, a: number, b: number) => cl((s - a) / (b - a));

// how far each element has got along the line at stage s (metres from the near end)
export function fronts(s: number) {
  const L = LN;
  return {
    marks: s >= 0.85 ? L : -5,
    wellsF: L * ramp(s, 1.6, 3.0), wellsR: L * ramp(s, 1.75, 3.05), sinkZ: s >= 1.5 ? 14 : 0,
    front: L * ramp(s, 2.4, 3.9),
    curtain: L * ramp(s, 3.3, 4.8),
    fill: L * ramp(s, 3.55, 5.0),
    crest: L * ramp(s, 4.4, 6.3),
    slope: L * ramp(s, 4.6, 6.6),
    cover: L * ramp(s, 4.9, 6.9),
    talus: L * ramp(s, 6.2, 7.6),
  };
}
export type Fronts = ReturnType<typeof fronts>;

// ---------- ground ----------
export const islandX = (z: number) => -24 + 1.8 * Math.sin(z * 0.045 + 0.7) + 0.6 * Math.sin(z * 0.17);
export const chX = (z: number) => 2.5 * Math.sin(z * 0.021 + 0.4);
// the river around the work (dry season): the work stands on a sand bar in the middle of the Godavari arm. From stage 1
// a temporary sand dam rings it on the upstream side (z = ZU), along the open channel (x = XB) and below (z = ZD); the
// river is held back outside it and flows past in the channel. Beyond: a sand bar, a lanka with palmyras, another arm,
// and the far bank hundreds of metres away. The work's own island (a high lanka) is at x < islandX.
export const ZU = -11.5, ZD = 56, XB = 64.5;
export const W = 0.35;                 // the river's level in the dry season (held outside the dam)
export const FARB = 640;               // the far bank of the river
export const workD = (x: number, z: number) => Math.max(x - XB - 0.5 * chX(z), ZU - z, z - ZD);   // < 0 inside the dam
const lankaQ = (x: number, z: number) => Math.pow((x - 190) / 62, 2) + Math.pow((z - 30) / 140, 2);
const barQ = (x: number, z: number) => Math.pow((x - 118) / 24, 2) + Math.pow((z - 30) / 85, 2);
export const onLanka = (x: number, z: number) => lankaQ(x, z) < 0.75;
export function bedH(x: number, z: number, s: number) {
  const n = 0.05 * Math.sin(x * 0.31 + z * 0.43) + 0.03 * Math.sin(x * 1.3 + z * 0.7) + 0.02 * Math.sin(x * 2.9 - z * 2.1) + 0.12 * Math.sin(x * 0.045 + z * 0.03) * Math.cos(z * 0.021 - x * 0.012);
  const line = Math.exp(-Math.pow((z - 7) / 26, 2)) * (1 - ss(LN, LN + 6, x)) * ss(-30, -10, x);
  const d = workD(x, z), bed = -1.2 + 0.25 * Math.sin(x * 0.02 + z * 0.013) + n;
  let h: number;
  if (s < 0.8) h = (0.62 + n * (1 - 0.75 * line)) * (1 - ss(-4, 3, d)) + bed * ss(-4, 3, d);                 // a natural dry bar
  else {
    const inner = 0.05 + n * (1 - 0.75 * line) - 0.08 * line;
    h = d < 0 ? inner : bed + (inner - bed) * (1 - ss(0, 4.5, d));
    if (s < 7.95) h = Math.max(h, 1.45 - Math.max(0, Math.abs(d) - 1.0) / 1.35 + 0.03 * Math.sin(z * 2.1 + x * 1.7));   // the dam
  }
  const xc = x - chX(z), c = ss(CH0 - 3, CH0 + 5, xc) * (1 - ss(CH1 - 5, CH1 + 3, xc));
  h = Math.min(h, h * (1 - c) - 3.0 * c);                                                            // the open channel
  // stage 1: the drained enclosure - a dewatering canal across the wet sand to a sump by the side dam
  if (s >= 0.8 && s < 1.5) { const dc = canalD(x, z); h = Math.min(h, h - 0.5 * (1 - ss(0.4, 1.3, dc)) - 0.35 * (1 - ss(1.0, 3.2, Math.hypot(x - SUMP[0], z - SUMP[1])))); }
  // the drainage channel dug below the site, inside the dam
  if (s >= 0.8 && s < 7.95) { const dz = Math.abs(z - DRAIN_Z - 0.6 * Math.sin(x * 0.05)); h = Math.min(h, h - 0.75 * (1 - ss(0.5, 1.5, dz)) * ss(-28, -22, x) * (1 - ss(-3, -1, d))); }
  h = Math.max(h, 0.5 * ss(1.1, 0.8, barQ(x, z)) + 0.05 * n, 4.8 * ss(1.1, 0.8, lankaQ(x, z)) + 0.2 * n);   // the bar and the lanka beyond
  h += 7.0 * ss(FARB - 20, FARB + 10, x);                                                            // the far bank
  h = Math.max(h, 5.0 * ss(islandX(z) + 3, islandX(z) - 4, x) + h * (1 - ss(islandX(z) + 3, islandX(z) - 4, x)));   // the work's own island
  return h;
}
// the open foundation pit in front of the near end (x < 0), floor PIT.F, sides at about 1 : 1.1
export function pitH(x: number, z: number, s: number) {
  const b = bedH(x, z, s);
  if (s < 99) return b;   // no open pit any more (QA audit: the cut face read as a stray slab)
  const dx = Math.max(PIT.x0 - x, 0), dz = Math.max(PIT.z0 - z, z - PIT.z1, 0), dd = Math.hypot(dx, dz);
  const floor = PIT.F + 0.04 * Math.sin(x * 1.7 + z * 0.9) + 0.03 * Math.sin(z * 2.3 - x);
  return Math.min(b, floor + dd * 1.1);
}
export const groundH = (x: number, z: number, s: number) => (x < 0 ? pitH(x, z, s) : bedH(x, z, s));

// ---------- the section's pieces, (z, y) ----------
const curve = (z0: number, z1: number, n: number, f: (z: number) => number, dy = 0): P2[] => Array.from({ length: n + 1 }, (_, i) => { const z = z0 + ((z1 - z0) * i) / n; return [z, f(z) + dy]; });
export const ZT0 = Z_TOE - 4 * 0.3048;     // the curtain (toe) wall's upstream face
export const SEC = {
  front: [[-FRONT.foot, 0], [FRONT.base + FRONT.foot, 0], [FRONT.base + FRONT.foot, FRONT.foot], [FRONT.base, FRONT.foot], [FRONT.top, CREST_Y - SKIN], [0, CREST_Y - SKIN], [0, FRONT.foot], [-FRONT.foot, FRONT.foot]] as P2[],
  curtain: [[ZT0, 0], [Z_TOE, 0], [Z_TOE, TOE_Y - COVER], ...curve(Z_TOE, ZT0, 4, slopeY, -COVER).slice(1)] as P2[],
  crest: [[0, CREST_Y - SKIN], [Z_CREST, CREST_Y - SKIN], [Z_CREST, CREST_Y - COVER], [0, CREST_Y - COVER]] as P2[],
  slope: [...curve(Z_CREST, ZT0, 18, slopeY, -SKIN), ...curve(ZT0, Z_CREST, 18, slopeY, -COVER)] as P2[],
  // river sand locked between the walls (above the bed, under the skin) and below the bed between the well rows
  fill: [[FRONT.base + FRONT.foot, -WELL_DEPTH], [WELLS.rear - WELLS.r, -WELL_DEPTH], [WELLS.rear - WELLS.r, 0], [ZT0, 0], ...curve(ZT0, Z_CREST, 18, slopeY, -SKIN).slice(0, -1), [Z_CREST, CREST_Y - SKIN], [FRONT.top, CREST_Y - SKIN], [FRONT.base, FRONT.foot], [FRONT.base + FRONT.foot, FRONT.foot]] as P2[],
  cover: [[0, CREST_Y - COVER], [0, CREST_Y], [Z_CREST, CREST_Y], ...curve(Z_CREST, Z_TOE, 20, slopeY).slice(1), [Z_TOE, TOE_Y - COVER], ...curve(Z_TOE, Z_CREST, 20, slopeY, -COVER).slice(1)] as P2[],
};

// clip a polygon to y <= yc (Sutherland-Hodgman against one half-plane)
export function clipY(pts: P2[], yc: number): P2[] {
  const out: P2[] = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length], ina = a[1] <= yc, inb = b[1] <= yc;
    if (ina) out.push(a);
    if (ina !== inb) { const k = (yc - a[1]) / (b[1] - a[1]); out.push([a[0] + (b[0] - a[0]) * k, yc]); }
  }
  return out;
}
// clip a polygon to z <= zc
export function clipZ(pts: P2[], zc: number): P2[] {
  const sw = pts.map(([z, y]) => [y, z] as P2);
  return clipY(sw, zc).map(([y, z]) => [z, y] as P2);
}
export const yRange = (pts: P2[]) => { const ys = pts.map((p) => p[1]); return [Math.min(...ys), Math.max(...ys)] as [number, number]; };
