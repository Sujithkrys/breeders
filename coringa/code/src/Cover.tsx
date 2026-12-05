// Coringa cover hero: the 1787 brig heeled over, alone on a transparent background (composited onto the map cover).
import React from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { Model } from "../../steel/src/models";

const Aim: React.FC = () => { const { camera } = useThree(); camera.position.set(44, 11, 56); camera.lookAt(0, 7.5, 0); camera.updateProjectionMatrix(); return null; };
export const ShipCut: React.FC = () => (
  <AbsoluteFill>
    <ThreeCanvas width={1080} height={1920} gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 38, near: 0.1, far: 500 }} style={{ position: "absolute", inset: 0 }}>
      <Aim />
      <ambientLight intensity={0.7} />
      <hemisphereLight args={["#E4ECF2", "#3A3226", 0.9]} />
      <directionalLight position={[18, 26, 14]} intensity={2.6} />
      <directionalLight position={[-20, 8, -10]} intensity={0.6} color="#9FB4C8" />
      <group rotation={[0.08, 0.95, 0.38]}><Model name="cor_brig" force L={26} /></group>
    </ThreeCanvas>
  </AbsoluteFill>
);
