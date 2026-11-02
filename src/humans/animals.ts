// The animals of the empty city, sculpted rather than assembled: each body is one continuous lofted surface along a
// spine (rump → waist → chest → neck → skull → muzzle), legs and tails are tapered lofts, toon-shaded on the "soft"
// layer and outlined by the ink pass. The Indian street dog (lean, big ears, a tail curled over its back), rock
// pigeons that peck and take flight, bonnet macaques on the minaret galleries, a leopard with rosettes, kites
// overhead. All face +x at their origin and move as functions of t, so any frame can be drawn.
import { Builder, pick, rng, V3 } from "./build";

const TAU = Math.PI * 2;
type P2 = [number, number];
// a two-bone leg in the side plane: from the hip, swing a, bend k → [knee, foot]
function leg(hip: P2, l1: number, l2: number, a: number, k: number, back = false): [P2, P2] {
  const kx = hip[0] + Math.sin(a) * l1, ky = hip[1] - Math.cos(a) * l1, a2 = a + (back ? -k : k);
  return [[kx, ky], [kx + Math.sin(a2) * l2, ky - Math.cos(a2) * l2]];
}
// rotate 2D points about a pivot (head turns, sitting)
const rot2 = (p: P2, c: P2, a: number): P2 => [c[0] + (p[0] - c[0]) * Math.cos(a) - (p[1] - c[1]) * Math.sin(a), c[1] + (p[0] - c[0]) * Math.sin(a) + (p[1] - c[1]) * Math.cos(a)];
const V = (p: P2, z = 0): V3 => [p[0], p[1], z];

