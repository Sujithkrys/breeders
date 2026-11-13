// Premium construction machines for the Polavaram film: rounded panels, glossy clear-coated paint, real tyres (tread
// lugs, rims, hubs) and working mechanisms. Every hydraulic ram is solved from its two mount points, so when the dump
// body tips or the excavator arm moves, the rams extend and stay attached like the real thing. Metres, on y = 0,
// facing +z. Drop-in replacements for the simple versions in vehicles.tsx (same props).
import React, { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Brand } from "./vehicles";

type P = [number, number, number];
let cache: ReturnType<typeof make> | null = null;
const make = () => ({
  paint: new THREE.MeshPhysicalMaterial({ color: "#F0A818", roughness: 0.32, metalness: 0.15, clearcoat: 0.7, clearcoatRoughness: 0.25 }),
  paintDark: new THREE.MeshPhysicalMaterial({ color: "#C98810", roughness: 0.38, metalness: 0.15, clearcoat: 0.5, clearcoatRoughness: 0.3 }),
  black: new THREE.MeshStandardMaterial({ color: "#1E2023", roughness: 0.55, metalness: 0.45 }),
  frame: new THREE.MeshStandardMaterial({ color: "#2A2C2F", roughness: 0.5, metalness: 0.6 }),
  steel: new THREE.MeshStandardMaterial({ color: "#8E959C", roughness: 0.3, metalness: 0.85 }),
  chrome: new THREE.MeshStandardMaterial({ color: "#EEF1F4", roughness: 0.06, metalness: 1 }),
  rubber: new THREE.MeshStandardMaterial({ color: "#151515", roughness: 0.88 }),
  rim: new THREE.MeshStandardMaterial({ color: "#B9BEC3", roughness: 0.3, metalness: 0.8 }),
  glass: new THREE.MeshPhysicalMaterial({ color: "#20303C", roughness: 0.04, metalness: 0.3, clearcoat: 1 }),
  head: new THREE.MeshStandardMaterial({ color: "#FFF8E8", emissive: "#FFF1CC", emissiveIntensity: 1.2, roughness: 0.2 }),
  tail: new THREE.MeshStandardMaterial({ color: "#C0261E", emissive: "#8A120C", emissiveIntensity: 0.8, roughness: 0.3 }),
  amber: new THREE.MeshStandardMaterial({ color: "#FFAA22", emissive: "#FF8800", emissiveIntensity: 0.9, roughness: 0.3 }),
  dirt: new THREE.MeshStandardMaterial({ color: "#7A6247", roughness: 1 }),
});
export const mm = () => (cache ??= make());

