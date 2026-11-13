// The physics moments of the water motor film, in the same clean white studio with outlined parts:
// tank filling (1,000 L), suction (air pressure pushes the sump water up the pipe; the 10.3 m limit), a pump full of
// air (bubbles, nothing moves: air is ~800x lighter), priming (a mug pours water in). Units: decimetres.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { rnd } from "../../steel/src/kit";
import { KalLight } from "../../kaleshwaram/src/env";
import { DowLook, SceneProps } from "../../dowleswaram/src/kit";
import { Monoblock, MotorMats as M, impellerParts, voluteOutline } from "./MotorLooks";

const std = (c: string, r = 0.5, m = 0, x: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...x });
const GLASS = std("#9FC3E8", 0.08, 0, { transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide });
const WATER = std("#2F86D0", 0.1, 0, { transparent: true, opacity: 0.6, depthWrite: false });
const TANK = std("#34383E", 0.45, 0.2), CONCRETE = std("#8E877C", 0.9), BRASS = std("#D2A04A", 0.28, 0.9), STEEL = std("#C3C8CE", 0.22, 0.95);
const AIR = std("#FFFFFF", 0.2, 0, { transparent: true, opacity: 0.85 });
const ARROW = new THREE.MeshBasicMaterial({ color: "#2F7FE0" });
const WATER_D = std("#1F6FC0", 0.1, 0, { transparent: true, opacity: 0.88 });
const EDGE = new THREE.LineBasicMaterial({ color: "#0A0C0F", transparent: true, opacity: 0.35 });
const Outlined: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const ref = useRef<THREE.Group>(null);
  useLayoutEffect(() => { ref.current?.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh || m.userData.edged || (m.material as THREE.Material).transparent) return; m.userData.edged = true; m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 28), EDGE)); }); });
  return <group ref={ref}>{children}</group>;
};
const Studio: React.FC<{ ka: SceneProps["ka"]; at: number[]; span: number }> = ({ ka, at, span }) => <>
  <KalLight a={ka} at={at} az={2.1} span={span} sun={2.2} exposure={0.85} minEl={0.6} env={0.55} sky={0} />
  <directionalLight position={[-span, span * 0.5, -span]} intensity={5} color="#8DB8FF" />
  <directionalLight position={[span, span * 0.25, -span * 0.8]} intensity={3} color="#FFCF9E" />
  <mesh><sphereGeometry args={[Math.max(120, span * 4), 48, 24]} /><meshBasicMaterial color="#121519" side={THREE.BackSide} /></mesh>
</>;
const Arrow: React.FC<{ a: [number, number, number]; b: [number, number, number]; m?: THREE.Material; r?: number }> = ({ a, b, m = ARROW, r = 0.06 }) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return <group position={a} quaternion={q}><mesh material={m} position={[0, L * 0.38, 0]}><cylinderGeometry args={[r, r, L * 0.76, 10]} /></mesh><mesh material={m} position={[0, L * 0.88, 0]}><coneGeometry args={[r * 2.6, L * 0.24, 16]} /></mesh></group>;
};

// ---------- tank filling: the black tank cut open, water rising, the pipe pouring in ----------
export const tankScene = (fill: number): React.FC<SceneProps> => ({ ka, t }) => (
  <>
    <Studio ka={ka} at={[0, 0, 0, 0, 4, 0]} span={14} />
    <Outlined>
      <mesh material={TANK} castShadow><cylinderGeometry args={[5.5, 6, 11.5, 64, 1, true, 1.62, Math.PI * 1.35]} /></mesh>
      <mesh material={new THREE.MeshStandardMaterial({ color: "#2A2C30", roughness: 0.6, side: THREE.BackSide })}><cylinderGeometry args={[5.45, 5.95, 11.5, 64, 1, true, 1.62, Math.PI * 1.35]} /></mesh>
      <mesh material={TANK} position={[0, -5.85, 0]}><cylinderGeometry args={[6, 6, 0.2, 64]} /></mesh>
      <mesh material={M.pvc} position={[1.5, 7.3, 0]}><cylinderGeometry args={[0.28, 0.28, 3, 20]} /></mesh>
      <mesh material={M.pvc} position={[2.2, 8.8, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.28, 0.28, 1.6, 20]} /></mesh>
    </Outlined>
    <mesh material={WATER} position={[0, -5.75 + (10.5 * fill) / 2, 0]}><cylinderGeometry args={[5.4, 5.6, 10.5 * fill, 64]} /></mesh>
    <mesh material={WATER} position={[1.5, 5.8 - 0 - (11.3 - 10.5 * fill) / 2 + 0.2, 0]}><cylinderGeometry args={[0.22, 0.3, 11.3 - 10.5 * fill, 16]} /></mesh>
    {Array.from({ length: 30 }, (_, i) => { const R = rnd(i + 3), a = R() * 6.28, r = R() * 1.4; return <mesh key={i} material={AIR} position={[1.5 + Math.cos(a) * r, -5.75 + 10.5 * fill + 0.05, Math.sin(a) * r]} scale={[0.12 + R() * 0.12, 0.04, 0.12 + R() * 0.12]}><sphereGeometry args={[1, 10, 6]} /></mesh>; })}
  </>
);

