export type Tools = { hoe?: { top: THREE.Vector3; dir: THREE.Vector3 }; basket?: THREE.Matrix4; stone?: THREE.Vector3; hammer?: { hand: THREE.Vector3; dir: THREE.Vector3 }; chisel?: { tip: THREE.Vector3; top: THREE.Vector3 }; rope?: { y0: number; k: number } };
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
    const dir = V(0.2, -Math.sin(k[3]), Math.cos(k[3])).normalize();
    const hit = chTop.clone().addScaledVector(V(0.2, -Math.sin(0.2), Math.cos(0.2)).normalize(), -0.3);   // wrist at impact
    const hand = V(hit.x, hit.y + k[1], hit.z + k[2]);
    const jolt = Math.exp(-fr(u) * 30) * 0.03;
    const P: Pose = {
      hip: V(0.0, 0.5 - jolt * 0.3, -0.12),
      hipR: [0.5, 0.0, 0.0], spine: [0.22 + k[4], 0.05 + 0.12 * k[1], 0], chest: [0.12 + k[4], 0.08 + 0.25 * k[1], -0.04], neck: [0.05, -0.05, 0], head: [0.25, 0.05, 0],
      L: { p: V(0.17, 0.083, 0.24), yaw: 0.25, pitch: 0 }, R: { p: V(-0.16, 0.13, -0.42), yaw: 0.2, pitch: -1.05 },
      knee: V(0, -0.6, 1),
      hands: (m) => ({ L: { p: wrist(m, chTop.clone().add(V(0.0, -0.05, 0.0)), "L", 0.07), pole: V(0.7, -0.4, -0.3), flex: 0.3, curl: 1.2 }, R: { p: hand, pole: V(-0.6, -0.6, -0.4), flex: 0.25 + 0.3 * sm(0.4, 0.9, k[1] * 3), curl: 1.3 } }),
    };
    return { P, travel: 0, tools: () => ({ hammer: { hand: hand.clone().addScaledVector(dir, 0.05), dir }, chisel: { tip: chTip, top: chTop } }) };
  }
  if (action === "push") {
    // leaning into the back of a wagon, arms nearly straight, short driving steps with strong heel lift
    const T = PUSH.T / spd, S = PUSH.S, v = S / T, u = fr(t / T + ph);
    const ms = (x: number) => Math.cos(TAU * (u - x));
    const P: Pose = {
      hip: V(0.015 * ms(0.31), 0.8 + 0.012 * Math.cos(2 * TAU * (u - 0.31)), -0.05),
      hipR: [0.28, -0.08 * Math.cos(TAU * u), 0.03 * ms(0.31)], spine: [0.18, 0.05 * Math.cos(TAU * u), 0], chest: [0.12, 0.05 * Math.cos(TAU * u), 0], neck: [-0.3, 0, 0], head: [-0.15, 0, 0],
      L: gaitFoot("L", u, S, 0.06, -0.3, 1.6), R: gaitFoot("R", u, S, 0.06, -0.3, 1.6),
      hands: (m) => {
        const e = 0.02 * Math.cos(TAU * u);
        return { L: { p: V(0.22, 1.0 + e, 0.62), pole: V(0.5, -0.8, -0.1), flex: -0.9, curl: 0.5 }, R: { p: V(-0.22, 1.0 - e, 0.62), pole: V(-0.5, -0.8, -0.1), flex: -0.9, curl: 0.5 } };
      },
    };
    return { P, travel: v * t, tools: () => ({}) };
  }
  if (action === "throw") {
    // crouch to a stone at his feet, lift it with both hands to the chest, wind back, heave it forward (released at
    // u = 0.66, then it flies on a ballistic arc), follow through and bend for the next one
    const T = 2.6 / spd, u = fr(t / T + ph), REL = 0.66;
    const k = track([[0.0, 0.14, 0.44, 1.0, 0.42, 0.2], [0.13, 0.15, 0.44, 1.0, 0.42, 0.2], [0.32, 0.85, 0.3, 0.38, 0.2, 0.1], [0.46, 1.12, 0.18, -0.02, 0.1, 0.0], [0.57, 1.22, 0.02, -0.2, 0.17, -0.08], [REL, 1.42, 0.55, 0.35, 0.05, 0.08], [0.78, 1.02, 0.6, 0.5, 0.12, 0.12], [0.9, 0.55, 0.5, 0.75, 0.3, 0.16]], u);
    const [sy, sz, lean, crouch, hz] = k;
    let stone: THREE.Vector3 | undefined = V(0, sy, sz);
    if (u < 0.13) stone = V(0, 0.14, 0.44);
    else if (u > REL) {
      const dt = (u - REL) * T, v0 = V(0, 2.2, 4.2), p0 = V(0, 1.45, 0.6);
      stone = p0.clone().addScaledVector(v0, dt).add(V(0, -4.9 * dt * dt, 0));
      if (stone.y < 0.12) stone = dt < (2.2 + Math.sqrt(2.2 * 2.2 + 4 * 4.9 * 1.33)) / 9.8 + 0.35 ? V(0, 0.12, p0.z + v0.z * ((2.2 + Math.sqrt(2.2 * 2.2 + 4 * 4.9 * 1.33)) / 9.8)) : undefined;
    }
    const held = u >= 0.08 && u <= REL + 0.01, hs = V(0, sy, sz);
    const P: Pose = {
      hip: V(0, 0.87 - 0.3 * crouch, -0.1 * lean + hz), hipR: [0.5 * lean, 0, 0], spine: [0.3 * lean, 0, 0], chest: [0.2 * lean, 0, 0], neck: [-0.15 * lean, 0, 0], head: [0.2 * lean, 0, 0],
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
    const k = track([[0.0, 0.0, 0.46, 1.05, 0.45], [0.12, 0.0, 0.46, 1.05, 0.45], [0.3, 0.75, 0.32, 0.35, 0.15], [0.46, 1.69, 0.03, 0.0, 0.0], [0.66, 1.69, 0.03, 0.0, 0.0], [0.8, 0.95, 0.3, 0.3, 0.12], [0.92, 0.12, 0.44, 0.9, 0.38]], u);
    const [by, bz, lean, crouch] = k;
    const bp = V(0, Math.max(0, by), bz);
    const P: Pose = {
      hip: V(0, 0.865 - 0.32 * crouch, -0.12 * lean), hipR: [0.5 * lean, 0, 0], spine: [0.3 * lean, 0, 0], chest: [0.2 * lean, 0, 0], neck: [-0.15 * lean, 0, 0], head: [0.25 * lean - 0.05 * sm(0.4, 0.5, u), 0, 0],
      L: { p: V(0.13, 0.083, 0.08), yaw: 0.2, pitch: 0 }, R: { p: V(-0.14, 0.083, -0.04), yaw: 0.25, pitch: 0 },
      hands: () => ({ L: { p: bp.clone().add(V(0.21, 0.06, 0.0)), pole: V(0.7, -0.6, -0.2), flex: -0.2, curl: 0.9 }, R: { p: bp.clone().add(V(-0.21, 0.06, 0.0)), pole: V(-0.7, -0.6, -0.2), flex: -0.2, curl: 0.9 } }),
    };
    return { P, travel: 0, tools: () => ({ basket: new THREE.Matrix4().makeTranslation(bp.x, bp.y, bp.z) }) };
  }
  if (action === "pull") {
    // hauling a rope hand over hand: the rope runs ahead along +Z rising gently; each hand reaches forward, grips,
    // pulls back to the chest, lets go and reaches again (the two hands half a cycle apart); body leans back, legs braced
    const T = 1.5 / spd, u = fr(t / T + ph), ry = (z: number) => 0.98 + 0.05 * z;
    const hand = (s: Side): Hand => {
      const q = fr(u + (s === "L" ? 0 : 0.5));
      const pulling = q < 0.55, w = pulling ? q / 0.55 : (q - 0.55) / 0.45;
      const z = pulling ? lerp(0.62, 0.12, sm(0, 1, w)) : lerp(0.12, 0.62, sm(0, 1, w));
      const off = pulling ? 0 : 0.06 * Math.sin(Math.PI * w);
      return { p: V(SG[s] * 0.035, ry(z) + off - 0.03, z - 0.06), pole: V(SG[s] * 0.8, -0.6, -0.2), flex: 0.3, curl: pulling ? 1.3 : 0.5 };
    };
    const heave = Math.cos(2 * TAU * u);
    const P: Pose = {
      hip: V(0, 0.8 - 0.015 * heave, -0.12 - 0.03 * heave), hipR: [-0.12 - 0.04 * heave, 0.04 * Math.sin(TAU * u), 0], spine: [-0.05, 0.08 * Math.sin(TAU * u), 0], chest: [0.05, 0.1 * Math.sin(TAU * u), 0], neck: [0.05, 0, 0], head: [0.05, 0, 0],
      L: { p: V(0.13, 0.083, 0.3), yaw: 0.15, pitch: 0 }, R: { p: V(-0.15, 0.083, -0.32), yaw: 0.35, pitch: 0 },
      hands: () => ({ L: hand("L"), R: hand("R") }),
    };
    return { P, travel: 0, tools: () => ({ rope: { y0: 0.98, k: 0.05 } }) };
  }
