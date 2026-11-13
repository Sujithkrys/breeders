// Fracture film - recovery: line 16 (physio: "Physiotherapy tho cheyyi malli balam punjukuntundhi") and the ending
// (lines 17-18: "Virigina emuka ilaa athukkuntundhi"): the healed radius shows in the X-ray window on his arm.
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { createPortal, useFrame, useThree } from "@react-three/fiber";
import { KalLight } from "../../kaleshwaram/src/env";
import { SceneProps } from "../../dowleswaram/src/kit";
import { DOCTOR, PATIENT, XRAY, poseMan, useMan } from "./Character";
import { RealForearm, useRealBones } from "./RealBones";
import { Walkway } from "./FallTest";

const boneMats = () => ({
  bone: new THREE.MeshStandardMaterial({ color: "#F3EDDF", emissive: "#BFD8FF", emissiveIntensity: 0.25, roughness: 0.55, transparent: true, depthTest: false }),
  cap: new THREE.MeshStandardMaterial({ color: "#C9A983", roughness: 0.9, transparent: true, depthTest: false }),
});
const useCam = (cm: () => number[]) => {
  const { camera } = useThree();
  const apply = () => { const c = cm(), pc = camera as THREE.PerspectiveCamera; pc.position.set(c[0], c[1], c[2]); pc.lookAt(c[3], c[4], c[5]); pc.fov = c[6]; pc.updateProjectionMatrix(); };
  useLayoutEffect(apply); useFrame(apply);
};

// the physio room: wood floor, wall bars, a big window; he stretches his arm, the physio watches
export const PhysioRoom: React.FC<SceneProps> = ({ ka, t, L: look }) => {
  const pat = useMan({}, { stretch: "fracture/xbot-arm_stretch.glb" }, PATIENT), doc = useMan({}, { idle: "fracture/xbot-stand_idle.glb" }, DOCTOR), RB = useRealBones();
  const M = useMemo(() => ({ ...boneMats(), floor: new THREE.MeshStandardMaterial({ color: "#B88A5A", roughness: 0.45 }), wall: new THREE.MeshStandardMaterial({ color: "#EEF0EC", roughness: 0.85 }),
    bar: new THREE.MeshStandardMaterial({ color: "#C89A62", roughness: 0.5 }), win: new THREE.MeshBasicMaterial({ color: "#E8F4FF", toneMapped: false }), mat: new THREE.MeshStandardMaterial({ color: "#3E7C8C", roughness: 0.8 }) }), []);
  const chest = useMemo(() => new THREE.Vector3(0, 1.3, 0), []);
  if (pat) {
    poseMan(pat, "stretch", 0.5 + t * 0.6, { brows: 0.1 }); pat.root.position.set(0, 0, 0); pat.root.rotation.set(0, 0.35, 0); pat.root.updateMatrixWorld(true);
    pat.bones["Bip01_L_Forearm"].getWorldPosition(XRAY.a.value); pat.bones["Bip01_L_Hand"].getWorldPosition(XRAY.b.value); pat.bones["Bip01_L_Finger22"].getWorldPosition(XRAY.c.value); XRAY.k.value = 1;
    pat.bones["Bip01_Spine2"].getWorldPosition(chest);
  }
  if (doc) { poseMan(doc, "idle", 0.5 + t * 0.4, { brows: 0.2 }); doc.root.position.set(1.2, 0, -0.6); doc.root.rotation.set(0, -1.0, 0); doc.root.updateMatrixWorld(true); }
  const len = useMemo(() => (pat ? pat.bones["Bip01_L_Hand"].position.clone() : new THREE.Vector3(0, 0.25, 0)), [pat]);
  useCam(() => look.cam);
  return <>
    <KalLight a={ka} at={[0, 1, 0, 0, 1, 0]} az={2.4} span={6} sun={1.4} exposure={0.95} minEl={0.8} env={1.0} />
    <pointLight position={[-2, 2.2, 2]} intensity={6} distance={9} color="#FFF4E6" />
    <mesh rotation={[-Math.PI / 2, 0, 0]} material={M.floor} receiveShadow><planeGeometry args={[14, 14]} /></mesh>
    <mesh position={[0, 1.6, -2.2]} material={M.wall}><boxGeometry args={[10, 3.2, 0.1]} /></mesh>
    <mesh position={[-2.8, 1.6, 0]} material={M.wall}><boxGeometry args={[0.1, 3.2, 10]} /></mesh>
    <mesh position={[-2.74, 1.7, -0.3]} rotation={[0, Math.PI / 2, 0]} material={M.win}><planeGeometry args={[2.4, 1.6]} /></mesh>
    {/* wall bars */}
    <group position={[0.6, 0, -2.12]}>{[-0.5, 0.5].map((x) => <mesh key={x} material={M.bar} position={[x, 1.25, 0]}><boxGeometry args={[0.06, 2.5, 0.06]} /></mesh>)}{Array.from({ length: 10 }, (_, i) => <mesh key={i} material={M.bar} position={[0, 0.2 + i * 0.23, 0.02]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.018, 0.018, 1.0, 10]} /></mesh>)}</group>
    <mesh material={M.mat} position={[-1.1, 0.02, 0.6]}><boxGeometry args={[1.0, 0.04, 1.9]} /></mesh>
    {pat ? <primitive object={pat.root} /> : null}
    {pat && RB ? createPortal(<RealForearm RB={RB} len={len} crack={0} mat={M.bone} cap={M.cap} healed />, pat.bones["Bip01_L_Forearm"]) : null}
    {doc ? <primitive object={doc.root} /> : null}
  </>;
};

