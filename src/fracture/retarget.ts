// Mixamo -> Rocketbox (Bip01) retarget, baked once at load. The two skeletons differ in rest pose (T vs A) and in each
// bone's local axes, so world rotations can't be copied. For each mapped bone we first turn the target's rest so the
// bone POINTS the same way as the source's rest (an alignment rotation from bone direction to bone direction), then
// apply the source's change from its rest, frame by frame:  Wt(t) = Ws(t) * inv(Ws_rest) * A * Wt_rest.
// Locals are then solved down the target hierarchy; unmapped bones (fingers, face) keep their rest locals.
// The pelvis follows the source hips' travel, scaled by leg length.
import * as THREE from "three";

// target bone (GLTFLoader-sanitised names) -> [source bone, target child used for the bone's direction, source child]
const M: Record<string, [string, string | null, string | null]> = {};
const add = (t: string, s: string, tc: string | null, sc: string | null) => { M[t] = [s, tc, sc]; };
add("Bip01_Pelvis", "mixamorigHips", "Bip01_Spine", "mixamorigSpine");
add("Bip01_Spine", "mixamorigSpine", "Bip01_Spine1", "mixamorigSpine1");
add("Bip01_Spine1", "mixamorigSpine1", "Bip01_Spine2", "mixamorigSpine2");
add("Bip01_Spine2", "mixamorigSpine2", "Bip01_Neck", "mixamorigNeck");
add("Bip01_Neck", "mixamorigNeck", "Bip01_Head", "mixamorigHead");
add("Bip01_Head", "mixamorigHead", null, null);
for (const [S, s] of [["L", "Left"], ["R", "Right"]]) {
  add(`Bip01_${S}_Clavicle`, `mixamorig${s}Shoulder`, `Bip01_${S}_UpperArm`, `mixamorig${s}Arm`);
  add(`Bip01_${S}_UpperArm`, `mixamorig${s}Arm`, `Bip01_${S}_Forearm`, `mixamorig${s}ForeArm`);
  add(`Bip01_${S}_Forearm`, `mixamorig${s}ForeArm`, `Bip01_${S}_Hand`, `mixamorig${s}Hand`);
  add(`Bip01_${S}_Hand`, `mixamorig${s}Hand`, `Bip01_${S}_Finger2`, `mixamorig${s}HandMiddle1`);
  add(`Bip01_${S}_Thigh`, `mixamorig${s}UpLeg`, `Bip01_${S}_Calf`, `mixamorig${s}Leg`);
  add(`Bip01_${S}_Calf`, `mixamorig${s}Leg`, `Bip01_${S}_Foot`, `mixamorig${s}Foot`);
  add(`Bip01_${S}_Foot`, `mixamorig${s}Foot`, `Bip01_${S}_Toe0`, `mixamorig${s}ToeBase`);
}

const byName = (root: THREE.Object3D) => { const o: Record<string, THREE.Object3D> = {}; root.traverse((n) => { o[n.name] = n; }); return o; };
const wq = (o: THREE.Object3D) => o.getWorldQuaternion(new THREE.Quaternion());
const wp = (o: THREE.Object3D) => o.getWorldPosition(new THREE.Vector3());

export function retargetMixamo(target: THREE.Object3D, source: THREE.Object3D, clip: THREE.AnimationClip, fps = 30): THREE.AnimationClip {
  const T = byName(target), S = byName(source);
  target.updateMatrixWorld(true); source.updateMatrixWorld(true);
  const names = Object.keys(M).filter((t) => T[t] && S[M[t][0]]);
  // rest data
  const rest: Record<string, { A: THREE.Quaternion; sRest: THREE.Quaternion; tRest: THREE.Quaternion }> = {};
  for (const t of names) {
    const [s, tc, sc] = M[t];
    let A = new THREE.Quaternion();
    if (tc && sc && T[tc] && S[sc]) {
      const dt = wp(T[tc]).sub(wp(T[t])).normalize(), ds = wp(S[sc]).sub(wp(S[s])).normalize();
      A = new THREE.Quaternion().setFromUnitVectors(dt, ds);
    }
    rest[t] = { A, sRest: wq(S[s]), tRest: wq(T[t]) };
  }
  const restLocal: Record<string, THREE.Quaternion> = {};
  target.traverse((n) => { restLocal[n.name] = n.quaternion.clone(); });
  const pelvis = T["Bip01_Pelvis"], hips = S["mixamorigHips"];
  const tPelvisRest = wp(pelvis), sHipsRest = wp(hips), ratio = tPelvisRest.y / Math.max(0.01, sHipsRest.y);
  // order target bones parents-first
  const order: THREE.Object3D[] = []; target.traverse((n) => { if (M[n.name] && names.includes(n.name)) order.push(n); });

  const mixer = new THREE.AnimationMixer(source); mixer.clipAction(clip).play();
  const n = Math.max(2, Math.round(clip.duration * fps) + 1), times: number[] = [];
  const qv: Record<string, number[]> = {}; for (const o of order) qv[o.name] = [];
  const pv: number[] = [];
  for (let i = 0; i < n; i++) {
    const t = (clip.duration * i) / (n - 1); times.push(t);
    mixer.setTime(t); source.updateMatrixWorld(true);
    for (const o of order) {
      const r = rest[o.name], ws = wq(S[M[o.name][0]]);
      const wt = ws.multiply(r.sRest.clone().invert()).multiply(r.A).multiply(r.tRest);
      o.parent!.updateWorldMatrix(true, false);
      const local = wq(o.parent!).invert().multiply(wt);
      o.quaternion.copy(local); o.updateMatrixWorld(true);
      qv[o.name].push(local.x, local.y, local.z, local.w);
    }
    // pelvis travel
    const d = wp(hips).sub(sHipsRest).multiplyScalar(ratio), wpT = tPelvisRest.clone().add(d);
    pelvis.parent!.updateWorldMatrix(true, false);
    const lp = pelvis.parent!.worldToLocal(wpT.clone());
    pv.push(lp.x, lp.y, lp.z);
  }
  // put the target back to rest
  target.traverse((o) => { if (restLocal[o.name]) o.quaternion.copy(restLocal[o.name]); });
  const tracks: THREE.KeyframeTrack[] = order.map((o) => new THREE.QuaternionKeyframeTrack(`${o.name}.quaternion`, times, qv[o.name]));
  tracks.push(new THREE.VectorKeyframeTrack(`${pelvis.name}.position`, times, pv));
  return new THREE.AnimationClip(clip.name, clip.duration, tracks);
}
