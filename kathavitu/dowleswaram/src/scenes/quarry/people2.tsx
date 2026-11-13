// COPY of ../../people.tsx for the quarry frames, plus one extra action, "pole": two men carrying a slung block on a
// shoulder pole (knees bent, leaning into the load). Keep in step with people.tsx if that changes.
// Dowleswaram labourers that MOVE: one rigged model (kathavitu/dowleswaram/public/models/labourer_rig.glb - the Meshy A-pose
// labourer, rigged in code by D:/meshy/tools/rig/rig_labourer.mjs: measured skeleton, region-parameterised skin weights)
// cloned per man with SkeletonUtils.clone, posed every frame by procedural motion + analytic two-bone IK.
// Every pose is a pure function of (action, t, phase, speed, seed): no state between frames.
// Model space: metres, feet on y = 0, he faces +Z, +X is HIS LEFT.
import React, { useEffect, useMemo, useState } from "react";
import { useThree } from "@react-three/fiber";
import { continueRender, delayRender, staticFile } from "remotion";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import * as SkeletonUtils from "three/examples/jsm/utils/SkeletonUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Model } from "../../../../steel/src/models";
import { Rocks, pilePts } from "../works/common";

export type Action = "walk" | "carry" | "dig" | "hammer" | "push" | "throw" | "lift" | "pull" | "idle" | "pole";
type P3 = [number, number, number];
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const TAU = Math.PI * 2;
const sm = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const fr = (x: number) => x - Math.floor(x);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// ---------- cyclic keyframe tracks (Catmull-Rom through the keys, so velocity is continuous) ----------
type Key = [number, ...number[]];   // [phase 0..1, values...]
function track(keys: Key[], u: number): number[] {
  const n = keys.length, x = fr(u);
  let i = n - 1; for (let k = 0; k < n; k++) if (keys[k][0] <= x) i = k;
  const k0 = keys[(i - 1 + n) % n], k1 = keys[i], k2 = keys[(i + 1) % n], k3 = keys[(i + 2) % n];
  const t1 = k1[0], t2 = k2[0] + (i + 1 >= n ? 1 : 0), s = (x - t1) / Math.max(1e-6, t2 - t1);
  const out: number[] = [];
  for (let c = 1; c < k1.length; c++) {
    const p0 = k0[c], p1 = k1[c], p2 = k2[c], p3 = k3[c];
    out.push(0.5 * (2 * p1 + (-p0 + p2) * s + (2 * p0 - 5 * p1 + 4 * p2 - p3) * s * s + (-p0 + 3 * p1 - 3 * p2 + p3) * s * s * s));
  }
  return out;
}

// ---------- the source model (loaded once) ----------
type Extras = { tipL: number[]; tipR: number[]; toeL: number[]; toeR: number[]; headTop: number[]; palmL: number[]; palmR: number[] };
type Src = { scene: THREE.Object3D; extras: Extras; rest: Record<string, THREE.Vector3> };
let srcP: Promise<Src> | null = null;
function loadSrc() {
  if (!srcP) srcP = new GLTFLoader().loadAsync(staticFile("dowleswaram/models/labourer_rig.glb")).then((g) => {
    const root = g.scene, arm = root.getObjectByName("Labourer")!;
    const rest: Record<string, THREE.Vector3> = {};
    arm.traverse((o) => { if ((o as THREE.Bone).isBone) { const p = o.position.clone(); let q = o.parent; while (q && (q as THREE.Bone).isBone) { p.add(q.position); q = q.parent; } rest[o.name] = p; } });
    const ex = arm.userData as Extras;
    return { scene: root, extras: ex, rest };
  });
  return srcP;
}

// ---------- one posable man ----------
const BONES = ["hips", "spine", "chest", "neck", "head", "clavicle_L", "upperarm_L", "forearm_L", "hand_L", "fingers_L", "thigh_L", "shin_L", "foot_L", "clavicle_R", "upperarm_R", "forearm_R", "hand_R", "fingers_R", "thigh_R", "shin_R", "foot_R"] as const;
type BN = typeof BONES[number];
type Side = "L" | "R";
const SG = { L: 1, R: -1 } as const;

