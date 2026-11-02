// The close-up sets of "Manushulu okkasaariga maayam aithe?": the chai stall in Laad Bazaar, the bangle shop with its
// wall clock, the rebar cutaway (why concrete falls), Charminar's granite and lime (why it doesn't), and the soil that
// keeps our plastic and, at the very end, one glass bangle. Each is built in metres around its own origin.
import { Builder, clamp01, lathe, mix, pick, rng, V3 } from "./build";

const BANGLE = ["#E5432B", "#F2C230", "#2F6FD6", "#2EA05A", "#C2185B", "#F28A1D", "#8E44AD", "#16A3A3", "#D4AF37", "#E83E8C"];

// ---------- the chai stall: a steel counter, a kettle on a flame, a tray of glasses, steam ----------
export function chaiStall(b: Builder, p: V3, ry: number, Y: number, lit: number, stillSteam = true) {
  const r = rng(77), steam = Y < 0.01 && stillSteam;
  b.push(p, ry);
  b.box([0, 0.5, 0], [2.2, 1.0, 0.9], "#5A6470");
  b.box([0, 1.02, 0], [2.3, 0.05, 1.0], "#C8CED4");
  b.box([-0.6, 1.05, 0.1], [0.5, 0.05, 0.4], "#2A2A30");
  b.cyl([-0.6, 1.2, 0.1], 0.2, 0.28, "#B8BEC6", 14, 0.85);
  b.cyl([-0.6, 1.36, 0.1], 0.05, 0.08, "#8A9098", 8);
  b.rod([-0.42, 1.25, 0.1], [-0.28, 1.36, 0.1], 0.03, "#8A9098");
  if (lit) for (let i = 0; i < 5; i++) b.cone([-0.6 + (r() - 0.5) * 0.2, 1.08, 0.1 + (r() - 0.5) * 0.2], 0.04, 0.1, i % 2 ? "#5AB0FF" : "#FFB43A", 5, undefined, "glow");
  b.box([0.35, 1.06, 0.15], [0.9, 0.03, 0.5], "#9AA0A8");
  for (let i = 0; i < 10; i++) {
    const x = 0.02 + (i % 5) * 0.15, z = 0.02 + Math.floor(i / 5) * 0.22, tipped = Y > 0 && i === 3;
    // a cutting-chai glass: amber with tea, a pale rim; thin curls of steam
    b.cyl([x, 1.13, z], 0.04, 0.11, tipped ? "#E0E6EA" : "#D49A52", 10, 1.2, tipped ? [0, 0, 1.4] : undefined);
    if (!tipped) { b.cyl([x, 1.185, z], 0.048, 0.012, "#F4F0E8", 10, 1); b.cyl([x, 1.18, z], 0.043, 0.012, Y > 0.05 ? "#5A3A20" : "#9A5A26", 10, 1); }
    if (steam && i < 7) { const ph = r() * 6; for (let k = 0; k < 9; k++) b.ball([x + Math.sin(ph + k * 0.9) * 0.012 * k * 0.4, 1.21 + k * 0.022, z + Math.cos(ph + k * 0.7) * 0.008 * k * 0.3], 0.007 - k * 0.0004, "#FFF4E6", 0, undefined, "glow"); }
  }
  if (Y > 0) b.box([0.5, 1.045, 0.42], [0.35, 0.005, 0.2], "#B87A3A");   // spilt chai
  b.cyl([0.95, 1.12, -0.2], 0.08, 0.14, "#E8E0D0", 10);
  for (let i = 0; i < 4; i++) b.box([0.95, 1.22 + i * 0.012, -0.2], [0.12, 0.01, 0.06], pick(["#F2C230", "#E5432B"], r));
  b.cyl([-1.05, 1.6, -0.4], 0.03, 1.2, "#555", 4); b.cyl([1.05, 1.6, -0.4], 0.03, 1.2, "#555", 4);
  b.box([0, 2.2, -0.1], [2.6, 0.05, 1.3], "#2F7FD0", [0.18, 0, 0]);
  if (lit) b.ball([0.2, 1.95, 0], 0.07, "#FFE6B0", 1, undefined, "glow");
  b.pop();
}

