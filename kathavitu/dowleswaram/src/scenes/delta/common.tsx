// Shared pieces for the delta shots (the famine field, the same field under canal water, the wide delta):
// a height-field terrain, matt level water cut to an outline (never a mirror), canvas textures, a haze veil for the sky.
// Kept self-contained on purpose (only kit, people and palms are imported from the rest of the film).
import React, { useMemo } from "react";
import * as THREE from "three";
import type { KalA } from "../../../../kaleshwaram/src/env";
import { rnd } from "../../../../steel/src/kit";

export const ss = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
export type P4 = [number, number, number, number];

export function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, srgb = true) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t;
}
let straw: THREE.Texture | null = null;
export function strawTex() {
  return (straw ??= canvasTex(256, 256, (g) => {
    g.fillStyle = "#9C8050"; g.fillRect(0, 0, 256, 256); const r = rnd(4);
    for (let i = 0; i < 900; i++) { const x = r() * 256, y = r() * 256, l = 20 + r() * 70, v = 110 + r() * 110; g.strokeStyle = `rgba(${v},${v * 0.86},${v * 0.58},${0.4 + r() * 0.5})`; g.lineWidth = 0.7 + r() * 1.6; for (const dy of [-256, 0, 256]) { g.beginPath(); g.moveTo(x, y + dy); g.lineTo(x + (r() - 0.5) * 6, y + dy + l); g.stroke(); } }
  }));
}

// y = h(x, z) over a rectangle, dx metres per cell; col(x, z, y) sets the vertex colour
export const Terrain: React.FC<{ h: (x: number, z: number) => number; x0: number; x1: number; z0: number; z1: number; dx: number; m: THREE.Material; col?: (x: number, z: number, y: number) => number[]; shadow?: boolean }> = ({ h, x0, x1, z0, z1, dx, m, col, shadow = true }) => {
  const geo = useMemo(() => {
    const NX = Math.round((x1 - x0) / dx), NZ = Math.round((z1 - z0) / dx);
    const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, NX, NZ); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
    const p = g.attributes.position, c = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = h(x, z); p.setY(i, y); c.set(col ? col(x, z, y) : [1, 1, 1], i * 3); }
    g.setAttribute("color", new THREE.BufferAttribute(c, 3));
    g.computeVertexNormals(); return g;
  }, [h, x0, x1, z0, z1, dx, col]);
  return <mesh geometry={geo} material={m} receiveShadow castShadow={shadow} />;
};

// level water inside an outline [x, z][]: soft sky reflection through two layers of drifting ripples, no mirror
export const Water: React.FC<{ a: KalA; y: number; outline: [number, number][]; t: number; color?: string; k?: number; size?: number; speed?: number; dir?: [number, number]; rough?: number; env?: number; order?: number }> = ({ a, y, outline, t, color = "#5E6A58", k = 0.45, size = 0.9, speed = 0.6, dir = [0, 1], rough = 0.42, env = 0.4, order = 0 }) => {
  const period = 14 / size;
  const geo = useMemo(() => { const s = new THREE.Shape(outline.map(([x, z]) => new THREE.Vector2(x, -z))); const g = new THREE.ShapeGeometry(s, 4); g.rotateX(-Math.PI / 2); return g; }, [outline]);
  const { mat, n1, n2 } = useMemo(() => {
    const mk = (rep: number) => { const n = a.normals.clone(); n.wrapS = n.wrapT = THREE.RepeatWrapping; n.repeat.set(1 / rep, 1 / rep); n.needsUpdate = true; return n; };
    const n1 = mk(period), n2 = mk(period * 0.37);
    const mat = new THREE.MeshPhysicalMaterial({ color, roughness: rough, metalness: 0, normalMap: n1, normalScale: new THREE.Vector2(k, k), clearcoat: 0.08, clearcoatRoughness: 0.25, clearcoatNormalMap: n2, clearcoatNormalScale: new THREE.Vector2(k * 0.8, k * 0.8), envMapIntensity: env, specularIntensity: 0.3 });
    return { mat, n1, n2 };
  }, [a, period, color, k, rough, env]);
  const v1 = (t * speed * 0.4) / period, v2 = (t * speed * 0.75) / (period * 0.37);
  n1.offset.set(-v1 * dir[0], v1 * dir[1]); n2.offset.set(-v2 * dir[0] + 0.3, v2 * dir[1]);
  return <mesh geometry={geo} material={mat} position={[0, y, 0]} receiveShadow renderOrder={order} />;
};

