// Charminar in detail, in metres (origin at the centre of its plinth): a 20 m square of four great pointed arches
// (11 m wide), a balcony on brackets, two storeys of arcades, the openwork parapet and the rooftop mosque on the west,
// and four 56 m minarets with ribbed shafts, two galleries on brackets, an open lantern, a ring of lotus petals and an
// onion dome with its finial. `Y` (years since people vanished) weathers it: stone darkens, moss sits on the ledges,
// vines climb, railing posts fall away. It never falls: at 1,000 years it is still standing.
import { archTube, archWall, Builder, lathe, mix, rng, sm, V3 } from "./build";

export const wear = (Y: number) => (Y <= 0 ? 0 : sm(Math.log10(Y + 1) / 3));   // 1 yr ≈ 0.03, 100 yr ≈ 0.44, 1,000 yr = 1

const GREENS = ["#4F8A3C", "#5E9A44", "#3F7A36", "#6FA34A", "#35703A"];

export function charminar(b: Builder, Y: number, lit = 0) {
  const w = wear(Y), r = rng(77);
  const ST = mix(lit ? "#F2DDB0" : "#ECDDBD", "#9C9478", w * 0.75);        // lime-stucco cream, golden when floodlit
  const DK = mix(lit ? "#D9B47E" : "#CDB690", "#77705A", w * 0.8);         // carved detail
  const SH = mix(lit ? "#8A5E3A" : "#6A5646", "#3A3628", w);               // recesses
  const gone = (k: number) => r() < w * k;                                   // a small part lost to time
  b.push([0, 0, 0]);
  b.box([0, 0.4, 0], [27, 0.8, 27], DK);
  b.box([0, 0.85, 0], [25, 0.1, 25], ST);
  // inside: the crossing under the vault, the piers that make the two passages
  b.box([0, 0.8 + 20.2, 0], [17.6, 1.2, 17.6], SH);
  for (const [x, z] of [[-7, -7], [7, -7], [-7, 7], [7, 7]]) b.box([x, 0.8 + 9.8, z], [3, 19.6, 3], ST);

  for (let k = 0; k < 4; k++) {
    b.push([0, 0.8, 0], (k * Math.PI) / 2);
    // ground storey: the great arch with its moulding, frame, medallions and side niches
    b.put(archWall(17.6, 21, 1.4, [[0, 11, 11]]), [0, 0, 9.3], [1, 1, 1], ST);
    b.put(archTube(11.5, 11, 0.28), [0, 0, 10.05], [1, 1, 1], DK);
    b.put(archTube(12.6, 11, 0.16), [0, 0, 10.05], [1, 1, 1], DK);
    for (const s of [-1, 1]) {
      b.box([s * 6.6, 10.1, 10.08], [0.35, 20.2, 0.2], DK);
      b.cyl([s * 4.75, 17.1, 10.05], 0.8, 0.22, DK, 16, 1, [Math.PI / 2, 0, 0]);
      b.cyl([s * 4.75, 17.1, 10.12], 0.42, 0.22, SH, 12, 1, [Math.PI / 2, 0, 0]);
      for (const y of [1.6, 7.6, 13.6]) {
        b.box([s * 7.1, y + 1.7, 9.98], [0.7, 2.6, 0.1], SH);
        b.put(archWall(1.2, 4.2, 0.3, [[0, 0.7, 1.6, 0.5]]), [s * 7.1, y, 10.12], [1, 1, 1], ST);
      }
    }
    b.box([0, 20.2, 10.08], [13.2, 0.35, 0.2], DK);
    // the balcony: a slab on a row of brackets, with a railing
    b.box([0, 21.15, 10.6], [21, 0.35, 2.2], DK);
    for (let i = 0; i < 18; i++) b.box([-9.6 + i * 1.13, 20.55, 10.2], [0.3, 0.8, 1.0], DK);
    for (let i = 0; i < 38; i++) if (!gone(0.35)) b.box([-10.2 + i * 0.55, 21.85, 11.55], [0.12, 1.0, 0.12], ST);
    if (!gone(0.6)) b.box([0, 22.4, 11.55], [21, 0.12, 0.16], ST);
    // first storey: an arcade of seven arches; second storey: eleven smaller ones, both on a dark loggia
    b.box([0, 24.1, 8.55], [18, 5.2, 0.2], SH);
    b.put(archWall(18.6, 5.6, 0.8, Array.from({ length: 7 }, (_, i) => [-7.2 + i * 2.4, 1.7, 2.3, 0.4] as [number, number, number, number])), [0, 21.35, 9.2], [1, 1, 1], ST);
    b.box([0, 27.1, 9.5], [19, 0.4, 1.0], DK);
    b.box([0, 29.3, 8.3], [18, 3.8, 0.2], SH);
    b.put(archWall(18.6, 4.0, 0.7, Array.from({ length: 11 }, (_, i) => [-8 + i * 1.6, 1.1, 1.6, 0.4] as [number, number, number, number])), [0, 27.35, 9.0], [1, 1, 1], ST);
    // the parapet: a band, an openwork row of posts with finials, a top rail
    b.box([0, 31.65, 9.4], [19.4, 0.5, 0.9], DK);
    b.box([0, 32.2, 9.5], [19.4, 0.6, 0.4], ST);
    for (let i = 0; i < 27; i++) { if (gone(0.3)) continue; const x = -9.1 + i * 0.7; b.box([x, 33.0, 9.5], [0.16, 1.0, 0.16], ST); b.ball([x, 33.62, 9.5], 0.13, DK, 0); }
    b.box([0, 33.48, 9.5], [19.4, 0.1, 0.18], ST);
    b.pop();
  }
  b.box([0, 0.8 + 31.6, 0], [19, 0.5, 19], mix(DK, "#6E8A4A", w * 0.7));
  // the rooftop mosque on the west side, its arches facing east
  b.box([-6.2, 34.6, 0], [4.6, 3.6, 13], ST);
  b.put(archWall(13, 3.4, 0.4, Array.from({ length: 5 }, (_, i) => [-5 + i * 2.5, 1.4, 1.2, 0.2] as [number, number, number, number])), [-3.75, 32.8, 0], [1, 1, 1], ST, [0, Math.PI / 2, 0]);
  b.box([-4.3, 34.2, 0], [0.2, 2.6, 12], SH);
  for (const z of [-5.6, 5.6]) { b.cyl([-6.2, 36.8, z], 0.6, 0.8, ST, 10); b.put(lathe("mdome", [[0.7, 0], [0.8, 0.4], [0.6, 0.9], [0.25, 1.3], [0.04, 1.55]], 12), [-6.2, 37.2, z], [1, 1, 1], ST); }

  // after centuries, the front-left minaret loses its dome, then its upper storeys; the pieces lie in the square
  const broken = Y < 300 ? 0 : sm((Y - 300) / 600), cracked = Y < 80 ? 0 : sm((Y - 80) / 520);
  for (const [x, z] of [[-10, -10], [10, -10], [-10, 10], [10, 10]] as [number, number][]) { b.push([x, 0.8, z]); minaret(b, ST, DK, SH, gone, x > 0 ? (z < 0 ? broken : broken * 0.55) : 0, x > 0 && z < 0 ? cracked : 0); b.pop(); }
  if (broken > 0.25) {
    const q = rng(303), moss = (c: string) => mix(c, "#5E7A40", sm((Y - 400) / 600) * 0.6);
    b.put(lathe("onion", [[1.45, 0], [1.68, 0.5], [1.74, 1.0], [1.58, 1.6], [1.2, 2.2], [0.72, 2.8], [0.3, 3.3], [0.06, 3.7]], 16), [17, 1.4, -21], [1, 1, 1], moss(ST), [1.9, 0.6, 0.3]);
    b.ball([14, 0.3, -18], [5, 1.6 + broken * 1.4, 4], moss(DK), 1);
    for (let i = 0; i < 26; i++) b.box([11 + q() * 9, 0.5 + q() * 1.4, -14 - q() * 9], [0.5 + q() * 1.2, 0.4 + q() * 0.8, 0.5 + q() * 1.0], moss(q() < 0.5 ? ST : DK), [q() * 3, q() * 3, q() * 3]);
    if (broken > 0.65) for (let i = 0; i < 10; i++) b.cyl([12 + q() * 8, 0.8, -16 - q() * 8], 1.6 + q() * 0.6, 1.2 + q(), moss(ST), 12, 1, [Math.PI / 2 * (0.7 + q() * 0.3), q() * 3, 0]);
  }
  // cracks running through the north face: up from the arch, down from the parapet, across a spandrel
  if (cracked > 0.05) {
    const q = rng(404), C = "#2A231C";
    const crack = (x0: number, y0: number, dx: number, dy: number, n: number) => { let x = x0, y = y0; for (let i = 0; i < n * cracked; i++) { const nx = x + dx + (q() - 0.5) * 0.9, ny = y + dy; b.rod([x, y, 10.06], [nx, ny, 10.06], 0.09, C); if (q() < 0.3) b.rod([nx, ny, 10.06], [nx + (q() - 0.5) * 1.4, ny + dy * 0.6, 10.06], 0.06, C); x = nx; y = ny; } };
    b.push([0, 0.8, 0], Math.PI);
    crack(0.2, 19.0, 0.1, 0.55, 5); crack(-5.6, 31.2, 0.2, -0.9, 9); crack(4.6, 12.5, 0.25, 0.8, 8); crack(-6.4, 2, 0.05, 1.1, 10 * cracked);
    if (cracked > 0.5) { b.box([-3.5, 30.4, 10.0], [2.2, 1.0, 0.6], "#3A3026"); b.box([5.2, 24.2, 9.8], [1.4, 1.4, 0.8], "#3A3026"); }
    b.pop();
  }

  // time on the stone: moss on every ledge and vines climbing the minarets and the arch piers
  if (w > 0.05) {
    const v = rng(91);
    const ledges: [number, number][] = [[21.4, 10.9], [27.3, 9.9], [32.0, 9.8]];
    for (let k = 0; k < 4; k++) {
      b.push([0, 0.8, 0], (k * Math.PI) / 2);
      for (const [y, z] of ledges) for (let i = 0; i < Math.round(w * 16); i++) b.ball([-9.5 + v() * 19, y + 0.15, z - v() * 0.6], [0.4 + v() * 0.6, 0.25 + v() * 0.2, 0.35], pick5(v), 0);
      // vines up the piers either side of the arch
      for (const s of [-1, 1]) for (let i = 0; i < Math.round(w * 26); i++) { const h = v() * 20 * w; b.ball([s * (6.8 + v() * 1.6), h + 0.3, 10.15], [0.35 + v() * 0.35, 0.4 + v() * 0.3, 0.2], pick5(v), 0); }
      b.pop();
    }
    for (const [x, z] of [[-10, -10], [10, -10], [-10, 10], [10, 10]]) for (let i = 0; i < Math.round(w * 30); i++) {
      const a = v() * Math.PI * 2, h = Math.pow(v(), 1.4) * 34 * w;
      b.ball([x + Math.cos(a) * 2.55, 0.8 + h, z + Math.sin(a) * 2.55], [0.45, 0.5 + v() * 0.5, 0.45], pick5(v), 0);
    }
  }
  b.pop();
}
const pick5 = (r: () => number) => GREENS[Math.floor(r() * 5)];

