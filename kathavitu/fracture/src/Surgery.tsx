// Fracture film - the operating room (line 9: "operation chesi steel plate, screws tho bigisthaaru"): the surgeon in green
// scrubs and a mask under two round surgical lights; the patient under green drapes, his left arm out on an arm board;
// an instrument tray; the X-ray window on the arm shows the plate and screws going on the real radius.
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { KalLight } from "../../kaleshwaram/src/env";
import { SceneProps } from "../../dowleswaram/src/kit";
import { SURGEON, poseMan, reach, useMan } from "./Character";

const SMX = { hold: "fracture/xbot-holding_idle.glb", idle: "fracture/xbot-stand_idle.glb" };

const SurgLight: React.FC<{ p: [number, number, number]; aim: THREE.Vector3; M: Record<string, THREE.Material> }> = ({ p, aim, M }) => {
  const tgt = useMemo(() => new THREE.Object3D(), []); tgt.position.copy(aim); tgt.updateMatrixWorld();
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), aim.clone().sub(new THREE.Vector3(...p)).normalize()), [p, aim]);
  return <>
    <mesh material={M.arm} position={[p[0], (p[1] + 3.2) / 2, p[2]]}><cylinderGeometry args={[0.025, 0.025, 3.2 - p[1], 10]} /></mesh>
    <group position={p} quaternion={q}>
      <mesh material={M.shell}><cylinderGeometry args={[0.32, 0.36, 0.12, 40]} /></mesh>
      <mesh material={M.lens} position={[0, -0.065, 0]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[0.31, 40]} /></mesh>
    </group>
    <primitive object={tgt} />
    <spotLight position={p} target={tgt} angle={0.32} penumbra={0.5} intensity={30} distance={6} decay={1.2} color="#FFF8EE" />
  </>;
};