const RB: React.FC<{ s: P; p: P; m: THREE.Material; r?: number; rot?: P }> = ({ s, p, m, r = 0.12, rot }) => {
  const g = useMemo(() => new RoundedBoxGeometry(s[0], s[1], s[2], 3, Math.min(r, Math.min(...s) / 2 - 0.001)), [s, r]);
  return <mesh geometry={g} position={p} rotation={rot} material={m} castShadow receiveShadow />;
};
const B: React.FC<{ s: P; p: P; m: THREE.Material; rot?: P }> = ({ s, p, m, rot }) => (
  <mesh position={p} rotation={rot} material={m} castShadow receiveShadow><boxGeometry args={s} /></mesh>
);
const Cyl: React.FC<{ r: number; h: number; p: P; m: THREE.Material; axis?: "x" | "y" | "z"; seg?: number }> = ({ r, h, p, m, axis = "y", seg = 20 }) => (
  <mesh position={p} rotation={axis === "x" ? [0, 0, Math.PI / 2] : axis === "z" ? [Math.PI / 2, 0, 0] : [0, 0, 0]} material={m} castShadow receiveShadow>
    <cylinderGeometry args={[r, r, h, seg]} />
  </mesh>
);
// a hydraulic ram between two mount points: painted barrel from a, chrome rod into it from b, eyes at both ends
export const Ram: React.FC<{ a: THREE.Vector3; b: THREE.Vector3; r: number; barrel?: number }> = ({ a, b, r, barrel = 0.55 }) => {
  const m = mm();
  const d = b.clone().sub(a), len = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  const bl = len * barrel, at = (t: number) => a.clone().addScaledVector(d, t).toArray() as P;
  return (
    <>
      <mesh position={at(barrel / 2)} quaternion={q} material={m.paintDark} castShadow><cylinderGeometry args={[r, r, bl, 16]} /></mesh>
      <mesh position={at((barrel + 1) / 2)} quaternion={q} material={m.chrome} castShadow><cylinderGeometry args={[r * 0.55, r * 0.55, len - bl + r, 14]} /></mesh>
      {[0, 1].map((t) => <mesh key={t} position={at(t)} rotation={[0, 0, Math.PI / 2]} material={m.steel}><cylinderGeometry args={[r * 0.9, r * 0.9, r * 2.4, 12]} /></mesh>)}
    </>
  );
};
// a tyre: rounded rubber carcass, tread lugs around it, rim and hub with bolts; axis along x
export const Tyre: React.FC<{ p: P; r: number; w: number; dual?: boolean }> = ({ p, r, w }) => {
  const m = mm();
  const g = useMemo(() => {
    const pr: THREE.Vector2[] = [];
    for (let k = 0; k <= 12; k++) { const a = -Math.PI / 2 + (k / 12) * Math.PI; pr.push(new THREE.Vector2(r * 0.62 + (r * 0.38 - 0.04) * Math.cos(a) * 0.98 + 0.04, (w / 2) * Math.sin(a))); }
    const carcass = new THREE.LatheGeometry(pr, 40); carcass.rotateZ(Math.PI / 2);
    const lug = new THREE.BoxGeometry(w * 0.42, r * 0.09, r * 0.14);
    return { carcass, lug };
  }, [r, w]);
  const lugs = useMemo(() => {
    const n = Math.round(r * 30), im = new THREE.InstancedMesh(g.lug, m.rubber, n * 2), o = new THREE.Object3D();
    for (let k = 0; k < n; k++) for (const s of [-1, 1]) {
      const a = (k / n) * Math.PI * 2 + (s > 0 ? Math.PI / n : 0);
      o.position.set(s * w * 0.22, Math.cos(a) * (r + 0.005), Math.sin(a) * (r + 0.005)); o.rotation.set(a, 0, s * 0.35); o.updateMatrix(); im.setMatrixAt(k * 2 + (s > 0 ? 1 : 0), o.matrix);
    }
    im.castShadow = true; return im;
  }, [g, r, w, m]);
  return (
    <group position={p}>
      <mesh geometry={g.carcass} material={m.rubber} castShadow receiveShadow />
      <primitive object={lugs} />
      {[-1, 1].map((s) => (
        <group key={s} position={[s * (w / 2 - 0.02), 0, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={m.rim}><cylinderGeometry args={[r * 0.55, r * 0.55, 0.03, 28]} /></mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} position={[s * 0.03, 0, 0]} material={m.steel}><cylinderGeometry args={[r * 0.2, r * 0.24, 0.08, 16]} /></mesh>
          {Array.from({ length: 8 }, (_, k) => <mesh key={k} position={[s * 0.05, Math.cos((k / 8) * 6.283) * r * 0.32, Math.sin((k / 8) * 6.283) * r * 0.32]} rotation={[0, 0, Math.PI / 2]} material={m.chrome}><cylinderGeometry args={[0.025, 0.025, 0.05, 6]} /></mesh>)}
        </group>
      ))}
    </group>
  );
};

// ---------- dump truck: 6x4, telescopic tipping ram, swinging tailgate ----------
export const DumpTruck2: React.FC<{ p?: P; ry?: number; tip?: number; load?: boolean; scale?: number; brand?: boolean }> = ({ p = [0, 0, 0], ry = 0, tip = 0, load = true, scale = 1, brand }) => {
  const m = mm();
  const ang = 0.78 * tip, HINGE = new THREE.Vector3(0, 1.55, -4.15);
  // body local frame: hinge at origin, body extends forward along +z, tipped up by ang about x
  const bodyToWorld = (v: THREE.Vector3) => v.clone().applyAxisAngle(new THREE.Vector3(1, 0, 0), -ang).add(HINGE);
  const ramBase = new THREE.Vector3(0, 1.2, 1.2), ramTop = bodyToWorld(new THREE.Vector3(0, -0.05, 5.5));
  return (
    <group position={p} rotation={[0, ry, 0]} scale={scale}>
      {/* chassis rails, fuel and air tanks, mudguards */}
      {[-0.45, 0.45].map((x) => <B key={x} s={[0.2, 0.32, 9.2]} p={[x, 1.12, -0.2]} m={m.frame} />)}
      <Cyl r={0.32} h={1.1} p={[1.05, 1.15, 1.4]} m={m.steel} axis="z" />
      <Cyl r={0.17} h={0.8} p={[-1.05, 1.15, 1.6]} m={m.black} axis="z" />
      {/* cab: rounded shell, windscreen, side windows, roof beacon, mirrors, grille, lights, bumper */}
      <RB s={[2.45, 1.5, 1.9]} p={[0, 2.55, 3.45]} m={m.paint} r={0.18} />
      <RB s={[2.5, 0.85, 1.4]} p={[0, 1.55, 3.95]} m={m.paint} r={0.14} />
      <B s={[2.2, 0.82, 0.05]} p={[0, 2.85, 4.41]} m={m.glass} rot={[-0.1, 0, 0]} />
      {[-1, 1].map((s) => <B key={s} s={[0.05, 0.62, 1.1]} p={[s * 1.23, 2.8, 3.45]} m={m.glass} />)}
      <B s={[1.6, 0.62, 0.06]} p={[0, 1.55, 4.66]} m={m.black} />
      {Array.from({ length: 6 }, (_, k) => <B key={k} s={[1.5, 0.04, 0.07]} p={[0, 1.33 + k * 0.09, 4.68]} m={m.steel} />)}
      {[-1, 1].map((s) => <B key={s} s={[0.36, 0.2, 0.06]} p={[s * 0.98, 1.6, 4.67]} m={m.head} />)}
      <RB s={[2.6, 0.32, 0.36]} p={[0, 0.95, 4.72]} m={m.black} r={0.08} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <B s={[0.5, 0.05, 0.05]} p={[s * 1.45, 2.95, 4.2]} m={m.black} />
          <B s={[0.08, 0.42, 0.24]} p={[s * 1.68, 2.85, 4.2]} m={m.black} />
        </group>
      ))}
      <Cyl r={0.1} h={0.12} p={[0.6, 3.36, 3.3]} m={m.amber} />
      <Cyl r={0.09} h={1.6} p={[-1.1, 3.0, 2.45]} m={m.chrome} />
      {/* dump body: floor, ribbed sides, front canopy over the cab, hinged tailgate, load */}
      <group position={HINGE.toArray() as P} rotation={[-ang, 0, 0]}>
        <B s={[2.55, 0.16, 6.3]} p={[0, 0.08, 3.15]} m={m.paint} />
        {[-1, 1].map((s) => (
          <group key={s}>
            <B s={[0.1, 1.45, 6.3]} p={[s * 1.25, 0.8, 3.15]} m={m.paint} />
            {Array.from({ length: 6 }, (_, k) => <B key={k} s={[0.1, 1.3, 0.12]} p={[s * 1.33, 0.78, 0.6 + k * 1.05]} m={m.paintDark} />)}
            <B s={[0.14, 0.14, 6.3]} p={[s * 1.3, 1.5, 3.15]} m={m.paintDark} />
            {brand ? <Brand p={[s * 1.39, 0.85, 3.2]} ry={s * Math.PI / 2} w={4.0} /> : null}
          </group>
        ))}
        <B s={[2.6, 1.7, 0.14]} p={[0, 0.9, 6.25]} m={m.paint} />
        <B s={[2.6, 0.1, 1.2]} p={[0, 1.75, 6.75]} m={m.paint} />
        {/* tailgate hangs from its top pins and swings out as the body tips */}
        <group position={[0, 1.5, 0]} rotation={[ang * 0.9, 0, 0]}>
          <B s={[2.5, 1.45, 0.1]} p={[0, -0.72, -0.05]} m={m.paint} />
        </group>
        {load ? <mesh position={[0, 1.15, 3.0]} scale={[1.18, 0.5, 2.85]} material={m.dirt} castShadow><sphereGeometry args={[1, 18, 10]} /></mesh> : null}
      </group>
      {/* the telescopic tipping ram, three chrome stages */}
      <TeleRam a={ramBase} b={ramTop} />
      {/* rear lights, wheels (front single, rear tandem duals) with mudguards */}
      {[-1, 1].map((s) => <B key={s} s={[0.25, 0.14, 0.06]} p={[s * 1.05, 1.2, -4.85]} m={m.tail} />)}
      <Tyre p={[-1.08, 0.55, 3.2]} r={0.55} w={0.42} /><Tyre p={[1.08, 0.55, 3.2]} r={0.55} w={0.42} />
      {[-1.7, -3.25].map((z) => [-1, 1].map((s) => <Tyre key={`${z}${s}`} p={[s * 1.02, 0.55, z]} r={0.55} w={0.62} />))}
      {[-1, 1].map((s) => <RB key={s} s={[0.75, 0.08, 3.0]} p={[s * 1.02, 1.18, -2.45]} m={m.black} r={0.03} />)}
    </group>
  );
};
const TeleRam: React.FC<{ a: THREE.Vector3; b: THREE.Vector3 }> = ({ a, b }) => {
  const m = mm(), d = b.clone().sub(a), len = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  const stages = [0.2, 0.16, 0.12], seg = len / 3;
  return (
    <>
      {stages.map((r, k) => (
        <mesh key={k} position={a.clone().addScaledVector(d, (k + 0.5) / 3).toArray() as P} quaternion={q} material={k === 0 ? m.paintDark : m.chrome} castShadow>
          <cylinderGeometry args={[r, r, seg + 0.15, 18]} />
        </mesh>
      ))}
    </>
  );
};

