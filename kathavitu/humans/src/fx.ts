// The moving parts of the Charminar film, rebuilt every frame as small geometry over the static diorama: fire that
// spreads shop to shop with flickering flames, embers and smoke; floodwater rising with debris drifting and rain
// ringing its surface; the crowd dissolving into light; pigeons bursting into the air; the dog pack; macaques on
// the galleries; the leopard under the arch; kites wheeling; lightning; sparkles on the glass bangle.
import { bird, dog, DogPose, leopard, macaque, pigeon } from "./animals";
import { Builder, clamp01, mix, pick, rng, sm, V3 } from "./build";
import { Emitter, Faller, fallingAt } from "./city";
import { Cam } from "./stage";

const FIRE = ["#FF5A14", "#FF7A1E", "#FF9A2A", "#FFC23A", "#FFE07A"];

// ---------- fire ----------
// each emitter ignites at ign(e) seconds; flames grow over a second, then dance; embers lift off; smoke billows and leans
export function fire(b: Builder, emit: Emitter[], t: number, ign: (e: Emitter) => number, smokeOnly = false) {
  emit.forEach((e, i) => {
    const r = rng(i * 31 + 7), age = t - ign(e);
    if (age < 0) return;
    const g = sm(age / 1.2);
    if (!smokeOnly) {
      for (let k = 0; k < 7; k++) {
        const fl = 0.65 + 0.35 * Math.sin(t * (9 + k) + k * 2 + i), h = (3 + r() * 5) * g * fl, x = (r() - 0.5) * e.w * 0.8, z = (r() - 0.5) * 6;
        b.cone([e.roof[0] + x, e.roof[1] + h / 2, e.roof[2] + z], (0.8 + r() * 1.1) * g, h, FIRE[(k + Math.floor(t * 8)) % FIRE.length], 7, [(r() - 0.5) * 0.25, 0, Math.sin(t * 3 + k) * 0.12], "glow");
      }
      for (let k = 0; k < 4; k++) { const fl = 0.7 + 0.3 * Math.sin(t * 11 + k + i), h = (1.6 + r() * 1.6) * g * fl; b.cone([e.front[0] + (r() - 0.5) * e.w * 0.7, e.front[1] + h / 2 - 0.6, e.front[2]], 0.5 * g, h, FIRE[(k + i) % 5], 6, [0, 0, 0], "glow"); }
      for (let k = 0; k < 10; k++) { const u = (t * 0.6 + r()) % 1, sx = (r() - 0.5) * 8; b.ball([e.roof[0] + sx + u * 6, e.roof[1] + 2 + u * 22, e.roof[2] + (r() - 0.5) * 6 - u * 3], 0.12 * (1 - u) + 0.03, pick(["#FFB43A", "#FFE07A", "#FF7A1E"], r), 0, undefined, "glow"); }
    }
    // smoke: puffs born at the roof, rising, swelling, leaning downwind, greying as they thin
    for (let k = 0; k < 10; k++) {
      const u = (t * 0.12 + k / 10 + r() * 0.1) % 1;
      if (age < u * 8) continue;
      const R = (1.6 + u * 7) * (0.6 + 0.4 * g), c = mix(smokeOnly ? "#6A6460" : "#2E2A2A", "#8A827E", u);
      b.ball([e.roof[0] + u * 26 + (r() - 0.5) * 3, e.roof[1] + 3 + u * 42, e.roof[2] - u * 10 + (r() - 0.5) * 3], R, c, 2, undefined, u < 0.25 ? "solid" : "haze");
    }
  });
}

// ---------- collapses: each faller starts at its own time and takes `dur` seconds to come down ----------
export function collapses(b: Builder, fallers: Faller[], t: number, start: (f: Faller, i: number) => number, dur = 2.6, plume = 1) {
  fallers.forEach((f, i) => {
    b.stack.push(b.top().clone().multiply(f.m));
    fallingAt(b, f.w, f.d, f.floors, f.c, clamp01((t - start(f, i)) / dur), i + 1, plume);
    b.pop();
  });
}

