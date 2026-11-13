// rig_labourer.mjs <in.glb> <out.glb> : rig the static Meshy labourer (A-pose, faces +Z, x+ = his LEFT) in code.
// 1) bakes the mesh to metres (1.68 m tall, feet on y = 0)
// 2) builds a humanoid skeleton from measured joint positions (cross-sections by height + PCA of the arms, see measure*.mjs)
// 3) skin weights per vertex from body-region parameterisation (not raw distance): each vertex is put on a chain
//    (torso / left-right arm / left-right leg / neck-head) by smooth region masks, then blended between consecutive bones
//    of that chain by smoothsteps around each joint (shoulder, elbow, wrist, knuckles, hip, knee, ankle, spine joints).
//    Weights are a pure function of position, so split UV-seam vertices get identical weights (no tearing).
//    Max 4 influences, normalised.
// 4) _REGION attribute (0 body, 1 dhoti zone, 2 head-cloth zone) for per-person cloth tint in the shader.
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const [IN, OUT] = process.argv.slice(2);
const doc = await io.read(IN);
const R = doc.getRoot(), buf = R.listBuffers()[0];
const meshNode = R.listNodes().find((n) => n.getMesh());
const prim = meshNode.getMesh().listPrimitives()[0];
const pos = prim.getAttribute('POSITION'), N = pos.getCount();
const Y0 = -0.475, S = 1.68 / 0.95;                         // normalised units -> metres
const M = (p) => [p[0] * S, (p[1] - Y0) * S, p[2] * S];

// ---- joints (normalised coordinates, measured) ----
const J = {
  hips: [0, 0.03, -0.008], spine: [0, 0.10, -0.012], chest: [0, 0.185, -0.018], neck: [0, 0.295, -0.022], head: [0, 0.33, -0.015],
  clav: [0.022, 0.27, -0.025], uarm: [0.078, 0.256, -0.045], farm: [0.146, 0.147, -0.016], hand: [0.215, 0.04, 0.014], fing: [0.246, -0.01, 0.027], tip: [0.28, -0.063, 0.042],
  thigh: [0.052, 0.0, -0.006], shin: [0.055, -0.19, -0.012], foot: [0.071, -0.428, -0.036], toe: [0.08, -0.472, 0.075], headTop: [0, 0.475, -0.015],
};
const sideJ = (k, s) => [J[k][0] * s, J[k][1], J[k][2]];
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(a[0], a[1], a[2]);
// param along a segment a->b: 0 at a, 1 at b (unclamped) and in absolute length
const along = (p, a, b) => { const d = sub(b, a), l = len(d); return dot(sub(p, a), d) / l; };

// ---- bones ----
const names = ['hips', 'spine', 'chest', 'neck', 'head'];
const BONES = {}; // name -> {pos(norm), parent}
BONES.hips = { p: J.hips, parent: null }; BONES.spine = { p: J.spine, parent: 'hips' }; BONES.chest = { p: J.chest, parent: 'spine' };
BONES.neck = { p: J.neck, parent: 'chest' }; BONES.head = { p: J.head, parent: 'neck' };
for (const [s, L] of [[1, 'L'], [-1, 'R']]) {
  BONES['clavicle_' + L] = { p: sideJ('clav', s), parent: 'chest' };
  BONES['upperarm_' + L] = { p: sideJ('uarm', s), parent: 'clavicle_' + L };
  BONES['forearm_' + L] = { p: sideJ('farm', s), parent: 'upperarm_' + L };
  BONES['hand_' + L] = { p: sideJ('hand', s), parent: 'forearm_' + L };
  BONES['fingers_' + L] = { p: sideJ('fing', s), parent: 'hand_' + L };
  BONES['thigh_' + L] = { p: sideJ('thigh', s), parent: 'hips' };
  BONES['shin_' + L] = { p: sideJ('shin', s), parent: 'thigh_' + L };
  BONES['foot_' + L] = { p: sideJ('foot', s), parent: 'shin_' + L };
  names.push('clavicle_' + L, 'upperarm_' + L, 'forearm_' + L, 'hand_' + L, 'fingers_' + L, 'thigh_' + L, 'shin_' + L, 'foot_' + L);
}
const BI = Object.fromEntries(names.map((n, i) => [n, i]));