// ---------- the Indian street dog ----------
export type DogPose = "walk" | "trot" | "sit" | "sniff" | "lie";
export function dog(b: Builder, p: V3, ry: number, t: number, seed: number, pose: DogPose = "walk") {
  const r = rng(seed * 13 + 1);
  const coat = pick(["#C9965A", "#B8803E", "#D8B07A", "#4A3C32", "#C9965A", "#A8703A", "#E6D6BC"], r), pale = "#EEDCBC", dark = "#241A14";
  const sp = pose === "trot" ? 9 : pose === "walk" ? 6 : 0, ph = t * sp + r() * TAU, bob = sp ? Math.abs(Math.sin(ph)) * 0.022 : 0;
  const sit = pose === "sit", lie = pose === "lie", sniff = pose === "sniff" ? 1 : 0;
  b.push(p, ry);
  b.push([0, lie ? -0.24 : bob, 0], 0);
  // the spine: rump, hips, waist, chest, withers, neck, skull, brow, muzzle, nose
  let sp2: P2[] = [[-0.44, 0.56], [-0.3, 0.54], [-0.08, 0.51], [0.15, 0.53], [0.3, 0.6], [0.4, 0.74], [0.47, 0.83], [0.55, 0.835], [0.64, 0.785], [0.71, 0.77]];
  const neck: P2 = [0.33, 0.62];
  const headDrop = sniff * 0.95 + (sit ? -0.1 : 0) + Math.sin(t * 1.3 + seed) * 0.05;
  sp2 = sp2.map((q, i) => (i >= 5 ? rot2(q, neck, -headDrop) : q));
  const sitA = sit ? 0.62 : 0, hipC: P2 = [-0.3, 0.3];
  if (sit) sp2 = sp2.map((q) => rot2([q[0] - 0.05, q[1] - 0.22], hipC, sitA));
  const look = Math.sin(t * 0.6 + seed * 1.7) * (sp ? 0.15 : 0.45);
  const pts = sp2.map((q, i) => V(q, i >= 6 ? (q[0] - sp2[5][0]) * Math.sin(look) : 0));
  const rad: [number, number][] = [[0.09, 0.085], [0.15, 0.13], [0.12, 0.1], [0.19, 0.14], [0.15, 0.12], [0.085, 0.08], [0.105, 0.095], [0.095, 0.088], [0.052, 0.048], [0.034, 0.034]];
  b.loft(pts, rad, [coat, coat, coat, coat, coat, coat, coat, coat, pale, dark], { belly: pale, b0: 1.5, b1: 4.5 });
  // ears, eyes on the skull
  const sk = pts[6], br = pts[7];
  for (const s of [-1, 1]) {
    b.cone([sk[0] - 0.01, sk[1] + 0.11, sk[2] + s * 0.06], 0.05, 0.15, coat, 10, [s * 0.3, 0, 0.1 - headDrop * 0.6], "soft");
    b.cone([sk[0] - 0.005, sk[1] + 0.105, sk[2] + s * 0.066], 0.028, 0.1, "#C8907A", 8, [s * 0.3, 0, 0.1 - headDrop * 0.6], "soft");
    b.blob([br[0] + 0.01, br[1] + 0.03, br[2] + s * 0.06], [0.017, 0.019, 0.012], dark);
  }
  // legs: a diagonal gait; sitting folds the hind legs, lying tucks them in
  const L: [number, number, number, number][] = [[0.18, 0.47, 0.075, 0], [0.18, 0.47, -0.075, Math.PI], [-0.27, 0.47, 0.075, Math.PI], [-0.27, 0.47, -0.075, 0]];
  for (const [x, y, z, off] of L) {
    const hind = x < 0, q = ph + off, a = sp ? Math.sin(q) * (pose === "trot" ? 0.55 : 0.38) : 0, k = sp ? Math.max(0, Math.cos(q)) * 0.75 : 0;
    if (lie) { b.loft([V([x, 0.36], z * 1.3), V([x + 0.16, 0.3], z * 1.4), V([x + 0.34, 0.29], z * 1.4)], [[0.06, 0.05], [0.035, 0.032], [0.03, 0.03]], [coat, coat, pale]); continue; }
    if (sit && hind) { b.loft([V([-0.32, 0.18], z * 1.6), V([-0.18, 0.12], z * 1.8), V([-0.02, 0.06], z * 1.8)], [[0.09, 0.07], [0.07, 0.06], [0.04, 0.04]], [coat, coat, coat]); b.blob([0.04, 0.03, z * 1.8], [0.06, 0.03, 0.04], pale); continue; }
    const hip: P2 = sit ? rot2([x - 0.05, y - 0.22], hipC, sitA) : [x, y];
    const [kn, ft] = leg(hip, hind ? 0.22 : 0.21, 0.25, a + (hind ? 0.18 : -0.04), k + (hind ? 0.35 : 0), hind);
    const fy = Math.max(0.04, ft[1]) - (lie ? 0 : bob);
    b.loft([V(hip, z), V(kn, z), V([ft[0], fy], z)], hind ? [[0.085, 0.06], [0.04, 0.035], [0.03, 0.03]] : [[0.065, 0.05], [0.036, 0.033], [0.03, 0.03]], [coat, coat, coat]);
    b.blob([ft[0] + 0.035, fy - 0.01, z], [0.055, 0.03, 0.04], pale);
  }
  // the tail, curled up over the back, wagging
  const wag = Math.sin(t * 7 + seed) * 0.3, tb = sp2[0];
  const tail: V3[] = []; for (let i = 0; i <= 5; i++) { const a = -2.4 + i * 0.75; tail.push([tb[0] + 0.02 + Math.cos(a) * 0.13 * (1 - i * 0.05), tb[1] + 0.14 + Math.sin(a) * 0.15, Math.sin(wag + i * 0.4) * 0.03 * i]); }
  b.loft(tail, [[0.04, 0.04], [0.042, 0.04], [0.038, 0.036], [0.032, 0.03], [0.026, 0.024], [0.02, 0.02]], [coat, coat, coat, coat, pale, pale]);
  b.pop();
  b.pop();
}