// ---------- the crowd turning to light: each figure brightens, lifts, and breaks into rising motes ----------
export function ghosts(b: Builder, people: [V3, number][], t: number) {
  people.forEach(([p, ry], i) => {
    const r = rng(i * 17 + 3), d = r() * 0.9, u = clamp01((t - d) / 1.1);
    if (u >= 1) return;
    const s = 1 - sm(u), lift = u * 2.2;
    b.push([p[0], p[1] + lift, p[2]], ry, Math.max(0.01, s));
    b.cyl([0, 0.6, 0], 0.22, 1.2, "#D8F6FF", 6, 0.8, undefined, "glow"); b.ball([0, 1.62, 0], 0.15, "#FFFFFF", 0, undefined, "glow");
    b.pop();
    for (let k = 0; k < 4; k++) { const v = clamp01(u * 1.3 - k * 0.1); if (v <= 0 || v >= 1) continue; b.ball([p[0] + (r() - 0.5) * 1.2 * v, p[1] + 1 + v * 6 + k * 0.4, p[2] + (r() - 0.5) * 1.2 * v], 0.07 * (1 - v) + 0.02, k % 2 ? "#BFEFFF" : "#FFF6D8", 0, undefined, "glow"); }
  });
}

// ---------- pigeons: a flock bursting up off the square and wheeling away ----------
export function pigeonBurst(b: Builder, t: number, n = 70) {
  for (let i = 0; i < n; i++) {
    const r = rng(i * 13 + 1), x0 = (r() - 0.5) * 40, z0 = -18 - r() * 50, d = r() * 0.6, u = Math.max(0, t - d);
    if (u <= 0) { pigeon(b, [x0, 0.1, z0], r() * 6, t, i); continue; }
    const a = r() * Math.PI * 2, sp = 3 + r() * 4;
    pigeon(b, [x0 + Math.cos(a) * u * sp + u * u * 0.8, 0.1 + u * (3 + r() * 3) + u * u * 1.2, z0 + Math.sin(a) * u * sp], -a, t, i, 1);
  }
}
// pigeons pecking about the square
export function pigeonsPeck(b: Builder, t: number, n = 60, c: V3 = [0, 0, -40], spread = 30) {
  for (let i = 0; i < n; i++) { const r = rng(i * 19 + 5); pigeon(b, [c[0] + (r() - 0.5) * spread, c[1] + 0.1, c[2] + (r() - 0.5) * spread * 0.8], r() * 6, t, i); }
}

// ---------- the dog pack trotting across the square toward the camera, a few resting ----------
export function dogPack(b: Builder, t: number) {
  for (let i = 0; i < 7; i++) {
    const r = rng(i * 23 + 9), x = -2 + r() * 8, z0 = -50 - r() * 5, sp = 1.3 + r() * 0.3;
    dog(b, [x + Math.sin(t * 0.4 + i) * 0.4, 0.1, z0 - t * sp], -Math.PI / 2 + (r() - 0.5) * 0.3, t, i + 1, i % 3 === 0 ? "trot" : "walk");
  }
  const POSE: DogPose[] = ["sit", "lie", "sniff", "sit", "lie"];
  for (let i = 0; i < 9; i++) { const r = rng(i * 29 + 4); dog(b, [(r() - 0.5) * 26, 0.1, -22 - r() * 30], r() * 6, t, i + 20, POSE[i % 5]); }
}

// ---------- macaques on the galleries of the north-west minaret and along the parapet ----------
export function troop(b: Builder, t: number) {
  const r = rng(515);
  for (let i = 0; i < 5; i++) { const a = 1.25 * Math.PI + (i - 2) * 0.28; macaque(b, [-10 + Math.cos(a) * 3.0, 34.3, -10 + Math.sin(a) * 3.0], -a + Math.PI / 2 + (r() - 0.5) * 1.2, t, i); }
  for (const [mx, mz] of [[10, -10], [-10, 10], [10, 10]] as [number, number][]) for (let i = 0; i < 2; i++) { const a = r() * Math.PI * 2; macaque(b, [mx + Math.cos(a) * 3, 34.3, mz + Math.sin(a) * 3], -a + Math.PI / 2, t, 10 + i); }
  for (let i = 0; i < 8; i++) macaque(b, [-8 + r() * 16, 34.1, -9.6], Math.PI + (r() - 0.5), t, 20 + i);
}

