// Sculpted heads: one smooth surface per face. A sphere is displaced by Gaussian bumps (nose, cheekbones, jowls, lips,
// chin, brow ridge, eye sockets), then scaled and tapered; hair is cut from the same surface by a hairline function, and
// the features (eyes, brows, mouth) are thin flat decals laid on the surface, like an illustration.
import React from "react";
import * as THREE from "three";
import { tm } from "./kit2";
import { V3 } from "./stage";

export type Bump = [number, number, number, number, number];   // direction x, y, z, amount, width
export type HeadSpec = { bumps: Bump[]; scale: V3; taper: (y: number) => number; seg?: number };

const radiusAt = (d: THREE.Vector3, bumps: Bump[]) => {
  let r = 1;
  for (const [x, y, z, a, w] of bumps) { const c = new THREE.Vector3(x, y, z).normalize(); r += a * Math.exp(-d.distanceToSquared(c) / (w * w)); }
  return r;
};
export function surfacePoint(spec: HeadSpec, dir: V3, lift = 0): { p: THREE.Vector3; n: THREE.Vector3 } {
  const at = (d: THREE.Vector3) => { const r = radiusAt(d, spec.bumps), v = d.clone().multiplyScalar(r); const k = spec.taper(d.y); return new THREE.Vector3(v.x * spec.scale[0] * k, v.y * spec.scale[1], v.z * spec.scale[2] * (0.5 + 0.5 * k)); };
  const d = new THREE.Vector3(...dir).normalize(), e = 0.01;
  const t1 = new THREE.Vector3(0, 1, 0).cross(d).normalize(), t2 = d.clone().cross(t1).normalize();
  const p = at(d), pa = at(d.clone().addScaledVector(t1, e).normalize()), pb = at(d.clone().addScaledVector(t2, e).normalize());
  const n = pa.clone().sub(p).cross(pb.clone().sub(p)).normalize();
  if (n.dot(d) < 0) n.negate();
  return { p: p.addScaledVector(n, lift), n };
}
export function headGeometry(spec: HeadSpec, keep?: (d: THREE.Vector3) => boolean, grow = 0) {
  const seg = spec.seg ?? 72, g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.75)), a = g.attributes.position as THREE.BufferAttribute;
  const dirs: THREE.Vector3[] = [];
  for (let i = 0; i < a.count; i++) {
    const d = new THREE.Vector3(a.getX(i), a.getY(i), a.getZ(i)).normalize(); dirs.push(d);
    const r = radiusAt(d, spec.bumps) + grow, k = spec.taper(d.y);
    a.setXYZ(i, d.x * r * spec.scale[0] * k, d.y * r * spec.scale[1], d.z * r * spec.scale[2] * (0.5 + 0.5 * k));
  }
  if (keep) {
    const idx = g.index!, out: number[] = [];
    for (let i = 0; i < idx.count; i += 3) { const A = idx.getX(i), B = idx.getX(i + 1), C = idx.getX(i + 2); if (keep(dirs[A]) && keep(dirs[B]) && keep(dirs[C])) out.push(A, B, C); }
    g.setIndex(out);
  }
  g.computeVertexNormals();
  return g;
}

// flat feature shapes (in metres, drawn in the x/y plane, facing +z)
export const almond = (w: number, h: number, tilt = 0) => {
  const s = new THREE.Shape(); s.moveTo(-w / 2, -tilt); s.bezierCurveTo(-w * 0.25, h * 1.05, w * 0.25, h * 1.05, w / 2, tilt + h * 0.15); s.bezierCurveTo(w * 0.2, -h * 0.75, -w * 0.25, -h * 0.75, -w / 2, -tilt);
  return new THREE.ShapeGeometry(s, 16);
};
export const brow = (w: number, h: number, arch: number) => {
  const s = new THREE.Shape(); s.moveTo(-w / 2, -h * 0.2); s.quadraticCurveTo(-w * 0.05, arch + h, w / 2, -h * 0.1); s.quadraticCurveTo(-w * 0.05, arch, -w / 2, -h * 0.2 - h * 0.6);
  return new THREE.ShapeGeometry(s, 16);
};
export const grin = (w: number, depth: number, up: number) => {   // upturned upper edge, deep lower curve
  const s = new THREE.Shape(); s.moveTo(-w / 2, up); s.quadraticCurveTo(0, -up * 0.4, w / 2, up); s.quadraticCurveTo(0, -depth * 1.5, -w / 2, up);
  return new THREE.ShapeGeometry(s, 20);
};
export const teeth = (w: number, h: number, up: number) => {
  const s = new THREE.Shape(); s.moveTo(-w / 2, up * 0.9); s.quadraticCurveTo(0, -up * 0.45, w / 2, up * 0.9); s.quadraticCurveTo(0, -up * 0.45 - h * 1.6, -w / 2, up * 0.9);
  return new THREE.ShapeGeometry(s, 20);
};
export const lipUpper = (w: number, h: number) => {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.quadraticCurveTo(-w * 0.25, h * 1.1, -w * 0.06, h * 0.95); s.quadraticCurveTo(0, h * 0.75, w * 0.06, h * 0.95); s.quadraticCurveTo(w * 0.25, h * 1.1, w / 2, 0); s.quadraticCurveTo(0, -h * 0.25, -w / 2, 0);
  return new THREE.ShapeGeometry(s, 16);
};
export const lipLower = (w: number, h: number) => {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.quadraticCurveTo(0, -h * 1.7, w / 2, 0); s.quadraticCurveTo(0, -h * 0.2, -w / 2, 0);
  return new THREE.ShapeGeometry(s, 16);
};
export const oval = (w: number, h: number) => { const s = new THREE.Shape(); s.absellipse(0, 0, w / 2, h / 2, 0, Math.PI * 2, false, 0); return new THREE.ShapeGeometry(s, 24); };

// lay a flat feature on the head surface at a direction, lifted a hair above it
export const Decal: React.FC<{ spec: HeadSpec; dir: V3; g: THREE.BufferGeometry; c: string; lift?: number; roll?: number; s?: V3; emit?: number }> = ({ spec, dir, g, c, lift = 0.0012, roll = 0, s = [1, 1, 1], emit = 0 }) => {
  const { p, n } = surfacePoint(spec, dir, lift);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
  const upFix = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), roll);
  q.multiply(upFix);
  return <mesh geometry={g} position={p} quaternion={q} scale={s} material={tm(c, emit)} />;
};
