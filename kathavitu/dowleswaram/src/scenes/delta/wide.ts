// Data and builders for the 2026 aerial of the Sir Arthur Cotton Barrage. Metres, true scale. The barrage lies along x at
// z = 0; east (the Dowleswaram end) is x = 0 and the arms run west toward -x; the river flows toward +z (downstream).
// 175 vents in four arms (70 + 43 + 23 + 39). Pier, gate and hoist proportions follow hero/Today.tsx. Island outlines,
// canal lines, villages and the gaps between the arms are illustrative (compressed), not surveyed.
import * as THREE from "three";
import { rnd } from "../../../../steel/src/kit";
import { canvasTex } from "./common";

export const STEP = 20.5, PW = 4.2, PL = 26, PH = 12, POOL = 8.2, TAIL = 1.1, LAND = 12.4, HOIST = 17.5;
export const ARMS: { x0: number; n: number }[] = [{ x0: 0, n: 70 }, { x0: -1898, n: 43 }, { x0: -3250, n: 23 }, { x0: -4150, n: 39 }];
export const armEnd = (a: { x0: number; n: number }) => a.x0 - a.n * STEP;
export type XZ = [number, number];

export const LANDS: XZ[][] = [
  // east bank
  [[2, 0], [40, -800], [60, -7000], [4000, -7000], [4000, 12000], [900, 12000], [500, 5000], [250, 2500], [120, 1200], [40, 300]],
  // Pichika lanka
  [[-1660, -1500], [-1470, -500], [-1433, 0], [-1450, 600], [-1560, 1500], [-1680, 2100], [-1800, 1500], [-1890, 600], [-1900, 0], [-1870, -500]],
  // Bobbarlanka, the head of the central delta
  [[-3010, -1300], [-2800, -400], [-2777, 0], [-2700, 800], [-2400, 2000], [-1700, 4000], [-600, 8000], [200, 12000], [-6600, 12000], [-5300, 8000], [-4250, 4000], [-3620, 2000], [-3330, 800], [-3252, 0], [-3230, -400]],
  // Maddur lanka
  [[-3940, -1200], [-3750, -400], [-3719, 0], [-3740, 600], [-3900, 1500], [-4050, 1900], [-4110, 1300], [-4150, 500], [-4152, 0], [-4120, -400]],
  // west bank
  [[-4948, 0], [-4960, -800], [-5050, -3000], [-5200, -7000], [-20000, -7000], [-20000, 12000], [-7700, 12000], [-6500, 8000], [-5650, 4000], [-5170, 2000], [-4995, 800]],
];
// canals: [width, ...points]; the west main canal leaves above the Vijeswaram end, the central one from Bobbarlanka
export const CANALS: { w: number; p: XZ[] }[] = [
  { w: 52, p: [[-4975, -230], [-5200, -210], [-5520, 120], [-6000, 480], [-7000, 900], [-8500, 1500], [-11000, 2300], [-15000, 3500], [-19500, 4600]] },
  { w: 30, p: [[-6000, 480], [-6300, 1300], [-6750, 2600], [-7500, 5000], [-8600, 8500]] },
  { w: 30, p: [[-7000, 900], [-7700, 560], [-8900, 420], [-11000, 620], [-15000, 1100], [-19500, 1300]] },
  { w: 28, p: [[-8500, 1500], [-9100, 2700], [-10100, 4300], [-12200, 6600], [-15500, 9000]] },
  { w: 26, p: [[-11000, 2300], [-12300, 1750], [-14600, 1900], [-19000, 2600]] },
  { w: 46, p: [[-3010, -330], [-3010, 420], [-3040, 1500], [-3150, 3000], [-3320, 6000], [-3500, 11000]] },
  { w: 28, p: [[-3040, 1500], [-3420, 2300], [-3900, 3500], [-4600, 6200]] },
  { w: 28, p: [[-3040, 1500], [-2720, 2400], [-2100, 4000], [-1300, 7000]] },
  { w: 46, p: [[30, -260], [260, -200], [520, 200], [800, 1200], [1300, 3000], [1700, 6000]] },
];
export const VILLAGES: [number, number, number][] = [[-5330, 120, 230], [-3010, 700, 170], [-6150, 820, 200], [-7250, 1250, 220], [-8700, 1150, 190], [-9500, 2500, 210], [-11400, 1950, 240], [-6850, 2950, 180], [-13600, 3400, 260], [-8100, 4600, 220], [-10600, 5300, 240], [-12600, 900, 220], [-16500, 2500, 300], [-3700, 3200, 180], [-9900, 300, 200]];
export const BARS: number[][] = [[-1640, 2700, 150, 640], [-2260, 820, 85, 360], [-2050, 2500, 150, 700], [-2500, 1500, 70, 300], [-3560, 900, 60, 280], [-3950, 2700, 120, 620], [-4620, 1500, 130, 520], [-4500, 3900, 180, 800], [-4800, 2700, 70, 300], [-700, 1600, 180, 700]];