// ---------- rock pigeons: pecking, or in flight with beating wings ----------
export function pigeon(b: Builder, p: V3, ry: number, t: number, seed: number, fly = 0) {
  const r = rng(seed * 7 + 3), grey = pick(["#8A92A6", "#7E869A", "#9AA2B4", "#6E7488"], r), light = "#B8BECC", bar = "#2E323C", neck = pick(["#4E8A6E", "#6A5A8A"], r);
  const peck = fly ? 0 : Math.max(0, Math.sin(t * 5 + seed)) ** 6;
  b.push(p, ry, fly ? 1.3 : 1);
  let sp2: P2[] = [[-0.24, 0.13], [-0.12, 0.145], [0, 0.14], [0.08, 0.17], [0.12, 0.22], [0.145, 0.255], [0.17, 0.255], [0.2, 0.245]];
  sp2 = sp2.map((q, i) => (i >= 4 ? rot2(q, [0.1, 0.18], -peck * 1.1) : q));
  b.loft(sp2.map((q) => V(q)), [[0.012, 0.05], [0.06, 0.068], [0.085, 0.075], [0.085, 0.075], [0.046, 0.043], [0.04, 0.037], [0.028, 0.026], [0.007, 0.007]], [bar, grey, grey, light, neck, grey, grey, "#2A2A30"], { belly: light, b0: 1, b1: 3 });
  const hd = sp2[6];
  for (const s of [-1, 1]) b.blob([hd[0] - 0.005, hd[1] + 0.008, s * 0.024], [0.008, 0.008, 0.005], "#E8742A");
  if (!fly) for (const s of [-1, 1]) {
    b.blob([-0.03, 0.165, s * 0.058], [0.12, 0.045, 0.025], light, [0, 0, 0.12]);
    for (const x of [-0.05, -0.09]) b.blob([x, 0.17, s * 0.078], [0.012, 0.04, 0.008], bar, [0, 0, 0.3]);
    b.limb([0.02, 0.08, s * 0.025], [0.03, 0.0, s * 0.03], 0.009, "#C8504A");
  } else {
    const f = Math.sin(t * 22 + seed) * 0.9;
    for (const s of [-1, 1]) { b.push([0, 0.17, s * 0.04], 0); b.blob([0, 0, s * 0.16], [0.09, 0.012, 0.17], light, [s * f, 0, 0]); b.blob([-0.04, 0, s * 0.28], [0.06, 0.01, 0.07], grey, [s * f * 1.2, 0, 0]); b.pop(); }
  }
  b.pop();
}