// ---------- the leopard crossing under the arch ----------
export function leopardWalk(b: Builder, t: number, night = 0) { leopard(b, [-4.2 + t * 0.95, 0.85, 1.5], 0.05, t, night); }

// ---------- kites wheeling high over the square ----------
export function kites(b: Builder, t: number, n = 9, c: V3 = [0, 60, 0]) {
  for (let i = 0; i < n; i++) { const r = rng(i * 37 + 2), R = 20 + r() * 40, w = (0.12 + r() * 0.1) * (i % 2 ? 1 : -1), a = r() * 6 + t * w; bird(b, [c[0] + Math.cos(a) * R, c[1] + r() * 25, c[2] + Math.sin(a) * R], -a - Math.sign(w) * Math.PI / 2, t, i, 2.5); }
}

// ---------- flood: brown water rising, rings where rain lands, debris drifting with the current ----------
export function flood(b: Builder, level: number, t: number) {
  if (level <= 0.02) return;
  b.box([0, level / 2, 0], [1400, level, 1400], "#5E6A66");
  // the sky caught on the water: long pale streaks drifting
  const rs = rng(77); for (let i = 0; i < 90; i++) b.box([(rs() - 0.5) * 120 + Math.sin(t * 0.5 + i) * 0.5, level + 0.015, -110 + rs() * 170], [2 + rs() * 7, 0.01, 0.12 + rs() * 0.2], "#9AA8AC");
  const r = rng(808);
  for (let i = 0; i < 320; i++) { const x = (r() - 0.5) * 120, z = -110 + r() * 170, u = (t * 1.5 + r()) % 1; b.ring([x, level + 0.02, z], 0.2 + u * 1.4, 0.05, mix("#D8E0E0", "#6E7A78", u), 16); }
  for (let i = 0; i < 70; i++) {
    const x = (r() - 0.5) * 100 + t * (0.6 + r() * 0.8), z = -100 + r() * 150, bob = Math.sin(t * 2 + i) * 0.05, kind = i % 5;
    if (kind === 0) b.cyl([x, level + 0.05 + bob, z], 0.12, 0.6, pick(["#86C4E4", "#E8E8E4", "#3E9A5A"], r), 8, 1, [Math.PI / 2, r() * 3, 0]);
    else if (kind === 1) b.box([x, level + 0.06 + bob, z], [0.6, 0.12, 0.6], pick(["#E5432B", "#2F7FD0", "#F2C230"], r), [0, r() * 3, 0.1]);
    else if (kind === 2) b.box([x, level + 0.1 + bob, z], [1.8, 0.15, 0.2], "#6E5038", [0, r() * 3, 0]);
    else b.ball([x, level + 0.02 + bob, z], [0.3, 0.08, 0.3], pick(["#F2EEE4", "#2F7FD0", "#E85A8A"], r), 0);
  }
}

