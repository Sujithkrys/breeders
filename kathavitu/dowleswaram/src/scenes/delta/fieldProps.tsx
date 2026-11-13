// Things standing in the delta field: the thatched hut, the haystack, the small masonry outlet with its timber shutter,
// an abandoned plough, a neem by the hut, and the far tree line. All sizes true (a man is 1.7 m). Illustrative.
import React, { useMemo } from "react";
import * as THREE from "three";
import { rnd } from "../../../../steel/src/kit";
import { DT } from "../../kit";
import { strawTex } from "./common";
import { CHAN_W, CX, PADDY_W } from "./field";

const std = (color: string, roughness = 0.9, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });
type V3 = [number, number, number];
const B: React.FC<{ p: V3; s: V3; m: THREE.Material; r?: V3 }> = ({ p, s, m, r }) => <mesh position={p} rotation={r} material={m} castShadow receiveShadow><boxGeometry args={s} /></mesh>;

export const Hut: React.FC<{ p: V3; wet: boolean }> = ({ p, wet }) => {
  const m = useMemo(() => {
    const tx = strawTex().clone(); tx.repeat.set(6, 2); tx.needsUpdate = true;
    return { wall: std(wet ? "#B98F66" : "#A88A6A", 0.95), roof: std(wet ? "#D2A654" : "#8E8272", 0.95, { map: tx }), dark: std("#2A2019", 1), wood: std("#6A4E36", 0.9) };
  }, [wet]);
  return (
    <group position={p}>
      <mesh position={[0, 0.85, 0]} material={m.wall} castShadow receiveShadow><cylinderGeometry args={[2.0, 2.1, 1.7, 28]} /></mesh>
      <mesh position={[0, wet ? 2.6 : 2.45, 0]} rotation={[wet ? 0 : 0.06, 0, wet ? 0 : -0.05]} material={m.roof} castShadow><coneGeometry args={[3.0, wet ? 2.4 : 2.0, 32, 1, true]} /></mesh>
      <B p={[-0.5, 0.75, 2.02]} s={[0.8, 1.45, 0.12]} m={m.dark} />
      {wet ? <B p={[1.9, 0.5, 2.6]} s={[0.08, 1.0, 0.08]} m={m.wood} /> : null}
      {wet ? <B p={[3.2, 0.5, 2.3]} s={[0.08, 1.0, 0.08]} m={m.wood} /> : null}
      {wet ? <B p={[2.55, 0.92, 2.45]} s={[1.5, 0.06, 0.06]} m={m.wood} r={[0, 0.22, 0]} /> : null}
    </group>
  );
};

export const Haystack: React.FC<{ p: V3 }> = ({ p }) => {
  const m = useMemo(() => { const tx = strawTex().clone(); tx.repeat.set(5, 2); tx.needsUpdate = true; return std("#DDB45C", 0.95, { map: tx }); }, []);
  return <mesh position={p} scale={[1, 1.35, 1]} material={m} castShadow receiveShadow><sphereGeometry args={[1.7, 24, 14, 0, 6.2832, 0, 1.75]} /></mesh>;
};

export const Tree: React.FC<{ p: V3; wet: boolean; s?: number }> = ({ p, wet, s = 1 }) => {
  const m = useMemo(() => ({ trunk: std("#5E4A3A", 0.95), leaf: std(wet ? "#3F7A2C" : "#6F6A45", 0.95, { flatShading: true }) }), [wet]);
  const blobs: number[][] = [[0, 4.4, 0, 2.2], [1.4, 3.9, 0.5, 1.6], [-1.3, 4.0, -0.4, 1.7], [0.3, 5.3, -0.6, 1.5], [-0.4, 3.6, 1.2, 1.3]];
  return (
    <group position={p} scale={s}>
      <mesh position={[0, 1.6, 0]} material={m.trunk} castShadow><cylinderGeometry args={[0.16, 0.26, 3.2, 8]} /></mesh>
      {blobs.map((b, i) => <mesh key={i} position={[b[0], b[1], b[2]]} scale={wet ? 1 : 0.8} material={m.leaf} castShadow><icosahedronGeometry args={[b[3], 1]} /></mesh>)}
    </group>
  );
};

