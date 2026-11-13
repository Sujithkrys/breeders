// The "why" demos: one series of physical model blocks of real material (river sand in layers, water with depth tint,
// masonry), cut open like a cake, standing on a pale plinth in a calm pale studio. Everything here is shared by the
// demo frames so they read as one set: the block size, the studio, the sand, the water, the spray.
// Axes as the section scenes: the cut face is the plane x = 0 facing the camera (-x); the block runs on to x = d;
// z downstream (left -> right on screen), y up from the river bed. Pure functions of t.
import { useFrame, useThree } from "@react-three/fiber";
import React, { useMemo } from "react";
import * as THREE from "three";
import { KalLight, churnTexture } from "../../../../kaleshwaram/src/env";
import type { KalA } from "../../../../kaleshwaram/src/env";
import { rnd } from "../../../../steel/src/kit";
import { DT, extrudeX } from "../../kit";
import { strataSand } from "../section/mats";
import { EdgeLine, Fill, P2, P3, faceX, poly } from "../section/parts";

// the block every demo uses (world metres): 13 m of river across the frame, 7 m deep into the picture, 10.5 m of sand
export const BLK = { z0: -1.2, z1: 11.8, d: 7, bot: -10.5, slab: 0.55 };
export const BG = "#EDE8E0";

// ---------- the studio: pale seamless backdrop, a soft sun from front-left, a shadow on the floor ----------
export const Studio: React.FC<{ ka: KalA; cam: number[]; floor: number; az?: number; exposure?: number; span?: number }> = ({ ka, cam, floor, az = 3.75, exposure = 0.92, span = 16 }) => {
  const { scene } = useThree();
  const bg = useMemo(() => new THREE.Color(BG), []);
  useFrame(() => { scene.background = bg; });
  const shadow = useMemo(() => new THREE.ShadowMaterial({ opacity: 0.2, color: "#4A3B2C" }), []);
  return (
    <>
      <KalLight a={ka} at={cam} az={az} span={span} minEl={0.72} sun={3.3} exposure={exposure} />
      <BgSet bg={bg} />
      <Fill cam={cam} k={0.5} color="#DDE5F2" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, floor + 0.002, 5]} material={shadow} receiveShadow><planeGeometry args={[300, 300]} /></mesh>
    </>
  );
};
// (rendered after KalLight, which sets the sky as background)
const BgSet: React.FC<{ bg: THREE.Color }> = ({ bg }) => { const { scene } = useThree(); scene.background = bg; return null; };

// a plain pale stone plinth under a block (z0..z1, 0..d, top at y)
export const Plinth: React.FC<{ z0: number; z1: number; d: number; y: number; slab?: number }> = ({ z0, z1, d, y, slab = BLK.slab }) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({ color: "#D6CFC4", roughness: 0.82, metalness: 0, envMapIntensity: 0.6 }), []);
  const g = useMemo(() => { const b = new THREE.BoxGeometry(d + 0.7, slab, z1 - z0 + 0.7); return b; }, [z0, z1, d, slab]);
  return <mesh geometry={g} material={m} position={[d / 2, y - slab / 2, (z0 + z1) / 2]} castShadow receiveShadow />;
};