const qTmp = new THREE.Quaternion(), mTmp = new THREE.Matrix4();
function basisQ(d: THREE.Vector3, p: THREE.Vector3, out: THREE.Quaternion) {
  const x = d.clone().normalize(), y = p.clone().addScaledVector(x, -p.dot(x)).normalize(), z = x.clone().cross(y);
  mTmp.makeBasis(x, y, z); return out.setFromRotationMatrix(mTmp);
}
class Man {
  B: Record<BN, THREE.Bone>;
  Wq: Record<string, THREE.Quaternion> = {};
  Wp: Record<string, THREE.Vector3> = {};
  constructor(public obj: THREE.Object3D, public src: Src) {
    this.B = {} as Record<BN, THREE.Bone>;
    for (const n of BONES) this.B[n] = obj.getObjectByName(n) as THREE.Bone;
    for (const n of BONES) { this.Wq[n] = new THREE.Quaternion(); this.Wp[n] = V(); }
  }
  rest(n: string) { return this.src.rest[n]; }
  ex(k: keyof Extras) { const a = this.src.extras[k]; return V(a[0], a[1], a[2]); }
  fk(n: BN) {
    const b = this.B[n], par = b.parent as THREE.Bone;
    if (n === "hips" || !par || !par.isBone) { this.Wq[n].copy(b.quaternion); this.Wp[n].copy(b.position); return; }
    const pq = this.Wq[par.name], pp = this.Wp[par.name];
    this.Wq[n].copy(pq).multiply(b.quaternion);
    this.Wp[n].copy(b.position).applyQuaternion(pq).add(pp);
  }
  local(n: BN, q: THREE.Quaternion) { this.B[n].quaternion.copy(q); this.fk(n); }
  euler(n: BN, x: number, y: number, z: number) { this.B[n].quaternion.setFromEuler(new THREE.Euler(x, y, z, "YXZ")); this.fk(n); }
  world(n: BN, Wq: THREE.Quaternion) {
    const par = this.B[n].parent as THREE.Bone;
    const pq = par && par.isBone ? this.Wq[par.name] : new THREE.Quaternion();
    this.B[n].quaternion.copy(pq).invert().multiply(Wq); this.fk(n);
  }
  // rotate bone so its rest direction d0 (with rest pole p0) lands on d1 (pole p1)
  aim(n: BN, d0: THREE.Vector3, p0: THREE.Vector3, d1: THREE.Vector3, p1: THREE.Vector3) {
    const a = basisQ(d1, p1, new THREE.Quaternion()), b = basisQ(d0, p0, new THREE.Quaternion());
    this.world(n, a.multiply(b.invert()));
  }
  // two-bone IK: root joint a, mid b, end c (bone names), target for c, pole direction for b. Returns the solved end.
  ik(nA: BN, nB: BN, nC: string, target: THREE.Vector3, pole: THREE.Vector3, restPole: THREE.Vector3) {
    const rA = this.rest(nA), rB = this.rest(nB), rC = nC.startsWith("tip") || nC.startsWith("toe") ? this.ex(nC as keyof Extras) : this.rest(nC);
    this.fk(nA);   // its position depends only on the (already posed) parent
    const la = rB.distanceTo(rA), lb = rC.distanceTo(rB);
    const a = this.Wp[nA].clone(), dv = target.clone().sub(a), dist = Math.min(Math.max(dv.length(), Math.abs(la - lb) + 1e-3), la + lb - 1e-4);
    const dir = dv.normalize();
    const cosA = (la * la + dist * dist - lb * lb) / (2 * la * dist), sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
    const pp = pole.clone().addScaledVector(dir, -pole.dot(dir)); if (pp.lengthSq() < 1e-8) pp.copy(restPole); pp.normalize();
    const b = a.clone().addScaledVector(dir, la * cosA).addScaledVector(pp, la * sinA);
    const c = a.clone().addScaledVector(dir, dist);
    // upper bone: rest dir rB-rA with rest pole; posed dir b-a with pole pp
    const d0 = rB.clone().sub(rA), d1 = b.clone().sub(a);
    this.aim(nA, d0, restPole, d1, pp);
    // lower bone keeps the hinge plane: pole = h x d with h = d1 x p1 of the upper bone
    const h = d1.clone().normalize().cross(pp.clone().addScaledVector(d1.clone().normalize(), -pp.dot(d1.clone().normalize())).normalize());
    const e0 = rC.clone().sub(rB), e1 = c.clone().sub(b), p1 = h.clone().cross(e1.clone().normalize());
    this.aim(nB, e0, restPole, e1, p1);
    return c;
  }
}

// ---------- pose description ----------
type Foot = { p: THREE.Vector3; yaw: number; pitch: number };           // ankle target; foot yaw (+ = toes outward for L?) ; pitch + = toes up
type Hand = { p: THREE.Vector3; pole: THREE.Vector3; flex?: number; curl?: number };
type Pose = {
  hip: THREE.Vector3; hipR: P3; spine: P3; chest: P3; neck: P3; head: P3; shrug?: [number, number];
  L: Foot; R: Foot; knee?: THREE.Vector3;
  hands: (m: Man) => { L: Hand; R: Hand };
};

function applyPose(m: Man, P: Pose) {
  m.B.hips.position.copy(P.hip); m.euler("hips", ...P.hipR);
  m.euler("spine", ...P.spine); m.euler("chest", ...P.chest); m.euler("neck", ...P.neck); m.euler("head", ...P.head);
  // legs
  for (const s of ["L", "R"] as Side[]) {
    const f = P[s], g = SG[s];
    const fwd = V(Math.sin(f.yaw * g), 0, Math.cos(f.yaw * g));
    const pole = (P.knee ?? V(0, 0, 1)).clone().add(fwd).normalize();
    m.ik(`thigh_${s}` as BN, `shin_${s}` as BN, `foot_${s}`, f.p, pole, V(0, 0, 1));
    const toe0 = m.ex(s === "L" ? "toeL" : "toeR").sub(m.rest(`foot_${s}`));
    // desired toe direction: rest toe vector yawed and pitched
    const td = toe0.clone().applyAxisAngle(V(1, 0, 0), -f.pitch).applyAxisAngle(V(0, 1, 0), f.yaw * g);
    m.aim(`foot_${s}` as BN, toe0, V(0, 1, 0), td, V(0, 1, 0).applyAxisAngle(V(1, 0, 0), -f.pitch));
  }
  // arms: shoulders from the posed chest (clavicles reset first), then the hand targets
  for (const s of ["L", "R"] as Side[]) { m.local(`clavicle_${s}` as BN, new THREE.Quaternion()); m.fk(`upperarm_${s}` as BN); }
  const H = P.hands(m);
  for (const s of ["L", "R"] as Side[]) {
    const g = SG[s], h = H[s];
    // clavicle shrug / reach: raise the shoulder when the hand is high, push it forward when the hand is far forward
    const sh0 = m.Wp[`clavicle_${s}`];
    const up = sm(0.0, 0.5, h.p.y - sh0.y - 0.0) * 0.32 + (P.shrug ? P.shrug[s === "L" ? 0 : 1] : 0);
    const fwd = sm(0.15, 0.6, h.p.clone().sub(sh0).applyQuaternion(m.Wq.chest.clone().invert()).z) * 0.25;
    m.euler(`clavicle_${s}` as BN, 0, -fwd * g, up * g);
    // wrist target is a little short of the grip point (the hand reaches past the wrist)
    m.ik(`upperarm_${s}` as BN, `forearm_${s}` as BN, `hand_${s}`, h.p, h.pole, V(0, 0, -1));
    // wrist flex about the forearm's rest hinge; finger curl toward the palm
    const fa0 = m.rest(`hand_${s}`).clone().sub(m.rest(`forearm_${s}`)).normalize();
    const hinge = fa0.clone().cross(V(0, 0, -1).addScaledVector(fa0, fa0.z).normalize()).normalize();
    m.local(`hand_${s}` as BN, qTmp.setFromAxisAngle(hinge, h.flex ?? 0));
    const hd = m.rest(`fingers_${s}`).clone().sub(m.rest(`hand_${s}`)).normalize(), pa = m.ex(s === "L" ? "palmL" : "palmR");
    m.local(`fingers_${s}` as BN, qTmp.setFromAxisAngle(hd.clone().cross(pa).normalize(), h.curl ?? 0.25));
    void g;
  }
}