// palm normal per hand from PCA of the hand vertices (smallest axis), sign: toward the body
function palmNormal(s) {
  const a = sideJ('hand', s), b = sideJ('tip', s); const H = [];
  for (let i = 0; i < N; i++) { const p = pos.getElement(i, []); if (s * p[0] > 0 && along(p, a, b) / len(sub(b, a)) > 0.05) { const d = sub(p, a); if (len(d) < 0.12 && p[1] < 0.06) H.push(p); } }
  const c = [0, 0, 0]; H.forEach((p) => { for (let k = 0; k < 3; k++) c[k] += p[k] / H.length; });
  const C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; H.forEach((p) => { for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) C[x][y] += (p[x] - c[x]) * (p[y] - c[y]); });
  // smallest eigenvector: power iteration on (tr*I - C)
  const tr = C[0][0] + C[1][1] + C[2][2]; let v = [1, 0.3, 0.2];
  for (let it = 0; it < 200; it++) { const w = [0, 1, 2].map((x) => tr * v[x] - (C[x][0] * v[0] + C[x][1] * v[1] + C[x][2] * v[2])); const l = len(w); v = w.map((q) => q / l); }
  if (v[2] > 0) v = v.map((q) => -q);   // palms face back (we see the backs of the hands from the front)
  return v;
}
const palms = { L: palmNormal(1), R: palmNormal(-1) };
console.log('palm normals', palms);

// ---- weights ----
const joints = new Uint8Array(N * 4), weights = new Float32Array(N * 4), region = new Float32Array(N);
const armB = (y) => (y >= 0.15 ? 0.082 : y >= 0.11 ? 0.095 - (y - 0.11) / 0.04 * 0.013 : y >= 0.05 ? 0.13 - (y - 0.05) / 0.06 * 0.035 : 0.16);
let stats = { arm: 0, leg: 0, head: 0, torso: 0 };
for (let i = 0; i < N; i++) {
  const p = pos.getElement(i, []), [x, y] = p, w = {};
  const add = (n, v) => { if (v > 1e-4) w[n] = (w[n] || 0) + v; };
  const s = x >= 0 ? 1 : -1, L = s > 0 ? 'L' : 'R';
  // arm membership: below the armpit by an x boundary (gap between arm and torso), above it by projection on the arm
  const sh = sideJ('uarm', s), el = sideJ('farm', s);
  const sProj = along(p, sh, el);  // metres-ish (normalised units) from shoulder joint along upper arm
  const armLow = y > -0.085 ? sm(armB(y) - 0.01, armB(y) + 0.01, s * x) : 0;
  const armHigh = sm(-0.025, 0.03, sProj) * (s * x > 0.03 ? 1 : 0);
  const hb = sm(0.17, 0.215, y);
  let arm = armLow * (1 - hb) + armHigh * hb;
  if (y > 0.3) arm = 0;
  // legs: below the hip line; dhoti centre keeps some pelvis
  const leg = sm(0.035, -0.06, y);
  // head/neck
  let rest = 1 - arm;
  if (arm > 0) {
    const wr = sideJ('hand', s), kn = sideJ('fing', s);
    const sEl = along(p, sh, wr) - len(sub(el, sh));                 // relative to elbow along shoulder->wrist
    const sWr = along(p, el, wr) - len(sub(wr, el));                  // relative to wrist along forearm
    const sKn = along(p, wr, sideJ('tip', s)) - len(sub(kn, wr));     // relative to knuckles along the hand
    const fF = sm(-0.022, 0.022, sEl), fH = sm(-0.012, 0.014, sWr), fK = sm(-0.01, 0.012, sKn);
    const upper = 1 - fF, fore = fF * (1 - fH), hand = fF * fH * (1 - fK), fing = fF * fH * fK;
    // the very top of the arm near the shoulder joint shares with the clavicle
    const clavShare = sm(0.03, -0.02, sProj) * hb;
    add('upperarm_' + L, arm * upper * (1 - clavShare)); add('clavicle_' + L, arm * upper * clavShare);
    add('forearm_' + L, arm * fore); add('hand_' + L, arm * hand); add('fingers_' + L, arm * fing);
    stats.arm++;
  }
  if (rest > 0) {
    if (y < 0.06 && leg > 0) {
      // legs (dhoti included): side by x with a soft middle in the cloth zone
      const cloth = y > -0.14;
      const sideL = cloth ? sm(-0.03, 0.03, x) : (x >= 0 ? 1 : 0);
      const centre = cloth ? (1 - Math.abs(sideL * 2 - 1)) * 0.45 * sm(-0.14, -0.06, y) : 0;
      const lw = rest * leg * (1 - centre);
      for (const [sd, LL, f] of [[1, 'L', sideL], [-1, 'R', 1 - sideL]]) {
        if (f <= 0) continue;
        const kneeY = J.shin[1], ankY = J.foot[1];
        const fk = sm(kneeY + 0.03, kneeY - 0.03, y), fa = sm(ankY + 0.018, ankY - 0.006, y);
        add('thigh_' + LL, lw * f * (1 - fk)); add('shin_' + LL, lw * f * fk * (1 - fa)); add('foot_' + LL, lw * f * fa);
      }
      add('hips', rest * leg * centre);
      rest = rest * (1 - leg);
      stats.leg++;
    }
    if (rest > 0) {
      // torso chain by height: hips -> spine -> chest -> neck -> head; clavicles on the top of the shoulders
      const a = sm(0.04, 0.09, y), b = sm(0.13, 0.19, y), c = sm(0.282, 0.302, y), d = sm(0.31, 0.335, y);
      let wt = { hips: 1 - a, spine: a * (1 - b), chest: a * b * (1 - c), neck: c * (1 - d), head: c * d };
      const clav = sm(0.03, 0.075, s * x) * sm(0.19, 0.235, y) * (1 - c);
      add('clavicle_' + L, rest * wt.chest * clav); wt.chest *= 1 - clav;
      for (const k in wt) add(k, rest * wt[k]);
      if (y > 0.3) stats.head++; else stats.torso++;
    }
  }
  // keep 4 largest, normalise
  const e = Object.entries(w).sort((u, v) => v[1] - u[1]).slice(0, 4), tot = e.reduce((q, [, v]) => q + v, 0);
  e.forEach(([n, v], k) => { joints[i * 4 + k] = BI[n]; weights[i * 4 + k] = v / tot; });
  region[i] = y > 0.413 ? 2 : (y > -0.14 && y < 0.09 && arm < 0.5) ? 1 : 0;
}
console.log('verts', N, stats);

