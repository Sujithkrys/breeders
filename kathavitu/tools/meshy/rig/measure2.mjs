// measure2.mjs <file.glb> : arm axis by PCA, cross-section radius along arm and along legs; dumps verts for plotting
import fs from 'node:fs';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(process.argv[2]);
const prim = doc.getRoot().listMeshes()[0].listPrimitives()[0];
const pos = prim.getAttribute('POSITION'); const n = pos.getCount(); const P = [];
for (let i = 0; i < n; i++) P.push(pos.getElement(i, []));
fs.writeFileSync('D:/meshy/work/dow/rig_verts.json', JSON.stringify(P.map((p) => p.map((v) => +v.toFixed(4)))));
for (const side of [1, -1]) {
  // arm verts: outside |x| > 0.15 and y between -0.08 and 0.2
  const A = P.filter((p) => side * p[0] > 0.15 && p[1] > -0.08 && p[1] < 0.22);
  const c = [0, 0, 0]; for (const p of A) for (let k = 0; k < 3; k++) c[k] += p[k] / A.length;
  const C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (const p of A) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) C[a][b] += (p[a] - c[a]) * (p[b] - c[b]);
  let v = [side, -1, 0]; for (let it = 0; it < 50; it++) { const w = [0, 1, 2].map((a) => C[a][0] * v[0] + C[a][1] * v[1] + C[a][2] * v[2]); const l = Math.hypot(...w); v = w.map((x) => x / l); }
  if (v[1] > 0) v = v.map((x) => -x);
  console.log('side', side, 'arm centroid', c.map((x) => x.toFixed(3)), 'dir', v.map((x) => x.toFixed(3)), 'angle from down deg', (Math.acos(-v[1]) * 180 / Math.PI).toFixed(1));
  // project all verts with side*x > 0.08 onto the axis; radius profile
  const prof = {};
  for (const p of P) {
    if (side * p[0] < 0.07) continue;
    const d = [p[0] - c[0], p[1] - c[1], p[2] - c[2]]; const s = d[0] * v[0] + d[1] * v[1] + d[2] * v[2];
    const r = Math.hypot(d[0] - s * v[0], d[1] - s * v[1], d[2] - s * v[2]);
    if (r > 0.06) continue;
    const b = Math.round(s / 0.01); (prof[b] ||= []).push(r);
  }
  for (const b of Object.keys(prof).map(Number).sort((a, b) => a - b)) {
    const rs = prof[b]; const pt = c.map((x, k) => x + v[k] * b * 0.01);
    console.log('  s', (b * 0.01).toFixed(2), 'pt', pt.map((x) => x.toFixed(3)).join(','), 'maxr', Math.max(...rs).toFixed(3), 'n', rs.length);
  }
}
