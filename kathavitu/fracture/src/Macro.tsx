// Fracture film - the macro view of the break, inside the arm: one model of the broken radius that goes through every
// stage the script talks about. Each stage is a 0..1 control, so a shot just animates the ones it needs:
//   gap/shift  the two pieces apart and displaced (1) or set back in line (0)
//   clot       the blood clot (haematoma) filling round the break
//   plate      the steel plate sliding onto the bone; screws turning in
//   cells      new cells streaming in round the clot
//   soft       the soft callus bridge (cartilage, bluish, see-through)
//   hard       the callus turning to hard bone
//   remodel    the extra bone smoothed away to the old shape
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { SceneProps } from "../../dowleswaram/src/kit";
import { useRealBones } from "./RealBones";

export type Stage = { gap?: number; shift?: number; clot?: number; plate?: number; cells?: number; soft?: number; hard?: number; remodel?: number };
const R = 0.5;   // bone radius (macro scale); the break sits at x = 0
const sm = (x: number) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };

// a bone piece: a lathe along +y from the break (y = 0, jagged) to its far end (y = len, flared); the caller lays it along x
const jag = (a: number) => 0.16 * Math.sin(a * 3 + 0.4) + 0.08 * Math.sin(a * 7 + 1.7) + 0.04 * Math.sin(a * 13);
const pieceG = (len: number, flare: number) => {
  const pts: [number, number][] = [[0, R * 0.97], [0.04, R], [len * 0.6, R * 1.02], [len * 0.84, R * flare], [len - 0.03, R * flare * 0.97], [len, 0]];
  const g = new THREE.LatheGeometry(pts.map(([y, r]) => new THREE.Vector2(r, y)), 72, 0, Math.PI * 2);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)); if (y < 0.02) p.setY(i, y - jag(a)); }
  g.computeVertexNormals(); return g;
};
// the broken face: a ragged disc showing the spongy bone inside
const faceG = () => {
  const g = new THREE.CircleGeometry(R * 0.96, 72); const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), a = Math.atan2(y, x), rr = Math.hypot(x, y) / R; p.setZ(i, jag(a) * Math.min(1, rr * 1.2)); }
  g.computeVertexNormals(); return g;
};
const boneTex = (spongy: boolean) => {
  const c = document.createElement("canvas"); c.width = c.height = 512; const x = c.getContext("2d")!;
  x.fillStyle = spongy ? "#C9A983" : "#E9DFCC"; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < (spongy ? 900 : 1600); i++) {
    const px = (i * 97.3) % 512, py = (i * 61.7 + i * i * 0.013) % 512, r = spongy ? 3 + (i % 7) : 1 + (i % 3);
    x.fillStyle = spongy ? `rgba(110,62,40,${0.25 + (i % 5) * 0.08})` : `rgba(${i % 2 ? 255 : 150},${i % 2 ? 248 : 130},${i % 2 ? 235 : 110},0.12)`;
    x.beginPath(); x.ellipse(px, py, r * (spongy ? 1 : 3), r, (i % 9) * 0.4, 0, Math.PI * 2); x.fill();
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(spongy ? 1 : 3, spongy ? 1 : 1); t.colorSpace = THREE.SRGBColorSpace; return t;
};
// a spindle collar round the break (the callus); bumpy when it is rough new bone
const collarG = () => {
  const pts: [number, number][] = []; for (let i = 0; i <= 24; i++) { const u = i / 24, y = -1.9 + 3.8 * u; pts.push([y, R * (1 + 0.42 * Math.pow(Math.sin(Math.PI * u), 1.4))]); }
  const g = new THREE.LatheGeometry(pts.map(([y, r]) => new THREE.Vector2(r, y)), 80);
  const p = g.attributes.position as THREE.BufferAttribute, base = Float32Array.from(p.array as Float32Array);
  g.userData.base = base; g.computeVertexNormals(); return g;
};