// ---------- excavator: tracked undercarriage, slewing house, boom / arm / bucket with their rams ----------
const rx = (v: THREE.Vector3, a: number) => v.clone().applyAxisAngle(new THREE.Vector3(1, 0, 0), a);
export const Excavator2: React.FC<{ p?: P; ry?: number; boom?: number; arm?: number; slew?: number; scale?: number }> = ({ p = [0, 0, 0], ry = 0, boom = 0.6, arm = -1.4, slew = 0, scale = 1 }) => {
  const m = mm();
  // house frame: boom foot pivot F; boom pivots by -boom about x at F; arm at boom tip pivots by -arm; bucket by -0.9
  const F = new THREE.Vector3(0.35, 1.1, 1.05), BOOM_L = 5.6, ARM_L = 2.9;
  const boomRamHouse = new THREE.Vector3(0.35, 0.45, 1.75);
  const boomRamA = rx(boomRamHouse.clone().sub(F), boom), boomRamB = new THREE.Vector3(0, -0.35, 2.4);
  const armRamA = new THREE.Vector3(0, 0.55, 2.0), armRamB = new THREE.Vector3(0, BOOM_L, 0).set(0, 0, BOOM_L).add(rx(new THREE.Vector3(0, 0.55, -0.55), -arm));
  const bucketRamA = new THREE.Vector3(0, 0.38, 0.4), bucketRamB = new THREE.Vector3(0, 0.3, ARM_L - 0.25);
  return (
    <group position={p} rotation={[0, ry, 0]} scale={scale}>
      <Tracks2 len={4.4} gauge={2.5} w={0.6} h={0.9} />
      <Cyl r={0.95} h={0.35} p={[0, 1.05, 0]} m={m.frame} />
      <group position={[0, 1.2, 0]} rotation={[0, slew, 0]}>
        <RB s={[2.6, 1.0, 3.3]} p={[0, 0.55, -0.45]} m={m.paint} r={0.15} />
        <RB s={[2.65, 1.05, 1.0]} p={[0, 0.6, -2.15]} m={m.black} r={0.35} />
        <RB s={[1.05, 1.75, 1.45]} p={[-0.72, 1.85, 0.62]} m={m.paint} r={0.14} />
        <B s={[0.95, 1.15, 0.05]} p={[-0.72, 2.0, 1.36]} m={m.glass} rot={[-0.12, 0, 0]} />
        <B s={[0.05, 1.05, 1.15]} p={[-1.25, 2.0, 0.6]} m={m.glass} />
        <Cyl r={0.07} h={0.9} p={[0.9, 1.6, -1.3]} m={m.chrome} />
        <B s={[1.2, 0.06, 1.4]} p={[0.45, 1.08, -0.9]} m={m.steel} />
        {Array.from({ length: 5 }, (_, k) => <B key={k} s={[0.04, 0.5, 0.9]} p={[1.31, 0.55, -1.4 + k * 0.22]} m={m.black} />)}
        <group position={F.toArray() as P} rotation={[-boom, 0, 0]}>
          {/* boom: tapered box, two boom rams below it, arm ram on top */}
          <RB s={[0.5, 0.62, BOOM_L]} p={[0, 0, BOOM_L / 2]} m={m.paint} r={0.08} />
          {[-0.2, 0.2].map((x) => <Ram key={x} a={boomRamA.clone().setX(x)} b={boomRamB.clone().setX(x)} r={0.11} />)}
          <Ram a={armRamA} b={armRamB} r={0.1} />
          <group position={[0, 0, BOOM_L]} rotation={[-arm, 0, 0]}>
            <RB s={[0.4, 0.5, ARM_L]} p={[0, 0, ARM_L / 2]} m={m.paint} r={0.06} />
            <Ram a={bucketRamA} b={bucketRamB} r={0.08} />
            <group position={[0, 0, ARM_L]} rotation={[0.9, 0, 0]}>
              <RB s={[1.1, 0.75, 0.9]} p={[0, -0.32, 0.32]} m={m.black} r={0.1} />
              {Array.from({ length: 5 }, (_, k) => <B key={k} s={[0.1, 0.1, 0.24]} p={[-0.44 + k * 0.22, -0.7, 0.7]} m={m.steel} />)}
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};
// track frame with pads, sprocket, idler and rollers
const Tracks2: React.FC<{ len: number; gauge: number; w: number; h: number }> = ({ len, gauge, w, h }) => {
  const m = mm();
  const pads = useMemo(() => {
    const geo = new THREE.BoxGeometry(w, 0.06, 0.2), n = 64, im = new THREE.InstancedMesh(geo, m.black, n * 2), o = new THREE.Object3D();
    const straight = len - h, perim = straight * 2 + Math.PI * h;
    for (const [side, sx] of [[0, -1], [1, 1]] as const) for (let k = 0; k < n; k++) {
      let s = (k / n) * perim, x = sx * gauge / 2, y: number, z: number, a: number;
      if (s < straight) { y = 0.03; z = -straight / 2 + s; a = 0; }
      else if ((s -= straight) < (Math.PI * h) / 2) { const t = s / (h / 2); y = h / 2 - Math.cos(t) * (h / 2 - 0.03); z = straight / 2 + Math.sin(t) * (h / 2 - 0.03); a = -t; }
      else if ((s -= (Math.PI * h) / 2) < straight) { y = h - 0.03; z = straight / 2 - s; a = Math.PI; }
      else { s -= straight; const t = s / (h / 2); y = h / 2 + Math.cos(t) * (h / 2 - 0.03); z = -straight / 2 - Math.sin(t) * (h / 2 - 0.03); a = Math.PI - t; }
      o.position.set(x, y, z); o.rotation.set(a, 0, 0); o.updateMatrix(); im.setMatrixAt(side * n + k, o.matrix);
    }
    im.castShadow = im.receiveShadow = true; return im;
  }, [len, gauge, w, h, m]);
  return (
    <>
      <primitive object={pads} />
      {[-1, 1].map((sx) => (
        <group key={sx} position={[sx * gauge / 2, h / 2, 0]}>
          <B s={[w * 0.7, h * 0.55, len - h * 1.05]} p={[0, 0, 0]} m={m.frame} />
          {[-1, 1].map((sz) => <Cyl key={sz} r={h / 2 - 0.08} h={w * 0.8} p={[0, 0, sz * (len - h) / 2]} m={m.steel} axis="x" />)}
          {[-0.9, -0.3, 0.3, 0.9].map((z) => <Cyl key={z} r={0.12} h={w * 0.8} p={[0, -h / 2 + 0.2, z * (len - h) / 2]} m={m.steel} axis="x" />)}
        </group>
      ))}
    </>
  );
};

// ---------- vibratory roller: drum in a yoke, articulation joint, engine body with grille, canopy ----------
export const Roller2: React.FC<{ p?: P; ry?: number; scale?: number }> = ({ p = [0, 0, 0], ry = 0, scale = 1 }) => {
  const m = mm();
  return (
    <group position={p} rotation={[0, ry, 0]} scale={scale}>
      <Cyl r={0.78} h={2.1} p={[0, 0.78, 2.3]} m={m.steel} axis="x" seg={40} />
      {[-1, 1].map((s) => <RB key={s} s={[0.14, 1.2, 1.9]} p={[s * 1.13, 1.0, 2.3]} m={m.paint} r={0.05} />)}
      <RB s={[2.4, 0.3, 1.0]} p={[0, 1.75, 2.1]} m={m.paint} r={0.08} />
      <Cyl r={0.22} h={0.5} p={[0, 1.35, 1.35]} m={m.frame} />
      <RB s={[1.9, 1.15, 2.6]} p={[0, 1.45, -0.55]} m={m.paint} r={0.2} />
      {Array.from({ length: 7 }, (_, k) => <B key={k} s={[1.4, 0.05, 0.05]} p={[0, 1.15 + k * 0.1, -1.86]} m={m.black} />)}
      <RB s={[1.5, 0.3, 1.5]} p={[0, 2.15, 0.2]} m={m.black} r={0.08} />
      <B s={[0.9, 0.5, 0.5]} p={[0, 2.5, 0.35]} m={m.black} />
      {[-1, 1].map((s) => [-1, 1].map((t) => <Cyl key={`${s}${t}`} r={0.05} h={1.55} p={[s * 0.72, 3.0, 0.2 + t * 0.62]} m={m.black} />))}
      <RB s={[1.7, 0.1, 1.6]} p={[0, 3.8, 0.2]} m={m.paint} r={0.04} />
      <Cyl r={0.08} h={0.1} p={[0.6, 3.9, -0.3]} m={m.amber} />
      <Cyl r={0.07} h={0.8} p={[0.7, 2.3, -1.4]} m={m.chrome} />
      <Tyre p={[-0.95, 0.72, -1.25]} r={0.72} w={0.6} /><Tyre p={[0.95, 0.72, -1.25]} r={0.72} w={0.6} />
    </group>
  );
};
