// Fracture film (Zack D. Films style, no Blender) - character tests: the Rocketbox man walking, and his face poses.
import React from "react";
import * as THREE from "three";
import { KalLight } from "../../kaleshwaram/src/env";
import { DowLook, SceneProps } from "../../dowleswaram/src/kit";
import { Face, poseMan, useMan } from "./Character";
import { FALL_SCENE } from "./FallTest";
import { XrayRoom } from "./Hospital";
import { macroScene } from "./Macro";
import { SurgeryRoom } from "./Surgery";
import { PhysioRoom, WalkHealed } from "./Recovery";

const CLIPS = { walk: "fracture/m_walk_neutral_01.glb", stop: "fracture/m_walk_stop.glb", bruised: "fracture/m_walk_bruised.glb" };
const MX = { trip: "fracture/xbot-trip_fall.glb", slip: "fracture/xbot-slip_fall.glb", flat: "fracture/xbot-fall_flat.glb", writhe: "fracture/xbot-writhe.glb" };
// a clean studio: soft floor and backdrop, like the plain sets of the reference
const Studio: React.FC = () => <>
  <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[60, 60]} /><meshStandardMaterial color="#C9C4BC" roughness={0.9} /></mesh>
  <mesh position={[0, 0, -12]} receiveShadow><planeGeometry args={[60, 30]} /><meshStandardMaterial color="#D8D3CB" roughness={0.95} /></mesh>