// ---------- rain falling past the camera, lightning, stars ----------
export function rain(b: Builder, cam: Cam, t: number, n = 1100) {
  const r = rng(99), [px, py, pz] = cam.pos, [tx, ty, tz] = cam.target, d = Math.hypot(tx - px, ty - py, tz - pz), f: V3 = [(tx - px) / d, (ty - py) / d, (tz - pz) / d];
  for (let i = 0; i < n; i++) {
    const s = 3 + Math.pow(r(), 1.5) * 90, L = 0.6 + s * 0.02, x = px + f[0] * s + (r() - 0.5) * s * 0.9, z = pz + f[2] * s + (r() - 0.5) * s * 0.9;
    const span = s * 1.6, y = py + f[1] * s + span / 2 - (((r() * span + t * (14 + s * 0.3)) % span));
    b.rod([x, y, z], [x + L * 0.15, y - L, z], 0.004 + s * 0.0004, "#AEBCCA", "glow");
  }
}
export function bolt(b: Builder, top: V3, bottom: V3, seed = 66) {
  const r = rng(seed), n = 12; let p = top;
  for (let i = 1; i <= n; i++) {
    const k = i / n, q: V3 = [top[0] + (bottom[0] - top[0]) * k + (i < n ? (r() - 0.5) * 9 : 0), top[1] + (bottom[1] - top[1]) * k, top[2] + (bottom[2] - top[2]) * k + (i < n ? (r() - 0.5) * 6 : 0)];
    b.rod(p, q, 0.9, "#F4F8FF", "glow");
    if (i % 4 === 2) { let a = q; for (let j = 0; j < 3; j++) { const c: V3 = [a[0] + 4 + r() * 5, a[1] - 6 - r() * 5, a[2] + (r() - 0.5) * 5]; b.rod(a, c, 0.4, "#DCE6FF", "glow"); a = c; } }
    p = q;
  }
  b.ball(bottom, 3, "#FFF6D8", 1, undefined, "glow");
}
export function stars(b: Builder, t = 0) {
  const r = rng(7);
  for (let i = 0; i < 700; i++) { const a = r() * Math.PI * 2, e = Math.asin(0.08 + r() * 0.9), R = 1600, tw = 0.75 + 0.25 * Math.sin(t * (2 + r() * 3) + i); b.ball([Math.cos(a) * Math.cos(e) * R, Math.sin(e) * R, Math.sin(a) * Math.cos(e) * R], (1.2 + r() * 2.6) * tw, pick(["#FFFFFF", "#DDE6FF", "#FFF2D8"], r), 0, undefined, "glow"); }
}
// a chunk of the parapet breaking off and falling (the "will it fall?" beat)
export function chunk(b: Builder, t: number, t0: number) {
  const u = Math.max(0, t - t0), y = Math.max(1.2, 33.4 - 4.9 * u * u);
  b.box([-6 + u * 0.4, y, -9.9 - u * 0.8], [0.9, 0.6, 0.5], "#B8AA8C", [u * 2.5, u, u * 1.5]);
  if (y <= 1.3) for (let i = 0; i < 8; i++) { const r = rng(i + 40), v = Math.min(1, (u - 2.55) * 2); b.ball([-6 + (r() - 0.5) * 3 * v, 1 + v * 1.5 * r(), -12 + (r() - 0.5) * 3 * v], 0.5 + v, "#CDBFA4", 1); }
}
// glints running round the bangle
export function glints(b: Builder, t: number) {
  for (let i = 0; i < 5; i++) { const a = t * 1.4 + i * 1.26, s = 0.006 + 0.01 * Math.max(0, Math.sin(t * 3 + i * 2)); b.ball([0.2 + Math.cos(a) * 0.17, 2.55 + Math.sin(a) * 0.17 * 0.97, 1.36], s, "#FFFFFF", 1, undefined, "glow"); }
}