// ---------- river sand ----------
export function useSandMat(dt: DT, key = "demo-sand") {
  return useMemo(() => strataSand(dt, { wl: -60, key, tint: "#F2E9DB", sat: 0.5 }), [dt, key]);
}
// a slab of sand: `top` is the surface from z0 to z1 (it may dip round a wall or into a hole); bottom at bot
export const SandSlab: React.FC<{ top: P2[]; bot: number; d: number; m: THREE.Material; edge?: boolean }> = ({ top, bot, d, m, edge = true }) => {
  const key = top.map((p) => p.join()).join("|");
  const g = useMemo(() => extrudeX(poly([[top[0][0], bot], ...top, [top[top.length - 1][0], bot]]), 0, d), [key, bot, d]);
  return (
    <>
      <mesh geometry={g} material={m} castShadow receiveShadow />
      {edge ? <EdgeLine pts={top.map(([z, y]) => [-0.006, y + 0.004, z] as P3)} r={0.016} k={1.05} /> : null}
    </>
  );
};
// the bed: gentle current ripples (crests run across the flow, along x)
export const ripple = (z: number) => 0.06 * Math.sin(z * 2.3) + 0.035 * Math.sin(z * 5.1 + 1.3) + 0.02 * Math.sin(z * 9.7 + 0.4);
export const samples = (z0: number, z1: number, f: (z: number) => number, step = 0.08): P2[] => {
  const n = Math.max(1, Math.ceil(Math.abs(z1 - z0) / step));
  return Array.from({ length: n + 1 }, (_, i) => { const z = z0 + ((z1 - z0) * i) / n; return [z, f(z)] as P2; });
};