// a veil of haze round the horizon (the sky photo itself takes no fog): opaque at the ground, clear overhead
export const Veil: React.FC<{ c: [number, number, number]; r: number; h: number; color: string; opacity?: number }> = ({ c, r, h, color, opacity = 1 }) => {
  const { geo, mat } = useMemo(() => {
    const g = new THREE.CylinderGeometry(r, r, h, 48, 12, true); g.translate(0, h / 2, 0);
    const p = g.attributes.position, col = new Float32Array(p.count * 4), cc = new THREE.Color(color);
    for (let i = 0; i < p.count; i++) { const k = 1 - p.getY(i) / h; col.set([cc.r, cc.g, cc.b, Math.pow(k, 2.2)], i * 4); }
    g.setAttribute("color", new THREE.BufferAttribute(col, 4));
    return { geo: g, mat: new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity, side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false }) };
  }, [r, h, color, opacity]);
  return <mesh geometry={geo} material={mat} position={[c[0], c[1], c[2]]} renderOrder={-5} />;
};

// blades of grass / paddy / stubble: one merged clump, instanced [x, y, z, height, width?]; colours from HSL ranges
export const Blades: React.FC<{ at: number[][]; hue: [number, number]; sat: number; lum: [number, number]; n?: number; w?: number; bend?: number; spread?: number; seed?: number; shadow?: boolean }> = ({ at, hue, sat, lum, n = 12, w = 0.02, bend = 0.3, spread = 0.1, seed = 12, shadow = false }) => {
  const im = useMemo(() => {
    const R = rnd(seed), pos: number[] = [], col: number[] = [], idx: number[] = [];
    for (let i = 0; i < n; i++) {
      const a = R() * 6.283, b = bend * (0.4 + R()), hh = 0.65 + R() * 0.45, ox = (R() - 0.5) * spread * 2, oz = (R() - 0.5) * spread * 2, c = new THREE.Color().setHSL(hue[0] + R() * (hue[1] - hue[0]), sat, lum[0] + R() * (lum[1] - lum[0]));
      const ca = Math.cos(a), sa = Math.sin(a), base = pos.length / 3;
      for (let k = 0; k <= 3; k++) {
        const v = k / 3, y = v * hh, out = b * v * v, hw = w * (1 - v * 0.85), d = 0.55 + 0.45 * v;
        for (const s of [-1, 1]) { pos.push(ox + ca * out - sa * hw * s, y, oz + sa * out + ca * hw * s); col.push(c.r * d, c.g * d, c.b * d); }
      }
      for (let k = 0; k < 3; k++) { const p0 = base + k * 2; idx.push(p0, p0 + 1, p0 + 2, p0 + 1, p0 + 3, p0 + 2); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    // normals mostly up, so a field of blades lights evenly like a canopy
    const nn = g.attributes.normal; for (let i = 0; i < nn.count; i++) nn.setXYZ(i, nn.getX(i) * 0.25, 1, nn.getZ(i) * 0.25); g.normalizeNormals();
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide, envMapIntensity: 0.4 });
    const r = new THREE.InstancedMesh(g, m, at.length), o = new THREE.Object3D();
    at.forEach(([x, y, z, h, ww], i) => { o.position.set(x, y, z); o.rotation.set(0, i * 2.39, 0); const s = ww ?? h; o.scale.set(s, h, s); o.updateMatrix(); r.setMatrixAt(i, o.matrix); });
    r.castShadow = shadow; r.receiveShadow = true; r.instanceMatrix.needsUpdate = true; r.computeBoundingSphere(); return r;
  }, [at, hue, sat, lum, n, w, bend, spread, seed, shadow]);
  return <primitive object={im} />;
};