// ---------- the living city before the vanish ----------
// the crowd walking: every captured figure keeps its place at the instant of the vanish (T0) and walks through it,
// along the lane in Laad Bazaar, up and down Pathergatti, wandering in the square; arms and legs swing
const SH = ["#3F8F8A", "#E0A63A", "#C85A6A", "#5A6FB0", "#7A9A4A", "#2F6FD6", "#E5432B", "#F2EEE4", "#2A2A33"];
const SA = ["#C2185B", "#E5432B", "#2E9A62", "#F2C230", "#7B3FB0", "#1F8FA0", "#F28A1D"];
const SK = ["#C98A62", "#B07850", "#D9A07A", "#8E5A3A"];
export const walkerAt = (p: V3, i: number, T: number, T0: number): [V3, number] => {
  const r = rng(i * 41 + 11), lane = p[0] < -30 && Math.abs(p[2]) < 5, pg = p[2] < -84, dir = r() < 0.5 ? 1 : -1, sp = 0.9 + r() * 0.6;
  const a = lane ? (dir > 0 ? 0 : Math.PI) : pg ? (dir > 0 ? Math.PI / 2 : -Math.PI / 2) : r() * Math.PI * 2, d = (T - T0) * sp * (lane || pg ? 1 : 0.6);
  return [[p[0] + Math.cos(a) * d, p[1], p[2] + Math.sin(a) * d], a];
};
export function walkers(b: Builder, people: [V3, number][], T: number, T0: number) {
  people.forEach((p0, i) => {
    const [p, a] = walkerAt(p0[0], i, T, T0), r = rng(i * 7 + 2), woman = r() < 0.45, c = woman ? pick(SA, r) : pick(SH, r), skin = pick(SK, r);
    const ph = T * 7 + i, sw = Math.sin(ph) * 0.45, bob = Math.abs(Math.cos(ph)) * 0.04;
    b.push([p[0], p[1] + bob, p[2]], -a);
    if (woman) { b.cyl([0, 0.62, 0], 0.26, 1.24, c, 8, 0.7); b.cyl([0, 1.3, 0], 0.2, 0.42, c, 8, 0.9); }
    else { for (const s of [-1, 1]) { b.push([0, 0.9, s * 0.1]); b.box([Math.sin(sw * s) * 0.2, -0.45, 0], [0.18, 0.9, 0.16], "#34405A", [0, 0, sw * s]); b.pop(); } b.cyl([0, 1.18, 0], 0.22, 0.62, c, 8, 0.85); }
    for (const s of [-1, 1]) b.box([-Math.sin(sw * s) * 0.15, 1.12, s * 0.27], [0.1, 0.55, 0.1], woman ? skin : c, [0, 0, -sw * s * 0.8]);
    b.ball([0, 1.66, 0], 0.15, skin, 1); b.ball([-0.02, 1.72, 0], [0.155, 0.11, 0.155], "#1C1A18", 1);
    b.pop();
  });
}
// autos on the roads: up and down Pathergatti and the south road, along the east road, each at its own pace
export function traffic(b: Builder, T: number, autoFn: (b: Builder, p: V3, ry: number, Y: number) => void) {
  for (let i = 0; i < 90; i++) {
    const r = rng(i * 53 + 7), road = i % 3, dir = r() < 0.5 ? 1 : -1, sp = (4 + r() * 4) * dir, off = r(), lane = dir * (2 + r() * 3);
    if (road === 0) { const z = -92 - (((off * 280 + T * sp) % 280) + 280) % 280; autoFn(b, [lane, 0.08, z], dir > 0 ? -Math.PI / 2 : Math.PI / 2, 0); }
    else if (road === 1) { const z = 32 + (((off * 330 + T * sp) % 330) + 330) % 330; autoFn(b, [-lane, 0.08, z], dir > 0 ? -Math.PI / 2 : Math.PI / 2, 0); }
    else { const x = 36 + (((off * 320 + T * sp) % 320) + 320) % 320; autoFn(b, [x, 0.08, lane], dir > 0 ? 0 : Math.PI, 0); }
  }
}
// steam curling up off the chai glasses (stall origin and facing as placed in the film)
export function steam(b: Builder, T: number, p: V3, ry: number) {
  b.push(p, ry);
  for (let i = 0; i < 7; i++) {
    const x = 0.02 + (i % 5) * 0.15, z = 0.02 + Math.floor(i / 5) * 0.22;
    for (let k = 0; k < 30; k++) { const u = (T * 0.3 + k / 30 + i * 0.13) % 1, h = u * 0.3, w = Math.sin(T * 2 + i + u * 7) * 0.02 * u * 2; b.ball([x + w, 1.21 + h, z + Math.cos(T * 1.5 + i + u * 5) * 0.012 * u * 2], (0.008 + u * 0.016) * (1 - u * 0.7), "#FFF4E6", 1, undefined, "haze"); }
  }
  b.pop();
}
// dust motes drifting in the light, for the close-ups
export function motes(b: Builder, T: number, c: V3, R: number, n = 60, col = "#FFF2D0") {
  for (let i = 0; i < n; i++) {
    const r = rng(i * 13 + 5), x = c[0] + (r() - 0.5) * R * 2 + Math.sin(T * 0.3 + i) * R * 0.15, y = c[1] + (r() - 0.5) * R * 1.6 + ((T * 0.05 * (0.5 + r())) % 0.4) * R - 0.2 * R, z = c[2] + (r() - 0.5) * R;
    b.ball([x, y, z], R * 0.004 * (0.5 + r()), col, 0, undefined, "glow");
  }
}