// ---------- water ----------
const gradTex: Record<string, THREE.Texture> = {};
const GRADS: Record<string, string[]> = {
  river: ["#AEC0C6", "#71878F", "#4F6670", "#33454E"],   // blue-grey river water (olive read as green fields)
  flood: ["#B9A27A", "#8A7650", "#64553A", "#3C3324"],
};
function waterGrad(kind: string) {
  if (!gradTex[kind]) {
    const c = document.createElement("canvas"); c.width = 4; c.height = 256; const g = c.getContext("2d")!, gr = g.createLinearGradient(0, 0, 0, 256), k = GRADS[kind];
    gr.addColorStop(0, k[0]); gr.addColorStop(0.035, k[1]); gr.addColorStop(0.4, k[2]); gr.addColorStop(1, k[3]);
    g.fillStyle = gr; g.fillRect(0, 0, 4, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapT = THREE.ClampToEdgeWrapping; gradTex[kind] = t;
  }
  return gradTex[kind];
}
// the cut face of a body of water: river water (green-brown) or flood (silt brown), deeper = darker (uv = shape
// coordinates, v by height)
export function waterFace(top: number, bottom: number, opacity = 0.8, kind: "river" | "flood" = "river") {
  const t = waterGrad(kind).clone(); t.needsUpdate = true; t.repeat.set(1, 1 / (top - bottom)); t.offset.set(0, -bottom / (top - bottom));
  return new THREE.MeshPhysicalMaterial({ map: t, color: "#FFFFFF", roughness: 0.3, metalness: 0, transparent: true, opacity, envMapIntensity: 0.25, depthWrite: false, side: THREE.DoubleSide });
}
// a box of river water (z0..z1, y0..y1) in the block: the cut face sits a hair BEHIND the sand / masonry cut face, so
// whatever solid is in the way hides it (the water only shows where it really is); a moving surface on top
export const WaterBox: React.FC<{ a: KalA; t: number; z0: number; z1: number; y0: number; y1: number; d: number; end?: boolean; color?: string; speed?: number; opacity?: number; top?: boolean; kind?: "river" | "flood"; edge?: [number, number] }> = ({ a, t, z0, z1, y0, y1, d, end, color, speed = 1, opacity = 0.84, top = true, kind = "river", edge }) => {
  const g = useMemo(() => {
    const front = faceX(poly([[z0, y0], [z1, y0], [z1, y1], [z0, y1]]), 0.025);
    const e = new THREE.ShapeGeometry(poly([[-d, y0], [0, y0], [0, y1], [-d, y1]])); e.rotateY(Math.PI); e.translate(0, 0, z0 + 0.025);
    return { front, e };
  }, [z0, z1, y0, y1, d]);
  const m = useMemo(() => waterFace(y1, y0, opacity, kind), [y1, y0, opacity, kind]);
  const col = color ?? (kind === "flood" ? "#6E5A3E" : "#4E626A");
  return (
    <>
      {top ? <Surface a={a} t={t} y={y1} z0={z0} z1={z1} d={d} color={col} speed={speed} /> : null}
      <mesh geometry={g.front} material={m} renderOrder={1} />
      {end ? <mesh geometry={g.e} material={m} renderOrder={1} /> : null}
      <EdgeLine pts={[[-0.008, y1, edge ? edge[0] : z0], [-0.008, y1, edge ? edge[1] : z1]]} r={0.014} k={1.25} />
    </>
  );
};
// the water's top: murky river water, ripples drifting downstream, soft sky sheen (never a mirror)
export const Surface: React.FC<{ a: KalA; t: number; y: number; z0: number; z1: number; d: number; color?: string; speed?: number; x0?: number }> = ({ a, t, y, z0, z1, d, color = "#3E6255", speed = 1, x0 = 0 }) => {
  const { mat, n1, n2 } = useMemo(() => {
    const mk = (rep: number) => { const n = a.normals.clone(); n.wrapS = n.wrapT = THREE.RepeatWrapping; n.repeat.set(d / rep, (z1 - z0) / rep); n.needsUpdate = true; return n; };
    const n1 = mk(11), n2 = mk(4.5);
    const mat = new THREE.MeshPhysicalMaterial({ color, roughness: 0.34, metalness: 0, normalMap: n1, normalScale: new THREE.Vector2(0.38, 0.38), clearcoat: 0.0, clearcoatRoughness: 0.2, clearcoatNormalMap: n2, clearcoatNormalScale: new THREE.Vector2(0.4, 0.4), envMapIntensity: 0.16, specularIntensity: 0.6 });
    return { mat, n1, n2 };
  }, [a, d, z0, z1, color]);
  n1.offset.set(t * 0.004 * speed, -t * 0.05 * speed); n2.offset.set(-t * 0.006 * speed, -t * 0.09 * speed);
  return <mesh position={[x0 + d / 2, y, (z0 + z1) / 2]} rotation={[-Math.PI / 2, 0, 0]} material={mat} receiveShadow renderOrder={2}><planeGeometry args={[d, z1 - z0]} /></mesh>;
};
// the cut face of an arbitrary water region (a sheet over a crest, a falling jet), behind the solid cut faces
export const WaterFace: React.FC<{ pts: P2[]; top: number; bottom: number; opacity?: number; kind?: "river" | "flood" }> = ({ pts, top, bottom, opacity = 0.72, kind = "river" }) => {
  const key = pts.map((p) => p.join()).join("|");
  const g = useMemo(() => faceX(poly(pts), 0.025), [key]);
  const m = useMemo(() => waterFace(top, bottom, opacity, kind), [top, bottom, opacity, kind]);
  return <mesh geometry={g} material={m} renderOrder={1} />;
};

// soft flow streaks for a sheet of water: pale base, faint lighter and darker combed lines (low contrast, so it reads as
// glassy moving water, not foil)
let softTx: THREE.Texture | null = null;
function softStreak() {
  if (softTx) return softTx;
  const W = 256, H = 1024, c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d")!; g.fillStyle = "#D4D4D4"; g.fillRect(0, 0, W, H);
  const r = rnd(41); g.filter = "blur(1.2px)";
  for (let i = 0; i < 360; i++) {
    const x = r() * W, y = r() * H, len = 120 + r() * 520, w = 0.8 + r() * 3, lite = r() < 0.6;
    g.fillStyle = lite ? `rgba(255,255,255,${0.2 + r() * 0.45})` : `rgba(120,120,120,${0.12 + r() * 0.25})`;
    for (const dy of [-H, 0, H]) for (const dx of [-W, 0, W]) g.fillRect(x + dx, y + dy, w, len);
  }
  softTx = new THREE.CanvasTexture(c); softTx.wrapS = softTx.wrapT = THREE.RepeatWrapping; softTx.colorSpace = THREE.SRGBColorSpace; softTx.anisotropy = 8;
  return softTx;
}

// ---------- a sheet of moving water over a profile (z, y), along x from x0 to x1 ----------
// like section/parts FlowSheet, finer, with: ridges(f) = height of the combed ridges that run DOWN the flow (the 1890s
// photos), jump(f) = height of the standing waves fixed in space (hydraulic jump), foam(f) = white water.
export const Sheet: React.FC<{ prof: P2[]; x0: number; x1: number; t: number; speed?: number; foam?: (f: number) => number; ridges?: (f: number) => number; jump?: (s: number) => number; tint?: string; opacity?: number; ripple?: number; dx?: number; flip?: boolean }> = ({ prof, x0, x1, t, speed = 3, foam = () => 0, ridges = () => 0, jump = () => 0, tint = "#8FB2A6", opacity = 0.7, ripple = 0.015, dx = 0.12, flip }) => {
  const { geo, base, NX, NZ, S, Lt } = useMemo(() => {
    const pts: { z: number; y: number; s: number }[] = []; let s = 0;
    for (let i = 0; i < prof.length - 1; i++) {
      const [z0, y0] = prof[i], [z1, y1] = prof[i + 1], L = Math.hypot(z1 - z0, y1 - y0), n = Math.max(1, Math.ceil(L / 0.12));
      for (let j = 0; j < n; j++) { const k = j / n; pts.push({ z: z0 + (z1 - z0) * k, y: y0 + (y1 - y0) * k, s: s + L * k }); }
      s += L;
    }
    pts.push({ z: prof[prof.length - 1][0], y: prof[prof.length - 1][1], s });
    const NX = Math.max(2, Math.ceil((x1 - x0) / dx)), NZ = pts.length - 1;
    const pos = new Float32Array((NX + 1) * (NZ + 1) * 3), uv: number[] = [], col: number[] = [], idx: number[] = [], S: number[] = [];
    for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
      const x = x0 + ((x1 - x0) * i) / NX, p = pts[j], f = p.s / s;
      pos.set([x, p.y, p.z], (j * (NX + 1) + i) * 3); uv.push(x / 4, p.s / 4);
      col.push(1, 1, 1, Math.max(0, Math.min(1, foam(f))));
    }
    for (let j = 0; j <= NZ; j++) S.push(pts[j].s);
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1; if (flip) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 4)); g.setIndex(idx);
    return { geo: g, base: pos.slice(), NX, NZ, S, Lt: s };
  }, [prof.map((p) => p.join()).join("|"), x0, x1, dx, flip]);
  const P = geo.attributes.position as THREE.BufferAttribute;
  for (let j = 0; j <= NZ; j++) {
    const s = S[j], f = s / Lt, rk = ridges(f), jk = jump(s);
    for (let i = 0; i <= NX; i++) {
      const k = (j * (NX + 1) + i) * 3, x = base[k], z = base[k + 2];
      const rip = ripple * (Math.sin(z * 3.1 - t * speed * 2.2 + x * 0.7) + 0.6 * Math.sin(z * 7.3 - t * speed * 4.1 - x * 1.9));
      const xr = x + 0.25 * Math.sin(s * 0.6 + x * 0.3);
      const rid = rk * (0.65 * Math.sin(xr * 4.2) + 0.25 * Math.sin(xr * 9.5 + 1.1) + 0.1 * Math.sin(xr * 17.0 + s * 0.5 - t * 0.6));
      const jw = jk * (1 + 0.25 * Math.sin(x * 2.3 + t * 2.1) + 0.15 * Math.sin(x * 5.7 - t * 3.3));
      P.setY(j * (NX + 1) + i, base[k + 1] + rip + rid + jw);
    }
  }
  P.needsUpdate = true; geo.computeVertexNormals();
  const { core, white } = useMemo(() => {
    const a = softStreak().clone(); a.needsUpdate = true; a.repeat.set(1.6, 1);
    const b = churnTexture(); b.repeat.set(1.3, 0.9);
    return {
      core: new THREE.MeshPhysicalMaterial({ color: tint, map: a, roughness: 0.3, metalness: 0, specularIntensity: 0.35, transparent: true, opacity, envMapIntensity: 0.18, clearcoat: 0.0, clearcoatRoughness: 0.14, depthWrite: false, side: THREE.DoubleSide }),
      white: new THREE.MeshStandardMaterial({ color: "#F4F6F2", alphaMap: b, vertexColors: true, roughness: 0.7, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide }),
    };
  }, [tint, opacity]);
  core.map!.offset.y = -(t * speed) / 4;
  white.alphaMap!.offset.set(0.13, -(t * speed * 1.1) / 4);
  return <>
    <mesh geometry={geo} material={core} renderOrder={3} receiveShadow />
    <mesh geometry={geo} material={white} renderOrder={4} position={[0, 0.01, 0]} />
  </>;
};