// ---------- suction: sump (glass box) + vertical suction pipe (glass), water pushed up by air pressure ----------
export const suctionScene = (h: number, limit = false): React.FC<SceneProps> => ({ ka, t }) => {
  const top = limit ? 103 : 70;   // pipe length (dm): the house case (7 m) or the 10.3 m limit
  return (
    <>
      <Studio ka={ka} at={[0, 0, 0, 0, top / 2, 0]} span={top + 20} />
      <Outlined>
        <mesh material={CONCRETE} position={[0, -6, 0]} castShadow receiveShadow><boxGeometry args={[30, 1, 20]} /></mesh>
        {!limit ? <group position={[0, top + 2.4, 0]} scale={10}><Monoblock p={[0, 0, 0]} ry={-Math.PI / 2} /></group> : null}
      </Outlined>
      <mesh material={GLASS} position={[0, -1, 0]}><boxGeometry args={[28, 10, 18]} /></mesh>
      <mesh material={WATER_D} position={[0, -3, 0]}><boxGeometry args={[27.6, 5.6, 17.6]} /></mesh>
      {/* the pipe (glass) and the water column in it */}
      <mesh material={GLASS} position={[0, top / 2 - 3, 0]}><cylinderGeometry args={[1.1, 1.1, top + 6, 24, 1, true]} /></mesh>
      <mesh material={WATER_D} position={[0, -0.2 + (h * top) / 2, 0]}><cylinderGeometry args={[1.0, 1.0, h * top, 24]} /></mesh>
      {limit ? <mesh material={new THREE.MeshBasicMaterial({ color: "#C9D8E6" })} position={[0, top + 1, 0]}><cylinderGeometry args={[1.0, 1.0, 4, 24]} /></mesh> : null}
      {/* air pressure pressing on the sump water (blue arrows down), the water pushed up the pipe (arrow up) */}
      {[-10, -5, 5, 10].map((x) => <Arrow key={x} a={[x, 9, 4]} b={[x, 1, 4]} r={0.35} />)}
      <Arrow a={[0, h * top * 0.4, 1.5]} b={[0, h * top * 0.4 + 12, 1.5]} r={0.35} />
    </>
  );
};