// the ending: back on the walkway where he slipped, walking normally; the X-ray window shows the healed bone
export const WalkHealed: React.FC<SceneProps> = ({ ka, t, L: look }) => {
  const pat = useMan({ walk: "fracture/m_walk_neutral_01.glb" }, {}, PATIENT), RB = useRealBones();
  const M = useMemo(boneMats, []);
  const P = useMemo(() => new THREE.Vector3(), []);
  if (pat) {
    poseMan(pat, "walk", t, {}); pat.root.position.set(0, 0, 0); pat.root.updateMatrixWorld(true);
    const p = pat.bones["Bip01_Pelvis"].getWorldPosition(new THREE.Vector3()); pat.root.worldToLocal(p);
    pat.root.position.set(-p.x, 0, -6 + 1.35 * t - p.z); pat.root.updateMatrixWorld(true);
    pat.bones["Bip01_L_Forearm"].getWorldPosition(XRAY.a.value); pat.bones["Bip01_L_Hand"].getWorldPosition(XRAY.b.value); pat.bones["Bip01_L_Finger22"].getWorldPosition(XRAY.c.value); XRAY.k.value = 1;
    pat.bones["Bip01_Pelvis"].getWorldPosition(P);
  }
  const len = useMemo(() => (pat ? pat.bones["Bip01_L_Hand"].position.clone() : new THREE.Vector3(0, 0.25, 0)), [pat]);
  useCam(() => [P.x + 2.4, 1.35, P.z + 2.6, P.x, 0.95, P.z - 0.2, 40]);
  void look;
  return <>
    <KalLight a={ka} at={[0, 1, 0, 0, 0.6, -2]} az={2.2} span={8} sun={3.0} exposure={0.85} minEl={0.7} env={0.8} />
    <Walkway k={0} at={new THREE.Vector3(0.05, 0, -40)} ripple={0} />
    {pat ? <primitive object={pat.root} /> : null}
    {pat && RB ? createPortal(<RealForearm RB={RB} len={len} crack={0} mat={M.bone} cap={M.cap} healed />, pat.bones["Bip01_L_Forearm"]) : null}
  </>;
};
