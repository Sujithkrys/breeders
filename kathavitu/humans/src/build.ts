// "Manushulu okkasaariga maayam aithe?" — the geometry builder behind the Charminar diorama. The old city is tens of
// thousands of small parts (arches, railings, window shades, water tanks, bangle racks, vines), far too many to be
// separate meshes, so every part is baked into one of a few merged geometries with per-vertex colour: "solid" (lit,
// casts shadows, outlined) and "glow" (lamps, lit windows: unlit, no outline). A matrix stack places sub-assemblies.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export type V3 = [number, number, number];
export type Layer = "solid" | "glow" | "soft" | "haze";

// ---------- small seeded random + colour helpers ----------
export const rng = (seed: number) => {
  let a = (seed * 2654435761) >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
};
export const pick = <T,>(a: T[], r: () => number) => a[Math.floor(r() * a.length) % a.length];
export const mix = (x: string, y: string, k: number) => "#" + new THREE.Color(x).lerp(new THREE.Color(y), Math.max(0, Math.min(1, k))).getHexString();
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const sm = (x: number) => { const c = clamp01(x); return c * c * (3 - 2 * c); };

// ---------- unit geometries (non-indexed, position + normal only, so they all merge) ----------
const strip = (g: THREE.BufferGeometry) => {
  const n = g.index ? g.toNonIndexed() : g;
  if (!n.getAttribute("normal")) n.computeVertexNormals();
  const o = new THREE.BufferGeometry();
  o.setAttribute("position", n.getAttribute("position"));
  o.setAttribute("normal", n.getAttribute("normal"));
  return o;
};
const GEO = new Map<string, THREE.BufferGeometry>();
export const geo = (key: string, make: () => THREE.BufferGeometry) => { let g = GEO.get(key); if (!g) { g = strip(make()); GEO.set(key, g); } return g; };
const BOX = () => geo("box", () => new THREE.BoxGeometry(1, 1, 1));
const CYL = (seg: number, top: number) => geo(`cyl${seg}|${top}`, () => new THREE.CylinderGeometry(top, 1, 1, seg));
const BALL = (det: number) => geo(`ball${det}`, () => new THREE.IcosahedronGeometry(1, det));
const CONE = (seg: number) => geo(`cone${seg}`, () => new THREE.ConeGeometry(1, 1, seg));
const TORUS = (seg: number) => geo(`torus${seg}`, () => new THREE.TorusGeometry(1, 0.03, 4, seg));

// a pointed (two-centred) arch outline, bottom-left → over the top → bottom-right; apex = y0 + hs + 0.74 w
export function archPts(cx: number, w: number, hs: number, y0 = 0, n = 8): [number, number][] {
  const r = 0.8 * w, c = -w / 2 + r, pa = Math.acos((w / 2 - r) / r);
  const left: [number, number][] = [];
  for (let i = 1; i <= n; i++) { const p = Math.PI - (Math.PI - pa) * (i / n); left.push([c + r * Math.cos(p), hs + r * Math.sin(p)]); }
  const right = left.slice(0, -1).reverse().map(([x, y]) => [-x, y] as [number, number]);
  return [[-w / 2, 0], [-w / 2, hs], ...left, ...right, [w / 2, hs], [w / 2, 0]].map(([x, y]) => [cx + x, y0 + y]);
}
// a wall W×H×t (origin at bottom centre) pierced by pointed arches [cx, w, hs, y0]
export const archWall = (W: number, H: number, t: number, holes: [number, number, number, number?][]) =>
  geo(`aw${W}|${H}|${t}|${JSON.stringify(holes)}`, () => {
    const s = new THREE.Shape(); s.moveTo(-W / 2, 0); s.lineTo(W / 2, 0); s.lineTo(W / 2, H); s.lineTo(-W / 2, H); s.closePath();
    for (const [cx, w, hs, y0 = 0] of holes) {
      const p = archPts(cx, w, hs, Math.max(y0, 0.001)), h = new THREE.Path();
      h.moveTo(p[0][0], p[0][1]); for (const q of p.slice(1)) h.lineTo(q[0], q[1]); h.closePath();
      s.holes.push(h);
    }
    const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 4 });
    g.translate(0, 0, -t / 2);
    return g;
  });
// a round moulding that follows an arch's curve
export const archTube = (w: number, hs: number, r: number) =>
  geo(`at${w}|${hs}|${r}`, () => {
    const pts = archPts(0, w, hs, 0, 12).slice(1, -1).map(([x, y]) => new THREE.Vector3(x, y, 0));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, r, 6, false);
  });
// a lathe (domes): profile [r, y]
export const lathe = (key: string, prof: [number, number][], seg = 16) => geo(`la${key}`, () => new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), seg));