// helpers to read the posed body
const shoulder = (m: Man, s: Side) => m.Wp[`upperarm_${s}`].clone();
const fromHead = (m: Man, v: THREE.Vector3) => v.clone().applyQuaternion(m.Wq.head).add(m.Wp.head);
// a natural hanging hand: swing a forward (rad), out to the side, elbow bend b
function hang(m: Man, s: Side, a: number, out = 0.06, bend = 0.15): Hand {
  const g = SG[s], sh = shoulder(m, s), L = 0.45 * (1 - bend * 0.25);
  const local = V(g * out, -Math.cos(a) * L, Math.sin(a) * L).applyQuaternion(m.Wq.chest);
  return { p: sh.add(local), pole: V(g * 0.3, 0, -1).applyQuaternion(m.Wq.chest), flex: 0.1, curl: 0.35 };
}

export type Tools = { hoe?: { top: THREE.Vector3; dir: THREE.Vector3 }; basket?: THREE.Matrix4; stone?: THREE.Vector3; hammer?: { hand: THREE.Vector3; dir: THREE.Vector3 }; chisel?: { tip: THREE.Vector3; top: THREE.Vector3 }; rope?: { y0: number; k: number }; pole?: THREE.Vector3 };
type Ctx = { t: number; ph: number; spd: number; amp: number; k: number };

// a gait: foot target for one side at cycle phase u (stride S per cycle; stance share st; lift; feet set back by z0)
function gaitFoot(s: Side, u: number, S: number, lift: number, z0 = 0, heelK = 1, w0 = 0.095): Foot {
  const q = fr(u + (s === "L" ? 0 : 0.5)), st = 0.62;
  let z: number, y = 0.083, pitch = 0;
  if (q < st) { const w = q / st; z = S * (0.31 - 0.62 * w); const heel = sm(0.62, 1, w) * heelK; y += 0.07 * heel; pitch = -0.55 * heel + 0.18 * (1 - sm(0, 0.12, w)); }
  else { const w = (q - st) / 0.38; z = S * (-0.31 + 0.62 * (w - Math.sin(TAU * w) / TAU)); y += lift * Math.sin(Math.PI * w) + 0.05 * heelK * (1 - sm(0, 0.35, w)); pitch = -0.5 * heelK * (1 - sm(0, 0.45, w)) + 0.2 * sm(0.7, 1, w); }
  return { p: V(SG[s] * w0, y, z + z0), yaw: 0.1, pitch };
}
// wrist target a little short of a grip point, toward the shoulder (the hand reaches past the wrist)
const wrist = (m: Man, g: THREE.Vector3, s: Side, d = 0.075) => g.clone().add(shoulder(m, s).sub(g).normalize().multiplyScalar(d));
const PUSH = { T: 1.3, S: 0.62 };