// ---------- priming: the pump cut open, full of air (bubbles, impeller spinning in air) or being filled from a mug ----------
export const primeScene = (mode: "air" | "pour"): React.FC<SceneProps> => ({ ka, t }) => {
  const g = useMemo(() => {
    const imp = impellerParts(0.75, 6, 0.24); const vol = new THREE.ExtrudeGeometry(voluteOutline(0.9, 0.42), { depth: 0.5, bevelEnabled: false });
    const R = rnd(7), bubbles = Array.from({ length: 70 }, () => [(R() - 0.5) * 2.2, (R() - 0.5) * 2.2, R() * 0.4, 0.04 + R() * 0.12]);
    return { imp, vol, bubbles };
  }, []);
  const spin = t * 3;
  return (
    <>
      <Studio ka={ka} at={[0, 0, 0, 0, 0.5, 0]} span={8} />
      <Outlined>
        <group rotation={[-0.2, 0.35, 0]}>
          <mesh geometry={g.vol} material={M.paint} position={[0, 0, -0.45]} castShadow receiveShadow />
          <group rotation={[0, 0, -spin]}>{g.imp.map((p, k) => <mesh key={k} geometry={p} material={BRASS} castShadow />)}</group>
          <mesh material={STEEL} position={[0, 0, 0.15]}><cylinderGeometry args={[0.13, 0.13, 0.1, 6]} /></mesh>
          {/* the priming port on top of the casing */}
          <mesh material={STEEL} position={[0.2, 1.45, -0.2]}><cylinderGeometry args={[0.18, 0.18, 0.35, 16]} /></mesh>
        </group>
      </Outlined>
      {mode === "air" ? g.bubbles.map(([x, y, z, s], i) => <mesh key={i} material={AIR} position={[x + 0.05 * Math.sin(t * 2 + i), y + 0.05 * Math.cos(t * 2.3 + i), z]} scale={s}><sphereGeometry args={[1, 10, 8]} /></mesh>) : null}
      {mode === "pour" ? <>
        <group position={[0.55, 3.2, -0.2]} rotation={[0, 0, 1.0]}>
          <mesh material={STEEL} castShadow><cylinderGeometry args={[0.45, 0.38, 0.9, 32, 1, true]} /></mesh>
          <mesh material={STEEL} position={[0, -0.45, 0]}><cylinderGeometry args={[0.38, 0.38, 0.03, 32]} /></mesh>
        </group>
        <mesh material={WATER} position={[0.2, 2.2, -0.2]} rotation={[0, 0, 0.12]}><cylinderGeometry args={[0.07, 0.11, 1.6, 12]} /></mesh>
        <mesh material={WATER} position={[0, -0.25, 0.1]}><cylinderGeometry args={[1.25, 1.25, 1.3, 40]} /></mesh>
        {g.bubbles.slice(0, 18).map(([x, , z, s], i) => <mesh key={i} material={AIR} position={[x * 0.6, 0.8 + ((t * 0.6 + i * 0.13) % 1) * 1.2, z]} scale={s * 0.8}><sphereGeometry args={[1, 10, 8]} /></mesh>)}
      </> : null}
    </>
  );
};

const O: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: "#FF7A1A" }}>{children}</span>;
export const PHYSICS_LOOKS: DowLook[] = [
  { id: "p-tank", Scene: tankScene(0.62), cam: [15, 14, 24, 0, 0.5, 0, 40, 0], t: 3, glow: 0.05, label: "1,000 L tank",
    tags: [{ t: "about 30 min", at: [0, 5, 0], k: "big", size: 100, dy: -160 }], cap: <>Dhaadhapu <O>aragantalo</O></> },
  { id: "p-suction", Scene: suctionScene(0.75), cam: [52, 40, 108, 0, 32, 0, 40, 0], t: 3, glow: 0.05, label: "Suction",
    tags: [{ t: "Air pressure pushes down", at: [-10, 5, 4], dx: -40, dy: 140 }, { t: "water pushed up the pipe", at: [0, 40, 1.5], k: "note", dx: 150, dy: 0 }],
    cap: <>Gaali ottidi <O>neellani pipe loki</O> nedutundhi</> },
  { id: "p-limit", Scene: suctionScene(1, true), cam: [66, 52, 140, 0, 47, 0, 40, 0], t: 3, glow: 0.05, label: "The limit",
    tags: [{ t: "10.3 m", at: [0, 103, 0], k: "big", size: 110, dy: -60, dx: 0 }, { t: "air can push water no higher", at: [0, 103, 0], k: "note", dy: 40 }],
    cap: <>Gaali ottidi <O>maha ante 10 meetarlu</O></> },
  { id: "p-air", Scene: primeScene("air"), cam: [1.6, 1.4, 5.2, 0.1, 0.2, 0, 40, 0], t: 3, glow: 0.05, label: "Pump full of air",
    tags: [{ t: "Air: 800x lighter", at: [0.6, 0.5, 0.3], dx: 150, dy: -140 }, { t: "impeller spins, nothing is pulled", at: [0.6, 0.5, 0.3], k: "note", dx: 150, dy: -70 }],
    cap: <>Gaali neella kante <O>800 retlu thelika</O></> },
  { id: "p-pour", Scene: primeScene("pour"), cam: [1.8, 2.2, 6.2, 0.2, 0.9, 0, 40, 0], t: 3, glow: 0.05, label: "Priming",
    tags: [{ t: "Water poured in", at: [0.2, 2.2, -0.2], dx: -170, dy: -60 }, { t: "now the impeller can pull", at: [0, 0.2, 0.3], k: "note", dx: 160, dy: 80 }],
    cap: <>Andhuke mundhu <O>neellu posthaam</O></> },
];