export const SurgeryRoom: React.FC<SceneProps> = ({ ka, t, L: look }) => {
  const sur = useMan({}, SMX, SURGEON);
  const M = useMemo(() => ({
    floor: new THREE.MeshPhysicalMaterial({ color: "#9FB5B0", roughness: 0.25, clearcoat: 0.6 }), wall: new THREE.MeshStandardMaterial({ color: "#7FA9A2", roughness: 0.8 }),
    drape: new THREE.MeshStandardMaterial({ color: "#2E6B5E", roughness: 0.95, side: THREE.DoubleSide }), table: new THREE.MeshStandardMaterial({ color: "#2B3034", roughness: 0.5 }),
    steel: new THREE.MeshStandardMaterial({ color: "#C3C9CC", roughness: 0.3, metalness: 0.85 }), shell: new THREE.MeshStandardMaterial({ color: "#E9ECEC", roughness: 0.4 }),
    lens: new THREE.MeshBasicMaterial({ color: "#FFFDF4", toneMapped: false }), arm: new THREE.MeshStandardMaterial({ color: "#D9DEDF", roughness: 0.4, metalness: 0.4 }),
    bone: new THREE.MeshStandardMaterial({ color: "#F3EDDF", emissive: "#BFD8FF", emissiveIntensity: 0.25, roughness: 0.55, transparent: true, depthTest: false }),
    cap: new THREE.MeshStandardMaterial({ color: "#C9A983", roughness: 0.9, transparent: true, depthTest: false }),
    plate: new THREE.MeshStandardMaterial({ color: "#C8CDD2", roughness: 0.3, metalness: 0.8, transparent: true, depthTest: false }),
  }), []);
  const site = useMemo(() => new THREE.Vector3(0.3, 0.9, 0.62), []);

  if (sur) {
    poseMan(sur, "hold", 0.5 + t * 0.3, {}); sur.root.position.set(site.x - 0.08, 0, site.z + 0.58); sur.root.rotation.set(0, Math.PI, 0);
    for (const [n, a] of [["Bip01_Spine1", 0.28], ["Bip01_Spine2", 0.22]] as [string, number][]) sur.bones[n]?.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, a)));
    sur.root.updateMatrixWorld(true);
    const w = 0.02 * Math.sin(t * 2.2);
    reach(sur, "R", site.clone().add(new THREE.Vector3(0.08, 0.08, 0.04 + w)), site.clone().add(new THREE.Vector3(0.45, -0.3, 0.5)));
    reach(sur, "L", site.clone().add(new THREE.Vector3(-0.08, 0.08, 0.05 - w)), site.clone().add(new THREE.Vector3(-0.45, -0.3, 0.5)));
  }
  const { camera } = useThree();
  const apply = () => { const cm = look.id === "fx-o2" ? [site.x + 0.55, site.y + 0.55, site.z - 0.25, site.x - 0.02, site.y, site.z + 0.05, 36] : look.cam, pc = camera as THREE.PerspectiveCamera; pc.position.set(cm[0], cm[1], cm[2]); pc.lookAt(cm[3], cm[4], cm[5]); pc.fov = cm[6]; pc.updateProjectionMatrix(); };
  useLayoutEffect(apply); useFrame(apply);
  return <>
    <KalLight a={ka} at={[0, 1, 0, 0, 1, 0]} az={2.6} span={6} sun={0.5} exposure={0.9} minEl={0.9} env={0.8} />
    <pointLight position={[-2, 2.5, 2]} intensity={5} distance={8} color="#9FE0D2" />
    <mesh rotation={[-Math.PI / 2, 0, 0]} material={M.floor} receiveShadow><planeGeometry args={[14, 14]} /></mesh>
    <mesh position={[0, 1.6, -2.4]} material={M.wall}><boxGeometry args={[10, 3.2, 0.1]} /></mesh>
    <mesh position={[-3, 1.6, 0]} material={M.wall}><boxGeometry args={[0.1, 3.2, 10]} /></mesh>
    <mesh position={[0, 1.6, 3.2]} material={M.wall}><boxGeometry args={[10, 3.2, 0.1]} /></mesh>
    <mesh position={[3.4, 1.6, 0]} material={M.wall}><boxGeometry args={[0.1, 3.2, 10]} /></mesh>
    <mesh position={[0, 3.2, 0]} rotation={[Math.PI / 2, 0, 0]} material={M.wall}><planeGeometry args={[10, 10]} /></mesh>
    {[[-1.2, 2.3], [1.4, 2.3]].map(([x, z], i) => <mesh key={i} position={[x, 1.7, z]}><boxGeometry args={[1.0, 1.2, 0.02]} /><meshStandardMaterial color="#20343A" emissive="#2E6E78" emissiveIntensity={0.4} /></mesh>)}
    {/* the operating table, the arm board, green drapes over him (the arm left out) */}
    <mesh material={M.table} position={[-0.45, 0.78, -0.1]} castShadow receiveShadow><boxGeometry args={[2.0, 0.08, 0.55]} /></mesh>
    <mesh material={M.steel} position={[-0.45, 0.39, -0.1]}><cylinderGeometry args={[0.1, 0.16, 0.78, 16]} /></mesh>
    <mesh material={M.table} position={[site.x, 0.84, 0.48]} castShadow receiveShadow><boxGeometry args={[0.22, 0.04, 0.62]} /></mesh>
    <mesh material={M.drape} position={[-0.6, 0.94, -0.1]} rotation={[0, 0, Math.PI / 2]} scale={[0.5, 1, 1.25]} castShadow><capsuleGeometry args={[0.3, 1.75, 8, 28]} /></mesh>
    <mesh material={M.drape} position={[-0.25, 0.97, -0.1]} scale={[1, 0.55, 1]} castShadow><sphereGeometry args={[0.3, 24, 16]} /></mesh>
    <mesh material={M.drape} position={[site.x, 0.9, 0.36]} rotation={[Math.PI / 2, 0, 0]} castShadow><capsuleGeometry args={[0.06, 0.42, 6, 16]} /></mesh>
    {/* the instrument tray */}
    <group position={[site.x + 0.75, 0, site.z - 0.35]}>
      <mesh material={M.steel} position={[0, 0.95, 0]}><boxGeometry args={[0.55, 0.02, 0.38]} /></mesh>
      <mesh material={M.steel} position={[0, 0.47, 0]}><cylinderGeometry args={[0.02, 0.02, 0.94, 8]} /></mesh>
      {[-0.18, -0.08, 0.02, 0.12].map((x, i) => <mesh key={x} material={M.steel} position={[x, 0.97, 0.02 * (i % 2)]} rotation={[Math.PI / 2, 0, 0.2 * i]}><cylinderGeometry args={[0.005, 0.005, 0.18, 6]} /></mesh>)}
    </group>
    <SurgLight p={[site.x - 0.4, 2.2, site.z + 0.3]} aim={site} M={M} />
    <SurgLight p={[site.x + 0.5, 2.25, site.z - 0.2]} aim={site} M={M} />
    {sur ? <primitive object={sur.root} /> : null}
  </>;
};