// ---------- the motions ----------
// returns the pose, the man's travel along +Z (metres) and tool placements
function motion(action: Action, c: Ctx): { P: Pose; travel: number; tools: (m: Man) => Tools } {
  const { t, ph, spd, amp } = c;
  if (action === "walk" || action === "carry") {
    const carry = action === "carry";
    const T = (carry ? 1.22 : 1.06) / spd, S = (carry ? 0.92 : 1.32) * (0.94 + 0.12 * c.k), v = S / T;
    const u = fr(t / T + ph);
    const ms = (x: number) => Math.cos(TAU * (u - x));          // peaks at mid-stance of the left foot when x = 0.31
    const bob = (carry ? 0.012 : 0.02) * amp;
    const P: Pose = {
      hip: V(0.022 * ms(0.31) * amp, 0.865 - (carry ? 0.035 : 0.012) + bob * Math.cos(2 * TAU * (u - 0.31)), 0),
      hipR: [0.04, -0.12 * amp * (carry ? 0.6 : 1) * Math.cos(TAU * u), 0.045 * amp * ms(0.31)],
      spine: [carry ? -0.02 : 0.05, 0.08 * amp * Math.cos(TAU * u), -0.03 * ms(0.31)],
      chest: [carry ? -0.02 : 0.03, 0.1 * amp * (carry ? 0.5 : 1) * Math.cos(TAU * u), -0.02 * ms(0.31)],
      neck: [carry ? 0.0 : -0.03, -0.05 * Math.cos(TAU * u), 0], head: [carry ? 0.0 : -0.04, -0.04 * Math.cos(TAU * u), 0.01 * ms(0.31)],
      L: gaitFoot("L", u, S, carry ? 0.06 : 0.085), R: gaitFoot("R", u, S, carry ? 0.06 : 0.085),
      hands: carry
        ? (m) => {
            // both hands on the basket rim, elbows forward and down (not flared)
            const mk = (s: Side): Hand => ({ p: fromHead(m, V(SG[s] * 0.19, 0.29, 0.07 + (s === "L" ? 0.02 : -0.01))), pole: V(SG[s] * 0.4, -0.75, 0.5), flex: -0.3, curl: 0.9 });
            return { L: mk("L"), R: mk("R") };
          }
        : (m) => ({ L: hang(m, "L", -0.38 * amp * Math.cos(TAU * u), 0.07, 0.2 + 0.1 * Math.cos(TAU * u)), R: hang(m, "R", 0.38 * amp * Math.cos(TAU * u), 0.07, 0.2 - 0.1 * Math.cos(TAU * u)) }),
    };
    const tools = (m: Man): Tools => {
      if (!carry) return {};
      const mm = new THREE.Matrix4().compose(fromHead(m, V(0, 0.245, 0.0)), m.Wq.head, V(1, 1, 1));
      return { basket: mm };
    };
    return { P, travel: v * t, tools };
  }
  if (action === "dig") {
    const T = 1.7 / spd, u = fr(t / T + ph);
    // [phase, top-grip y, top-grip z, handle angle below forward-horizontal, body lean, crouch]. The handle stays in
    // the body's mid-plane: the wind-up lifts the blade in front and carries it back OVER the shoulder, never sideways.
    const k = track([
      [0.0, 0.80, 0.12, 0.72, 0.55, 0.6],
      [0.10, 0.96, 0.16, 0.30, 0.42, 0.4],
      [0.20, 1.22, 0.12, -0.75, 0.22, 0.2],
      [0.30, 1.40, 0.04, -1.9, 0.02, 0.0],
      [0.38, 1.24, 0.24, -0.6, 0.22, 0.3],
      [0.44, 0.92, 0.38, 0.80, 0.58, 0.85],
      [0.55, 0.88, 0.36, 0.82, 0.62, 0.8],
      [0.80, 0.78, 0.12, 0.74, 0.58, 0.7],
    ], u);
    const [gy, gz, ang, lean, crouch] = k;
    const dir = V(0, -Math.sin(ang), Math.cos(ang)).normalize();
    const top = V(-0.02, gy, gz);
    const P: Pose = {
      hip: V(-0.01, 0.86 - 0.11 * crouch, -0.12 * lean),
      hipR: [0.45 * lean, 0.06, 0.0], spine: [0.25 * lean, 0.03, 0.0], chest: [0.15 * lean - 0.05, 0.02, 0], neck: [-0.1 * lean, 0, 0], head: [0.15, -0.03, 0],
      L: { p: V(0.15, 0.083, 0.24), yaw: 0.25, pitch: 0 }, R: { p: V(-0.16, 0.083, -0.18), yaw: 0.35, pitch: 0 },
      hands: (m) => {
        const g1 = top.clone().addScaledVector(dir, 0.04), g2 = top.clone().addScaledVector(dir, 0.4);
        return { L: { p: wrist(m, g1, "L"), pole: V(0.35, -0.6, -0.5), flex: 0.2, curl: 1.25 }, R: { p: wrist(m, g2, "R"), pole: V(-0.4, -0.6, -0.4), flex: 0.2, curl: 1.25 } };
      },
    };
    return { P, travel: 0, tools: () => ({ hoe: { top, dir } }) };
  }
  if (action === "hammer") {
    // squatting on his right toes at a block (block front ~0.37 m ahead, top 0.55 m); left hand holds the chisel,
    // right hand swings a hammer: up-back, then fast down onto the chisel head, small rebound
    const T = 1.05 / spd, u = fr(t / T + ph);
    const chTip = V(0.02, 0.55, 0.5), chTop = V(0.02, 0.72, 0.46);
    // [phase, wrist y, wrist z, hammer angle b (dir = (0.2, -sin b, cos b)), chest lean]
    const k = track([[0.0, 0.0, 0.0, 0.2, 0.0], [0.1, 0.06, -0.02, -0.15, 0.02], [0.45, 0.36, -0.1, -2.0, -0.04], [0.75, 0.25, -0.04, -1.3, 0.0], [0.9, 0.06, 0.0, -0.2, 0.03]], u);
    const [dy, dz, bAng, lean] = k;
    const dir = V(0.2, -Math.sin(bAng), Math.cos(bAng)).normalize();
    const hit = chTop.clone().addScaledVector(V(0.2, -Math.sin(0.2), Math.cos(0.2)).normalize(), -0.3);   // wrist at impact
    const hand = V(hit.x, hit.y + dy, hit.z + dz);
    const jolt = Math.exp(-fr(u) * 30) * 0.03;
    const P: Pose = {
      hip: V(0.0, 0.56 - jolt * 0.3, -0.04),
      hipR: [0.22, 0.0, 0.0], spine: [0.12 + lean, 0.05 + 0.12 * dy, 0], chest: [0.06 + lean, 0.08 + 0.25 * dy, -0.04], neck: [-0.05, -0.05, 0], head: [0.35, 0.05, 0],
      L: { p: V(0.17, 0.083, 0.24), yaw: 0.25, pitch: 0 }, R: { p: V(-0.16, 0.13, -0.42), yaw: 0.2, pitch: -1.05 },
      knee: V(0, -0.6, 1),
      hands: (m) => ({ L: { p: wrist(m, chTop.clone().add(V(0.0, -0.05, 0.0)), "L", 0.07), pole: V(0.7, -0.4, -0.3), flex: 0.3, curl: 1.2 }, R: { p: hand, pole: V(-0.6, -0.6, -0.4), flex: 0.25 + 0.3 * sm(0.4, 0.9, dy * 3), curl: 1.3 } }),
    };
    return { P, travel: 0, tools: () => ({ hammer: { hand: hand.clone().addScaledVector(dir, 0.05), dir }, chisel: { tip: chTip, top: chTop } }) };
  }
  if (action === "push") {
    // leaning into the back of a wagon, arms nearly straight, short driving steps with strong heel lift
    const T = PUSH.T / spd, S = PUSH.S, v = S / T, u = fr(t / T + ph);
    const ms = (x: number) => Math.cos(TAU * (u - x));
    const P: Pose = {
      hip: V(0.015 * ms(0.31), 0.78 + 0.012 * Math.cos(2 * TAU * (u - 0.31)), -0.16),
      hipR: [0.42, -0.08 * Math.cos(TAU * u), 0.03 * ms(0.31)], spine: [0.2, 0.05 * Math.cos(TAU * u), 0], chest: [0.1, 0.05 * Math.cos(TAU * u), 0], neck: [-0.4, 0, 0], head: [-0.2, 0, 0],
      L: gaitFoot("L", u, S, 0.06, -0.5, 1.6), R: gaitFoot("R", u, S, 0.06, -0.5, 1.6),
      hands: (m) => {
        const e = 0.02 * Math.cos(TAU * u);
        // palms flat on the wagon's end board (its face is 0.62 m ahead): the wrist sits just behind the face
        return { L: { p: V(0.2, 0.9 + e, 0.55), pole: V(0.6, -0.8, -0.2), flex: -1.25, curl: 0.15 }, R: { p: V(-0.2, 0.9 - e, 0.55), pole: V(-0.6, -0.8, -0.2), flex: -1.25, curl: 0.15 } };
      },
    };
    return { P, travel: v * t, tools: () => ({}) };
  }
  if (action === "throw") {
    // crouch to a stone at his feet, lift it with both hands to the chest, wind back, heave it forward (released at
    // u = 0.66, then it flies on a ballistic arc), follow through and bend for the next one
    const T = 2.6 / spd, u = fr(t / T + ph), REL = 0.66;
    const k = track([[0.0, 0.16, 0.38, 1.2, 0.85, 0.12], [0.13, 0.17, 0.38, 1.2, 0.85, 0.12], [0.32, 0.85, 0.3, 0.38, 0.25, 0.05], [0.46, 1.12, 0.18, -0.02, 0.1, 0.0], [0.57, 1.22, 0.02, -0.2, 0.17, -0.08], [REL, 1.42, 0.55, 0.35, 0.05, 0.08], [0.78, 1.02, 0.6, 0.5, 0.12, 0.12], [0.9, 0.5, 0.42, 0.95, 0.55, 0.12]], u);
    const [sy, sz, lean, crouch, hz] = k;
    let stone: THREE.Vector3 | undefined = V(0, sy, sz);
    if (u < 0.13) stone = V(0, 0.12, 0.38);
    else if (u > REL) {
      const dt = (u - REL) * T, v0 = V(0, 2.2, 4.2), p0 = V(0, 1.45, 0.6);
      stone = p0.clone().addScaledVector(v0, dt).add(V(0, -4.9 * dt * dt, 0));
      if (stone.y < 0.12) stone = dt < (2.2 + Math.sqrt(2.2 * 2.2 + 4 * 4.9 * 1.33)) / 9.8 + 0.35 ? V(0, 0.12, p0.z + v0.z * ((2.2 + Math.sqrt(2.2 * 2.2 + 4 * 4.9 * 1.33)) / 9.8)) : undefined;
    }
    const held = u >= 0.08 && u <= REL + 0.01, hs = V(0, sy, sz);
    const P: Pose = {
      hip: V(0, 0.87 - 0.42 * crouch, -0.12 * lean + hz), hipR: [0.5 * lean, 0, 0], spine: [0.3 * lean, 0, 0], chest: [0.2 * lean, 0, 0], neck: [-0.15 * lean, 0, 0], head: [0.2 * lean, 0, 0],
      L: { p: V(0.15, 0.083, 0.18), yaw: 0.2, pitch: 0 }, R: { p: V(-0.16, 0.083 + 0.05 * sm(0.6, 0.7, u) * (1 - sm(0.85, 0.95, u)), -0.2), yaw: 0.25, pitch: -0.5 * sm(0.6, 0.7, u) * (1 - sm(0.85, 0.95, u)) },
      hands: (m) => {
        const sh = held || u < 0.08 ? hs : V(0, sy, sz);
        return { L: { p: sh.clone().add(V(0.15, 0.0, -0.03)), pole: V(0.6, -0.6, -0.4), flex: 0.4, curl: 0.8 }, R: { p: sh.clone().add(V(-0.15, 0.0, -0.03)), pole: V(-0.6, -0.6, -0.4), flex: 0.4, curl: 0.8 } };
      },
    };
    return { P, travel: 0, tools: () => ({ stone }) };
  }
  if (action === "lift") {
    // bend to a basket on the ground, take the rim, rise, lift it onto the head, hold, lower it, set it down
    const T = 4.2 / spd, u = fr(t / T + ph);
    const k = track([[0.0, 0.0, 0.4, 1.2, 0.85], [0.12, 0.0, 0.4, 1.2, 0.85], [0.28, 0.8, 0.36, 0.35, 0.2], [0.37, 1.45, 0.4, 0.05, 0.0], [0.47, 1.64, 0.04, 0.0, 0.0], [0.66, 1.64, 0.04, 0.0, 0.0], [0.74, 1.4, 0.4, 0.05, 0.0], [0.84, 0.8, 0.36, 0.4, 0.25], [0.93, 0.06, 0.4, 1.1, 0.75]], u);
    const [by, bz, lean, crouch] = k;
    const bp0 = V(0, Math.max(0, by), bz), onHead = sm(0.4, 0.47, u) * (1 - sm(0.66, 0.73, u));
    // while it is up, the basket sits ON the head (whatever the head's height in this pose)
    const bpOf = (m: Man) => bp0.clone().lerp(fromHead(m, V(0, 0.245, 0.02)), onHead);
    const P: Pose = {
      hip: V(0, 0.865 - 0.4 * crouch, -0.12 * lean), hipR: [0.5 * lean, 0, 0], spine: [0.3 * lean, 0, 0], chest: [0.2 * lean, 0, 0], neck: [-0.15 * lean, 0, 0], head: [0.25 * lean - 0.05 * sm(0.4, 0.5, u), 0, 0],
      L: { p: V(0.13, 0.083, 0.08), yaw: 0.2, pitch: 0 }, R: { p: V(-0.14, 0.083, -0.04), yaw: 0.25, pitch: 0 },
      hands: (m) => { const bp = bpOf(m); return { L: { p: bp.clone().add(V(0.21, 0.06, 0.0)), pole: V(0.6, -0.7, 0.1), flex: -0.2, curl: 0.9 }, R: { p: bp.clone().add(V(-0.21, 0.06, 0.0)), pole: V(-0.6, -0.7, 0.1), flex: -0.2, curl: 0.9 } }; },
    };
    return { P, travel: 0, tools: (m) => { const bp = bpOf(m); return { basket: new THREE.Matrix4().makeTranslation(bp.x, bp.y, bp.z) }; } };
  }
  if (action === "pull") {
    // hauling a rope hand over hand: the rope runs ahead along +Z rising gently; each hand reaches forward, grips,
    // pulls back to the chest, lets go and reaches again (the two hands half a cycle apart); body leans back, legs braced
    const T = 1.5 / spd, u = fr(t / T + ph), ry = (z: number) => 1.12 - 0.16 * z;
    const hand = (s: Side): Hand => {
      const q = fr(u + (s === "L" ? 0 : 0.5));
      const pulling = q < 0.55, w = pulling ? q / 0.55 : (q - 0.55) / 0.45;
      const z = pulling ? lerp(0.62, 0.12, sm(0, 1, w)) : lerp(0.12, 0.62, sm(0, 1, w));
      const off = pulling ? 0 : 0.06 * Math.sin(Math.PI * w);
      return { p: V(SG[s] * 0.035, ry(z) + off - 0.03, z - 0.06), pole: V(SG[s] * 0.8, -0.6, -0.2), flex: 0.3, curl: pulling ? 1.3 : 0.5 };
    };
    const heave = Math.cos(2 * TAU * u);
    const P: Pose = {
      hip: V(0, 0.78 - 0.015 * heave, -0.2 - 0.03 * heave), hipR: [-0.22 - 0.05 * heave, 0.05 * Math.sin(TAU * u), 0], spine: [0.0, 0.08 * Math.sin(TAU * u), 0], chest: [0.08, 0.12 * Math.sin(TAU * u), 0], neck: [0.1, 0, 0], head: [0.08, 0, 0],
      L: { p: V(0.17, 0.083, 0.36), yaw: 0.05, pitch: 0 }, R: { p: V(-0.18, 0.083, -0.3), yaw: 0.45, pitch: 0 },
      hands: () => ({ L: hand("L"), R: hand("R") }),
    };
    return { P, travel: 0, tools: () => ({ rope: { y0: 1.12, k: -0.16 } }) };
  }
  if (action === "pole") {
    // a block slung from a pole on the right shoulder: knees bent, hips back, leaning into the load; slow strained
    // breathing heave; both hands steady the pole ahead of the shoulder
    const T = 2.4 / spd, u = fr(t / T + ph), hv = Math.sin(TAU * u);
    const top = (m: Man) => shoulder(m, "R").add(V(0.05, 0.075, 0.0));
    const P: Pose = {
      hip: V(0.03, 0.75 + 0.012 * hv, -0.07),
      hipR: [0.3, 0.05, 0.05], spine: [0.14, 0.04, 0.07], chest: [0.06 + 0.02 * hv, 0.05, 0.06], neck: [-0.3, -0.08, 0], head: [-0.14, -0.12, 0.02],
      L: { p: V(0.15, 0.083, 0.3), yaw: 0.15, pitch: 0 }, R: { p: V(-0.15, 0.12, -0.34), yaw: 0.2, pitch: -0.5 },
      hands: (m) => {
        const p0 = top(m);
        return { R: { p: wrist(m, p0.clone().add(V(0, 0.03, 0.24)), "R"), pole: V(-0.6, -0.7, -0.3), flex: 0.3, curl: 1.3 },
                 L: { p: wrist(m, p0.clone().add(V(0, 0.03, 0.4)), "L"), pole: V(0.6, -0.8, -0.2), flex: 0.3, curl: 1.3 } };
      },
    };
    return { P, travel: 0, tools: (m) => ({ pole: top(m) }) };
  }
  // idle (default)
  const br = Math.sin(TAU * (t / 3.6 + ph)), look = Math.sin(TAU * (t / 7.5 + ph * 1.3));
  const sway = Math.sin(TAU * (t / 6.2 + ph));
  const P: Pose = {
    hip: V(0.02 * sway, 0.855, 0), hipR: [0.02, 0.05 * sway, 0.03 * sway], spine: [0.02 + 0.012 * br, 0, -0.02 * sway], chest: [0.015 * br, 0, 0], neck: [0, 0.3 * look, 0], head: [-0.03, 0.4 * look, 0.02 * look],
    L: { p: V(0.11, 0.083, 0.03), yaw: 0.18, pitch: 0 }, R: { p: V(-0.12, 0.083, -0.04), yaw: 0.25, pitch: 0 },
    shrug: [0.02 * br, 0.02 * br],
    hands: (m) => ({ L: hang(m, "L", 0.05, 0.09, 0.15), R: hang(m, "R", 0.0, 0.09, 0.15) }),
  };
  return { P, travel: 0, tools: () => ({}) };
}