// ---------- white water: a churning roller lying across the flow (along x), x0..x1 ----------
export const Roller: React.FC<{ z: number; y: number; r: number; x0: number; x1: number; t: number; seed?: number; ry?: number; opacity?: number }> = ({ z, y, r, x0, x1, t, seed = 1, ry = 0.7, opacity = 0.95 }) => {
  const mats = useMemo(() => [0, 1, 2].map((i) => {
    const a = churnTexture(); a.repeat.set(1.5 + i * 0.4, 1.2); a.offset.set(seed * 0.21 + i * 0.37, 0);
    return new THREE.MeshStandardMaterial({ color: "#F5F7F3", emissive: "#4A4C4A", alphaMap: a, roughness: 0.8, transparent: true, opacity: opacity * (1 - i * 0.18), depthWrite: false, side: THREE.DoubleSide });
  }), [seed, opacity]);
  mats.forEach((m, i) => { m.alphaMap!.offset.y = -t * (0.35 + i * 0.12) + seed * 0.1; });
  const L = x1 - x0;
  return <group position={[(x0 + x1) / 2, y, z]}>
    {mats.map((m, i) => (
      <mesh key={i} material={m} rotation={[t * (0.9 + i * 0.3) + i, 0, Math.PI / 2]} scale={[r * (1 - i * 0.12), 1, r * ry * (1 - i * 0.1)]} position={[0, i * 0.05 * r, (i - 1) * 0.25 * r]} renderOrder={5}>
        <cylinderGeometry args={[1, 1, L, 28, 1, false]} />
      </mesh>
    ))}
  </group>;
};

