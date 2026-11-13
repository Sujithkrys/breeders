// Effects: sparks (points thrown from a source along an arc, each with its own life), a molten stream along a curve,
// and a glow light. Everything is a function of `t`, so frames are exact.
import React, { useMemo } from "react";
import * as THREE from "three";
import { rnd, setT } from "./kit";
import { P3 } from "./world";

// a soft round dot for the spark points (without a map, points draw as squares)
let DOT: THREE.Texture | null = null;
export const dot = () => {
  if (!DOT) {
    const c = document.createElement("canvas"); c.width = c.height = 64;
    const g = c.getContext("2d")!, r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.35, "rgba(255,255,255,0.9)"); r.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    DOT = new THREE.CanvasTexture(c);
  }
  return DOT;
};
// n sparks from `p`, thrown along `dir` with spread, falling under gravity; life `life` s, looping with offsets
export const Sparks: React.FC<{ p: P3; dir: P3; t: number; n?: number; speed?: number; spread?: number; life?: number; size?: number; seed?: number; color?: string; on?: number }> = ({ p, dir, t, n = 400, speed = 6, spread = 0.6, life = 1.1, size = 0.14, seed = 1, color = "#FFC65A", on = 1 }) => {
  const { geo, vel, off } = useMemo(() => {
    const R = rnd(seed), d = new THREE.Vector3(...dir).normalize(), a = new THREE.Vector3(1, 0, 0).cross(d).normalize(), b = d.clone().cross(a).normalize();
    if (a.length() < 0.1) a.set(0, 0, 1);
    const vel: THREE.Vector3[] = [], off: number[] = [];
    for (let i = 0; i < n; i++) {
      const sp = speed * (0.4 + R() * 0.9), ang = R() * Math.PI * 2, r = R() * spread;
      vel.push(d.clone().multiplyScalar(sp).addScaledVector(a, Math.cos(ang) * r * sp).addScaledVector(b, Math.sin(ang) * r * sp));
      off.push(R() * life);
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    return { geo, vel, off };
  }, [n, speed, spread, life, seed, dir[0], dir[1], dir[2]]);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const count = Math.round(n * on);
  for (let i = 0; i < n; i++) {
    const tt = (t + off[i]) % life, v = vel[i];
    if (i >= count) { pos.setXYZ(i, 0, -1000, 0); continue; }
    pos.setXYZ(i, p[0] + v.x * tt, Math.max(p[1] + v.y * tt - 4.9 * tt * tt, p[1] - 30), p[2] + v.z * tt);
  }
  pos.needsUpdate = true; geo.computeBoundingSphere();
  return <points geometry={geo}><pointsMaterial color={color} size={size * 1.5} map={dot()} sizeAttenuation transparent opacity={0.95} toneMapped={false} depthWrite={false} /></points>;
};
// a molten stream: tube along the given points, radius r, the molten shader flowing along it
export const Stream: React.FC<{ pts: P3[]; r: number; m: THREE.Material; t: number }> = ({ pts, r, m, t }) => {
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 40, r, 12, false), [pts, r]);
  setT(m, t);
  return <mesh geometry={geo} material={m} />;
};
export const Glow: React.FC<{ p: P3; k?: number; d?: number; color?: string }> = ({ p, k = 1, d = 40, color = "#FF7A1A" }) => <pointLight position={p} color={color} intensity={600 * k} distance={d} decay={2} />;