function minaret(b: Builder, ST: string, DK: string, SH: string, gone: (k: number) => boolean, broken = 0, cracked = 0) {
  b.cyl([0, 16.1, 0], 2.5, 32.2, ST, 12);
  for (const y of [7.5, 14.5, 21.2, 27.2]) b.cyl([0, y, 0], 2.68, 0.4, DK, 12);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + Math.PI / 12; b.box([Math.cos(a) * 2.5, 27.2, Math.sin(a) * 2.5], [0.28, 9.6, 0.28], DK, [0, -a, 0]); }
  // first gallery
  b.cyl([0, 32.6, 0], 2.5, 1.2, DK, 12, 3.3 / 2.5);
  b.cyl([0, 33.35, 0], 3.45, 0.3, ST, 16);
  gallery(b, 33.5, 3.3, 22, ST, gone);
  // a crack up the shaft facing the square
  if (cracked > 0.05) { const q = rng(505); let y = 3, x = 0.3; for (let i = 0; i < 16 * cracked; i++) { const ny = y + 1.9, nx = x + (q() - 0.5) * 0.7; b.rod([x, y, -2.53], [nx, ny, -2.53], 0.1, "#2A231C"); x = nx; y = ny; } }
  if (broken > 0.65) {
    // snapped above the first gallery: a jagged stump
    b.cyl([0, 36.4, 0], 2.0, 6, ST, 12);
    const q = rng(606); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, h = 0.4 + q() * 2.6; b.box([Math.cos(a) * 1.75, 39.4 + h / 2, Math.sin(a) * 1.75], [0.95, h, 0.7], q() < 0.5 ? ST : DK, [0, -a, (q() - 0.5) * 0.3]); }
    return;
  }
  b.cyl([0, 38.4, 0], 2.0, 10, ST, 12);
  b.cyl([0, 38.4, 0], 2.15, 0.35, DK, 12);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + Math.PI / 12; b.box([Math.cos(a) * 2.0, 38.4, Math.sin(a) * 2.0], [0.22, 9.6, 0.22], DK, [0, -a, 0]); }
  // second gallery
  b.cyl([0, 43.0, 0], 2.0, 1.0, DK, 12, 2.9 / 2.0);
  b.cyl([0, 43.65, 0], 3.05, 0.3, ST, 16);
  gallery(b, 43.8, 2.9, 18, ST, gone);
  if (broken > 0.25) {
    // the dome is gone: a broken ring of lantern posts
    const q = rng(707); b.cyl([0, 44.4, 0], 1.15, 1.2, SH, 10);
    for (let i = 0; i < 8; i++) { if (q() < 0.35) continue; const a = (i / 8) * Math.PI * 2, h = 0.6 + q() * 3.6; b.box([Math.cos(a) * 1.55, 43.8 + h / 2, Math.sin(a) * 1.55], [0.4, h, 0.4], ST, [0, -a, (q() - 0.5) * 0.25]); }
    return;
  }
  // the open lantern: a dark core behind eight posts, a ring of arches, a cap
  b.cyl([0, 46.3, 0], 1.15, 5, SH, 10);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; b.box([Math.cos(a) * 1.55, 46.3, Math.sin(a) * 1.55], [0.4, 5, 0.4], ST, [0, -a, 0]); }
  b.cyl([0, 48.6, 0], 1.78, 0.6, ST, 16);
  b.cyl([0, 49.05, 0], 1.98, 0.35, DK, 16);
  // lotus petals, the onion dome, the finial
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; b.ball([Math.cos(a) * 1.45, 49.55, Math.sin(a) * 1.45], [0.5, 0.32, 0.26], DK, 1, [0, -a, 0.55]); }
  b.put(lathe("onion", [[1.45, 0], [1.68, 0.5], [1.74, 1.0], [1.58, 1.6], [1.2, 2.2], [0.72, 2.8], [0.3, 3.3], [0.06, 3.7]], 16), [0, 49.6, 0], [1, 1, 1], ST);
  b.cyl([0, 53.9, 0], 0.09, 1.4, DK, 6);
  b.ball([0, 53.75, 0], 0.22, DK, 1);
  b.ball([0, 54.3, 0], 0.15, DK, 1);
  b.cone([0, 55.0, 0], 0.07, 0.9, DK, 6);
}
function gallery(b: Builder, y: number, r: number, n: number, c: string, gone: (k: number) => boolean) {
  for (let i = 0; i < n; i++) { if (gone(0.3)) continue; const a = (i / n) * Math.PI * 2; b.box([Math.cos(a) * r, y + 0.5, Math.sin(a) * r], [0.12, 1.0, 0.12], c); }
  b.ring([0, y + 1.0, 0], r, 0.12, c, 28);
}
export type { V3 };
