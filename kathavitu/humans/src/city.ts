// The old city round Charminar, in metres (north = −z, west = −x). Laad Bazaar runs west from Charminar as a narrow
// stone lane lined with shop-houses: lit bangle shops with counters and racks, striped awnings, signboards, window
// shades, balconies, AC units, rooftop water tanks and stair rooms; wires and festoon lights across the lane; carts,
// autos, bikes and a crowd. Beyond it the city runs to the horizon in rows of houses, with Mecca Masjid to the south.
// Everything is a function of Y, the years since people vanished: lights go out, grass comes up through the cracks,
// awnings tear, shutters rust, vines climb, buildings fall (each by its own seeded fate, so every stage agrees), trees
// grow through the rubble, and by 1,000 years a forest stands round the one thing still standing.
import { archTube, archWall, Builder, clamp01, lathe, mix, pick, rng, sm, V3 } from "./build";
import { charminar, wear } from "./charminar";
import { dog as dogA, DogPose, leopard as leopardA, macaque, pigeon as pigeonA } from "./animals";

export const LANE_HW = 4.5, FRONT = 5.6;
const WALLS = ["#F4EBD6", "#FFFFFF", "#F2D38A", "#BFE3D2", "#F2B8A8", "#A9CBEA", "#F7E08A", "#F2C29A", "#E9E4F2", "#9FD3C2", "#F6D2B0", "#E7A9A0", "#D8C2EA", "#F0E2C0", "#C8DFA8"];
const SIGNS = ["#E5432B", "#2F6FD6", "#2FA39A", "#E6A532", "#C2185B", "#3F9A4A", "#7B3FB0", "#F26B1D"];
const AWN = ["#D23C2A", "#2F6FD6", "#2E9A62", "#E5A02A", "#B8306A", "#1F8FA0"];
const BANGLE = ["#E5432B", "#F2C230", "#2F6FD6", "#2EA05A", "#C2185B", "#F28A1D", "#8E44AD", "#16A3A3", "#F5F0E6", "#D4AF37"];
const SHIRT = ["#3F8F8A", "#E0A63A", "#C85A6A", "#5A6FB0", "#7A9A4A", "#2F6FD6", "#E5432B", "#F2EEE4", "#2A2A33"];
const SAREE = ["#C2185B", "#E5432B", "#2E9A62", "#F2C230", "#7B3FB0", "#1F8FA0", "#F28A1D"];
const SKIN = ["#C98A62", "#B07850", "#D9A07A", "#8E5A3A"];
const GREENS = ["#4F8A3C", "#5E9A44", "#3F7A36", "#6FA34A", "#35703A", "#7AAA4E"];

// how far time has got: grass and vines, and the share of buildings that have fallen
export const greenery = (Y: number) => (Y <= 0 ? 0 : clamp01(Math.log10(Y + 1) / 3));
const fallen = (Y: number) => (Y < 30 ? 0 : sm((Math.log10(Y) - 1.45) / 1.45));

// ---------- trees: a trunk under a cluster of round crowns (the CityRT tree), sized by age ----------
export function tree(b: Builder, p: V3, H: number, seed: number, det = 1, warm = 0) {
  const r = rng(seed);
  b.cyl([p[0], p[1] + H * 0.25, p[2]], H * 0.035, H * 0.5, "#6B4E36", 6, 0.7);
  const n = 3 + Math.floor(r() * 3);
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2, d = i === 0 ? 0 : H * (0.12 + r() * 0.12), R = H * (0.2 + r() * 0.1);
    b.ball([p[0] + Math.cos(a) * d, p[1] + H * (0.62 + r() * 0.16) - (i === 0 ? 0 : H * 0.06), p[2] + Math.sin(a) * d], [R, R * 0.85, R], mix(pick(GREENS, r), "#B8A040", warm * r() * 0.35), det);
  }
}
const tuft = (b: Builder, p: V3, s: number, r: () => number) => { for (let i = 0; i < 3; i++) b.cone([p[0] + (r() - 0.5) * s, p[1] + s * 0.3, p[2] + (r() - 0.5) * s], s * 0.18, s * 0.7, pick(GREENS, r), 4, [(r() - 0.5) * 0.5, 0, (r() - 0.5) * 0.5]); };

// ---------- moments the storyboard calls for (set per shot by world's options) ----------
// GHOST: the instant everyone vanishes, people drawn as fading light; BURN: 1 = Laad Bazaar on fire, 2 = burnt out
export type Opt = { noTraffic?: boolean; fx?: boolean; fall?: string[]; noFauna?: boolean; noCrowd?: boolean; ghost?: boolean; burn?: number; flood?: number; collapse?: boolean; monkeys?: boolean; leopard?: boolean; dogs?: boolean };
let GHOST = false, BURN = 0, CUR_BURN = 0, FX = false, HIDE = false;
export type Emitter = { roof: V3; front: V3; w: number };
export type Faller = { m: import("three").Matrix4; w: number; d: number; floors: number; c: string; key: string };
export const CAPTURE: { emit: Emitter[]; fallers: Faller[]; people: [V3, number][] } = { emit: [], fallers: [], people: [] };
let FALLKEYS = new Set<string>();
const FIRE = ["#FF6A1A", "#FF8A2A", "#FFB43A", "#FFD86A"];

// ---------- people, vehicles, stalls ----------
const SINK = new Builder();   // where hidden people are drawn (and thrown away), so every build draws the same random numbers
function person(b0: Builder, p: V3, ry: number, r: () => number) {
  if (HIDE) CAPTURE.people.push([p, ry]);
  const b = HIDE ? SINK : b0;
  if (GHOST) {   // a figure of light, breaking into rising motes
    b.push(p, ry);
    const L = "glow" as const, a = r();
    b.cyl([0, 0.6, 0], 0.22, 1.2, "#CFF6FF", 6, 0.8, undefined, L); b.ball([0, 1.62, 0], 0.15, "#FFFFFF", 0, undefined, L);
    for (let k = 0; k < 5; k++) b.ball([(r() - 0.5) * 0.8, 1.9 + k * 0.5 + a, (r() - 0.5) * 0.8], 0.05 + r() * 0.05, k % 2 ? "#BFEFFF" : "#FFF6D8", 0, undefined, L);
    b.pop(); return;
  }
  b.push(p, ry);
  const skin = pick(SKIN, r), woman = r() < 0.45, c = woman ? pick(SAREE, r) : pick(SHIRT, r);
  if (woman) { b.cyl([0, 0.62, 0], 0.26, 1.24, c, 8, 0.7); b.cyl([0, 1.3, 0], 0.2, 0.42, c, 8, 0.9); b.box([0.06, 1.12, 0.1], [0.12, 0.7, 0.05], mix(c, "#F5E6A0", 0.4), [0, 0, 0.5]); }
  else { for (const x of [-0.1, 0.1]) b.box([x, 0.45, 0], [0.16, 0.9, 0.18], pick(["#34405A", "#2E2E36", "#5A4A3A", "#E8E4DA"], r)); b.cyl([0, 1.18, 0], 0.22, 0.62, c, 8, 0.85); }
  for (const s of [-1, 1]) b.box([s * 0.27, 1.12, 0], [0.1, 0.55, 0.1], woman ? skin : c, [0, 0, s * 0.12]);
  b.ball([0, 1.66, 0], 0.15, skin, 1);
  b.ball([0, 1.72, -0.02], [0.155, 0.11, 0.155], woman ? "#1C1A18" : pick(["#2A2420", "#1C1A18", "#F2EEE4"], r), 1);
  b.pop();
}
export function auto(b: Builder, p: V3, ry: number, Y: number, tilt = 0) {
  const rust = clamp01(Y / 60);
  const y = mix("#F2C230", "#8A5A32", rust), g = mix("#2E7D4A", "#5A4A32", rust), k = mix("#1F2A1F", "#4A3A2A", rust);
  b.push(p, ry);
  b.box([0, 0.75, 0], [2.4, 0.9, 1.3], y, [tilt, 0, 0]);
  b.box([1.25, 0.95, 0], [0.5, 1.1, 1.2], g, [tilt, 0, 0]);
  if (Y < 60) { b.box([0, 1.9, 0], [2.5, 0.12, 1.45], k); for (const [x, z] of [[-1.1, 0.65], [-1.1, -0.65], [1.0, 0.6], [1.0, -0.6]]) b.box([x, 1.45, z], [0.06, 0.9, 0.06], k); }
  for (const [x, z] of [[-0.8, 0.62], [-0.8, -0.62], [1.2, 0]]) b.cyl([x, 0.3, z], 0.3, 0.14, Y > 60 ? "#3A3228" : "#1E1E22", 10, 1, [Math.PI / 2, 0, 0]);
  b.pop();
}
function bike(b: Builder, p: V3, ry: number, r: () => number, Y: number) {
  const c = mix(pick(["#C0392B", "#1F2A44", "#2C3E50", "#7F8C8D", "#16A085", "#111"], r), "#6A4A32", clamp01(Y / 40));
  b.push(p, ry, 1);
  for (const x of [-0.65, 0.65]) b.cyl([x, 0.32, 0], 0.32, 0.1, "#1E1E22", 12, 1, [Math.PI / 2, 0, 0]);
  b.box([0, 0.6, 0], [1.0, 0.32, 0.26], c); b.box([-0.25, 0.82, 0], [0.6, 0.12, 0.28], "#151518");
  b.rod([0.55, 0.4, 0], [0.45, 1.05, 0], 0.04, "#555");
  b.box([0.45, 1.05, 0], [0.06, 0.06, 0.7], "#333");
  b.pop();
}
function cart(b: Builder, p: V3, ry: number, r: () => number, Y: number, lit: number) {
  b.push(p, ry);
  const wood = mix("#8A5A32", "#5A4A38", clamp01(Y / 50));
  b.box([0, 0.85, 0], [2.0, 0.18, 1.1], wood);
  for (const [x, z] of [[-0.7, 0.6], [0.7, 0.6], [-0.7, -0.6], [0.7, -0.6]]) b.cyl([x, 0.35, z], 0.32, 0.08, "#2A2420", 10, 1, [Math.PI / 2, 0, 0]);
  if (Y < 50) {
    // goods: heaped fruit or stacks of bangles
    const fruit = r() < 0.5;
    for (let i = 0; i < 26; i++) {
      const x = -0.85 + (i % 9) * 0.21, z = -0.4 + Math.floor(i / 9) * 0.4;
      if (fruit) b.ball([x, 1.06 + (Math.floor(i / 9) === 1 ? 0.08 : 0), z], 0.12, mix(pick(["#F28A1D", "#E5432B", "#F2C230", "#6FA34A"], r), "#6A5A40", clamp01(Y / 2)), 0);
      else b.cyl([x, 1.05, z], 0.08, 0.22, mix(pick(BANGLE, r), "#8A8070", clamp01(Y / 4)), 8);
    }
    b.cyl([0, 1.7, 0], 0.03, 1.8, "#555", 4);
    b.cone([0, 2.75, 0], 1.25, 0.5, mix(pick(AWN, r), "#8A8070", clamp01(Y / 6)), 8);
    if (lit) b.ball([0, 2.35, 0], 0.12, "#FFE0A0", 1, undefined, "glow");
  } else b.box([0, 0.6, 0], [2.0, 0.18, 1.1], wood, [0, 0, 0.3]);
  b.pop();
}