// ---------- the bangle shop: a turquoise wall, the clock, shelves of glass bangles on poles, a bulb ----------
export function clockShop(b: Builder, stopped: boolean, hands = true) {
  const r = rng(31), dust = stopped ? 0.38 : 0, D = (c: string) => mix(c, "#9A9488", dust);
  b.box([0, 2, -0.1], [6, 4.4, 0.2], D("#2E9C94"));
  b.box([-2.9, 2, 1.2], [0.2, 4.4, 2.8], D("#24857E")); b.box([2.9, 2, 1.2], [0.2, 4.4, 2.8], D("#24857E"));
  b.box([0, 4.1, 1.2], [6, 0.2, 2.8], D("#E8E0CC")); b.box([0, -0.05, 1.2], [6, 0.1, 2.8], D("#8A6A4A"));
  // the clock: a wooden rim, a cream face, twelve marks, the hands (7:42 now; stopped at 4:20 once its battery died)
  const cx = 0.25, cy = 2.55, R = 0.32;
  b.cyl([cx, cy, 0.04], R + 0.04, 0.08, D("#6E4A2E"), 32, 1, [Math.PI / 2, 0, 0]);
  b.cyl([cx, cy, 0.07], R, 0.06, stopped ? "#D8CCAA" : "#F6F0E0", 32, 1, [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; b.box([cx + Math.sin(a) * R * 0.84, cy + Math.cos(a) * R * 0.84, 0.105], i % 3 ? [0.015, 0.04, 0.01] : [0.025, 0.065, 0.01], "#2A2420", [0, 0, -a]); }
  if (hands) clockHands(b, stopped ? 4 : 7, stopped ? 20 : 42, stopped ? 37 : 13);
  // calendar, a framed picture
  b.box([-0.75, 2.6, 0.02], [0.36, 0.5, 0.02], D("#F4F0E8")); b.box([-0.75, 2.8, 0.035], [0.36, 0.1, 0.02], D("#E5432B"));
  for (let i = 0; i < 4; i++) b.box([-0.75, 2.5 - i * 0.07 + 0.05, 0.035], [0.28, 0.025, 0.01], D("#C8C0B4"));
  // shelves of bangle poles, left and right of the clock, and a glass counter below
  for (const sx of [-1, 1]) for (let row = 0; row < 3; row++) {
    const y = 0.95 + row * 0.42, x0 = sx < 0 ? -2.6 : 0.9;
    b.box([x0 + 0.85, y - 0.02, 0.18], [1.8, 0.04, 0.34], D("#8A6A4A"));
    if (sx > 0 && row === 2) continue;
    for (let k = 0; k < 9; k++) {
      const x = x0 + 0.08 + k * 0.2, c1 = pick(BANGLE, r), c2 = pick(BANGLE, r);
      b.cyl([x, y + 0.17, 0.18], 0.008, 0.34, "#5A5048", 4);
      for (let j = 0; j < 22; j++) b.torus([x, y + 0.02 + j * 0.0145, 0.18], 0.034, 0.12, D(j % 7 === 0 ? "#D4AF37" : j < 11 ? c1 : c2), [Math.PI / 2, 0, 0]);
    }
  }
  b.box([0, 0.42, 0.9], [4.2, 0.84, 0.6], D("#6E5038"));
  b.box([0, 0.86, 0.9], [4.2, 0.04, 0.6], stopped ? "#A8B0AA" : "#CFE8EE");
  for (let i = 0; i < 26; i++) b.torus([-1.9 + i * 0.15, 0.9, 0.85 + (i % 2) * 0.12], 0.04, 0.14, D(pick(BANGLE, r)), [Math.PI / 2, 0, 0]);
  // the bulb on its cord; cobwebs once nobody dusts
  b.rod([1.3, 4.0, 0.8], [1.3, 3.4, 0.8], 0.01, "#222");
  b.ball([1.3, 3.33, 0.8], 0.07, stopped ? "#B8B4A8" : "#FFE8B0", 1, undefined, stopped ? "solid" : "glow");
  if (stopped) for (let i = 0; i < 9; i++) b.rod([2.8, 4.0, 0.0], [2.8 - 0.3 - r() * 0.4, 4.0 - r() * 0.6, 0.02 + i * 0.05], 0.004, "#E8E8E4", "glow");
}

// the clock's hands at h:m:s (the second hand ticks; it stops when the battery dies)
export function clockHands(b: Builder, hh: number, mm: number, ss: number) {
  const cx = 0.25, cy = 2.55, R = 0.32;
  const ah = ((hh + mm / 60) / 12) * Math.PI * 2, am = ((mm + ss / 60) / 60) * Math.PI * 2, as = (Math.floor(ss) / 60) * Math.PI * 2;
  b.box([cx + Math.sin(ah) * R * 0.25, cy + Math.cos(ah) * R * 0.25, 0.115], [0.03, R * 0.5, 0.012], "#1A1614", [0, 0, -ah]);
  b.box([cx + Math.sin(am) * R * 0.36, cy + Math.cos(am) * R * 0.36, 0.125], [0.02, R * 0.72, 0.012], "#1A1614", [0, 0, -am]);
  b.box([cx + Math.sin(as) * R * 0.38, cy + Math.cos(as) * R * 0.38, 0.135], [0.006, R * 0.8, 0.008], "#E5432B", [0, 0, -as]);
  b.cyl([cx, cy, 0.14], 0.025, 0.03, "#1A1614", 12, 1, [Math.PI / 2, 0, 0]);
}

// ---------- the rebar cutaway: two columns, new and after 25 monsoons ----------
export function rebarSet(b: Builder, k = 1) {
  const r = rng(12), K = (a: number, z: number) => Math.max(0, Math.min(1, (k - a) / (z - a)));
  b.box([0, -0.1, 0], [8, 0.2, 5], "#C8BCA8");
  for (const [x, old] of [[-1.25, false], [1.25, true]] as [number, boolean][]) {
    b.push([x, 0, 0]);
    const con = old ? mix("#C9C6BE", "#A8A49A", K(0, 0.5)) : "#C9C6BE", steel = old ? mix("#6E747C", "#8A3E18", K(0, 0.4)) : "#6E747C";
    // the column, cut away at the front right to show the bars inside
    b.box([0, 2, -0.3], [1.2, 4, 0.6], con); b.box([-0.3, 2, 0.3], [0.6, 4, 0.6], con);
    for (const [bx, bz] of [[-0.38, -0.38], [0.38, -0.38], [-0.38, 0.38], [0.38, 0.38]]) b.cyl([bx, 2, bz], 0.06, 4.05, steel, 10);
    for (let y = 0.3; y < 4; y += 0.45) for (const [ax, az, bx, bz] of [[-0.38, 0.38, 0.38, 0.38], [0.38, 0.38, 0.38, -0.38]]) b.rod([ax, y, az], [bx, y, bz], 0.025, steel);
    if (old) {
      // rust swelling round the bars, cracks running out to the surface, spalled chunks, water getting in
      // water seeps in first, then rust blooms and swells round the bars, cracks race out, and chunks burst off
      for (let i = 0; i < 12; i++) { const y0 = 1 + r() * 3, u = (k * 3 + r()) % 1; b.ball([-0.5 + r() * 0.3, y0 - u * 0.8, 0.65], 0.04, "#5AB4FF", 0, undefined, "glow"); }
      for (let i = 0; i < 46; i++) { const g = K(0.15 + r() * 0.3, 0.9); if (g > 0) b.ball([0.38 + (r() - 0.5) * 0.12, 0.2 + r() * 3.6, 0.38 + (r() - 0.5) * 0.12], (0.04 + r() * 0.09) * g, pick(["#B8541E", "#8A3E18", "#D06A2A"], r), 0); else { r(); r(); r(); r(); } }
      for (let i = 0; i < 14; i++) { const y = 0.4 + r() * 3.2, g = K(0.35 + i * 0.025, 0.75 + i * 0.015); const l1 = (0.4 + r() * 0.5) * g, l2 = (0.4 + r() * 0.4) * g, a1 = r() - 0.5, x2 = -0.3 + r() * 0.6, z1 = -0.1 + r() * 0.6, a2 = r() - 0.5;
        if (g > 0) { b.box([-0.62, y, z1], [0.02, l1, 0.03], "#2A2622", [a1, 0, 0]); b.box([x2, y, 0.62], [l2, 0.03, 0.02], "#2A2622", [0, 0, a2]); } }
      for (let i = 0; i < 8; i++) { const t0 = 0.7 + i * 0.03, u = K(t0, t0 + 0.12), x = -0.2 + r() * 1.2, zz = 0.8 + r() * 0.8, sx = 0.15 + r() * 0.2, sz = 0.12 + r() * 0.15, ra = [r(), r(), r()] as V3;
        if (u > 0) b.box([0.62 + (x - 0.62) * u, 0.08 + (2 + i * 0.2) * (1 - u * u), 0.62 + (zz - 0.62) * u], [sx, 0.08, sz], con, [ra[0] * u, ra[1], ra[2] * u]); }
    }
    b.pop();
  }
}

// ---------- Charminar's wall in section: granite blocks in lime mortar under lime stucco, no steel anywhere ----------
export function graniteSet(b: Builder) {
  const r = rng(21);
  b.box([0, -0.1, 0], [8, 0.2, 5], "#C8BCA8");
  b.box([0, 1.6, -0.05], [3.9, 3.2, 1.3], "#EDE4D0");
  for (let row = 0; row < 7; row++) {
    let x = -1.95; const y = 0.25 + row * 0.45;
    while (x < 1.9) { const w = 0.5 + r() * 0.5; const ww = Math.min(w, 1.95 - x); b.box([x + ww / 2, y, 0.62], [ww - 0.05, 0.4, 0.06], pick(["#9A968E", "#8A867E", "#AAA59A", "#7E7A72"], r)); x += w; }
  }
  // stucco still on the upper left, with an arch moulding
  b.box([-1.0, 2.7, 0.67], [1.9, 1.0, 0.04], "#F2E6CC");
  b.box([-1.0, 2.2, 0.7], [1.9, 0.08, 0.04], "#D8C6A2");
  // the cut end: solid stone right through
  for (let row = 0; row < 7; row++) for (let k = 0; k < 3; k++) b.box([1.97, 0.25 + row * 0.45, 0.4 - k * 0.45], [0.04, 0.4, 0.4], pick(["#9A968E", "#8A867E", "#AAA59A"], r));
}

// ---------- the soil, cut open: what stays after 500 and 1,000 years ----------
export function soilSet(b: Builder, Y: number) {
  const r = rng(Y), old = Y >= 1000;
  const layers: [string, number, number][] = [["#5A3E28", 3.0, 2.3], ["#7A5434", 2.3, 1.3], ["#A0663A", 1.3, 0]];
  for (const [c, y1, y0] of layers) b.box([0, (y0 + y1) / 2, 0], [4, y1 - y0, 2.4], c);
  for (let i = 0; i < 70; i++) b.ball([-1.9 + r() * 3.8, 0.1 + r() * 2.7, 1.22], [0.05 + r() * 0.12, 0.04 + r() * 0.08, 0.03], pick(["#8A8478", "#6E685E", "#B0A890"], r), 0);
  // roots from the forest above
  for (let i = 0; i < 9; i++) { let p: V3 = [-1.8 + r() * 3.6, 3.0, 1.23]; for (let k = 0; k < 5; k++) { const q: V3 = [p[0] + (r() - 0.5) * 0.5, p[1] - 0.25 - r() * 0.3, 1.23]; b.rod(p, q, 0.035 - k * 0.005, "#4A3222"); p = q; } }
  for (let i = 0; i < 60; i++) b.cone([-1.95 + r() * 3.9, 3.12, -1.1 + r() * 2.3], 0.05, 0.3 + r() * 0.3, pick(["#4F8A3C", "#6FA34A", "#3F7A36"], r), 4);
  // what we left: a bottle, a bag, a slipper — whole at 500 years, broken into fragments by 1,000
  if (!old) {
    b.push([-0.25, 1.75, 1.22], 0, 1);
    b.put(lathe("bottle", [[0.001, 0], [0.16, 0], [0.17, 0.05], [0.17, 0.5], [0.12, 0.62], [0.05, 0.7], [0.05, 0.78], [0.001, 0.78]], 14), [0, 0, 0], [1, 1, 1], "#86C4E4", [0, 0, 1.45]);
    b.cyl([-0.79, 0.04, 0], 0.06, 0.07, "#2F6FD6", 10, 1, [0, 0, 1.45]);
    b.box([-0.3, 0.02, 0.02], [0.24, 0.3, 0.005], "#F2F2EE", [0, 0, 1.45]);
    b.pop();
    for (let i = 0; i < 6; i++) b.ball([0.5 + (r() - 0.5) * 0.5, 1.0 + (r() - 0.5) * 0.25, 1.24], [0.14, 0.05, 0.03], i % 2 ? "#F4F2EE" : "#E85A8A", 0, [0, 0, r() * 3]);
    b.box([1.2, 2.4, 1.24], [0.5, 0.06, 0.18], "#3A6AB8", [0, 0, 0.2]);
  } else {
    for (let i = 0; i < 26; i++) b.box([-1.6 + r() * 3.2, 0.3 + r() * 2.2, 1.21], [0.02 + r() * 0.05, 0.02 + r() * 0.04, 0.01], pick(["#86C4E4", "#2F6FD6", "#E85A8A", "#F4F2EE", "#3A6AB8"], r), [0, 0, r() * 3]);
    // the glass bangle: unchanged, catching the light
    b.torus([0.2, 2.55, 1.26], 0.17, 0.11, "#C8102E", [0.25, 0.2, 0]);
    b.torus([0.2, 2.55, 1.285], 0.17, 0.035, "#F2C230", [0.25, 0.2, 0], "glow");
    for (const [x, y] of [[0.06, 2.66], [0.33, 2.49], [0.26, 2.7]]) b.ball([x, y, 1.33], 0.007, "#FFFFFF", 1, undefined, "glow");
  }
  void clamp01;
}