// ---- bake positions to metres ----
const P2 = new Float32Array(N * 3);
for (let i = 0; i < N; i++) { const m = M(pos.getElement(i, [])); P2.set(m, i * 3); }
pos.setArray(P2);
prim.setAttribute('JOINTS_0', doc.createAccessor().setType('VEC4').setArray(joints).setBuffer(buf));
prim.setAttribute('WEIGHTS_0', doc.createAccessor().setType('VEC4').setArray(weights).setBuffer(buf));
prim.setAttribute('_REGION', doc.createAccessor().setType('SCALAR').setArray(region).setBuffer(buf));

// ---- skeleton nodes ----
const nodes = {}, world = {};
for (const n of names) { world[n] = M(BONES[n].p); }
for (const n of names) {
  const par = BONES[n].parent, t = par ? sub(world[n], world[par]) : world[n];
  nodes[n] = doc.createNode(n).setTranslation(t);
  if (par) nodes[par].addChild(nodes[n]);
}
const ibm = new Float32Array(names.length * 16);
names.forEach((n, i) => { const w = world[n]; ibm.set([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -w[0], -w[1], -w[2], 1], i * 16); });
const skin = doc.createSkin('labourer').setSkeleton(nodes.hips).setInverseBindMatrices(doc.createAccessor().setType('MAT4').setArray(ibm).setBuffer(buf));
names.forEach((n) => skin.addJoint(nodes[n]));
const rootNode = doc.createNode('Labourer');
rootNode.addChild(nodes.hips);
meshNode.setSkin(skin).setName('LabourerMesh');
const scene = R.listScenes()[0];
scene.addChild(rootNode);
// extras: fingertip / toe / head-top rest points, palm normals (metres, model space)
rootNode.setExtras({ tipL: M(sideJ('tip', 1)), tipR: M(sideJ('tip', -1)), toeL: M(sideJ('toe', 1)), toeR: M(sideJ('toe', -1)), headTop: M(J.headTop), palmL: palms.L, palmR: palms.R });
await io.write(OUT, doc);
console.log('wrote', OUT);