// ---------- a shop-house; front faces local +z ----------
type Plot = { w: number; d: number; floors: number; col: string; seed: number; lod: number; shop: boolean };
function building(b: Builder, o: Plot, Y: number, lit: number) {
  const r = rng(o.seed), { w, d, floors, lod } = o;
  const fate = r(), H = 3.6 + (floors - 1) * 3.1, wr = wear(Y), g = greenery(Y);
  const col0 = mix(mix(o.col, "#8F8A78", wr * 0.65), "#6E7E52", wr * 0.25), F = CUR_BURN;
  const col = F && !(FX && F === 1) ? mix(col0, "#2B2826", F === 2 ? 0.82 : 0.45) : col0;   // the film's fire scorches as it goes
  const light = mix(col, "#FFFFFF", 0.4);
  const fz = d / 2;
  if (fate < fallen(Y)) {
    // a ruin: broken wall stubs round a rubble mound that spills into the street, then greens over and sinks
    const k = Y >= 1000 ? 0.35 : 1, hr = H * (0.18 + 0.5 * r()) * k;
    for (const [px, pz, sx, sz] of [[0, fz, w, 0.4], [0, -fz, w, 0.4], [-w / 2, 0, 0.4, d], [w / 2, 0, 0.4, d]] as [number, number, number, number][]) {
      for (let i = 0; i < 3; i++) {
        if (r() < 0.3) continue;
        const h = hr * (0.25 + 0.75 * r()), long = Math.max(sx, sz) / 3, off = (i - 1) * long;
        b.box([px + (sx > sz ? off : 0), h / 2, pz + (sz > sx ? off : 0)], [sx > sz ? long : sx, h, sz > sx ? long : sz], col);
      }
    }
    const rub = mix(mix(col, "#8C8270", 0.5), "#5E7A40", sm((Y - 80) / 600));
    b.ball([0, 0.2, 0], [w * 0.55, 1.2 + H * 0.12 * k, d * 0.5], rub, 1);
    b.ball([0, 0.1, fz + 1.2], [w * 0.4, 0.7 * k + 0.2, 1.8], rub, 1);
    for (let i = 0; i < 4; i++) b.box([(r() - 0.5) * w, 0.25, fz + 0.5 + r() * 2], [0.4 + r() * 0.6, 0.3, 0.3 + r() * 0.4], mix(col, "#7A7268", 0.4), [r(), r() * 3, r()]);
    if (Y >= 60 && Y < 1000) tree(b, [(r() - 0.5) * w * 0.4, 0.6, (r() - 0.5) * d * 0.4], 5 + g * 8 * r(), o.seed + 5, lod > 0 ? 1 : 0, 0);
    return;
  }
  b.box([0, H / 2, 0], [w, H, d], col);
  b.box([0, H + 0.03, 0], [w - 0.2, 0.06, d - 0.2], mix(mix("#BEB4A2", "#7E8E5A", g), "#4E7A36", sm((Y - 50) / 300)));
  for (const [px, pz, sx, sz] of [[0, fz - 0.12, w, 0.25], [0, -fz + 0.12, w, 0.25], [-w / 2 + 0.12, 0, 0.25, d], [w / 2 - 0.12, 0, 0.25, d]] as [number, number, number, number][]) b.box([px, H + 0.45, pz], [sx, 0.9, sz], col);
  // roof: water tanks, a stair room, a dish
  b.cyl([-w * 0.2, H + 0.75, -d * 0.2], 0.6 + r() * 0.2, 1.4, Y >= 100 ? "#3A3830" : "#1E2024", 12);
  if (w > 5.5) b.cyl([w * 0.22, H + 0.7, -d * 0.25], 0.55, 1.3, "#1E2024", 12);
  if (r() < 0.6) b.box([w / 2 - 1.4, H + 1.2, d * 0.15], [2.2, 2.4, 2.6], col);
  if (lod < 0) return;
  // roof clutter, as in the aerials: blue tarps, rebar left for the next floor, a solar panel, a dish
  if (Y < 300) {
    if (r() < 0.35) b.box([(r() - 0.5) * w * 0.4, H + 0.12, d * 0.2], [w * 0.45, 0.06, d * 0.35], mix(pick(["#2F7FD0", "#3E8FE0", "#2A6FC0", "#E8E2D4"], r), "#7A8090", clamp01(Y / 40)), [0.04, 0, 0.03]);
    if (r() < 0.3) for (const [x, z] of [[-w / 2 + 0.3, -d / 2 + 0.3], [w / 2 - 0.3, -d / 2 + 0.3], [-w / 2 + 0.3, d / 2 - 0.3], [w / 2 - 0.3, d / 2 - 0.3]]) b.cyl([x, H + 0.9, z], 0.06, 1.8, Y >= 20 ? "#7A4A2A" : "#4A3A30", 4);
    if (r() < 0.15) b.box([-w * 0.15, H + 0.6, -d * 0.05], [1.8, 0.06, 1.1], "#2A3A5A", [-0.5, 0, 0]);
  }
  for (let f = 1; f < floors; f++) b.box([0, 3.6 + (f - 1) * 3.1, fz + 0.1], [w + 0.15, 0.2, 0.35], light);
  if (lod >= 1 && r() < 0.5 && Y < 100) b.cyl([w * 0.1, H + 0.9, d * 0.25], 0.35, 0.05, "#D8D8D8", 12, 1, [0.9, 0.4, 0]);
  if (lod >= 1 && Y < 30 && r() < 0.5) {   // washing line on the roof
    b.rod([-w / 2 + 0.6, H + 1.4, d * 0.3], [w / 2 - 0.6, H + 1.4, d * 0.3], 0.02, "#444");
    for (let i = 0; i < 4; i++) b.box([-w / 2 + 1 + i * (w - 2) / 4, H + 1.0, d * 0.3], [0.6, 0.8, 0.04], pick(SAREE, r));
  }

  // upper floors: windows with frames and sunshades, some lit; balconies and AC units close up
  const arched = r() < 0.4;
  for (let f = 1; f < floors; f++) {
    const y0 = 3.6 + (f - 1) * 3.1, nw = Math.max(1, Math.floor(w / 1.9));
    for (let i = 0; i < nw; i++) {
      const x = -w / 2 + (i + 0.5) * (w / nw), y = y0 + 1.5, on = (lit || (F === 1 && !FX)) && r() < 0.5;
      b.box([x, y, fz + 0.04], [1.05, 1.55, 0.08], light);
      const pane = on ? pick(F === 1 ? FIRE : ["#FFD27A", "#FFC46A", "#FFE3A8"], r) : F === 2 ? "#141210" : Y >= 60 && r() < 0.5 ? "#15171E" : mix("#2B3346", "#3A4250", r());
      b.box([x, y - 0.05, fz + 0.09], [0.8, 1.25, 0.06], pane, undefined, on ? "glow" : "solid");
      if (arched) b.cyl([x, y + 0.6, fz + 0.06], 0.52, 0.1, light, 10, 1, [Math.PI / 2, 0, 0]);
      if (lod >= 1 && !arched) b.box([x, y + 0.95, fz + 0.25], [1.3, 0.08, 0.5], mix(col, "#6A6258", 0.35), [0.25, 0, 0]);
      if (lod >= 2 && r() < 0.18) b.box([x + 0.75, y - 0.5, fz + 0.25], [0.7, 0.5, 0.42], "#C9CCCF");
    }
    if (lod >= 2 && r() < 0.35) {
      const bw = w * 0.6;
      b.box([0, y0 + 0.1, fz + 0.5], [bw, 0.15, 1.0], light);
      for (let i = 0; i <= Math.floor(bw / 0.3); i++) if (Y < 100 || r() < 0.5) b.box([-bw / 2 + i * 0.3, y0 + 0.6, fz + 0.97], [0.05, 0.9, 0.05], "#3A3A40");
      b.box([0, y0 + 1.05, fz + 0.97], [bw, 0.06, 0.08], "#3A3A40");
      if (Y < 100 && r() < 0.6) b.ball([bw / 2 - 0.3, y0 + 0.45, fz + 0.7], 0.3, pick(GREENS, r), 1);
    }
  }

  // the shop: a lit opening, a counter and racks of bangles, a signboard with lettering, a striped awning, lamps
  if (o.shop && lod >= 1) {
    const ow = w - 0.7, y1 = F === 1 && !FX ? "#FF8A2A" : F === 2 ? "#141210" : Y >= 60 ? "#2A2622" : lit ? "#FFC97A" : mix("#4A3C30", "#2E2824", clamp01(Y / 10));
    b.box([0, 1.55, fz + 0.03], [ow, 2.9, 0.08], y1, undefined, (lit && Y < 1) || (F === 1 && !FX) ? "glow" : "solid");
    if (lod >= 2 && Y < 60 && !F) {
      const dust = clamp01(Y / 3) * 0.35, racks = Math.max(2, Math.floor(ow / 0.9));
      for (let k = 0; k < racks; k++) {
        const x = -ow / 2 + (k + 0.5) * (ow / racks);
        for (let j = 0; j < 9; j++) b.cyl([x, 1.2 + j * 0.17, fz + 0.18], 0.17, 0.13, mix(pick(BANGLE, r), "#8A8070", dust), 10);
      }
      b.box([0, 0.5, fz + 0.55], [ow, 0.9, 0.6], mix("#B88A5A", "#6A5A48", dust));
      for (let k = 0; k < Math.floor(ow / 0.24); k++) b.cyl([-ow / 2 + 0.12 + k * 0.24, 1.0, fz + 0.55], 0.1, 0.08, mix(pick(BANGLE, r), "#8A8070", dust), 8);
    } else if (lod >= 2) b.box([0, 0.3, fz + 0.5], [ow * 0.8, 0.5, 0.8], "#5A4A3A", [0, 0, 0.25]);
    // signboard
    const sc = F ? "#1E1A18" : mix(pick(SIGNS, r), "#8A8274", clamp01((Y - 5) / 120)), tilt = Y >= 60 ? (r() - 0.5) * 0.5 : 0;
    if (Y < 600) {
      b.box([0, 3.25, fz + 0.12], [w - 0.4, 0.85, 0.14], sc, [0, 0, tilt]);
      if (lod >= 2) for (let i = 0; i < 3; i++) b.box([-w * 0.3 + i * w * 0.24 + (r() - 0.5) * 0.2, 3.25 + (i === 1 ? 0.08 : -0.05), fz + 0.2], [w * 0.18, 0.18, 0.03], mix("#FFF6E0", sc, clamp01(Y / 80)), [0, 0, tilt]);
    }
    // striped awning, torn with age
    if (r() < 0.8 && Y < 300 && !F) {
      const n = 6, sw = (w - 0.3) / n, a1 = pick(AWN, r), a2 = mix("#FFF8EC", a1, clamp01(Y / 50) * 0.5), keep = Y < 30 ? 1 : 0.45;
      for (let i = 0; i < n; i++) if (r() < keep) b.box([-w / 2 + 0.15 + (i + 0.5) * sw, 2.72 - (Y >= 30 ? r() * 0.4 : 0), fz + 0.9], [sw, 0.06, 1.75], mix(i % 2 ? a2 : a1, "#7A7060", clamp01(Y / 150)), [0.38 + (Y >= 30 ? r() * 0.5 : 0), 0, 0]);
    }
    if (lit && Y < 1) for (const x of [-w * 0.25, w * 0.25]) b.ball([x, 2.35, fz + 1.2], 0.14, "#FFE6B0", 1, undefined, "glow");
  }

  // fire: flames out of the shop and the windows, a crown of flame on the roof, a column of smoke leaning in the wind
  if (F && FX) CAPTURE.emit.push({ roof: b.wp([0, H + 0.5, 0]), front: b.wp([0, 2.4, fz + 0.7]), w });
  if (F === 1 && !FX) {
    for (let i = 0; i < 4; i++) b.cone([(r() - 0.5) * w * 0.8, 2.2 + r() * 1.5, fz + 0.6], 0.5 + r() * 0.4, 2 + r() * 2, pick(FIRE, r), 6, [0.3, 0, (r() - 0.5) * 0.4], "glow");
    for (let i = 0; i < 6; i++) b.cone([(r() - 0.5) * w * 0.8, H + 1.5 + r() * 2, (r() - 0.5) * d * 0.6], 0.8 + r() * 1.2, 3 + r() * 5, pick(FIRE, r), 6, [(r() - 0.5) * 0.3, 0, (r() - 0.5) * 0.3], "glow");
    for (let i = 0; i < 9; i++) { const k = i / 9; b.ball([k * 9 + (r() - 0.5) * 2, H + 5 + k * 26, (r() - 0.5) * 3 - k * 4], 2 + k * 5 + r() * 1.5, mix("#3A3434", "#6E6460", k * 0.8), 1); }
  }
  // vines up the front and shrubs along the parapet
  if (g > 0.15) {
    const cov = g * (0.35 + 0.65 * r()), strands = Math.round(cov * w * (lod >= 1 ? 1.4 : 0.6));
    for (let s = 0; s < strands; s++) {
      const x = (r() - 0.5) * w * 0.95, hv = H * cov * (0.3 + 0.7 * r());
      for (let y = 0.3; y < hv; y += lod >= 1 ? 0.7 : 1.4) b.ball([x + (r() - 0.5) * 0.5, y, fz + 0.25], [0.35 + r() * 0.3, 0.4 + r() * 0.3, 0.22], pick(GREENS, r), 0);
    }
    for (let i = 0; i < Math.round(cov * 6); i++) b.ball([(r() - 0.5) * w * 0.9, H + 0.9, fz - 0.2 - r() * d * 0.8], [0.5 + r() * 0.5, 0.4 + r() * 0.3, 0.5 + r() * 0.4], pick(GREENS, r), 0);
    if (Y >= 60 && r() < 0.25) tree(b, [(r() - 0.5) * w * 0.5, H, (r() - 0.5) * d * 0.5], 3 + g * 5, o.seed + 9, lod > 0 ? 1 : 0);
  }
}

