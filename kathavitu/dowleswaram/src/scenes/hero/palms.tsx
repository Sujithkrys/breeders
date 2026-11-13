// Palmyra palms (Borassus flabellifer) as in the 1890s delta photos (ref 23): a tall straight dark trunk, a little
// thicker at the foot, and a round head of stiff FAN leaves on long stalks, a skirt of dead brown leaves hanging below.
// One crown geometry (merged, vertex-coloured) and one trunk geometry, instanced: [x, y, z, height] per palm.
import React, { useMemo } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { rnd } from "../../../../steel/src/kit";

function colour(g: THREE.BufferGeometry, c: THREE.Color, jitter = 0, seed = 1) {
  const R = rnd(seed), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const k = 1 + (R() - 0.5) * jitter; a.set([c.r * k, c.g * k, c.b * k], i * 3); }
  g.setAttribute("color", new THREE.BufferAttribute(a, 3)); return g;
}
// one fan leaf: a stalk along +Y to the fan, the fan (pleated, ~200 degrees) spreading on beyond it, facing +Z
function leaf(R: () => number, stalk: number, r: number, c: THREE.Color, seed: number) {
  const segs = 22, th0 = Math.PI / 2 - 1.75, thL = 3.5;
  const fan = new THREE.CircleGeometry(r, segs, th0, thL), p = fan.attributes.position;
  for (let i = 1; i < p.count; i++) { const k = i - 1; p.setZ(i, (k % 2 ? 1 : -1) * r * 0.07 + (p.getX(i) ** 2) * 0.12 / r); }   // pleats, cupped
  fan.translate(0, stalk, 0); fan.deleteAttribute("uv"); fan.computeVertexNormals();
  const st = new THREE.CylinderGeometry(0.025, 0.04, stalk, 5); st.translate(0, stalk / 2, 0); st.deleteAttribute("uv");
  return [colour(fan, c, 0.18, seed), colour(st, new THREE.Color("#5A5236"), 0.1, seed + 1)];
}
function crownGeo(seed: number) {
  const R = rnd(seed), parts: THREE.BufferGeometry[] = [], green = new THREE.Color("#3E4A28"), dead = new THREE.Color("#6E5A3E"), q = new THREE.Quaternion(), e = new THREE.Euler();
  const add = (g: THREE.BufferGeometry, elev: number, az: number) => { e.set(Math.PI / 2 - elev, az, 0, "YXZ"); q.setFromEuler(e); g.applyQuaternion(q); parts.push(g); };
  for (let i = 0; i < 26; i++) { const elev = -0.55 + R() * 1.9, az = (i / 26) * Math.PI * 2 + R() * 0.4; for (const g of leaf(R, 0.9 + R() * 0.5, 0.95 + R() * 0.35, green.clone().offsetHSL(0, 0, (R() - 0.5) * 0.06), seed * 50 + i)) add(g, elev, az); }
  for (let i = 0; i < 10; i++) { const elev = -1.35 + R() * 0.3, az = (i / 10) * Math.PI * 2 + R() * 0.5; for (const g of leaf(R, 0.5 + R() * 0.3, 0.8 + R() * 0.2, dead, seed * 70 + i)) { g.translate(0, -0.25, 0); add(g, elev, az); } }
  const m = mergeGeometries(parts.map((g) => g.index ? g.toNonIndexed() : g)); m.computeVertexNormals(); return m;
}

export const Palmyras: React.FC<{ at: [number, number, number, number][]; shadow?: boolean }> = ({ at, shadow = false }) => {
  const meshes = useMemo(() => {
    const trunkG = new THREE.CylinderGeometry(0.17, 0.26, 1, 9, 6); trunkG.translate(0, 0.5, 0);
    // a slight swelling a third of the way up, as palmyra trunks have
    const tp = trunkG.attributes.position; for (let i = 0; i < tp.count; i++) { const y = tp.getY(i), k = 1 + 0.12 * Math.exp(-Math.pow((y - 0.35) / 0.18, 2)); tp.setX(i, tp.getX(i) * k); tp.setZ(i, tp.getZ(i) * k); } trunkG.computeVertexNormals();
    const trunkM = new THREE.MeshStandardMaterial({ color: "#4A4238", roughness: 0.95 });
    const crownM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide, envMapIntensity: 0.5 });
    const crowns = [crownGeo(3), crownGeo(7), crownGeo(11)];
    const trunk = new THREE.InstancedMesh(trunkG, trunkM, at.length), heads = crowns.map((g) => new THREE.InstancedMesh(g, crownM, at.length));
    const counts = [0, 0, 0], o = new THREE.Object3D(), R = rnd(17);
    at.forEach(([x, y, z, h], i) => {
      const lean = (R() - 0.5) * 0.05, s = h / 15;
      o.position.set(x, y, z); o.rotation.set(lean, R() * 6.3, lean * 0.6); o.scale.set(s, h, s); o.updateMatrix(); trunk.setMatrixAt(i, o.matrix);
      const top = new THREE.Vector3(0, h, 0).applyEuler(o.rotation).add(o.position), c = i % 3;
      o.position.copy(top); o.rotation.set(0, R() * 6.3, 0); o.scale.setScalar(s * (0.95 + R() * 0.2)); o.updateMatrix(); heads[c].setMatrixAt(counts[c]++, o.matrix);
    });
    heads.forEach((im, c) => { im.count = counts[c]; });
    for (const im of [trunk, ...heads]) { im.castShadow = shadow; im.receiveShadow = true; im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); }
    return [trunk, ...heads];
  }, [at, shadow]);
  return <>{meshes.map((im, i) => <primitive key={i} object={im} />)}</>;
};