</>;
const manScene = (clip: string, face: Face, walkSpeed = 0): React.FC<SceneProps> => ({ ka, t }) => {
  const rig = useMan(CLIPS, MX);
  let off: [number, number] = [0, 0];
  if (rig) {   // pose, then cancel the clip's own travel so the man stays where the shot puts him
    poseMan(rig, clip, t, face); rig.root.position.set(0, 0, 0); rig.root.updateMatrixWorld(true);
    const p = new THREE.Vector3(); rig.root.updateMatrixWorld(true); rig.bones["Bip01_Pelvis"].getWorldPosition(p); rig.root.worldToLocal(p); off = [-p.x, -p.z];
  }
  return <>
    <KalLight a={ka} at={[0, 1, 0, 0, 1, 0]} az={2.2} span={6} sun={3.0} exposure={0.85} minEl={0.7} env={0.8} />
    <Studio />
    {rig ? <group position={[off[0], 0, -2 + off[1] + walkSpeed * t]}><primitive object={rig.root} /></group> : null}
  </>;
};
const L = (id: string, Scene: React.FC<SceneProps>, cam: number[], t = 1): DowLook => ({ id, Scene, cam: [...cam, 0], t, sky: "day", haze: [500, 5000], hazeColor: "#D8D3CB", glow: 0.02 });
export const FRACTURE_LOOKS: DowLook[] = [
  L("fx-walk", manScene("walk", {}, 0), [2.4, 1.3, 2.2, 0, 0.95, -2, 40], 0.6),
  L("fx-walk2", manScene("walk", {}, 0), [2.4, 1.3, 2.2, 0, 0.95, -2, 40], 1.1),
  L("fx-face0", manScene("stop", {}, 0), [0.35, 1.68, -1.0, 0, 1.62, -2, 30], 3),
  L("fx-wince", manScene("stop", { wince: 1 }, 0), [0.35, 1.68, -1.0, 0, 1.62, -2, 30], 3),
  L("fx-mouth", manScene("stop", { mouth: 1, brows: 1 }, 0), [0.35, 1.68, -1.0, 0, 1.62, -2, 30], 3),
  L("fx-blink", manScene("stop", { blink: 1 }, 0), [0.35, 1.68, -1.0, 0, 1.62, -2, 30], 3),
  L("fx-shock", manScene("stop", { brows: 1, mouth: 0.6 }, 0), [0.35, 1.68, -1.0, 0, 1.62, -2, 30], 3),
  L("fx-trip1", manScene("trip", {}, 0), [3.2, 1.2, 1.6, 0, 0.8, -2, 42], 0.8),
  L("fx-trip2", manScene("trip", {}, 0), [3.2, 1.2, 1.6, 0, 0.8, -2, 42], 1.6),
  L("fx-trip3", manScene("trip", {}, 0), [3.2, 1.2, 1.6, 0, 0.8, -2, 42], 2.3),
  L("fx-trip4", manScene("trip", { wince: 1 }, 0), [3.2, 1.2, 1.6, 0, 0.8, -2, 42], 3.0),
  L("fx-slip2", manScene("slip", {}, 0), [3.2, 1.2, 1.6, 0, 0.8, -2, 42], 1.0),
  L("fx-writhe", manScene("writhe", { wince: 1 }, 0), [3.2, 1.6, 1.6, 0, 0.3, -2, 42], 1.0),
  L("fx-s0", FALL_SCENE, [2.6, 1.4, -2.6, 0, 0.95, -6.3, 40], 1.5),
  L("fx-s1", FALL_SCENE, [2.6, 1.4, -2.6, 0, 0.95, -6.3, 40], 3.2),
  L("fx-s2", FALL_SCENE, [2.6, 1.4, -2.6, 0, 0.95, -6.3, 40], 3.75),
  L("fx-s3", FALL_SCENE, [2.6, 1.4, -2.6, 0, 0.95, -6.3, 40], 4.0),
  L("fx-s4", FALL_SCENE, [2.6, 1.4, -2.6, 0, 0.95, -6.3, 40], 4.4),
  L("fx-s5", FALL_SCENE, [2.6, 1.4, -2.6, 0, 0.95, -6.3, 40], 5.3),
  L("fx-s6", FALL_SCENE, [2.6, 1.4, -2.6, 0, 0.95, -6.3, 40], 6.0),
  L("fx-s7", FALL_SCENE, [2.6, 1.4, -2.6, 0, 0.95, -6.3, 40], 6.6),
  L("fx-s8", FALL_SCENE, [2.6, 1.4, -2.6, 0, 0.95, -6.3, 40], 7.6),
  L("fx-s9", FALL_SCENE, [2.6, 1.4, -2.6, 0, 0.95, -6.3, 40], 9.5),
  L("fx-s10", FALL_SCENE, [2.6, 1.4, -2.6, 0, 0.95, -6.3, 40], 11.5),
  L("fx-w0", FALL_SCENE, [3.2, 1.6, 1.2, -0.4, 0.4, -1.6, 45], 4.0),
  L("fx-w1", FALL_SCENE, [3.2, 1.6, 1.2, -0.4, 0.4, -1.6, 45], 6.9),
  L("fx-w2", FALL_SCENE, [3.2, 1.6, 1.2, -0.4, 0.4, -1.6, 45], 9.5),
  L("fx-p0", FALL_SCENE, [2.6, 1.4, -2.6, 0, 0.95, -6.3, 40], 2.3),
  L("fx-p1", FALL_SCENE, [2.6, 1.4, -2.6, 0, 0.95, -6.3, 40], 2.5),
  L("fx-p2", FALL_SCENE, [2.6, 1.4, -2.6, 0, 0.95, -6.3, 40], 2.7),
  L("fx-p3", FALL_SCENE, [2.6, 1.4, -2.6, 0, 0.95, -6.3, 40], 2.95),
  L("fx-p4", FALL_SCENE, [2.6, 1.4, -2.6, 0, 0.95, -6.3, 40], 3.2),
  L("fx-p5", FALL_SCENE, [2.6, 1.4, -2.6, 0, 0.95, -6.3, 40], 3.45),
  L("fx-p6", FALL_SCENE, [2.6, 1.4, -2.6, 0, 0.95, -6.3, 40], 3.7),
  L("fx-h1", XrayRoom, [1.9, 1.55, 2.2, -0.2, 0.95, -0.3, 40], 1),
  L("fx-h2", XrayRoom, [0.9, 1.25, 1.05, 0.15, 0.85, 0.1, 36], 1),
  L("fx-h4", XrayRoom, [0.2, 7.5, 0.6, 0.2, 0, 0.4, 50], 1),
  L("fx-h5", XrayRoom, [2.6, 1.6, -0.6, 0.2, 0.9, 0.5, 40], 1),
  L("fx-h6", XrayRoom, [0.7, 1.35, 1.25, -0.12, 0.8, 0.4, 34], 1),
  L("fx-h7", XrayRoom, [1.9, 1.75, 2.9, -0.6, 1.0, -0.6, 42], 1),
  L("fx-sw", XrayRoom, [1.9, 1.75, 2.9, -0.6, 1.0, -0.6, 42], 1),
  L("fx-xm", XrayRoom, [1.9, 1.75, 2.9, -0.6, 1.0, -0.6, 42], 1),
  L("fx-r1", XrayRoom, [1.9, 1.75, 2.9, -0.6, 1.0, -0.6, 42], 1),
  L("fx-r2", XrayRoom, [1.9, 1.75, 2.9, -0.6, 1.0, -0.6, 42], 1),
  L("fx-cx", XrayRoom, [1.9, 1.75, 2.9, -0.6, 1.0, -0.6, 42], 1),
  L("fx-k1", XrayRoom, [1.9, 1.75, 2.9, -0.6, 1.0, -0.6, 42], 1),
  L("fx-k2", XrayRoom, [1.9, 1.75, 2.9, -0.6, 1.0, -0.6, 42], 1),
  L("fx-k3", XrayRoom, [1.9, 1.75, 2.9, -0.6, 1.0, -0.6, 42], 1),
  L("fx-k4", XrayRoom, [1.9, 1.75, 2.9, -0.6, 1.0, -0.6, 42], 1),
  L("fx-rw", XrayRoom, [0.9, 1.35, 1.6, 0.15, 0.9, 0.05, 40], 1),
  L("fx-o1", SurgeryRoom, [-0.7, 1.7, -1.75, 0.2, 1.05, 0.55, 40], 1),
  L("fx-o2", SurgeryRoom, [3.4, 3.4, 0.6, -0.3, 0.6, -0.1, 50], 1),
  L("fx-ph", PhysioRoom, [1.4, 1.5, 2.8, 0.1, 1.15, 0, 40], 1),
  L("fx-en", WalkHealed, [2.4, 1.35, -3.4, 0, 0.95, -6, 40], 2.0),
  L("fx-xh", XrayRoom, [1.9, 1.75, 2.9, -0.6, 1.0, -0.6, 42], 1),
  L("fx-h3", XrayRoom, [3.2, 1.7, 0.6, -0.6, 1.1, -0.9, 42], 1),
  L("fx-m1", macroScene(() => ({ gap: 1, shift: 1 })), [4.6, 3.2, 12, 0, 0, 0, 36], 1),
  L("fx-m2", macroScene(() => ({ gap: 1, shift: 1, clot: 1 })), [4.6, 3.2, 12, 0, 0, 0, 36], 1),
  L("fx-m3", macroScene(() => ({ gap: 0.15, shift: 0, clot: 1, cells: 0.6 })), [4.6, 3.2, 12, 0, 0, 0, 36], 1),
  L("fx-m4", macroScene(() => ({ gap: 0.15, clot: 1, cells: 1, soft: 1 })), [4.6, 3.2, 12, 0, 0, 0, 36], 1),
  L("fx-m5", macroScene(() => ({ gap: 0.15, cells: 0, soft: 1, hard: 1 })), [4.6, 3.2, 12, 0, 0, 0, 36], 1),
  L("fx-m6", macroScene(() => ({ gap: 0.15, soft: 1, hard: 1, remodel: 1 })), [4.6, 3.2, 12, 0, 0, 0, 36], 1),
  L("fx-m7", macroScene(() => ({ gap: 0.15, plate: 1 })), [2.4, 2.6, 11.5, 0, 0, 0, 36], 1),
  L("fx-w3", FALL_SCENE, [1.6, 1.4, 2.6, 0.2, 0.3, -1.0, 45], 4.62),
  L("fx-x1", FALL_SCENE, [0.6, 1.6, 1.4, 0.0, 0.2, -1.4, 50], 4.6),
  L("fx-x2", FALL_SCENE, [-1.8, 1.2, 0.4, 0.0, 0.2, -1.4, 50], 4.6),
];
