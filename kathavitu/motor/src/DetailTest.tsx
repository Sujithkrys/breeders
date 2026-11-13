// Detail test: the high-detail parts in the premium dark studio (no floor: a seamless graphite backdrop, key + two
// rim lights), each with our red tags. Units: decimetres.
import React from "react";
import * as THREE from "three";
import { KalLight } from "../../kaleshwaram/src/env";
import { DowLook, SceneProps } from "../../dowleswaram/src/kit";
import { Bearing, ClosedImpeller, EndShield, Stator, useParts } from "./Parts";

const DarkStudio: React.FC<{ ka: SceneProps["ka"] }> = ({ ka }) => <>
  <KalLight a={ka} at={[0, 0, 0, 0, 0, 0]} az={2.1} span={8} sun={2.2} exposure={0.85} minEl={0.6} env={0.5} sky={0} />
  <directionalLight position={[-8, 4, -9]} intensity={5} color="#8DB8FF" />
  <directionalLight position={[9, 2, -7]} intensity={3} color="#FFCF9E" />
  <mesh><sphereGeometry args={[60, 48, 24]} /><meshBasicMaterial color="#121519" side={THREE.BackSide} /></mesh>
</>;
const scene = (what: "stator" | "impeller" | "shield"): React.FC<SceneProps> => ({ ka, t }) => {
  const m = useParts();
  return <>
    <DarkStudio ka={ka} />
    {what === "stator" ? <group rotation={[0, t * 0.06, 0]}><Stator m={m} /></group> : null}
    {what === "impeller" ? <group rotation={[0.55, t * 0.4, 0]}><ClosedImpeller m={m} /></group> : null}
    {what === "shield" ? <group rotation={[0.55, 0.3, 0.25]}><EndShield m={m} /><group position={[0, 0.6, 0]}><Bearing m={m} /></group></group> : null}
  </>;
};
const O: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: "#FF7A1A" }}>{children}</span>;
export const DETAIL_LOOKS: DowLook[] = [
  { id: "dt-stator", Scene: scene("stator"), cam: [4.4, 2.6, 5.2, 0, -0.1, 0, 40, 0.012], t: 0, glow: 0.08, label: "Stator",
    tags: [ { t: "Laminated iron core", at: [0.7, -0.5, 0.65], dx: 170, dy: 130 }, { t: "Cooling fins", at: [-0.9, 0.3, 0.7], dx: -160, dy: 90 }, { t: "End windings", at: [0.5, 1.25, 0.5], dx: 150, dy: -120 }],
    cap: <>Raagi theegala <O>stator</O></> },
  { id: "dt-impeller", Scene: scene("impeller"), cam: [0, 2.2, 2.4, 0, 0.05, 0, 40, 0.012], t: 3, glow: 0.14, label: "Impeller",
    tags: [{ t: "Curved vanes", at: [0.4, 0.1, 0.3], dx: 160, dy: -160 }, { t: "Eye: water enters", at: [0, 0.3, 0], dx: -170, dy: -110 }, { t: "Front shroud (cut)", at: [-0.5, 0.21, -0.3], dx: -150, dy: 140 }],
    cap: <>Ancchu <O>sekanuki 18 meetarlu</O></> },
  { id: "dt-shield", Scene: scene("shield"), cam: [2.9, 3.6, 4.4, 0, 0.25, 0, 40, 0.012], t: 3, glow: 0.05, label: "End shield + bearing",
    tags: [{ t: "Ball bearing", at: [0.24, 0.62, 0], dx: 160, dy: -150 }, { t: "Cast end shield", at: [-0.8, 0.15, 0.4], dx: -150, dy: 120 }],
    cap: <>Shaft ni <O>pattukune bearing</O></> },
];