// ---------- the whole world, laid out like the real square (from the Commons aerials); north = −z ----------
// Charminar stands where four roads cross. North: a red-paved pedestrian square up to the Char Kaman arch, then
// Pathergatti's stone arcades on to Gulzar Houz. West: Laad Bazaar. South-west: Mecca Masjid's courtyard and prayer
// hall. East and south: roads with traffic. By the arch, a small white mosque with two slim minarets.
export type Look = { lit: number };
const SQ = { x0: -30, x1: 30, z0: -80, z1: 26 };          // the paved square
const ARCH_Z = -80, PG_HW = 9;                              // Char Kaman; Pathergatti's half-width
const MM = { x0: -88, x1: -34, z0: 28, z1: 92 };            // Mecca Masjid's courtyard (the hall is west of it)
const TARP = ["#2F7FD0", "#2F7FD0", "#3E8FE0", "#F2C230", "#E5432B", "#F28A1D", "#2E9A62", "#1F8FA0"];
const REAL = ["#F4F1EA", "#FFFFFF", "#ECE6DA", "#E2DED6", "#F2E8D2", "#F7E08A", "#BFE3D2", "#F2C29A", "#A9CBEA", "#F4EBD6", "#E9E4F2", "#F6D2B0"];

// a row of shop-houses along a street front: p0 = where the row starts on the front line, dir = which way it runs,
// ry = which way the shops face (local +z)
function frontRow(b: Builder, p0: [number, number], dir: [number, number], len: number, ry: number, seed: number, Y: number, lit: number, lod: number, maxF = 3.4) {
  const fx = Math.sin(ry), fz = Math.cos(ry);
  let s = 0, i = 0;
  while (s < len) {
    const r = rng(seed + i * 7), w = 4.5 + r() * 3.5, d = 12 + r() * 5, floors = 2 + Math.floor(r() * maxF);
    if (s + w > len + 1) break;
    const px = p0[0] + dir[0] * (s + w / 2) - fx * d / 2, pz = p0[1] + dir[1] * (s + w / 2) - fz * d / 2;
    b.push([px, 0, pz], ry);
    CUR_BURN = BURN && (((seed === 1000 || seed === 1100) && px < -36 && px > -120) || seed === 1200 || seed === 1450) ? BURN : 0;
    const key = `${seed}:${i}`;
    if (FALLKEYS.has(key)) CAPTURE.fallers.push({ m: b.top().clone(), w, d, floors, c: pick(REAL, r), key });
    else if (COLLAPSE && seed === 1100 && i === 3) falling(b, w, d, floors, pick(REAL, r));
    else building(b, { w, d, floors, col: pick(r() < 0.6 ? REAL : WALLS, r), seed: seed * 3 + i * 13, lod, shop: true }, Y, lit);
    CUR_BURN = 0;
    b.pop();
    s += w + 0.08; i++;
  }
}
// a building caught mid-collapse: it leans and breaks into slabs, the front peels away, dust boils out at its feet
let COLLAPSE = false;
export function fallingAt(b: Builder, w: number, d: number, floors: number, c: string, k: number, seed = 1, plume = 1) {
  const r = rng(4242 + seed), H = 3.6 + (floors - 1) * 3.1, fz = d / 2, dust = ["#D8CCB4", "#C8BAA0", "#E6DCC8", "#B8AA92"];
  const shake = k < 0.2 ? Math.sin(k * 300) * 0.03 * (k / 0.2) : 0, drop = sm((k - 0.18) / 0.45), tip = sm((k - 0.22) / 0.55);
  b.push([shake, 0, 0]);
  for (let f = 0; f < floors; f++) {
    const y0 = 1.6 + f * 3.1, rest = 0.6 + f * 0.75, q = f / Math.max(1, floors - 1);
    const y = y0 + (rest - y0) * drop, rx = tip * (0.15 + q * 0.55) * (f % 2 ? 1 : 0.8), zf = tip * (1 + q * 5);
    b.box([(r() - 0.5) * 0.6 * tip, y, zf], [w * (1 - q * 0.08 * tip), 2.9 - 1.2 * drop, d * 0.95], mix(c, "#8C8478", 0.15 + 0.3 * drop), [rx, (r() - 0.5) * 0.3 * tip, (r() - 0.5) * 0.25 * tip]);
    if (k < 0.3) for (let i = 0; i < 2; i++) b.box([-w / 2 + 0.6 + i * (w - 1.2), y + 0.3, fz + 0.06], [0.8, 1.1, 0.06], "#2B3346");
  }
  // cracks racing up the front before it goes
  if (k > 0.04 && k < 0.35) for (let i = 0; i < 10; i++) { const y = r() * H * sm(k / 0.2); b.box([(r() - 0.5) * w * 0.8, y, fz + 0.05], [0.06, 0.9 + r(), 0.02], "#1E1A16", [0, 0, (r() - 0.5) * 1.4]); }
  // debris thrown out, then lying
  for (let i = 0; i < 26; i++) {
    const t0 = 0.25 + r() * 0.3, u = clamp01((k - t0) / 0.35), vx = (r() - 0.5) * 10, vz = 3 + r() * 9, vy = 2 + r() * 6, s = 0.25 + r() * 0.8;
    if (k < t0) continue;
    const tt = u * 1.4, y = Math.max(s / 2, H * 0.6 * r() + vy * tt - 9.8 * tt * tt);
    b.box([vx * tt, y, fz + vz * tt], [s, s * 0.7, s * 0.9], mix(c, "#6E665C", r() * 0.6), [r() * 6 * u, r() * 6 * u, r() * 3]);
  }
  // the dust: boils out at the base, rolls into the street, rises and thins
  for (let i = 0; i < 40; i++) {
    const t0 = 0.3 + r() * 0.35, u = clamp01((k - t0) / 0.55);
    if (k < t0) continue;
    const a = r() * Math.PI - Math.PI * 0.1, rr = (1.5 + r() * 6) * (0.35 + u * 0.75) * plume, R0 = (1.3 + r() * 2.2) * (0.4 + u * 1.6) * plume;
    b.ball([Math.cos(a) * rr * 1.2, 0.5 + u * (3 + r() * 9) * plume * plume, fz + Math.sin(a) * rr * 0.45 + 0.5], R0, pick(dust, r), 2, undefined, "haze");
  }
  b.pop();
}
function falling(b: Builder, w: number, d: number, floors: number, c: string) {
  const r = rng(4242), H = 3.6 + (floors - 1) * 3.1, fz = d / 2, dust = ["#D8CCB4", "#C8BAA0", "#E6DCC8", "#B8AA92"];
  for (let f = 0; f < floors; f++) {
    const y = f * 3.1 + 1.6, k = f / Math.max(1, floors - 1);
    b.box([k * 1.6 + (r() - 0.5) * 0.4, y - k * 0.8, k * 2.4], [w * (1 - k * 0.1), 2.9, d * 0.95], mix(c, "#8C8478", 0.25), [0.12 + k * 0.32, (r() - 0.5) * 0.2, (r() - 0.5) * 0.2]);
  }
  for (let i = 0; i < 18; i++) b.box([(r() - 0.5) * w * 1.4, r() * H * 0.9, fz + 1 + r() * 5], [0.3 + r() * 0.9, 0.3 + r() * 0.6, 0.3 + r() * 0.7], mix(c, "#7A7268", r() * 0.6), [r() * 3, r() * 3, r() * 3]);
  for (let i = 0; i < 30; i++) { const a = r() * Math.PI, rr = 2 + r() * 8; b.ball([Math.cos(a) * rr * 0.9, 0.4 + r() * 2.2, fz + Math.sin(a) * rr * 0.6 + 1.5], 0.45 + r() * 0.9, pick(dust, r), 1); }
}
function monkeys(b: Builder) {
  const r = rng(515);
  for (let i = 0; i < 5; i++) { const a = 1.25 * Math.PI + (i - 2) * 0.28; monkey(b, [-10 + Math.cos(a) * 3.0, 34.3, -10 + Math.sin(a) * 3.0], -a + Math.PI / 2 + (r() - 0.5) * 1.2, r); }   // the troop facing the camera
  for (const [mx, mz] of [[-10, -10], [10, -10], [-10, 10], [10, 10]] as [number, number][]) for (const [y, rr] of [[34.3, 3.0], [44.6, 2.6]]) {
    for (let i = 0; i < 3; i++) { const a = r() * Math.PI * 2; monkey(b, [mx + Math.cos(a) * rr, y, mz + Math.sin(a) * rr], -a + Math.PI / 2 + (r() - 0.5), r); }
  }
  for (let i = 0; i < 10; i++) monkey(b, [-8 + r() * 16, 34.1, -9.6], Math.PI + (r() - 0.5), r);
}
const POSES: DogPose[] = ["sit", "lie", "sniff", "walk", "sit"];
const dog = (b: Builder, p: V3, ry: number, i = 0) => dogA(b, p, ry, i * 0.37, i + 1, POSES[i % POSES.length]);
const pigeon = (b: Builder, p: V3, ry: number, i = 0) => pigeonA(b, p, ry, i * 0.53, i + 1);
const monkey = (b: Builder, p: V3, ry: number, r: () => number) => macaque(b, p, ry, r() * 9, Math.floor(r() * 1000));
const leopard = (b: Builder, p: V3, ry: number) => leopardA(b, p, ry, 0.4, 1);
// Pathergatti: a continuous two-storey granite arcade, arched shops below, arched windows above, a parapet with
// finials and a small domed kiosk every few bays
function arcade(b: Builder, x: number, z0: number, z1: number, ry: number, Y: number, lit: number) {
  const w = wear(Y), ST = mix("#D9CCB2", "#8E8872", w * 0.8), DK = mix("#BBA888", "#6A6654", w), fx = Math.sin(ry);
  const n = Math.floor((z0 - z1) / 12);
  for (let i = 0; i < n; i++) {
    const r = rng(600 + i * 11 + (fx > 0 ? 1 : 0)), z = z0 - 6 - i * 12;
    if (r() < fallen(Y) * 0.8) { b.push([x - fx * 7, 0, z], ry); b.ball([0, 0.2, 0], [6, 2 + r() * 3, 6], mix(ST, "#5E7A40", sm((Y - 80) / 600)), 1); if (Y >= 60 && Y < 1000) tree(b, [0, 1, 0], 6 + greenery(Y) * 8, 610 + i, 1); b.pop(); continue; }
    b.push([x - fx * 7, 0, z], ry);
    b.box([0, 4.75, -0.5], [12, 9.5, 13], ST);
    b.box([0, 2.3, 6.25], [11.6, 4.4, 0.1], lit ? "#FFC97A" : Y >= 60 ? "#2A2622" : "#3E342C", undefined, lit && Y < 1 ? "glow" : "solid");
    b.put(archWall(12, 5, 0.6, [[-4, 3, 2.4, 0], [0, 3, 2.4, 0], [4, 3, 2.4, 0]]), [0, 0, 6.3], [1, 1, 1], ST);
    if (Y < 300) b.box([0, 5.35, 6.75], [11.4, 0.7, 0.12], mix(pick(SIGNS, r), "#8A8274", clamp01((Y - 5) / 120)));
    b.box([0, 5.85, 6.7], [12.2, 0.3, 0.6], DK);
    b.box([0, 7.6, 6.2], [11.4, 3.2, 0.1], "#3A3430");
    b.put(archWall(12, 3.6, 0.4, [[-4.5, 1.3, 1.4, 0.5], [-1.5, 1.3, 1.4, 0.5], [1.5, 1.3, 1.4, 0.5], [4.5, 1.3, 1.4, 0.5]]), [0, 6, 6.3], [1, 1, 1], ST);
    b.box([0, 9.7, 6.4], [12.2, 0.4, 0.8], DK);
    for (let k = 0; k < 12; k++) if (!(Y > 60 && r() < 0.4)) { b.box([-5.5 + k, 10.4, 6.3], [0.18, 1.0, 0.18], ST); b.ball([-5.5 + k, 11.0, 6.3], 0.14, DK, 0); }
    if (i % 4 === 1) { b.cyl([5, 10.8, 5], 1.0, 2.4, ST, 8); b.put(lathe("kd", [[1.1, 0], [1.2, 0.5], [0.8, 1.2], [0.3, 1.7], [0.04, 2]], 10), [5, 12, 5], [1, 1, 1], ST); }
    b.cyl([-3, 10.2, -3], 0.7, 1.4, Y >= 100 ? "#3A3830" : r() < 0.5 ? "#1E2024" : "#2F6FD6", 10);
    if (greenery(Y) > 0.15) for (let k = 0; k < Math.round(greenery(Y) * 14); k++) b.ball([-5.8 + r() * 11.6, r() * 9 * greenery(Y), 6.6], [0.45, 0.5 + r() * 0.4, 0.25], pick(GREENS, r), 0);
    b.pop();
  }
}
// the Char Kaman arch across the north side of the square
function kaman(b: Builder, Y: number) {
  const w = wear(Y), ST = mix("#E2CBA8", "#948C74", w * 0.8), DK = mix("#C4A880", "#6E6A58", w), SH = "#5E4A3A", top = Y >= 1000 ? 0.75 : 1;
  b.push([0, 0, ARCH_Z]);
  b.put(archWall(22, 16 * top, 7, [[0, 9, 7.5]]), [0, 0, 0], [1, 1, 1], ST);
  for (const s of [1, -1]) {
    b.push([0, 0, 0], s > 0 ? 0 : Math.PI);
    b.put(archTube(9.4, 7.5, 0.24), [0, 0, 3.58], [1, 1, 1], DK);
    for (const x of [-5.7, 5.7]) b.box([x, 7.5 * top, 3.6], [0.35, 15 * top, 0.2], DK);
    for (const x of [-8.2, 8.2]) for (const y of [2.5, 8.5]) { if (y * top > 12 * top && top < 1) continue; b.box([x, y + 1.8, 3.45], [1.3, 2.6, 0.1], SH); b.put(archWall(2.4, 4, 0.3, [[0, 1.3, 1.5, 0.4]]), [x, y, 3.65], [1, 1, 1], ST); }
    if (top === 1) b.box([0, 15.4, 3.7], [23, 0.5, 0.8], DK);
    b.pop();
  }
  if (top === 1) {
    for (const z of [-3.3, 3.3]) for (let k = 0; k < 20; k++) { b.box([-9.5 + k, 16.5, z], [0.2, 1.0, 0.2], ST); b.ball([-9.5 + k, 17.1, z], 0.15, DK, 0); }
    for (const [x, z] of [[-10.3, -3], [10.3, -3], [-10.3, 3], [10.3, 3]]) { b.cyl([x, 17.3, z], 0.9, 2.6, ST, 8); b.put(lathe("kk", [[1.0, 0], [1.1, 0.5], [0.75, 1.2], [0.3, 1.7], [0.04, 2.1]], 10), [x, 18.6, z], [1, 1, 1], ST); }
  }
  if (w > 0.2) { const v = rng(44); for (let i = 0; i < Math.round(w * 50); i++) b.ball([(v() - 0.5) * 22, v() * 15 * top * w, (v() < 0.5 ? -1 : 1) * 3.7], [0.5, 0.6, 0.3], pick(GREENS, v), 0); }
  b.pop();
}
// a small white mosque with two slim minarets
function mosque(b: Builder, p: V3, ry: number, Y: number) {
  const w = wear(Y), c = mix("#F4F1EA", "#8F8A78", w * 0.75), d = mix("#DCD6C8", "#6E6A58", w);
  if (Y >= 1000) { b.push(p, ry); b.ball([0, 0.3, 0], [8, 3, 10], mix(c, "#5E7A40", 0.6), 1); b.cyl([-7, 6, -8], 0.9, 12, c, 8); b.pop(); return; }
  b.push(p, ry);
  b.box([0, 4, 0], [14, 8, 18], c);
  b.put(archWall(18, 7, 0.6, [[-5, 3, 3.2, 0], [0, 3.4, 3.6, 0], [5, 3, 3.2, 0]]), [-7.3, 0, 0], [1, 1, 1], c, [0, -Math.PI / 2, 0]);
  b.box([-6.9, 3, 0], [0.1, 5.5, 16], "#4A4038");
  b.box([0, 8.3, 0], [14.4, 0.6, 18.4], d);
  b.cyl([2, 9.6, 0], 3.2, 2, c, 12); b.put(lathe("md2", [[3.3, 0], [3.6, 1.2], [3.1, 2.6], [1.8, 3.8], [0.5, 4.6], [0.05, 5]], 14), [2, 10.6, 0], [1, 1, 1], c);
  for (const z of [-8.2, 8.2]) {
    b.cyl([-7.2, 14, z], 0.95, 28, c, 10);
    for (const y of [9, 19, 26]) { b.cyl([-7.2, y, z], 1.35, 0.35, d, 10); b.ring([-7.2, y + 0.6, z], 1.3, 0.08, d, 16); }
    b.put(lathe("mm3", [[1.0, 0], [1.15, 0.6], [0.8, 1.4], [0.3, 2.0], [0.04, 2.6]], 10), [-7.2, 28, z], [1, 1, 1], c);
  }
  b.pop();
}
// Mecca Masjid: the prayer hall with five great arches facing east across its courtyard, the end towers, the pool,
// the row of Asaf Jahi tombs under their arcade, the courtyard walls
function meccaMasjid(b: Builder, Y: number) {
  const w = wear(Y), c = mix("#D8CCB0", "#8C8670", w * 0.8), d = mix("#BBAE90", "#6E6A58", w), k = Y >= 1000 ? 0.55 : 1;
  const yard = mix(mix("#D6C8AE", "#9A9A70", greenery(Y)), "#5E7A40", sm((Y - 200) / 600));
  if (Y < 1000) b.box([(MM.x0 + MM.x1) / 2, 0.08, (MM.z0 + MM.z1) / 2], [MM.x1 - MM.x0, 0.16, MM.z1 - MM.z0], yard);
  const hz = (MM.z0 + MM.z1) / 2;
  b.box([-106.5, 11 * k, hz], [37, 22 * k, 60], c);
  b.put(archWall(56, 19 * k, 1.6, Array.from({ length: 5 }, (_, i) => [-20 + i * 10, 7.5, 9.5 * k, 0] as [number, number, number, number])), [-87.4, 0, hz], [1, 1, 1], c, [0, Math.PI / 2, 0]);
  b.box([-88.6, 8 * k, hz], [0.2, 15 * k, 54], "#4E443A");
  if (k === 1) {
    b.box([-88, 19.4, hz], [2, 0.8, 58], d);
    for (let i = 0; i < 40; i++) b.box([-87.5, 20.3, hz - 28 + i * 1.44], [0.5, 1.0, 0.7], d);
  }
  for (const z of [MM.z0 + 1.5, MM.z1 - 1.5]) {
    b.cyl([-88.5, 13 * k, z], 3.0, 26 * k, c, 8);
    if (k === 1) { b.cyl([-88.5, 26.2, z], 3.4, 0.5, d, 8); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; b.box([-88.5 + Math.cos(a) * 2.4, 28, z + Math.sin(a) * 2.4], [0.4, 3.2, 0.4], c); }
      b.cyl([-88.5, 29.8, z], 2.8, 0.4, d, 8); b.put(lathe("mmd", [[2.6, 0], [2.9, 1.0], [2.4, 2.2], [1.2, 3.2], [0.3, 3.9], [0.04, 4.4]], 12), [-88.5, 30, z], [1, 1, 1], c); }
  }
  if (Y < 1000) {
    b.box([-62, 0.35, hz - 6], [16, 0.5, 9], mix("#E8E0D0", "#7E8A5A", greenery(Y)));
    b.box([-62, 0.45, hz - 6], [14.5, 0.3, 7.5], Y < 30 ? "#3E86B8" : mix("#4E6E3A", "#3E5A2A", w));
    // the Asaf Jahi tombs: white marble under a long arcade on the south side
    b.box([-62, 2.6, MM.z1 - 4], [34, 0.5, 6], d);
    for (let i = 0; i < 9; i++) b.box([-78 + i * 4, 1.2, MM.z1 - 4], [0.5, 2.6, 0.5], c);
    for (let i = 0; i < 6; i++) b.box([-74 + i * 4.4, 0.6, MM.z1 - 4], [1.6, 1.0, 2.6], "#F4F2EE");
    // courtyard walls, open to the square on the east
    b.box([(MM.x0 + MM.x1) / 2, 1.5, MM.z0], [MM.x1 - MM.x0, 3, 0.8], c);
    b.box([(MM.x0 + MM.x1) / 2, 1.5, MM.z1], [MM.x1 - MM.x0, 3, 0.8], c);
    for (const z of [MM.z0 + 12, MM.z1 - 12]) b.box([MM.x1, 1.5, z], [0.8, 3, 24], c);
    b.put(archWall(14, 9, 2, [[0, 5, 4, 0]]), [MM.x1, 0, hz], [1, 1, 1], c, [0, Math.PI / 2, 0]);
    for (const [x, z] of [[-40, 34], [-82, 36], [-40, 84]]) tree(b, [x, 0.1, z], 9 + greenery(Y) * 6, 330 + x, 1);
  }
}
function stall(b: Builder, p: V3, ry: number, r: () => number, Y: number, lit: number) {
  if (Y >= 60) return;
  b.push(p, ry);
  const fade = clamp01(Y / 20), tc = mix(pick(TARP, r), "#8A8676", fade * 0.7);
  if (Y >= 10) { b.box([0, 0.4, 0], [2.2, 0.15, 1.4], "#6A5A48", [0, 0, 0.35]); b.box([0.6, 0.06, 0.4], [2.6, 0.05, 2.0], tc, [0, 0.3, 0]); b.pop(); return; }
  b.box([0, 0.78, 0], [2.2, 0.12, 1.4], "#8A6A4A");
  for (const [x, z] of [[-1.05, -0.65], [1.05, -0.65], [-1.05, 0.65], [1.05, 0.65]]) b.box([x, 1.15, z], [0.06, 2.3, 0.06], "#555");
  b.box([0, 2.35, 0], [2.7, 0.06, 2.1], tc, [0.14 + fade * 0.2, 0, fade * 0.15]);
  for (let i = 0; i < 12; i++) b.box([-0.9 + (i % 6) * 0.36, 0.92, -0.35 + Math.floor(i / 6) * 0.6], [0.28, 0.16, 0.4], mix(pick(BANGLE, r), "#8A8070", fade * 0.6));
  if (lit) b.ball([0, 2.1, 0], 0.11, "#FFE6B0", 1, undefined, "glow");
  b.pop();
}