export const MacroBone: React.FC<{ st: Stage; t: number }> = ({ st, t }) => {
  const RB = useRealBones();
  const gap = st.gap ?? 0, shift = st.shift ?? 0, clot = st.clot ?? 0, plate = st.plate ?? 0, cells = st.cells ?? 0, soft = st.soft ?? 0, hard = st.hard ?? 0, remodel = st.remodel ?? 0;
  const G = useMemo(() => ({ a: pieceG(6, 1.18), b: pieceG(3.4, 1.5), face: faceG(), collar: collarG(), cell: new THREE.IcosahedronGeometry(1, 1), clot: new THREE.IcosahedronGeometry(1, 3), screw: new THREE.CylinderGeometry(1, 1, 1, 14) }), []);
  const M = useMemo(() => ({
    bone: new THREE.MeshPhysicalMaterial({ map: boneTex(false), color: "#FFFFFF", roughness: 0.55, clearcoat: 0.25, sheen: 0.4, sheenColor: new THREE.Color("#FFE9D0") }),
    real: new THREE.MeshPhysicalMaterial({ color: "#FFFFFF", roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.4, sheen: 0.5, sheenColor: new THREE.Color("#FFE6CC"), side: THREE.DoubleSide }),
    spongy: new THREE.MeshStandardMaterial({ map: boneTex(true), roughness: 0.9, side: THREE.DoubleSide }),
    clot: new THREE.MeshPhysicalMaterial({ color: "#5E0710", emissive: "#2A0204", roughness: 0.45, transparent: true, opacity: 0.92, clearcoat: 0.8, clearcoatRoughness: 0.3 }),
    cell: new THREE.MeshStandardMaterial({ color: "#C9A0FF", emissive: "#8A3DFF", emissiveIntensity: 1.1, roughness: 0.35 }),
    soft: new THREE.MeshPhysicalMaterial({ color: "#9FC8E8", roughness: 0.3, transparent: true, opacity: 0.55, clearcoat: 0.5, depthWrite: false }),
    hard: new THREE.MeshPhysicalMaterial({ map: boneTex(false), color: "#F2E6CF", roughness: 0.7 }),
    steel: new THREE.MeshStandardMaterial({ color: "#B9C0C6", roughness: 0.45, metalness: 0.35, envMapIntensity: 1.2 }),
  }), []);
  // the callus collar: soft (bluish, see-through) -> hard (bone) -> remodelled (thin, smooth, back to the bone's shape)
  const pos = G.collar.attributes.position as THREE.BufferAttribute, base = G.collar.userData.base as Float32Array;
  const bump = 0.1 * hard * (1 - remodel), thin = 1 - remodel;
  for (let i = 0; i < pos.count; i++) {
    const bx = base[i * 3], by = base[i * 3 + 1], bz = base[i * 3 + 2], rr = Math.hypot(bx, bz), a = Math.atan2(bz, bx);
    const extra = (rr - R) * thin + bump * R * (Math.sin(a * 9 + by * 7) * 0.5 + Math.sin(a * 17 - by * 11) * 0.3) * Math.sin(Math.PI * (by + 1.9) / 3.8);
    const nr = R * (1 - 0.25 * remodel) + Math.max(0, extra) + 0.006 * (1 - remodel); pos.setXYZ(i, Math.cos(a) * nr, by, Math.sin(a) * nr);
  }
  pos.needsUpdate = true; G.collar.computeVertexNormals();
  M.soft.opacity = 0.42 * soft * (1 - hard); M.hard.opacity = 1; M.clot.opacity = 0.82 * clot * (1 - 0.85 * soft);
  const gx = 0.12 + 0.4 * gap, dy = -0.42 * shift, tilt = 0.32 * shift;
  if (RB && !M.real.map && RB.map) { M.real.map = RB.map; M.real.needsUpdate = true; }
  const S = RB ? R / RB.rBreak : 1, cB = RB ? RB.cBreak : new THREE.Vector3();
  // turn the bones so the radius's own axis through the break lies exactly along -x (after the quarter turn below)
  const fix = useMemo(() => { if (!RB) return new THREE.Quaternion(); const a = RB.axis, v = new THREE.Vector3(-a.y, a.x, a.z).normalize(); return new THREE.Quaternion().setFromUnitVectors(v, new THREE.Vector3(-1, 0, 0)); }, [RB]);
  // new cells: drift in from round about and gather at the break
  const cellsN = cells > 0.01 ? Array.from({ length: 90 }, (_, i) => {
    const a = i * 2.399, h = ((i * 37) % 23) / 23 - 0.5, far = 2.6 + ((i * 53) % 17) / 17 * 2.2, near = R * (1.05 + 0.5 * (((i * 29) % 13) / 13));
    const k = sm(cells * 1.4 - (i % 7) * 0.05), rr = far + (near - far) * k, y = h * (2.6 - 1.4 * k), wob = 0.05 * Math.sin(t * 3 + i);
    return <mesh key={i} geometry={G.cell} material={M.cell} position={[y + wob, Math.cos(a) * rr, Math.sin(a) * rr]} scale={0.028 + 0.012 * (i % 3)} />;
  }) : null;
  return <group rotation={[0.2, -0.35, 0.95]}>
    {/* the real bones (model: elbow at +y): turned so the elbow side lies along -x, the break at the origin; the wrist piece
        of the radius moves apart, drops and tilts when broken; the ulna stays whole behind it */}
    {RB ? <group quaternion={fix}><group rotation={[0, 0, Math.PI / 2]} scale={S}>
      <group position={[-cB.x, -cB.y, -cB.z]}>
        <mesh geometry={RB.ulna} material={M.real} />
        <group position={[0, gx / S - 0.12 / S, 0]}><mesh geometry={RB.radA} material={M.real} /><mesh geometry={RB.cap} material={M.spongy} /></group>
      </group>
      <group position={[-dy / S, -(gx - 0.12) / S, 0]} rotation={[0, 0, -tilt]}>
        <group position={[-cB.x, -cB.y, -cB.z]}><mesh geometry={RB.radB} material={M.real} /><mesh geometry={RB.cap} material={M.spongy} position={[0, -0.002 / S, 0]} /></group>
      </group>
    </group></group> : null}
    {/* the blood clot round the break */}
    {clot > 0.01 ? <mesh geometry={G.clot} material={M.clot} position={[0, dy * 0.5, 0]} scale={[0.75 * sm(clot * 1.3), 0.95 * sm(clot * 1.3), 0.95 * sm(clot * 1.3)]} /> : null}
    {clot > 0.01 ? Array.from({ length: 22 }, (_, i) => { const a = i * 2.399, rr = R * (0.55 + 0.75 * (((i * 37) % 11) / 11)), x = (((i * 53) % 13) / 13 - 0.5) * 1.3, s = 0.16 + 0.2 * (((i * 29) % 7) / 7), k = sm(clot * 1.5 - (i % 5) * 0.1);
      return <mesh key={i} geometry={G.clot} material={M.clot} position={[x, Math.cos(a) * rr + dy * 0.5, Math.sin(a) * rr]} scale={s * k * (1 + 0.04 * Math.sin(t * 2 + i))} rotation={[i, i * 2, 0]} />; }) : null}
    {cellsN}
    {/* the callus: soft first, then hard bone, then remodelled */}
    {soft > 0.01 ? <mesh geometry={G.collar} material={remodel > 0.6 ? M.bone : hard > 0.5 ? M.hard : M.soft} rotation={[0, 0, Math.PI / 2]} /> : null}
    {/* the steel plate and its screws */}
    {plate > 0.01 ? <group position={[0, 0, R + 0.06 + 2.5 * (1 - sm(plate * 1.6))]}>
      <mesh material={M.steel} castShadow><boxGeometry args={[4.2, 0.55, 0.1]} /></mesh>
      {[-1.7, -1.05, -0.4, 0.4, 1.05, 1.7].map((x, i) => { const k = sm(plate * 3 - 1.2 - i * 0.12); return <group key={x} position={[x, 0, 0.1 + 0.7 * (1 - k)]} rotation={[Math.PI / 2, 0, 0]}><group rotation={[0, k * 14 + i, 0]}>
        <mesh geometry={G.screw} material={M.steel} scale={[0.11, 0.08, 0.11]} position={[0, 0.04, 0]} /><mesh material={M.steel} position={[0, -0.12, 0]} rotation={[0, 0, 0]}><cylinderGeometry args={[0.035, 0.045, 0.06, 6]} /></mesh><mesh geometry={G.screw} material={M.steel} scale={[0.05, 0.9, 0.05]} position={[0, -0.45, 0]} /></group></group>; })}
    </group> : null}
  </group>;
};