// ---------- bonnet macaques: sitting, looking about, scratching, tails hanging ----------
export function macaque(b: Builder, p: V3, ry: number, t: number, seed: number) {
  const r = rng(seed * 11 + 5), fur = pick(["#9A7A56", "#8A6C4C", "#A88A64"], r), face = "#E8A890", belly = "#D2B894", cap = "#6E5236";
  const look = Math.sin(t * 0.9 + seed * 2) * 0.6, scratch = r() < 0.35, lean = Math.sin(t * 0.5 + seed) * 0.05;
  b.push(p, ry);
  b.push([0, 0, 0], lean);
  b.loft([[-0.02, 0.07, 0], [0.0, 0.22, 0], [0.03, 0.4, 0], [0.04, 0.5, 0], [0.05, 0.57, 0]], [[0.12, 0.13], [0.15, 0.15], [0.13, 0.145], [0.1, 0.13], [0.065, 0.06]], [fur, fur, fur, fur, fur], { belly, b0: 0.5, b1: 2.5 });
  // head turns as a unit: skull, cap of hair, the pink face, eyes, ears
  b.push([0.06, 0.68, 0], look);
  b.loft([[0, -0.09, 0], [0, 0.0, 0], [0, 0.09, 0], [0, 0.12, 0]], [[0.085, 0.09], [0.11, 0.105], [0.09, 0.09], [0.04, 0.04]], [fur, fur, cap, cap]);
  b.blob([0.065, -0.01, 0], [0.06, 0.075, 0.075], face);
  b.blob([0.115, -0.045, 0], [0.04, 0.032, 0.045], face);
  for (const s of [-1, 1]) { b.blob([0.115, 0.012, s * 0.03], [0.013, 0.015, 0.012], "#1A1210"); b.blob([0.0, 0.01, s * 0.1], [0.025, 0.04, 0.018], face); }
  b.pop();
  // arms and folded legs
  for (const s of [-1, 1]) {
    const up = scratch && s > 0 ? Math.abs(Math.sin(t * 6)) * 0.25 : 0;
    b.loft([[0.04, 0.47, s * 0.13], [0.14, 0.26 + up, s * 0.14], [0.2, 0.1 + up * 1.4, s * 0.1]], [[0.05, 0.045], [0.04, 0.038], [0.032, 0.03]], [fur, fur, fur]);
    b.blob([0.21, 0.07 + up * 1.4, s * 0.1], [0.04, 0.025, 0.035], "#5A4434");
    b.loft([[-0.02, 0.12, s * 0.1], [0.14, 0.14, s * 0.15], [0.22, 0.04, s * 0.12]], [[0.08, 0.07], [0.055, 0.05], [0.035, 0.035]], [fur, fur, fur]);
  }
  b.pop();
  // the tail hangs over the edge and sways
  const tl: V3[] = []; for (let i = 0; i <= 6; i++) tl.push([-0.12 - i * 0.03, 0.12 - i * 0.11, Math.sin(t * 1.3 + seed + i * 0.5) * 0.03 * i]);
  b.loft(tl, [[0.032, 0.032], [0.03, 0.03], [0.028, 0.028], [0.026, 0.026], [0.024, 0.024], [0.022, 0.022], [0.018, 0.018]], [fur, fur, fur, fur, fur, fur, fur]);
  b.pop();
}