export function curve(p: XZ[], step = 40): XZ[] {
  const c = new THREE.CatmullRomCurve3(p.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, "centripetal");
  return c.getSpacedPoints(Math.max(4, Math.round(c.getLength() / step))).map((v) => [v.x, v.z]);
}
// flat ribbon of width w along a polyline, at height y
export function ribbon(pts: XZ[], w: number, y: number) {
  const pos: number[] = [], idx: number[] = [];
  pts.forEach(([x, z], i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l;
    pos.push(x + nx * w / 2, y, z + nz * w / 2, x - nx * w / 2, y, z - nz * w / 2);
    if (i) { const k = i * 2; idx.push(k - 2, k, k - 1, k - 1, k, k + 1); }
  });
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const nn = new Float32Array(pos.length); for (let i = 1; i < nn.length; i += 3) nn[i] = 1; g.setAttribute("normal", new THREE.BufferAttribute(nn, 3));
  return g;
}
export function inPoly(x: number, z: number, p: XZ[]) {
  let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < ((p[j][0] - p[i][0]) * (z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c;
}
export const onLand = (x: number, z: number) => LANDS.some((p) => inPoly(x, z, p));

// paddy patchwork seen from the air: small fields in many greens, a few ripe, fallow or flooded, bund lines between
let patch: THREE.Texture | null = null;
export function patchTex() {
  return (patch ??= canvasTex(1024, 1024, (g) => {
    const R = rnd(9);
    const cell = (x: number, y: number, w: number, h: number, d: number) => {
      if (d > 6 || (d > 3 && (w < 46 || h < 46) && R() < 0.75) || w < 30 || h < 30) {
        const k = R(), hue = k < 0.07 ? 58 + R() * 10 : k < 0.11 ? 34 : k < 0.15 ? 160 : 84 + R() * 30, sat = k < 0.07 ? 40 : k < 0.11 ? 24 : k < 0.15 ? 14 : 36 + R() * 16, lum = k < 0.07 ? 40 : k < 0.15 ? 36 : 24 + R() * 12;
        g.fillStyle = `hsl(${hue},${sat}%,${lum}%)`; g.fillRect(x, y, w, h);
        g.strokeStyle = "rgba(34,52,22,0.6)"; g.lineWidth = 1.5; g.strokeRect(x, y, w, h);
        g.strokeStyle = "rgba(255,255,220,0.06)"; g.lineWidth = 1; for (let i = 4; i < (w > h ? h : w); i += 5) { g.beginPath(); if (w > h) { g.moveTo(x, y + i); g.lineTo(x + w, y + i); } else { g.moveTo(x + i, y); g.lineTo(x + i, y + h); } g.stroke(); }
        return;
      }
      const s = 0.35 + R() * 0.3;
      if (w > h) { cell(x, y, w * s, h, d + 1); cell(x + w * s, y, w * (1 - s), h, d + 1); } else { cell(x, y, w, h * s, d + 1); cell(x, y + h * s, w, h * (1 - s), d + 1); }
    };
    cell(0, 0, 1024, 1024, 0);
  }));
}