// ---------- the macro scene: the bone in the dark of the arm, soft light, a slow orbit ----------
export const macroScene = (st: (t: number) => Stage, orbit = 0.18): React.FC<SceneProps> => ({ t, L: look }) => {
  const { camera, scene } = useThree();
  const cm = look.cam, a = orbit * t;
  const apply = () => { const pc = camera as THREE.PerspectiveCamera; const dx = cm[0] - cm[3], dz = cm[2] - cm[5]; pc.position.set(cm[3] + dx * Math.cos(a) - dz * Math.sin(a), cm[1], cm[5] + dx * Math.sin(a) + dz * Math.cos(a)); pc.lookAt(cm[3], cm[4], cm[5]); pc.fov = cm[6]; pc.updateProjectionMatrix(); };
  useLayoutEffect(() => { scene.background = new THREE.Color("#140608"); scene.fog = new THREE.Fog("#140608", 9, 22); apply(); });
  useFrame(apply);
  return <>
    <ambientLight intensity={0.35} color="#FFD9D2" />
    <directionalLight position={[3, 5, 6]} intensity={2.4} color="#FFF2E6" castShadow />
    <pointLight position={[-4, -2, 3]} intensity={10} distance={14} color="#FF4A3A" />
    <pointLight position={[3, 3, -4]} intensity={14} distance={14} color="#6FA8FF" />
    {/* a soft warm glow far behind the bone */}
    <mesh position={[0, 0, -9]}><circleGeometry args={[9, 48]} /><meshBasicMaterial color="#3A0C10" transparent opacity={0.55} depthWrite={false} /></mesh>
    <MacroBone st={st(t)} t={t} />
  </>;
};