// ---------- the leopard: long, low, powerful; rosettes on a golden coat; a long tail ----------
export function leopard(b: Builder, p: V3, ry: number, t: number, night = 0) {
  const r = rng(919), coat = night ? "#5A4628" : "#D9A048", pale = night ? "#6A5A44" : "#F4E0B8", spot = night ? "#1A120A" : "#2A1A0E";
  const ph = t * 4.2, bob = Math.abs(Math.sin(ph)) * 0.02, look = Math.sin(t * 0.8) * 0.12;
  b.push(p, ry);
  b.push([0, bob, 0], 0);
  const pts: V3[] = [[-0.78, 0.66, 0], [-0.58, 0.68, 0], [-0.18, 0.62, 0], [0.26, 0.64, 0], [0.48, 0.71, 0], [0.62, 0.78, 0], [0.76, 0.85, 0.02 * look], [0.88, 0.85, 0.06 * look], [0.98, 0.79, 0.09 * look], [1.03, 0.775, 0.1 * look]];
  const rad: [number, number][] = [[0.13, 0.12], [0.23, 0.19], [0.19, 0.16], [0.26, 0.19], [0.22, 0.17], [0.16, 0.15], [0.175, 0.165], [0.155, 0.15], [0.09, 0.095], [0.045, 0.05]];
  b.loft(pts, rad, [coat, coat, coat, coat, coat, coat, coat, coat, pale, "#3A2420"], { belly: pale, b0: 1.2, b1: 4.6, seg: 18, n: 40 });
  // rosettes: rings of three to five dark marks around an open centre, over the back and flanks; solid spots on the head
  for (let gi = 0; gi < 12; gi++) for (let gj = 0; gj < 8; gj++) {
    const f = 0.7 + (gi + r() * 0.7) * 0.34, th = (gj < 4 ? -1 : 1) * (0.25 + ((gj % 4) + r() * 0.6) * 0.38);
    const [, n] = Builder.loftAt(pts, rad, f, th), k = 3 + Math.floor(r() * 3);
    for (let j = 0; j < k; j++) {
      const a = (j / k) * TAU + r(), [q] = Builder.loftAt(pts, rad, f + Math.cos(a) * 0.075, th + Math.sin(a) * 0.17);
      b.mark([q[0] + n[0] * 0.004, q[1] + n[1] * 0.004, q[2] + n[2] * 0.004], n, 0.013, 0.019, spot);
    }
  }
  for (let i = 0; i < 18; i++) { const [q, n] = Builder.loftAt(pts, rad, 5.6 + r() * 2.2, (r() - 0.5) * 2.4); b.mark(q, n, 0.011, 0.011, spot); }
  // ears, eyes
  const sk = pts[6];
  for (const s of [-1, 1]) {
    b.blob([sk[0] - 0.02, sk[1] + 0.13, sk[2] + s * 0.09], [0.045, 0.05, 0.025], coat);
    b.blob([sk[0] - 0.015, sk[1] + 0.13, sk[2] + s * 0.094], [0.025, 0.03, 0.01], spot);
    b.blob([pts[7][0] + 0.02, pts[7][1] + 0.035, pts[7][2] + s * 0.075], [0.022, 0.016, 0.016], night ? "#D8FF6A" : "#C8B030", [0, 0, 0], night ? "glow" : "soft");
  }
  // legs: thick, a stalking walk
  const L: [number, number, number][] = [[0.36, 0.13, 0], [0.36, -0.13, Math.PI], [-0.56, 0.13, Math.PI], [-0.56, -0.13, 0]];
  for (const [x, z, off] of L) {
    const q = ph + off, a = Math.sin(q) * 0.38, k = Math.max(0, Math.cos(q)) * 0.8, hind = x < 0;
    const hip: P2 = [x, 0.6], [kn, ft] = leg(hip, 0.3, 0.32, a + (hind ? 0.15 : 0), k + (hind ? 0.3 : 0), hind), fy = Math.max(0.06, ft[1]) - bob;
    b.loft([V(hip, z), V(kn, z), V([ft[0], fy], z)], hind ? [[0.15, 0.1], [0.07, 0.065], [0.06, 0.06]] : [[0.11, 0.085], [0.065, 0.06], [0.058, 0.058]], [coat, coat, coat]);
    b.blob([ft[0] + 0.05, fy - 0.01, z], [0.085, 0.045, 0.07], pale);
    for (let j = 0; j < 4; j++) b.mark([kn[0] + (ft[0] - kn[0]) * (0.2 + j * 0.2), kn[1] + (fy - kn[1]) * (0.2 + j * 0.2), z + (z > 0 ? 0.062 : -0.062)], [0, 0, z > 0 ? 1 : -1], 0.012, 0.012, spot);
  }
  // the tail: long, low, the tip curling up, dark rings at the end
  const tl: V3[] = []; for (let i = 0; i <= 9; i++) { const u = i / 9; tl.push([-0.8 - u * 0.95, 0.66 - Math.sin(u * 2.4) * 0.42 + u * u * 0.4, Math.sin(t * 1.5 + u * 2) * 0.12 * u]); }
  b.loft(tl, Array.from({ length: 10 }, (_, i) => [0.06 - i * 0.0035, 0.06 - i * 0.0035] as [number, number]), [coat, coat, coat, coat, coat, coat, spot, coat, spot, spot]);
  b.pop();
  b.pop();
}

// ---------- kites and crows wheeling high over the square: dark gliders with slow wing beats ----------
export function bird(b: Builder, p: V3, ry: number, t: number, seed: number, s = 1) {
  const f = Math.sin(t * 5 + seed) * 0.35, c = "#2A2622";
  b.push(p, ry, s);
  b.loft([[-0.4, 0, 0], [-0.1, 0, 0], [0.2, 0.02, 0], [0.38, 0.04, 0]], [[0.02, 0.1], [0.07, 0.08], [0.07, 0.07], [0.03, 0.03]], [c, c, c, "#C8A040"]);
  for (const k of [-1, 1]) b.blob([-0.02, 0, k * 0.45], [0.16, 0.02, 0.45], c, [k * f, 0, 0]);
  b.pop();
}