// ---------- materials: per-man cloth tint (dhoti and head-cloth zones x a colour mask, so skin is never tinted) ----------
function tintMat(base: THREE.MeshStandardMaterial, dhoti: string, turban: string | null) {
  const m = base.clone();
  const uD = { value: new THREE.Color(dhoti) }, uT = { value: new THREE.Color(turban ?? "#FFFFFF") }, uOn = { value: turban ? 1 : 0 };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uDhoti = uD; sh.uniforms.uTurban = uT; sh.uniforms.uTurbanOn = uOn;
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nattribute float _region; varying float vReg;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvReg = _region;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec3 uDhoti; uniform vec3 uTurban; uniform float uTurbanOn; varying float vReg;").replace("#include <map_fragment>", `#include <map_fragment>
      {
        vec3 dc = diffuseColor.rgb; float lum = dot(dc, vec3(0.2126, 0.7152, 0.0722)); float mx = max(dc.r, max(dc.g, dc.b)), mn = min(dc.r, min(dc.g, dc.b));
        float sat = (mx - mn) / max(1e-3, mx);
        float cloth = step(0.5, vReg) * step(vReg, 1.5) * smoothstep(0.12, 0.25, lum) * (1.0 - smoothstep(0.55, 0.72, sat));
        diffuseColor.rgb = mix(dc, dc * uDhoti, cloth);
        float head = step(1.5, vReg) * uTurbanOn * smoothstep(0.03, 0.08, lum) * smoothstep(0.35, 0.55, sat);
        float tl = max(0.02, dot(uTurban, vec3(0.2126, 0.7152, 0.0722)));
        diffuseColor.rgb = mix(diffuseColor.rgb, uTurban * (lum / tl), head);
      }`);
  };
  m.customProgramCacheKey = () => "dow-labourer-tint";
  m.needsUpdate = true;
  return m;
}

// ---------- props ----------
// wood: a procedural grain texture (drawn once); iron: dark forged with a worn bright edge (vertex colours)
let grainTx: THREE.Texture | null = null;
function grain() {
  if (grainTx) return grainTx;
  const c = document.createElement("canvas"); c.width = 64; c.height = 512; const g = c.getContext("2d")!;
  g.fillStyle = "#7A5A3C"; g.fillRect(0, 0, 64, 512);
  let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 70; i++) { const x = r() * 64, w = 0.6 + r() * 2.2; g.fillStyle = r() < 0.5 ? `rgba(60,38,22,${0.25 + r() * 0.35})` : `rgba(160,124,86,${0.15 + r() * 0.25})`; g.fillRect(x, 0, w, 512); }
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(40,26,16,${0.2 + r() * 0.3})`; g.fillRect(0, r() * 512, 64, 0.8 + r() * 2); }   // grime bands where the hands go
  grainTx = new THREE.CanvasTexture(c); grainTx.wrapS = grainTx.wrapT = THREE.RepeatWrapping; grainTx.colorSpace = THREE.SRGBColorSpace;
  return grainTx;
}
let woodM: THREE.MeshStandardMaterial | null = null;
const wood = () => (woodM ??= new THREE.MeshStandardMaterial({ map: grain(), color: "#FFF0DC", roughness: 0.8 }));
const iron = new THREE.MeshStandardMaterial({ color: "#D8D0C8", vertexColors: true, roughness: 0.86, metalness: 0.15, envMapIntensity: 0.3 });
const ironPlain = new THREE.MeshStandardMaterial({ color: "#3C3733", roughness: 0.6, metalness: 0.5 });
const stoneM = new THREE.MeshStandardMaterial({ color: "#A08468", roughness: 0.95 });
const ropeM = new THREE.MeshStandardMaterial({ color: "#9A8058", roughness: 1 });
const slingGeo = new RoundedBoxGeometry(1, 1, 1, 3, 0.06);
const poleM = new THREE.MeshStandardMaterial({ color: "#7A6448", roughness: 0.85 });
const HANDLE = 1.05;
const handleGeo = new THREE.CylinderGeometry(0.022, 0.025, HANDLE, 8).translate(0, HANDLE / 2, 0);
// mamoty blade: a forged plate, narrow at the eye and broad at the edge, curved along its length and dished across
// (the edge curls toward the man), dark iron with a worn bright cutting edge
const bladeGeo = (() => {
  const g = new THREE.BoxGeometry(0.2, 0.01, 0.23, 8, 1, 10), p = g.attributes.position, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i) + 0.115;   // z: 0 at the eye .. 0.23 at the edge
    const k = z / 0.23; x *= 0.62 + 0.38 * k; y += 0.06 * k * k + 0.03 * Math.pow(x / 0.1, 2) * k; p.setXYZ(i, x, y, z);
    const e = sm(0.85, 1, k), c = 0.07 + 0.03 * Math.sin(x * 90 + z * 40) * (1 - e) + 0.2 * e;
    col.set([c * 1.05, c, c * 0.95], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
})();
const Hoe: React.FC<{ top: THREE.Vector3; dir: THREE.Vector3 }> = ({ top, dir }) => {
  // handle along +Y from just above the top grip to the eye; the blade hangs back from the eye at ~70 deg (local +Z)
  const x = V(1, 0, 0), y = dir.clone().normalize(), z = x.clone().cross(y).normalize(); x.copy(y.clone().cross(z));
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  return (
    <group position={top.clone().addScaledVector(y, -0.05)} quaternion={q}>
      <mesh geometry={handleGeo} material={wood()} castShadow />
      <group position={[0, HANDLE - 0.03, 0]} rotation={[0.45, 0, 0]}><mesh geometry={bladeGeo} material={iron} castShadow /></group>
      <mesh position={[0, HANDLE - 0.03, 0.0]} material={ironPlain} castShadow><cylinderGeometry args={[0.03, 0.026, 0.07, 10]} /></mesh>
    </group>
  );
};
// a stone-dresser's hammer (iron head on a short handle) and chisel
const Hammer: React.FC<{ hand: THREE.Vector3; dir: THREE.Vector3 }> = ({ hand, dir }) => {
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir.clone().normalize());
  return (
    <group position={hand} quaternion={q}>
      <mesh position={[0, 0.13, 0]} material={wood()} castShadow><cylinderGeometry args={[0.014, 0.016, 0.34, 8]} /></mesh>
      <mesh position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]} material={ironPlain} castShadow><cylinderGeometry args={[0.032, 0.035, 0.13, 10]} /></mesh>
    </group>
  );
};
const Bar: React.FC<{ a: THREE.Vector3; b: THREE.Vector3; r: number; m: THREE.Material }> = ({ a, b, r, m }) => {
  const d = b.clone().sub(a), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize());
  return <mesh position={a.clone().add(b).multiplyScalar(0.5)} quaternion={q} material={m} castShadow><cylinderGeometry args={[r, r, d.length(), 8]} /></mesh>;
};
const HeadLoad: React.FC<{ m: THREE.Matrix4; seed: number }> = ({ m, seed }) => {
  const pos = V(), q = new THREE.Quaternion(), s = V(); m.decompose(pos, q, s);
  const pts = useMemo(() => pilePts([0, 0.07, 0], 0.17, 0.1, 9, 50 + seed, 0.05, 0.085), [seed]);
  return (
    <group position={pos} quaternion={q}>
      <Model name="dowleswaram/models/basket" force L={0.5} p={[0, -0.02, 0]} />
      <Rocks pts={pts} m={stoneM} seed={3 + (seed % 3)} />
    </group>
  );
};
const stoneGeo = (() => { const g = new THREE.IcosahedronGeometry(0.12, 3); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.15 * Math.sin(x * 31) * Math.sin(z * 23); p.setXYZ(i, x * k * 1.15, y * k * 0.8, z * k); } g.computeVertexNormals(); return g; })();