export function world(b: Builder, Y: number, lit: number, opt: Opt = {}) {
  GHOST = !!opt.ghost; BURN = opt.burn ?? 0; COLLAPSE = !!opt.collapse; FX = !!opt.fx; HIDE = !!opt.noCrowd; FALLKEYS = new Set(opt.fall ?? []);
  CAPTURE.emit = []; CAPTURE.fallers = []; CAPTURE.people = []; SINK.parts = { solid: [], glow: [], soft: [], haze: [] };
  const g = greenery(Y), forest = sm((Y - 300) / 700), wild = sm((Y - 150) / 600), R = rng(5);
  const base = mix(mix("#9A8E7A", "#7E8A5A", g), "#4E6E34", forest);
  b.box([0, -0.5, 0], [1400, 1, 1400], base);
  if (Y < 1000) {
    const pave = mix(mix("#C98E78", "#9A8A70", wear(Y) * 0.6), "#7E9A5A", g * 0.85), stripe = mix(pave, "#F4E6D8", 0.35);
    const road = mix("#55555E", "#6E7A50", g * 0.9), lane = mix("#B5A288", "#8A9466", g * 0.85), dash = mix("#F2F2EE", "#6E7A50", g);
    b.box([0, 0.05, (SQ.z0 + SQ.z1) / 2], [SQ.x1 - SQ.x0, 0.1, SQ.z1 - SQ.z0], pave);
    for (let z = SQ.z0 + 2; z < SQ.z1; z += 6) b.box([0, 0.105, z], [SQ.x1 - SQ.x0, 0.012, 0.25], stripe);
    for (let x = SQ.x0 + 2; x < SQ.x1; x += 6) b.box([x, 0.105, (SQ.z0 + SQ.z1) / 2], [0.25, 0.012, SQ.z1 - SQ.z0], stripe);
    b.box([0, 0.04, -240], [PG_HW * 2, 0.08, 320], road);
    b.box([0, 0.04, 210], [16, 0.08, 370], road);
    b.box([200, 0.04, 0], [340, 0.08, 16], road);
    for (let z = -90; z > -400; z -= 9) b.box([0, 0.09, z], [0.25, 0.02, 3.5], dash);
    for (let z = 32; z < 395; z += 9) b.box([0, 0.09, z], [0.25, 0.02, 3.5], dash);
    for (let x = 36; x < 370; x += 9) b.box([x, 0.09, 0], [3.5, 0.02, 0.25], dash);
    b.box([-133, 0.06, 0], [206, 0.12, LANE_HW * 2], lane);
    for (const s of [-1, 1]) b.box([-133, 0.18, s * (LANE_HW + 0.55)], [206, 0.36, 1.1], mix(lane, "#9A8A74", 0.4));
    // Gulzar Houz: the fountain in the road beyond the arch
    b.cyl([0, 0.4, -150], 6, 0.8, mix("#D8C8A8", "#7E8A5A", g), 8); b.cyl([0, 0.82, -150], 5.2, 0.1, Y < 30 ? "#4E8FB8" : "#5E7A40", 8);
    b.cyl([0, 1.8, -150], 0.7, 2.8, mix("#E6D8B8", "#7E8A5A", g), 8);
  }
  charminar(b, Y, lit);
  if (lit && Y < 1) for (const [x, z] of [[-14, -14], [14, -14], [-14, 14], [14, 14]]) b.box([x, 0.4, z], [0.6, 0.6, 0.6], "#FFE2A0", undefined, "glow");
  kaman(b, Y);
  mosque(b, [44, 0, -58], 0, Y);
  meccaMasjid(b, Y);

  // the street fronts: Laad Bazaar, round the square, beside the arch, along the south and east roads
  frontRow(b, [SQ.x0, -FRONT], [-1, 0], 206, 0, 1000, Y, lit, 2);
  frontRow(b, [SQ.x0, FRONT], [-1, 0], 206, Math.PI, 1100, Y, lit, 2);
  frontRow(b, [SQ.x0, -24], [0, -1], 56, Math.PI / 2, 1200, Y, lit, 2);
  frontRow(b, [SQ.x1, -8], [0, -1], 72, -Math.PI / 2, 1300, Y, lit, 2);
  frontRow(b, [SQ.x1, 8], [0, 1], 18, -Math.PI / 2, 1350, Y, lit, 2);
  frontRow(b, [11, ARCH_Z], [1, 0], 19, 0, 1400, Y, lit, 2);
  frontRow(b, [-11, ARCH_Z], [-1, 0], 19, 0, 1450, Y, lit, 2);
  frontRow(b, [8, SQ.z1], [1, 0], 22, Math.PI, 1500, Y, lit, 2);
  frontRow(b, [8, SQ.z1 + 2], [0, 1], 360, -Math.PI / 2, 1600, Y, lit, 1);
  frontRow(b, [-8, MM.z1 + 4], [0, 1], 300, Math.PI / 2, 1700, Y, lit, 1);
  frontRow(b, [-8, SQ.z1 + 2], [0, 1], 62, Math.PI / 2, 1750, Y, lit, 2, 2);
  frontRow(b, [36, -8], [1, 0], 330, 0, 1800, Y, lit, 1);
  frontRow(b, [36, 8], [1, 0], 330, Math.PI, 1900, Y, lit, 1);
  arcade(b, -PG_HW, -98, -400, Math.PI / 2, Y, lit);
  arcade(b, PG_HW, -98, -400, -Math.PI / 2, Y, lit);

  // the old city behind the street fronts: rows of houses on a jittered grid, a park or a mosque here and there
  const C = 15;
  for (let gx = -19; gx <= 16; gx++) for (let gz = -16; gz <= 20; gz++) {
    const cx = gx * C, cz = gz * C;
    if (cx > -52 && cx < 52 && cz > -102 && cz < 48) continue;
    if (cx < -28 && Math.abs(cz) < 28) continue;
    if (Math.abs(cx) < 32 && cz < -78) continue;
    if (Math.abs(cx) < 30 && cz > 24) continue;
    if (cx > 28 && Math.abs(cz) < 30) continue;
    if (cx > -128 && cx < -28 && cz > 22 && cz < 98) continue;
    const r = rng(9000 + gx * 131 + gz * 17), dist = Math.hypot(cx, cz), lod = dist < 140 ? 1 : 0;
    if (r() < 0.07) { if (Y < 1000) { b.box([cx, 0.08, cz], [C - 3, 0.16, C - 3], mix("#7FA35A", "#5E8A40", g)); tree(b, [cx, 0, cz], 8 + r() * 4, 3000 + gx * 7 + gz, lod); } continue; }
    if (r() < 0.035) {
      if (r() < fallen(Y)) continue;
      const mc = mix("#F4F1EA", "#8F8A78", wear(Y) * 0.7);
      b.box([cx, 3.5, cz], [10, 7, 10], mc); b.cyl([cx, 7.4, cz], 3.4, 0.8, mc, 12);
      b.put(lathe("nd", [[3.3, 0], [3.6, 1.2], [3.1, 2.6], [1.8, 3.8], [0.5, 4.6], [0.05, 5]], 14), [cx, 7.8, cz], [1, 1, 1], mix("#E8F2E8", "#7E8A70", wear(Y)));
      b.cyl([cx + 5.5, 9, cz + 5.5], 0.8, 18, mc, 8); b.put(lathe("nm", [[0.9, 0], [1.0, 0.5], [0.6, 1.2], [0.05, 1.8]], 8), [cx + 5.5, 18, cz + 5.5], [1, 1, 1], mc);
      continue;
    }
    const parts = r() < 0.6 ? 2 : 1;
    for (let k = 0; k < parts; k++) {
      const w = (C - 2.5) / parts - 0.3, d = C - 3 - r() * 2;
      b.push([cx - (C - 2.5) / 2 + (k + 0.5) * ((C - 2.5) / parts) + (r() - 0.5) + (gz % 2 ? C * 0.35 : 0), 0, cz + (r() - 0.5) * 2.5], pick([0, Math.PI / 2, Math.PI, -Math.PI / 2], r));
      const gw = Math.min(w, d), gd = Math.max(w, d) * 0.9, gf = 1 + Math.floor(1 + Math.pow(r(), 1.6) * 5.5), gc = pick(r() < 0.65 ? REAL : WALLS, r), gkey = `g:${gx}:${gz}:${k}`;
      if (FALLKEYS.has(gkey)) CAPTURE.fallers.push({ m: b.top().clone(), w: gw, d: gd, floors: 7, c: gc, key: gkey });
      else building(b, { w: gw, d: gd, floors: gf, col: gc, seed: 20000 + gx * 977 + gz * 31 + k, lod, shop: false }, Y, lit);
      b.pop();
    }
  }
  // the far city to the horizon
  if (Y < 400) for (let gx = -40; gx <= 40; gx++) for (let gz = -40; gz <= 40; gz++) {
    const cx = gx * 18, cz = gz * 18; if (Math.abs(cx + 20) < 290 && cz > -250 && cz < 310) continue;
    const r = rng(40000 + gx * 211 + gz * 7);
    if (r() < fallen(Y) * 0.9) { b.ball([cx, 0, cz], [6, 2.5, 6], mix("#8C8270", "#5E7A40", g), 0); if (Y >= 60) tree(b, [cx, 1, cz], 6 + 8 * g, 50000 + gx * 3 + gz, 0); continue; }
    const h = 4 + Math.pow(r(), 2.5) * 14, c = mix(mix(pick(REAL, r), "#8F8A78", wear(Y) * 0.6), "#6E7E52", g * 0.3);
    b.box([cx + (r() - 0.5) * 6, h / 2, cz + (r() - 0.5) * 6], [8 + r() * 8, h, 8 + r() * 8], c);
    b.cyl([cx - 2, h + 0.7, cz], 0.8, 1.4, r() < 0.4 ? "#2F6FD6" : "#1E2024", 8);
    if (lit && r() < 0.5) b.box([cx, h * 0.6, cz + 7.1], [6, 0.8, 0.1], "#FFD27A", undefined, "glow");
    if (r() < 0.12 + g * 0.5) tree(b, [cx + 7, 0, cz + 7], 5 + 10 * g, 60000 + gx * 5 + gz, 0);
  }

  // the square's own life: big neem trees, rows of stalls under blue and yellow tarps, parked autos, the crowd
  for (const [x, z, i] of [[-24, -42, 1], [24, -30, 2], [-23, -70, 3], [25, -72, 4], [-25, 20, 5], [24, 18, 6]]) tree(b, [x, 0.1, z], 11 + g * 6, 120 + i, 1);
  const r = rng(321);
  for (let i = 0; i < 70; i++) {
    const side = i % 2 ? 1 : -1, x = side * (16 + (i % 3) * 3.4), z = -18 - Math.floor(i / 6) * 4.9;
    stall(b, [x, 0.1, z], side > 0 ? Math.PI / 2 : -Math.PI / 2, r, Y, lit);
  }
  for (let i = 0; i < 16; i++) stall(b, [-26 + (i % 4) * 2.9, 0.1, 10 + Math.floor(i / 4) * 3.4], 0, r, Y, lit);
  if (Y < 1000) for (let i = 0; i < 22; i++) for (const s of [-1, 1]) auto(b, [s * 27.5, Y >= 60 ? -0.1 : 0.1, -14 - i * 2.9], s > 0 ? Math.PI / 2 : -Math.PI / 2, Y, Y >= 60 ? (r() - 0.5) * 0.3 : 0);

  if (opt.flood) {   // the monsoon flood: brown water over the square and the roads, rings where rain lands
    b.box([0, opt.flood / 2, 0], [1400, opt.flood, 1400], "#7E7A5E");
    const fr = rng(808);
    for (let i = 0; i < 260; i++) { const x = (fr() - 0.5) * 120, z = -100 + fr() * 160; b.ring([x, opt.flood + 0.02, z], 0.4 + fr() * 1.2, 0.05, "#B8B49A", 16); }
  }
  if (opt.monkeys && !opt.noFauna) monkeys(b);
  if (opt.leopard && !opt.noFauna) leopard(b, [1.5, 0.85, 1], -2.9);
  if (Y <= 0) {
    for (let i = 0; i < 600; i++) { const x = (r() - 0.5) * 50, z = SQ.z0 + 4 + r() * (SQ.z1 - SQ.z0 - 6); if (Math.abs(x) < 14.5 && Math.abs(z) < 14.5) continue; person(b, [x, 0.1, z], r() * 6, r); }
    for (let i = 0; i < 380; i++) { const x = -32 - Math.pow(r(), 0.8) * 190, z = (r() - 0.5) * (LANE_HW * 2 - 1.2); if (x < -58 && x > -84) continue; person(b, [x, 0.12, z], r() < 0.5 ? -Math.PI / 2 : Math.PI / 2 + (r() - 0.5), r); }
    for (let i = 0; i < 160; i++) { const z = -86 - r() * 200; person(b, [(r() < 0.5 ? -1 : 1) * (PG_HW - 1 - r() * 2), 0.1, z], r() * 6, r); }
    for (let i = 0; i < 26; i++) cart(b, [-34 - i * 7.3 - r() * 2, 0.12, (i % 2 ? 1 : -1) * (LANE_HW - 1.2)], Math.PI / 2 * (i % 2 ? 1 : -1) + Math.PI / 2, r, Y, lit);
    for (let i = 0; i < 70; i++) bike(b, [-32 - r() * 190, 0.36, (r() < 0.5 ? 1 : -1) * (FRONT - 0.3)], (r() - 0.5) * 0.4 + Math.PI / 2, r, Y);
    for (let i = 0; i < 60; i++) bike(b, [(r() < 0.5 ? -1 : 1) * (PG_HW - 0.8), 0.36, -88 - r() * 220], (r() - 0.5) * 0.4, r, Y);
    const tb = opt.noTraffic ? SINK : b;
    for (let i = 0; i < 40; i++) auto(tb, [(r() < 0.5 ? -1 : 1) * (2 + r() * 4), 0.08, -92 - r() * 280], r() < 0.5 ? 0 : Math.PI, Y);
    for (let i = 0; i < 40; i++) auto(tb, [(r() < 0.5 ? -1 : 1) * (1.8 + r() * 4), 0.08, 32 + r() * 330], r() < 0.5 ? 0 : Math.PI, Y);
    for (let i = 0; i < 40; i++) auto(tb, [36 + r() * 320, 0.08, (r() < 0.5 ? -1 : 1) * (1.8 + r() * 4)], Math.PI / 2 + (r() < 0.5 ? 0 : Math.PI), Y);
  } else if (Y < 60) {
    for (let i = 0; i < 26; i++) cart(b, [-34 - i * 7.3 - r() * 2, 0.12, (i % 2 ? 1 : -1) * (LANE_HW - 1.2)], Math.PI / 2 * (i % 2 ? 1 : -1) + Math.PI / 2 + (r() - 0.5) * 0.3, r, Y, 0);
    for (let i = 0; i < 70; i++) bike(b, [-32 - r() * 190, 0.36, (r() < 0.5 ? 1 : -1) * (FRONT - 0.3)], (r() - 0.5) * 0.4 + Math.PI / 2, r, Y);
    for (let i = 0; i < 60; i++) bike(b, [(r() < 0.5 ? -1 : 1) * (PG_HW - 0.8), 0.36, -88 - r() * 220], (r() - 0.5) * 0.4, r, Y);
    for (let i = 0; i < 40; i++) auto(b, [(r() - 0.5) * 12, 0.08, -92 - r() * 280], r() * 6, Y);
    for (let i = 0; i < 40; i++) auto(b, [(r() - 0.5) * 12, 0.08, 32 + r() * 330], r() * 6, Y);
    for (let i = 0; i < 40; i++) auto(b, [36 + r() * 320, 0.08, (r() - 0.5) * 12], r() * 6, Y);
    for (let i = 0; i < 260; i++) b.box([(r() - 0.5) * 56, 0.15, SQ.z0 + r() * (SQ.z1 - SQ.z0)], [0.3 + r() * 0.3, 0.06, 0.3], pick(["#F2EEE4", "#E5432B", "#2F6FD6", "#F2C230", "#8A7A68"], r), [0, r() * 3, 0]);
    if (opt.dogs && !opt.noFauna) for (let i = 0; i < 7; i++) dog(b, [-1 + r() * 7, 0.1, -55 + r() * 7], -1.2 + r() * 2.4, i);   // the pack, close to camera
    if (!opt.noFauna) for (let i = 0; i < (opt.dogs ? 26 : 12); i++) dog(b, [(r() - 0.5) * (opt.dogs ? 30 : 50), 0.1, -20 - r() * (opt.dogs ? 30 : 55)], r() * 6, i + 7);
    if (!opt.noFauna) for (let i = 0; i < 160; i++) { const a = r() * Math.PI * 2, d = 15 + r() * 14; pigeon(b, [Math.cos(a) * d, 0.1, Math.sin(a) * d - 10], r() * 6, i); }
  } else if (Y < 1000) {
    for (let i = 0; i < 24; i++) auto(b, [(r() - 0.5) * 12, -0.1, -92 - r() * 280], r() * 6, Y, (r() - 0.5) * 0.3);
    for (let i = 0; i < 24; i++) auto(b, [(r() - 0.5) * 12, -0.1, 32 + r() * 330], r() * 6, Y, (r() - 0.5) * 0.3);
  }

  // wires and lamps over Laad Bazaar; festoon lights while people are here
  for (let i = 0; i < 30; i++) {
    const x = -34 - i * 6.6, yA = 6.5 + (i % 3) * 0.6;
    if (Y >= 60 && r() < 0.6) continue;
    if (Y >= 1000) break;
    const sag = Y >= 60 ? 2.5 : 0.8, pts: V3[] = [];
    for (let k = 0; k <= 6; k++) { const u = k / 6; pts.push([x + (Y >= 60 ? u * 2 : 0), yA - sag * 4 * u * (1 - u) - (Y >= 60 ? u * 3 : 0), -FRONT + u * FRONT * 2]); }
    for (let k = 0; k < 6; k++) b.rod(pts[k], pts[k + 1], 0.035, "#26262C");
    if (lit && Y < 1 && i % 2 === 0) for (let k = 1; k < 12; k++) { const u = k / 12; b.ball([x + 1.5, yA + 0.3 - 1.0 * 4 * u * (1 - u), -FRONT + u * FRONT * 2], 0.09, pick(["#FFE08A", "#FF9A5A", "#FFF2C8", "#FF6A8A", "#8AD8FF"], r), 0, undefined, "glow"); }
  }
  for (let i = 0; i < 16; i++) {
    const x = -38 - i * 13, s = i % 2 ? 1 : -1;
    if (Y >= 300) break;
    b.cyl([x, 3.2, s * (FRONT - 0.2)], 0.08, 6.4, "#4A4E58", 6);
    b.box([x, 6.35, s * (FRONT - 1.0)], [0.12, 0.12, 1.6], "#4A4E58");
    b.box([x, 6.2, s * (FRONT - 1.7)], [0.5, 0.2, 0.3], lit && Y < 1 ? "#FFE6B0" : "#8A8E98", undefined, lit && Y < 1 ? "glow" : "solid");
  }
  // street lamps round the square
  if (Y < 300) for (let i = 0; i < 12; i++) for (const s of [-1, 1]) {
    const z = SQ.z0 + 6 + i * 8.5, x = s * 12.5;
    if (Math.abs(z) < 16) continue;
    b.cyl([x, 3.5, z], 0.1, 7, "#3A3E48", 6); b.ball([x, 7.2, z], 0.35, lit && Y < 1 ? "#FFE6B0" : "#C8CCD4", 1, undefined, lit && Y < 1 ? "glow" : "solid");
  }

  // nature coming back
  if (Y >= 1) {
    for (let i = 0; i < Math.round(400 + g * 1400); i++) {
      const k = r(), x = k < 0.35 ? -32 - r() * 200 : k < 0.75 ? (r() - 0.5) * 58 : (r() - 0.5) * 16;
      const z = k < 0.35 ? (r() < 0.5 ? -1 : 1) * (LANE_HW - r() * (g > 0.5 ? 4 : 0.6)) : k < 0.75 ? SQ.z0 + r() * (SQ.z1 - SQ.z0) : -84 - r() * 200;
      if (Math.abs(x) < 13.5 && Math.abs(z) < 13.5) continue;
      tuft(b, [x, 0.1, z], 0.4 + g * 0.9, r);
    }
  }
  if (Y >= 60 && Y < 1000) {
    for (let i = 0; i < 34; i++) { const x = -34 - r() * 190, z = (r() - 0.5) * 6, h = 6 + r() * 9 * g; if (x < -58 && x > -100) continue; if ((opt.collapse || opt.fall?.includes("1100:3")) && x > -68 && x < -34) continue; tree(b, [x, 0.1, z], h, 700 + i, 1); }
    for (let i = 0; i < 26; i++) { const x = (r() - 0.5) * 54, z = SQ.z0 + 4 + r() * (SQ.z1 - SQ.z0 - 6); if (Math.abs(x) < 16 && Math.abs(z) < 16) continue; tree(b, [x, 0.1, z], 7 + r() * 8, 800 + i, 1); }
    for (let i = 0; i < 60; i++) tree(b, [(r() - 0.5) * 14, 0.1, (r() < 0.5 ? 1 : -1) * (90 + r() * 260)], 6 + r() * 9, 900 + i, 1);
    for (let i = 0; i < 12; i++) tree(b, [MM.x0 + r() * (MM.x1 - MM.x0), 0.1, MM.z0 + r() * (MM.z1 - MM.z0)], 7 + r() * 8, 960 + i, 1);
  }
  if (Y >= 400) {
    // the forest: canopy everywhere but a clearing round Charminar, the arch and the hall's broken walls
    for (let gx = -60; gx <= 50; gx++) for (let gz = -60; gz <= 60; gz++) {
      const rr = rng(70000 + gx * 389 + gz * 13), x = gx * 7.5 + (rr() - 0.5) * 6, z = gz * 7.5 + (rr() - 0.5) * 6, dc = Math.hypot(x, z);
      if (dc < 17 + rr() * 4) continue;
      if (Math.abs(x) < 13 && Math.abs(z - ARCH_Z) < 6) continue;
      if (x > -126 && x < -86 && z > 26 && z < 94) continue;
      const far = Math.hypot(x, z + 80) > 300;
      if (far && rr() < 0.55) continue;
      if (rr() > 0.35 + wild * 0.65) continue;
      tree(b, [x, 0, z], (11 + rr() * 11) * (dc < 30 ? 0.75 : 1) * (0.55 + 0.45 * wild), 80000 + gx * 1000 + gz, far ? 0 : 1, forest);
    }
    for (let i = 0; i < 90; i++) { const a = R() * Math.PI * 2, d = 14 + R() * 6; b.ball([Math.cos(a) * d, 0.2, Math.sin(a) * d], [1 + R() * 1.5, 0.8 + R(), 1 + R() * 1.5], pick(GREENS, R), 1); }
  }
}
