// measure.mjs <file.glb> : cross-sections by height (x-intervals of vertex clusters) to place a humanoid skeleton
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(process.argv[2]);
const root = doc.getRoot();
console.log('nodes', root.listNodes().map((n) => [n.getName(), n.getTranslation(), n.getRotation(), n.getScale(), !!n.getMesh()]));
const prims = root.listMeshes().flatMap((m) => m.listPrimitives());
console.log('prims', prims.length, prims.map((p) => Object.keys(p.listSemantics ? {} : {}) && p.listSemantics()));
const pos = prims[0].getAttribute('POSITION'); const n = pos.getCount(); const P = [];
for (let i = 0; i < n; i++) P.push(pos.getElement(i, []));
console.log('verts', n);
let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
for (const p of P) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], p[k]); mx[k] = Math.max(mx[k], p[k]); }
console.log('bbox', mn.map((v) => v.toFixed(3)), mx.map((v) => v.toFixed(3)));
const H = mx[1] - mn[1], steps = 60;
for (let s = 0; s < steps; s++) {
  const y0 = mn[1] + (s / steps) * H, y1 = y0 + H / steps;
  const xs = P.filter((p) => p[1] >= y0 && p[1] < y1).sort((a, b) => a[0] - b[0]);
  // clusters along x with gap > 0.012
  const cl = []; let cur = null;
  for (const p of xs) { if (!cur || p[0] - cur.x1 > 0.012) { cur = { x0: p[0], x1: p[0], z0: p[2], z1: p[2], n: 0 }; cl.push(cur); } cur.x1 = p[0]; cur.z0 = Math.min(cur.z0, p[2]); cur.z1 = Math.max(cur.z1, p[2]); cur.n++; }
  console.log(((y0 - mn[1]) / H).toFixed(3), y0.toFixed(3), cl.map((c) => `[${c.x0.toFixed(3)},${c.x1.toFixed(3)} z${c.z0.toFixed(3)}..${c.z1.toFixed(3)} n${c.n}]`).join(' '));
}