// ---------- the component ----------
// travel along his facing (metres) at time t, with the same per-man variation the component uses
export function labourerTravel(action: Action, t: number, phase = 0, speed = 1, seed = 0) {
  const k = fr(Math.sin(seed * 12.9898 + 4.1) * 43758.5453);
  return motion(action, { t, ph: phase + k * 0.37, spd: speed * (0.95 + 0.1 * k), amp: 0.9 + 0.2 * k, k }).travel;
}
const TURBANS = [null, "#8E2A22", "#C4682C", "#A8442E", "#D8CFC0", "#7A4A30"] as (string | null)[];
const DHOTIS = ["#FFFFFF", "#F2E8DA", "#E2D3BE", "#FFF6EA", "#D8C6AE"];
export const Labourer: React.FC<{ action: Action; p?: P3; ry?: number; t: number; phase?: number; speed?: number; amp?: number; seed?: number; s?: number; tint?: { dhoti?: string; turban?: string | null }; prop?: boolean; poleZ?: [number, number]; sling?: { z: number; y0: number; size: P3; m: THREE.Material } }> = ({ action, p = [0, 0, 0], ry = 0, t, phase = 0, speed = 1, amp = 1, seed = 0, s = 1, tint, prop = true, poleZ, sling }) => {
  const [handle] = useState(() => delayRender("labourer", { timeoutInMilliseconds: 180000 }));
  const { advance } = useThree();
  const [src, setSrc] = useState<Src | null>(null);
  useEffect(() => { loadSrc().then(setSrc); }, []);
  const dh = tint?.dhoti ?? DHOTIS[seed % DHOTIS.length], tu = tint?.turban === undefined ? TURBANS[seed % TURBANS.length] : tint.turban;
  const man = useMemo(() => {
    if (!src) return null;
    const obj = SkeletonUtils.clone(src.scene);
    obj.traverse((o) => { const mm = o as THREE.SkinnedMesh; if (mm.isMesh) { mm.castShadow = true; mm.receiveShadow = true; mm.frustumCulled = false; mm.material = tintMat(mm.material as THREE.MeshStandardMaterial, dh, tu); } });
    return new Man(obj, src);
  }, [src, dh, tu]);
  useEffect(() => { if (man) { advance(performance.now()); requestAnimationFrame(() => continueRender(handle)); } }, [man, handle, advance]);
  if (!man) return null;
  const k = fr(Math.sin(seed * 12.9898 + 4.1) * 43758.5453);
  const { P, travel, tools } = motion(action, { t, ph: phase + k * 0.37, spd: speed * (0.95 + 0.1 * k), amp: amp * (0.9 + 0.2 * k), k });
  applyPose(man, P);
  const T = prop ? tools(man) : {};
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <group position={[0, 0, travel]} scale={s}>
        <primitive object={man.obj} />
        {T.hoe ? <Hoe top={T.hoe.top} dir={T.hoe.dir} /> : null}
        {T.basket ? <HeadLoad m={T.basket} seed={seed} /> : null}
        {T.hammer ? <Hammer hand={T.hammer.hand} dir={T.hammer.dir} /> : null}
        {T.chisel ? <Bar a={T.chisel.tip} b={T.chisel.top} r={0.011} m={ironPlain} /> : null}
        {T.stone ? <mesh geometry={stoneGeo} material={stoneM} position={T.stone} rotation={[0.3, seed, 0.2]} castShadow /> : null}
        {T.pole && poleZ ? <Bar a={V(T.pole.x, T.pole.y + 0.03, poleZ[0])} b={V(T.pole.x, T.pole.y + 0.03, poleZ[1])} r={0.038} m={poleM} /> : null}
        {T.pole && sling ? <>
          {[-1, 1].map((k) => <Bar key={k} a={V(T.pole!.x, T.pole!.y + 0.01, sling.z)} b={V(T.pole!.x + k * sling.size[0] * 0.35, sling.y0 + sling.size[1], sling.z + k * 0.04)} r={0.012} m={ropeM} />)}
          <mesh position={[T.pole.x, sling.y0 + sling.size[1] / 2, sling.z]} rotation={[0, 0.02, 0.04]} scale={sling.size} material={sling.m} geometry={slingGeo} castShadow receiveShadow />
          <mesh position={[T.pole.x, sling.y0 + sling.size[1] + 0.005, sling.z]} scale={[sling.size[0] + 0.02, 0.025, sling.size[2] + 0.02]} material={ropeM}><boxGeometry args={[1, 1, 1]} /></mesh>
        </> : null}
        {T.rope ? <><Bar a={V(0, T.rope.y0 - 0.03, 0.0)} b={V(0, T.rope.y0 - 0.03 + T.rope.k * 4, 4)} r={0.014} m={ropeM} /><Bar a={V(0, T.rope.y0 - 0.03, 0.0)} b={V(0.12, 0.015, -0.9)} r={0.014} m={ropeM} /><Bar a={V(0.12, 0.015, -0.9)} b={V(0.3, 0.015, -1.9)} r={0.014} m={ropeM} /></> : null}
      </group>
    </group>
  );
};