// lacy foam drifting on a water surface (plane at y over x0..x1, z0..z1), fading to its edges along z
let laceC: HTMLCanvasElement | null = null;
function lace() {
  if (laceC) return laceC;
  const W = 512, c = document.createElement("canvas"); c.width = c.height = W;
  const g = c.getContext("2d")!; g.fillStyle = "#000"; g.fillRect(0, 0, W, W);
  const r = rnd(17); g.lineCap = "round";
  for (let i = 0; i < 380; i++) {
    const x = r() * W, y = r() * W, rx = 6 + r() * 30, ry = 10 + r() * 46, a0 = r() * 6.3, span = 1.5 + r() * 3;
    g.strokeStyle = `rgba(255,255,255,${0.35 + r() * 0.6})`; g.lineWidth = 0.8 + r() * 2.2;
    for (const dx of [-W, 0, W]) for (const dy of [-W, 0, W]) { g.beginPath(); g.ellipse(x + dx, y + dy, rx, ry, r() * 0.6 - 0.3, a0, a0 + span); g.stroke(); }
  }
  for (let i = 0; i < 1500; i++) { const x = r() * W, y = r() * W, rr = 0.6 + r() * 1.8; g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.6})`; for (const dx of [-W, 0, W]) for (const dy of [-W, 0, W]) { g.beginPath(); g.arc(x + dx, y + dy, rr, 0, 6.3); g.fill(); } }
  laceC = c; return c;
}
export const Lace: React.FC<{ y: number; x0: number; x1: number; z0: number; z1: number; t: number; speed?: number; opacity?: number; tile?: number; seed?: number; fadeIn?: number; fadeOut?: number }> = ({ y, x0, x1, z0, z1, t, speed = 1.5, opacity = 0.85, tile = 3, seed = 1, fadeIn = 0.1, fadeOut = 0.6 }) => {
  const { geo, mat } = useMemo(() => {
    const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, 1, 24); g.rotateX(-Math.PI / 2);
    const P = g.attributes.position as THREE.BufferAttribute, col: number[] = [];
    for (let i = 0; i < P.count; i++) { const f = (P.getZ(i) + (z1 - z0) / 2) / (z1 - z0); const a = Math.min(1, f / Math.max(0.001, fadeIn)) * Math.min(1, (1 - f) / Math.max(0.001, fadeOut)); col.push(1, 1, 1, a); }
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 4));
    const tx = new THREE.CanvasTexture(lace()); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.anisotropy = 8; tx.repeat.set((x1 - x0) / tile, (z1 - z0) / tile);
    const m = new THREE.MeshStandardMaterial({ color: "#F3F2EE", emissive: "#3C3A38", alphaMap: tx, vertexColors: true, roughness: 0.8, transparent: true, opacity, depthWrite: false });
    return { geo: g, mat: m };
  }, [x0, x1, z0, z1, tile, opacity, fadeIn, fadeOut]);
  mat.alphaMap!.offset.set(seed * 0.31, t * speed / tile);
  return <mesh geometry={geo} material={mat} position={[(x0 + x1) / 2, y, (z0 + z1) / 2]} renderOrder={4} />;
};

// ---------- a boil of white water: foam lumps heaving where a jet lands (along x from x0 to x1) ----------
let blobGeo: THREE.BufferGeometry | null = null;
export const Boil: React.FC<{ z: number; y: number; x0: number; x1: number; t: number; n?: number; spread?: number; seed?: number }> = ({ z, y, x0, x1, t, n = 520, spread = 1.3, seed = 2 }) => {
  const { im, prm } = useMemo(() => {
    blobGeo ??= new THREE.IcosahedronGeometry(1, 1);
    const R = rnd(seed * 7 + 3), m = new THREE.MeshStandardMaterial({ color: "#F4F6F3", roughness: 0.55, metalness: 0, emissive: "#2E3231", envMapIntensity: 0.5 });
    const im = new THREE.InstancedMesh(blobGeo, m, n); im.castShadow = false; im.receiveShadow = true; im.frustumCulled = false;
    return { im, prm: Array.from({ length: n }, () => ({ x: x0 + R() * (x1 - x0), dz: (R() - 0.5) * spread * (0.4 + R()), s: 0.035 + Math.pow(R(), 2.5) * 0.13, ph: R() * 6.28, w: 2 + R() * 3 })) };
  }, [n, x0, x1, spread, seed]);
  const o = new THREE.Object3D();
  prm.forEach((q, i) => {
    const k = Math.exp(-((q.dz / (spread * 0.6)) ** 2)), h = (0.5 + 0.5 * Math.sin(t * q.w + q.ph));
    o.position.set(q.x, y + k * 0.22 * h - 0.05, z + q.dz + 0.15 * Math.sin(t * 1.3 + q.ph)); o.scale.set(q.s * 1.3, q.s * (0.5 + 0.5 * h), q.s); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
  });
  im.instanceMatrix.needsUpdate = true;
  return <primitive object={im} />;
};

// ---------- flying bits: water drops, sand grains. Each one is thrown from p (x spread over x0..x1) on a ballistic arc ----------
let dropGeo: THREE.BufferGeometry | null = null;
export const Spray: React.FC<{ p: P3; x: [number, number]; n: number; t: number; vz: [number, number]; vy: [number, number]; life: number; size: [number, number]; m: THREE.Material; seed?: number; floor?: number; g?: number; stretch?: number; dz?: number; cols?: string[] }> = ({ p, x, n, t, vz, vy, life, size, m, seed = 1, floor = -99, g = 9.8, stretch = 1, dz = 0.2, cols }) => {
  const { im, prm } = useMemo(() => {
    dropGeo ??= new THREE.IcosahedronGeometry(1, 1);
    const R = rnd(seed * 13 + 5), im = new THREE.InstancedMesh(dropGeo, m, n);
    const prm = Array.from({ length: n }, () => ({ x: x[0] + R() * (x[1] - x[0]), z: (R() - 0.5) * dz, vz: vz[0] + R() * (vz[1] - vz[0]), vy: vy[0] + R() * (vy[1] - vy[0]), ph: R(), s: size[0] + Math.pow(R(), 2) * (size[1] - size[0]), c: R() }));
    if (cols) prm.forEach((q, i) => im.setColorAt(i, new THREE.Color(cols[Math.floor(q.c * cols.length) % cols.length]).multiplyScalar(0.8 + 0.4 * ((q.c * 7.3) % 1))));
    im.castShadow = true; im.frustumCulled = false; im.renderOrder = 5;
    return { im, prm };
  }, [n, seed, m, x[0], x[1], vz[0], vz[1], vy[0], vy[1], size[0], size[1], dz, cols?.join()]);
  const o = new THREE.Object3D();
  prm.forEach((q, i) => {
    const tau = (((t / life + q.ph) % 1) + 1) % 1 * life;
    const y = p[1] + q.vy * tau - 0.5 * g * tau * tau, z = p[2] + q.z + q.vz * tau, vyy = q.vy - g * tau;
    const alive = y > floor;
    o.position.set(q.x, y, z);
    o.rotation.set(Math.atan2(-vyy, q.vz) + Math.PI / 2, 0, 0);
    const s = alive ? q.s * (1 - 0.45 * (tau / life)) : 0;
    o.scale.set(s, s * stretch, s); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
  });
  im.instanceMatrix.needsUpdate = true;
  return <primitive object={im} />;
};

// ---------- seepage: chevrons running along paths (z, y) on the cut face x = xf ----------
// (section/parts Seep, with: fade = the last part of each path where they slow and fade out (stopped), rings off by
// default, an optional faint track)
let chev: THREE.BufferGeometry | null = null;
function chevGeo() {
  if (!chev) {
    const s = new THREE.Shape(); s.moveTo(-0.75, 0.035); s.lineTo(0.0, 0.05); s.lineTo(0.0, 0.17); s.lineTo(0.3, 0); s.lineTo(0.0, -0.17); s.lineTo(0.0, -0.05); s.lineTo(-0.75, -0.035); s.closePath();
    chev = new THREE.ShapeGeometry(s); chev.rotateY(-Math.PI / 2);
  }
  return chev;
}
export type SPath = { pts: P2[]; n?: number; speed?: number; phase?: number };
export const SeepD: React.FC<{ paths: SPath[]; t: number; xf?: number; color: [number, number, number]; size?: number; fade?: number; track?: number; blend?: "add" | "normal" }> = ({ paths, t, xf = -0.05, color, size = 1, fade = 0.12, track = 0.22, blend = "add" }) => {
  const { mesh, curves } = useMemo(() => {
    const curves = paths.map((p) => { const c = new THREE.CatmullRomCurve3(p.pts.map(([z, y]) => new THREE.Vector3(xf, y, z)), false, "centripetal"); return { c, L: c.getLength(), n: p.n ?? 9, speed: p.speed ?? 0.9, phase: p.phase ?? 0 }; });
    const total = curves.reduce((a, c) => a + c.n, 0);
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(...color), transparent: true, blending: blend === "add" ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
    const im = new THREE.InstancedMesh(chevGeo(), mat, total); im.frustumCulled = false; im.renderOrder = 6;
    for (let i = 0; i < total; i++) im.setColorAt(i, new THREE.Color(1, 1, 1));
    return { mesh: im, curves };
  }, [paths, xf, color[0], color[1], color[2], blend]);
  const o = new THREE.Object3D(), c = new THREE.Color();
  let k = 0;
  for (const cv of curves) for (let i = 0; i < cv.n; i++, k++) {
    const u = (((t * cv.speed) / cv.L + i / cv.n + cv.phase) % 1 + 1) % 1;
    const f = 1 - Math.pow(1 - u, 1.5);
    const p = cv.c.getPointAt(Math.min(0.999, f)), tg = cv.c.getTangentAt(Math.min(0.999, f));
    o.position.copy(p); o.rotation.set(Math.atan2(-tg.y, tg.z), 0, 0); o.scale.setScalar(size * (0.7 + 0.4 * (1 - u))); o.updateMatrix();
    mesh.setMatrixAt(k, o.matrix);
    const a = Math.min(1, u / 0.1) * (u > 1 - fade ? Math.max(0, 1 - (u - (1 - fade)) / fade) : 1);
    mesh.setColorAt(k, blend === "add" ? c.setRGB(a, a, a) : c.setRGB(1, 1, 1));
    if (blend !== "add") o.scale.multiplyScalar(a);
  }
  mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  return <>
    <primitive object={mesh} />
    {track > 0 ? curves.map((cv, i) => <Track key={i} curve={cv.c} color={color} k={track} />) : null}
  </>;
};
const Track: React.FC<{ curve: THREE.Curve<THREE.Vector3>; color: [number, number, number]; k: number }> = ({ curve, color, k }) => {
  const geo = useMemo(() => new THREE.TubeGeometry(curve, 48, 0.02, 4, false), [curve]);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color(color[0] * k, color[1] * k, color[2] * k), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), [color[0], color[1], color[2], k]);
  return <mesh geometry={geo} material={mat} renderOrder={5} />;
};

// ---------- geometry helpers in the (z, y) plane ----------
export const rotAbout = (pv: P2, a: number, p: P2): P2 => { const dz = p[0] - pv[0], dy = p[1] - pv[1], c = Math.cos(a), s = Math.sin(a); return [pv[0] + dz * c + dy * s, pv[1] - dz * s + dy * c]; };
// the sand's top around a wall standing in it: bed from z0 up to the wall's upstream face, down that face, along the wall's
// base and up its downstream face for as long as the wall is in the sand (where the bed drops away from the wall, as
// into a scour hole, the sand follows the bed instead), then the bed on to z1.
// wall = its outline corners [heel (upstream bottom), toe (downstream bottom), downstream top, upstream top]
export function sandAround(bed: (z: number) => number, wall: P2[], z0: number, z1: number): P2[] {
  const [heel, toe, dsTop, usTop] = wall, out: P2[] = [];
  const seg = (a: P2, b: P2, n = 60): P2[] => Array.from({ length: n + 1 }, (_, i) => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n] as P2);
  const usFace = seg(usTop, heel);
  let i0 = usFace.findIndex(([z, y]) => bed(z) >= y);
  if (i0 < 0) i0 = usFace.length - 1;
  const zi = usFace[i0][0];
  out.push(...samples(z0, zi - 0.02, bed));
  out.push(...usFace.slice(i0));
  const rest = [...seg(heel, toe).slice(1), ...seg(toe, dsTop).slice(1)];
  for (const q of rest) {
    if (bed(q[0]) < q[1] - 0.002) { out.push(...samples(q[0] + 0.01, z1, bed)); return out; }
    out.push(q);
  }
  out.push(...samples(dsTop[0] + 0.01, z1, bed));
  return out;
}