// small masonry outlet at the head of the field channel: head wall with one vent, splayed wings, stone apron, raised timber shutter
export const Outlet: React.FC<{ dt?: DT; z: number }> = ({ z }) => {
  const m = useMemo(() => ({ st: std("#CBBDA3", 0.92), cap: std("#DCD0B8", 0.9), wood: std("#6B4B31", 0.85), dark: std("#1E1A16", 1) }), []);
  return (
    <group position={[CX, 0, z]}>
      <B p={[-1.05, 0.4, 0]} s={[1.3, 1.0, 0.55]} m={m.st} />
      <B p={[1.05, 0.4, 0]} s={[1.3, 1.0, 0.55]} m={m.st} />
      <B p={[0, 0.76, 0]} s={[0.9, 0.28, 0.55]} m={m.st} />
      <B p={[0, 0.96, 0]} s={[3.6, 0.13, 0.7]} m={m.cap} />
      <B p={[0, 0.32, -0.2]} s={[0.82, 0.62, 0.1]} m={m.dark} />
      <B p={[-1.75, 0.22, 0.75]} s={[0.4, 0.75, 1.5]} m={m.st} r={[0, -0.5, 0]} />
      <B p={[1.75, 0.22, 0.75]} s={[0.4, 0.75, 1.5]} m={m.st} r={[0, 0.5, 0]} />
      <B p={[0, PADDY_W - 0.06, 0.95]} s={[2.4, 0.16, 1.5]} m={m.cap} />
      <B p={[-0.5, 1.42, 0.3]} s={[0.09, 0.9, 0.09]} m={m.wood} />
      <B p={[0.5, 1.42, 0.3]} s={[0.09, 0.9, 0.09]} m={m.wood} />
      <B p={[0, 1.86, 0.3]} s={[1.25, 0.09, 0.1]} m={m.wood} />
      <B p={[0, 1.28, 0.3]} s={[0.86, 0.5, 0.05]} m={m.wood} />
    </group>
  );
};

// water pouring out of the vent into the field: a short white chute, a foam patch, widening ripple rings
export const Pour: React.FC<{ z: number; t: number }> = ({ z, t }) => {
  const m = useMemo(() => ({
    sheet: new THREE.MeshStandardMaterial({ color: "#EEF3EE", roughness: 0.45, transparent: true, opacity: 0.92, side: THREE.DoubleSide }),
    foam: new THREE.MeshStandardMaterial({ color: "#F4F6F0", roughness: 0.7, transparent: true, opacity: 0.75, depthWrite: false }),
    ring: new THREE.MeshStandardMaterial({ color: "#E9EEE4", roughness: 0.6, transparent: true, opacity: 0.4, depthWrite: false }),
  }), []);
  const chute = useMemo(() => {
    const g = new THREE.PlaneGeometry(0.8, 1, 6, 8), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const v = 0.5 - p.getY(i), x = p.getX(i); p.setXYZ(i, x * (1 + 0.5 * v), CHAN_W - 0.04 - (CHAN_W - PADDY_W) * v * v + 0.03 * Math.sin(x * 14), 0.28 + 0.95 * v); }
    g.computeVertexNormals(); return g;
  }, []);
  return (
    <group position={[CX, 0, z]}>
      <mesh geometry={chute} material={m.sheet} />
      <mesh position={[0, PADDY_W + 0.015, 1.5]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.1, 0.75, 1]} material={m.foam} renderOrder={3}><circleGeometry args={[0.85, 28]} /></mesh>
      {[0, 1, 2].map((i) => { const r = 1.3 + i * 0.75 + ((t * 0.25) % 0.75); return <mesh key={i} position={[0, PADDY_W + 0.012, 1.5]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.15, 0.8, 1]} material={m.ring} renderOrder={3}><ringGeometry args={[r, r + 0.07, 48]} /></mesh>; })}
    </group>
  );
};

export const Plough: React.FC<{ p: V3; ry: number }> = ({ p, ry }) => {
  const m = useMemo(() => ({ w: std("#7A5C40", 0.9), i: std("#3A3632", 0.7) }), []);
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <mesh position={[0.2, 0.4, 0]} rotation={[0, 0, 1.36]} material={m.w} castShadow><cylinderGeometry args={[0.035, 0.05, 2.6, 8]} /></mesh>
      <B p={[-1.0, 0.2, 0]} s={[0.75, 0.13, 0.14]} m={m.w} r={[0, 0, -0.35]} />
      <B p={[-1.36, 0.06, 0]} s={[0.3, 0.05, 0.1]} m={m.i} r={[0, 0, -0.35]} />
      <B p={[-0.85, 0.62, 0]} s={[0.07, 0.95, 0.07]} m={m.w} r={[0, 0, 0.25]} />
      <B p={[-0.97, 1.08, 0]} s={[0.3, 0.06, 0.06]} m={m.w} />
    </group>
  );
};

// far tree line in the haze: flattened blobs
export const TreeLine: React.FC<{ color: string; seed?: number }> = ({ color, seed = 5 }) => {
  const im = useMemo(() => {
    const R = rnd(seed), g = new THREE.IcosahedronGeometry(1, 1), r = new THREE.InstancedMesh(g, std(color, 1, { flatShading: true }), 420), o = new THREE.Object3D();
    for (let i = 0; i < 420; i++) { const row = i % 4, z = -250 - row * 115 - R() * 14, x = (R() - 0.5) * (420 + row * 260), s = 3 + R() * 3; o.position.set(x, s * 0.7, z); o.scale.set(s * (1 + R() * 0.7), s, s); o.updateMatrix(); r.setMatrixAt(i, o.matrix); }
    r.instanceMatrix.needsUpdate = true; r.computeBoundingSphere(); return r;
  }, [color, seed]);
  return <primitive object={im} />;
};
