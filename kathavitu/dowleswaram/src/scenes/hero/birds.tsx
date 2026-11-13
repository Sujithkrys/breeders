// A small flock of birds (egrets / river birds) drifting over the river: each bird a body and two flapping wings,
// instanced. Pure function of t. c = flock centre, r = how far they spread, span = wingspan (m).
import React, { useMemo } from "react";
import * as THREE from "three";
import { rnd } from "../../../../steel/src/kit";

const wingGeo = (() => {
  // one wing reaching out along +x from the shoulder: a swept, tapering blade
  const g = new THREE.BufferGeometry();
  const v = [0, 0, 0.09, 0, 0, -0.1, 0.55, 0.0, -0.16, 1, 0, -0.24, 0.5, 0, 0.05];
  g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); g.setIndex([0, 1, 2, 0, 2, 4, 4, 2, 3]); g.computeVertexNormals();
  return g;
})();
const bodyGeo = (() => { const g = new THREE.SphereGeometry(0.5, 8, 6); g.scale(0.13, 0.11, 0.6); return g; })();

export const Birds: React.FC<{ c: [number, number, number]; r: number; t: number; n?: number; span?: number; seed?: number; color?: string }> = ({ c, r, t, n = 9, span = 0.95, seed = 1, color = "#F2EEE6" }) => {
  const { L, Rw, B, birds } = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.8, side: THREE.DoubleSide });
    const L = new THREE.InstancedMesh(wingGeo, m, n), Rw = new THREE.InstancedMesh(wingGeo, m, n), B = new THREE.InstancedMesh(bodyGeo, m, n);
    for (const im of [L, Rw, B]) { im.frustumCulled = false; im.castShadow = false; }
    const R = rnd(seed * 7 + 3);
    const birds = Array.from({ length: n }, () => ({ x: (R() - 0.5) * r * 2, y: (R() - 0.5) * r * 0.3, z: (R() - 0.5) * r, hd: 0.4 + (R() - 0.5) * 0.5, ph: R() * 6.3, f: 2.6 + R() * 1.2, s: (0.8 + R() * 0.4) * span }));
    return { L, Rw, B, birds };
  }, [n, r, span, seed, color]);
  const o = new THREE.Object3D(), w = new THREE.Object3D();
  birds.forEach((b, i) => {
    const sp = 7, hd = seed * 1.3 + b.hd;   // all heading roughly one way, a little apart
    const x = c[0] + b.x + Math.cos(hd) * sp * t, z = c[2] + b.z + Math.sin(hd) * sp * t, y = c[1] + b.y + 0.4 * Math.sin(t * 0.7 + b.ph);
    const flap = Math.sin(t * b.f * Math.PI * 2 + b.ph) * 0.65 + 0.1;
    o.position.set(x, y, z); o.rotation.set(0, -hd + Math.PI / 2, 0); o.scale.setScalar(b.s); o.updateMatrix(); B.setMatrixAt(i, o.matrix);
    for (const [im, sd] of [[L, -1], [Rw, 1]] as [THREE.InstancedMesh, number][]) {
      w.position.set(0, 0.02, 0.02); w.rotation.set(0, 0, sd * flap); w.scale.set(sd * 0.5, 1, 0.9); w.updateMatrix();
      im.setMatrixAt(i, o.matrix.clone().multiply(w.matrix));
    }
  });
  for (const im of [L, Rw, B]) im.instanceMatrix.needsUpdate = true;
  return <><primitive object={L} /><primitive object={Rw} /><primitive object={B} /></>;
};