// ---------- the builder ----------
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3();
const COL = new Map<string, [number, number, number]>();
const rgb = (c: string) => { let v = COL.get(c); if (!v) { const k = new THREE.Color(c); v = [k.r, k.g, k.b]; COL.set(c, v); } return v; };
const UP = new THREE.Vector3(0, 1, 0);

export class Builder {
  parts: Record<Layer, THREE.BufferGeometry[]> = { solid: [], glow: [], soft: [], haze: [] };
  stack: THREE.Matrix4[] = [new THREE.Matrix4()];
  verts = 0;
  top() { return this.stack[this.stack.length - 1]; }
  push(p: V3 = [0, 0, 0], ry = 0, s = 1) { _m.compose(_v.set(...p), _q.setFromEuler(_e.set(0, ry, 0)), _s.set(s, s, s)); this.stack.push(this.top().clone().multiply(_m)); }
  pop() { this.stack.pop(); }
  putM(g: THREE.BufferGeometry, m: THREE.Matrix4, c: string, layer: Layer = "solid") {
    const o = g.clone();
    o.applyMatrix4(this.top().clone().multiply(m));
    const n = o.getAttribute("position").count, a = new Float32Array(n * 3), [r, gg, b] = rgb(c);
    for (let i = 0; i < n; i++) { a[i * 3] = r; a[i * 3 + 1] = gg; a[i * 3 + 2] = b; }
    o.setAttribute("color", new THREE.BufferAttribute(a, 3));
    this.parts[layer].push(o); this.verts += n;
  }
  put(g: THREE.BufferGeometry, p: V3, s: V3, c: string, rot: V3 = [0, 0, 0], layer: Layer = "solid") {
    this.putM(g, new THREE.Matrix4().compose(_v.set(...p), _q.setFromEuler(_e.set(...rot)), _s.set(...s)), c, layer);
  }
  box(p: V3, s: V3, c: string, rot?: V3, layer?: Layer) { this.put(BOX(), p, s, c, rot, layer); }
  cyl(p: V3, r: number, h: number, c: string, seg = 12, top = 1, rot?: V3, layer?: Layer) { this.put(CYL(seg, top), p, [r, h, r], c, rot, layer); }
  ball(p: V3, r: number | V3, c: string, det = 1, rot?: V3, layer?: Layer) { this.put(BALL(det), p, typeof r === "number" ? [r, r, r] : r, c, rot, layer); }
  cone(p: V3, r: number, h: number, c: string, seg = 8, rot?: V3, layer?: Layer) { this.put(CONE(seg), p, [r, h, r], c, rot, layer); }
  // a torus of radius R whose tube is k·R thick (bangles, rims), lying in the local XY plane
  torus(p: V3, R: number, k: number, c: string, rot: V3 = [0, 0, 0], layer?: Layer) { this.put(geo(`tor${k}`, () => new THREE.TorusGeometry(1, k, 6, 20)), p, [R, R, R], c, rot, layer); }
  ring(p: V3, r: number, tube: number, c: string, seg = 24) { this.put(TORUS(seg), p, [r, r, tube / 0.03], c, [Math.PI / 2, 0, 0]); }
  // a world-space point for a local one (where a flame or a puff of smoke should come from)
  wp(p: V3): V3 { const v = new THREE.Vector3(...p).applyMatrix4(this.top()); return [v.x, v.y, v.z]; }
  // a smooth capsule from a to b (limbs, necks, tails), on the soft (smooth-shaded) layer by default
  limb(a: V3, b: V3, r: number, c: string, layer: Layer = "soft") {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length();
    const k = Math.max(0, Math.round((len / r) * 2) / 2);
    _q.setFromUnitVectors(UP, d.normalize());
    this.putM(geo(`cap${k}`, () => new THREE.CapsuleGeometry(1, k, 4, 10)), new THREE.Matrix4().compose(A.add(B).multiplyScalar(0.5), _q, _s.set(r, r, r)), c, layer);
  }
  // a sculpted body: one continuous surface swept along a spine. pts = spine points, rad = [vertical, lateral] radius
  // at each, col = colour at each (optionally a paler belly below, from sample b0 to b1). Ends close smoothly.
  loft(pts: V3[], rad: [number, number][], col: string[], o: { belly?: string; b0?: number; b1?: number; seg?: number; n?: number; layer?: Layer } = {}) {
    const seg = o.seg ?? 14, n = o.n ?? 28, P = pts.map((q) => new THREE.Vector3(...q)), curve = new THREE.CatmullRomCurve3(P, false, "centripetal");
    const pos: number[] = [], cols: number[] = [], idx: number[] = [];
    const lerpR = (u: number) => { const f = u * (rad.length - 1), i = Math.min(rad.length - 2, Math.floor(f)), k = f - i; return [rad[i][0] + (rad[i + 1][0] - rad[i][0]) * k, rad[i][1] + (rad[i + 1][1] - rad[i][1]) * k, f] as const; };
    const Z = new THREE.Vector3(0, 0, 1);
    for (let i = 0; i <= n; i++) {
      const u = i / n, c = curve.getPoint(u), T = curve.getTangent(u);
      let [ry, rz, f] = lerpR(u);
      const cap = Math.min(u, 1 - u) * n; if (cap < 2.5) { const e = Math.sin((Math.PI / 2) * Math.min(1, (cap + 0.15) / 2.5)); ry *= e; rz *= e; }
      const S = Z.clone().sub(T.clone().multiplyScalar(Z.dot(T))).normalize(), N = new THREE.Vector3().crossVectors(S, T).normalize();
      const ci = Math.min(col.length - 1, Math.round(f)), base = rgb(col[ci]), bel = o.belly && f >= (o.b0 ?? 0) && f <= (o.b1 ?? 99) ? rgb(o.belly) : null;
      for (let j = 0; j < seg; j++) {
        const th = (j / seg) * Math.PI * 2, v = c.clone().addScaledVector(N, Math.cos(th) * ry).addScaledVector(S, Math.sin(th) * rz);
        pos.push(v.x, v.y, v.z);
        const cc = bel && Math.cos(th) < -0.45 ? bel : base; cols.push(cc[0], cc[1], cc[2]);
        if (i < n) { const a0 = i * seg + j, a1 = i * seg + ((j + 1) % seg); idx.push(a0, a1, a0 + seg, a1, a1 + seg, a0 + seg); }
      }
    }
    let g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3)); g.setIndex(idx);
    g.computeVertexNormals(); g = g.toNonIndexed();
    const o2 = new THREE.BufferGeometry(); o2.setAttribute("position", g.getAttribute("position")); o2.setAttribute("normal", g.getAttribute("normal")); o2.setAttribute("color", g.getAttribute("color"));
    o2.applyMatrix4(this.top()); this.parts[o.layer ?? "soft"].push(o2); this.verts += o2.getAttribute("position").count;
  }
  // a point on a loft's surface (sample f in control-point units, angle th: 0 = top, ±π/2 = sides) and its normal
  static loftAt(pts: V3[], rad: [number, number][], f: number, th: number): [V3, V3] {
    const curve = new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q)), false, "centripetal"), u = f / (pts.length - 1);
    const c = curve.getPoint(u), T = curve.getTangent(u), Z = new THREE.Vector3(0, 0, 1);
    const i = Math.min(rad.length - 2, Math.floor(f)), k = f - i, ry = rad[i][0] + (rad[i + 1][0] - rad[i][0]) * k, rz = rad[i][1] + (rad[i + 1][1] - rad[i][1]) * k;
    const S = Z.clone().sub(T.clone().multiplyScalar(Z.dot(T))).normalize(), N = new THREE.Vector3().crossVectors(S, T).normalize();
    const p = c.clone().addScaledVector(N, Math.cos(th) * ry).addScaledVector(S, Math.sin(th) * rz);
    const n = N.clone().multiplyScalar(Math.cos(th) / ry).addScaledVector(S, Math.sin(th) / rz).normalize();
    return [[p.x, p.y, p.z], [n.x, n.y, n.z]];
  }
  // a flat mark lying on a surface (spots, rosettes): centre p, facing n
  mark(p: V3, n: V3, rx: number, ry: number, c: string, layer: Layer = "soft") {
    _q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...n).normalize());
    this.putM(BALL(1), new THREE.Matrix4().compose(_v.set(...p), _q, _s.set(rx, ry, Math.min(rx, ry) * 0.25)), c, layer);
  }
  // a smooth ellipsoid
  blob(p: V3, r: V3, c: string, rot: V3 = [0, 0, 0], layer: Layer = "soft") { this.put(BALL(2), p, r, c, rot, layer); }
  // a thin rod from a to b (wires, rails, poles at an angle)
  rod(a: V3, b: V3, t: number, c: string, layer?: Layer) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length();
    _q.setFromUnitVectors(UP, d.normalize());
    this.putM(CYL(4, 1), new THREE.Matrix4().compose(A.add(B).multiplyScalar(0.5), _q, _s.set(t, len, t)), c, layer);
  }
  finish() {
    const out: Partial<Record<Layer, THREE.BufferGeometry>> = {};
    for (const k of Object.keys(this.parts) as Layer[]) if (this.parts[k].length) out[k] = mergeGeometries(this.parts[k]);
    return out;
  }
}
