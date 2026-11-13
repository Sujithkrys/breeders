// Building blocks for the cutaway frames: half-cut rings (wells), instanced dressed blocks and rough rocks, a thin
// sheet of water running over a profile, seepage arrows on a cut face, a dimension line, baskets, poles and ropes.
// Everything is a pure function of the clock t.
import { useFrame, useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { rnd } from "../../../../steel/src/kit";
import { churnTexture } from "../../../../kaleshwaram/src/env";
import { streakTexture } from "../../../../kaleshwaram/src/water";

export type P3 = [number, number, number];
export type P2 = [number, number];

// ---------- shapes in the (z, y) section plane ----------
export const poly = (pts: P2[]) => { const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) s.lineTo(p[0], p[1]); s.closePath(); return s; };
// a flat face in the plane x = x0 facing -x (shape x -> world z, shape y -> world y)
export function faceX(shape: THREE.Shape, x0 = 0) { const g = new THREE.ShapeGeometry(shape, 8); g.rotateY(-Math.PI / 2); g.translate(x0, 0, 0); return g; }
// a flat face in the plane z = z0 facing +z (shape x -> world x)
export function faceZ(shape: THREE.Shape, z0 = 0) { const g = new THREE.ShapeGeometry(shape, 8); g.translate(0, 0, z0); return g; }

// a ring sector (a well cut in half) standing on y = 0, `h` tall. Angles in the ground plane, measured so that
// a in [0, pi] keeps z <= 0 and a in [-pi/2, pi/2] keeps x >= 0. rI = 0 gives a solid sector (the fill).
export function ringGeo(rO: number, rI: number, h: number, a0: number, a1: number, seg = 64) {
  const s = new THREE.Shape();
  s.moveTo(rO * Math.cos(a0), rO * Math.sin(a0)); s.absarc(0, 0, rO, a0, a1, false);
  if (rI > 0) { s.lineTo(rI * Math.cos(a1), rI * Math.sin(a1)); s.absarc(0, 0, rI, a1, a0, true); } else s.lineTo(0, 0);
  s.closePath();
  let g: THREE.BufferGeometry = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: seg });
  g.rotateX(-Math.PI / 2);
  g = toCreasedNormals(g, 0.6);
  return g;
}

// ---------- clip everything inside to one side of a plane (water and loose rock that would hang into the cut) ----------
export const Clip: React.FC<{ plane: THREE.Plane; children: React.ReactNode }> = ({ plane, children }) => {
  const ref = useRef<THREE.Group>(null), { gl } = useThree();
  gl.localClippingEnabled = true;
  const apply = () => ref.current?.traverse((o) => {
    const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
    for (const x of Array.isArray(m) ? m : m ? [m] : []) if (!x.clippingPlanes || x.clippingPlanes[0] !== plane) { x.clippingPlanes = [plane]; x.needsUpdate = true; }
  });
  useLayoutEffect(apply);
  useFrame(apply);
  return <group ref={ref}>{children}</group>;
};

// ---------- dressed blocks laid in courses ----------
// a course: the point (z, y) on the finished surface at the middle of the course, phi = the surface's slope (rotation
// about x; 0 = level, + = falling downstream, -pi/2 = the upstream vertical face), w = course width across the
// surface, th = block depth into the work. Blocks run along x from x0 to x1 in random lengths with thin joints.
export type Course = { z: number; y: number; phi: number; w: number; th: number };
export function layBlocks(courses: Course[], x0: number, x1: number, seed = 1, len: [number, number] = [0.7, 1.15], gap = 0.02) {
  const R = rnd(seed), out: THREE.Matrix4[] = [], col: THREE.Color[] = [], o = new THREE.Object3D(), inner = new THREE.Object3D();
  courses.forEach((c, ci) => {
    let x = x0 - R() * (ci % 2 ? 0.5 : 0.1) * 0;
    let first = true;
    while (x < x1) {
      let L = len[0] + R() * (len[1] - len[0]);
      if (first) { L *= 0.35 + R() * 0.65; first = false; }   // stagger the joints course to course
      const xe = Math.min(x1, x + L), Lr = xe - x - gap;
      if (Lr > 0.12) {
        o.position.set((x + xe - gap) / 2, c.y, c.z); o.rotation.set(c.phi + (R() - 0.5) * 0.008, (R() - 0.5) * 0.006, (R() - 0.5) * 0.006); o.updateMatrix();
        inner.position.set(0, -c.th / 2 - R() * 0.012, 0); inner.scale.set(Lr, c.th, c.w - gap); inner.updateMatrix();
        out.push(o.matrix.clone().multiply(inner.matrix));
        const k = 0.72 + R() * 0.4, h = R();
        col.push(new THREE.Color(k * (h > 0.7 ? 1.04 : 1), k * (h < 0.3 ? 0.97 : 1), k * (h < 0.3 ? 0.93 : h > 0.7 ? 1.02 : 0.98)));
      }
      x = xe;
    }
  });
  return { mats: out, cols: col };
}
let rbox: THREE.BufferGeometry | null = null;
export const BEVEL = 0.06;
export const Blocks: React.FC<{ courses: Course[]; x0: number; x1: number; m: THREE.Material; seed?: number; len?: [number, number]; gap?: number }> = ({ courses, x0, x1, m, seed = 1, len, gap }) => {
  const mesh = useMemo(() => {
    rbox ??= new RoundedBoxGeometry(1, 1, 1, 3, BEVEL);
    const { mats, cols } = layBlocks(courses, x0, x1, seed, len, gap);
    const im = new THREE.InstancedMesh(rbox, m, mats.length);
    mats.forEach((q, i) => { im.setMatrixAt(i, q); im.setColorAt(i, cols[i]); });
    im.castShadow = im.receiveShadow = true; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
    return im;
  }, [courses, x0, x1, m, seed, len, gap]);
  return <primitive object={mesh} />;
};

// ---------- rough stones (talus, rubble heaps): chunky faceted rocks ----------
const rockGeos: THREE.BufferGeometry[] = [];
function rockGeo(k: number) {
  if (!rockGeos[k]) {
    const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position as THREE.BufferAttribute, R = rnd(31 + k * 7);
    const bumps = Array.from({ length: 7 }, () => new THREE.Vector3(R() - 0.5, R() - 0.5, R() - 0.5).normalize());
    const amp = bumps.map(() => (R() - 0.5) * 0.5), v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).normalize();
      let r = 1; bumps.forEach((b, j) => { r += amp[j] * Math.max(0, v.dot(b)) ** 2; });
      // flattened like split stone
      p.setXYZ(i, v.x * r, v.y * r * 0.62, v.z * r * (0.8 + k * 0.08));
    }
    g.computeVertexNormals(); rockGeos[k] = g;
  }
  return rockGeos[k];
}
// n rocks scattered over x in [x0,x1], z in [z0,z1]; top(x, z) gives the surface they sit in; size range s
export const Rocks: React.FC<{ n: number; x0: number; x1: number; z0: number; z1: number; top: (x: number, z: number) => number; s: [number, number]; m: THREE.Material; seed?: number; keep?: (x: number, z: number, r: number) => boolean }> = ({ n, x0, x1, z0, z1, top, s, m, seed = 3, keep }) => {
  const meshes = useMemo(() => {
    const R = rnd(seed), o = new THREE.Object3D(), per = [0, 1, 2].map(() => [] as THREE.Matrix4[]), cols = [0, 1, 2].map(() => [] as THREE.Color[]);
    for (let i = 0; i < n; i++) {
      const x = x0 + R() * (x1 - x0), z = z0 + R() * (z1 - z0), r = s[0] + Math.pow(R(), 1.8) * (s[1] - s[0]);
      if (keep && !keep(x, z, r)) continue;
      o.position.set(x, top(x, z) - r * 0.25 * R(), z); o.rotation.set((R() - 0.5) * 0.7, R() * 6.28, (R() - 0.5) * 0.7); o.scale.set(r * (0.8 + R() * 0.5), r, r * (0.8 + R() * 0.4)); o.updateMatrix();
      const k = Math.floor(R() * 3), c = 0.72 + R() * 0.4, w = R();
      per[k].push(o.matrix.clone()); cols[k].push(new THREE.Color(c * (w > 0.6 ? 1.05 : 1), c, c * (w < 0.3 ? 0.9 : 0.97)));
    }
    return per.map((list, k) => { const im = new THREE.InstancedMesh(rockGeo(k), m, Math.max(1, list.length)); im.count = list.length; list.forEach((q, i) => { im.setMatrixAt(i, q); im.setColorAt(i, cols[k][i]); }); im.castShadow = im.receiveShadow = true; return im; });
  }, [n, x0, x1, z0, z1, top, s, m, seed, keep]);
  return <>{meshes.map((im, i) => <primitive key={i} object={im} />)}</>;
};

// ---------- a thin sheet of water running over a profile (z, y) along x ----------
// prof: the water surface from upstream to downstream; foam(f) = white-water amount (0..1) at fraction f along it
// rows: standing-wave rows down a slope between z0 and z1 (ridges parallel to the crest, gently wavering along x, white
// on their crests, as in the 1890s photos), spacing lambda, height amp
export type Rows = { z0: number; z1: number; lambda: number; amp: number };
export const FlowSheet: React.FC<{ prof: P2[]; x0: number; x1: number; t: number; speed?: number; foam?: (f: number) => number; tint?: string; opacity?: number; ripple?: number; streak?: boolean; rows?: Rows }> = ({ prof, x0, x1, t, speed = 3, foam = (f) => f * 0.5, tint = "#7C9C92", opacity = 0.62, ripple = 0.02, streak = true, rows }) => {
  const { geo, base, NX, NZ, S, F0 } = useMemo(() => {
    // resample the profile every ~0.2 m
    const pts: { z: number; y: number; s: number }[] = []; let s = 0;
    for (let i = 0; i < prof.length - 1; i++) {
      const [z0, y0] = prof[i], [z1, y1] = prof[i + 1], L = Math.hypot(z1 - z0, y1 - y0), n = Math.max(1, Math.ceil(L / (rows ? 0.07 : 0.2)));
      for (let j = 0; j < n; j++) { const k = j / n; pts.push({ z: z0 + (z1 - z0) * k, y: y0 + (y1 - y0) * k, s: s + L * k }); }
      s += L;
    }
    pts.push({ z: prof[prof.length - 1][0], y: prof[prof.length - 1][1], s });
    const NX = Math.max(2, Math.ceil((x1 - x0) / (rows ? 0.3 : 1.5))), NZ = pts.length - 1;
    const S = pts.map((q) => q.s), F0: number[] = [];
    const pos = new Float32Array((NX + 1) * (NZ + 1) * 3), uv: number[] = [], col: number[] = [], idx: number[] = [];
    for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
      const x = x0 + ((x1 - x0) * i) / NX, p = pts[j], f = p.s / s;
      pos.set([x, p.y, p.z], (j * (NX + 1) + i) * 3); uv.push(x / 5, p.s / 5);
      col.push(1, 1, 1, Math.max(0, Math.min(1, foam(f)))); F0.push(Math.max(0, Math.min(1, foam(f))));
    }
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 4)); g.setIndex(idx);
    return { geo: g, base: pos.slice(), NX, NZ, S, F0 };
  }, [prof.map((p) => p.join()).join("|"), x0, x1, !!rows]);
  const P = geo.attributes.position as THREE.BufferAttribute;
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
    const k = (j * (NX + 1) + i) * 3, x = base[k], z = base[k + 2];
    let y = base[k + 1] + ripple * (Math.sin(z * 3.1 - t * speed * 2.2 + x * 0.7) + 0.6 * Math.sin(z * 7.3 - t * speed * 4.1 - x * 1.9));
    if (rows) {
      const ssm = (a: number, b: number, v: number) => { const q = Math.min(1, Math.max(0, (v - a) / (b - a))); return q * q * (3 - 2 * q); };
      const zS = ssm(rows.z0, rows.z0 + 0.8, z) * (1 - ssm(rows.z1 - 0.6, rows.z1, z));
      const wob = 1.6 * Math.sin(x * 0.21 + 1.3) + 0.8 * Math.sin(x * 0.67 + 0.4) + 0.35 * Math.sin(x * 1.9), pulse = 0.25 * Math.sin(t * 1.7 + x * 0.1);
      const ph = (2 * Math.PI * S[j]) / rows.lambda + wob - pulse, sn = Math.sin(ph);
      y += zS * rows.amp * (sn > 0 ? Math.pow(sn, 1.6) : sn * 0.55) + 0.01 * Math.sin(x * 3.7 + S[j] * 5.3 - t * 8);
      const crest = Math.pow(Math.max(0, Math.sin(ph + 0.45)), 2);
      (geo.attributes.color as THREE.BufferAttribute).setW(j * (NX + 1) + i, Math.min(1, F0[j * (NX + 1) + i] * (1 - zS) + zS * (0.06 + 1.1 * crest)));
    }
    P.setY(j * (NX + 1) + i, y);
  }
  P.needsUpdate = true; geo.computeVertexNormals(); if (rows) geo.attributes.color.needsUpdate = true;
  const { core, white } = useMemo(() => {
    const a = streakTexture().clone(); a.needsUpdate = true; a.repeat.set(1.4, 1);
    const b = churnTexture(); b.repeat.set(1.2, 0.8);
    return {
      core: new THREE.MeshPhysicalMaterial({ color: tint, map: streak ? a : null, roughness: 0.06, metalness: 0, transparent: true, opacity, envMapIntensity: 1.1, clearcoat: 0.6, clearcoatRoughness: 0.08, depthWrite: false, side: THREE.DoubleSide }),
      white: new THREE.MeshStandardMaterial({ color: "#F3F5F1", alphaMap: b, vertexColors: true, roughness: 0.75, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide }),
    };
  }, [tint, opacity, streak]);
  if (core.map) core.map.offset.y = -(t * speed) / 5;
  white.alphaMap!.offset.set(0.13, -(t * speed * 1.15) / 5);
  return <>
    <mesh geometry={geo} material={core} renderOrder={2} receiveShadow />
    <mesh geometry={geo} material={white} renderOrder={3} position={[0, 0.012, 0]} />
  </>;
};

// ---------- seepage arrows on a cut face x = xf: chevrons running along paths (z, y) and piling up at their ends ----------
let chev: THREE.BufferGeometry | null = null;
function chevGeo() {
  if (!chev) {
    const s = new THREE.Shape(); s.moveTo(-0.75, 0.035); s.lineTo(0.0, 0.05); s.lineTo(0.0, 0.17); s.lineTo(0.3, 0); s.lineTo(0.0, -0.17); s.lineTo(0.0, -0.05); s.lineTo(-0.75, -0.035); s.closePath();
    chev = new THREE.ShapeGeometry(s); chev.rotateY(-Math.PI / 2);   // shape +x -> world +z, in the plane x = 0 facing -x
  }
  return chev;
}
export type Path = { pts: P2[]; n?: number; speed?: number; phase?: number };
export const Seep: React.FC<{ paths: Path[]; t: number; xf?: number; color?: [number, number, number]; size?: number }> = ({ paths, t, xf = -0.05, color = [0.55, 1.7, 2.4], size = 1 }) => {
  const { mesh, curves, total } = useMemo(() => {
    const curves = paths.map((p) => { const c = new THREE.CatmullRomCurve3(p.pts.map(([z, y]) => new THREE.Vector3(xf, y, z)), false, "centripetal"); return { c, L: c.getLength(), n: p.n ?? 9, speed: p.speed ?? 0.9, phase: p.phase ?? 0 }; });
    const total = curves.reduce((a, c) => a + c.n, 0);
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(...color), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
    const im = new THREE.InstancedMesh(chevGeo(), mat, total); im.frustumCulled = false; im.renderOrder = 6;
    for (let i = 0; i < total; i++) im.setColorAt(i, new THREE.Color(1, 1, 1));
    return { mesh: im, curves, total };
  }, [paths, xf, color[0], color[1], color[2]]);
  const o = new THREE.Object3D(), c = new THREE.Color();
  let k = 0;
  for (const cv of curves) for (let i = 0; i < cv.n; i++, k++) {
    const u = (((t * cv.speed) / cv.L + i / cv.n + cv.phase) % 1 + 1) % 1;
    const f = 1 - Math.pow(1 - u, 1.7);                // slows as it reaches the wall
    const p = cv.c.getPointAt(Math.min(0.999, f)), tg = cv.c.getTangentAt(Math.min(0.999, f));
    o.position.copy(p); o.rotation.set(Math.atan2(-tg.y, tg.z), 0, 0); o.scale.setScalar(size * (0.75 + 0.35 * (1 - u))); o.updateMatrix();
    mesh.setMatrixAt(k, o.matrix);
    const a = Math.min(1, u / 0.12) * (u > 0.93 ? Math.max(0, 1 - (u - 0.93) / 0.07) : 1) * (0.55 + 0.45 * f);
    mesh.setColorAt(k, c.setRGB(a, a, a));
  }
  void total;
  mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  return <>
    <primitive object={mesh} />
    {/* the faint track of each path, and a pulsing stop mark where it meets the wall */}
    {curves.map((cv, i) => <SeepTrack key={i} curve={cv.c} color={color} />)}
    {curves.map((cv, i) => { const e = cv.c.getPointAt(1), k = ((t * 1.3 + i * 0.37) % 1); return (
      <mesh key={`s${i}`} position={[e.x - 0.01, e.y, e.z]} rotation={[0, Math.PI / 2, 0]} scale={size * (0.15 + 0.35 * k)} renderOrder={6}>
        <torusGeometry args={[1, 0.12, 6, 28]} /><meshBasicMaterial color={new THREE.Color(color[0] * (1 - k), color[1] * (1 - k), color[2] * (1 - k))} transparent blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>); })}
  </>;
};
const SeepTrack: React.FC<{ curve: THREE.Curve<THREE.Vector3>; color: [number, number, number] }> = ({ curve, color }) => {
  const geo = useMemo(() => new THREE.TubeGeometry(curve, 48, 0.025, 4, false), [curve]);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color(color[0] * 0.25, color[1] * 0.25, color[2] * 0.25), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), [color[0], color[1], color[2]]);
  return <mesh geometry={geo} material={mat} renderOrder={5} />;
};

// a glowing line along a polyline (outline of the locked sand, the "stop" marks at the walls)
export const GlowLine: React.FC<{ pts: P3[]; r?: number; color?: [number, number, number]; closed?: boolean }> = ({ pts, r = 0.035, color = [2.2, 1.1, 0.35], closed }) => {
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), closed, "catmullrom", 0), Math.max(8, pts.length * 12), r, 6, closed), [pts.map((p) => p.join()).join("|"), r, closed]);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color(...color), toneMapped: false }), [color[0], color[1], color[2]]);
  return <mesh geometry={geo} material={mat} renderOrder={7} />;
};

// ---------- a white dimension line in the plane x = xd from (z0, y) to (z1, y), with ticks down to the surface ----------
export const DimLine: React.FC<{ xd: number; y: number; z0: number; z1: number; down: number; w?: number }> = ({ xd, y, z0, z1, down, w = 0.035 }) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.6, 1.55), toneMapped: false }), []);
  const head = useMemo(() => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(-0.32, 0.12); s.lineTo(-0.32, -0.12); s.closePath(); const g = new THREE.ShapeGeometry(s); g.rotateY(-Math.PI / 2); return g; }, []);
  const L = z1 - z0;
  return (
    <group>
      <mesh material={mat} position={[xd, y, (z0 + z1) / 2]}><boxGeometry args={[w, w, L - 0.1]} /></mesh>
      {[z0, z1].map((z) => <mesh key={z} material={mat} position={[xd, y - down / 2 + 0.2, z]}><boxGeometry args={[w, down + 0.4, w]} /></mesh>)}
      <mesh geometry={head} material={mat} position={[xd, y, z1]} />
      <mesh geometry={head} material={mat} position={[xd, y, z0]} rotation={[0, Math.PI, 0]} />
    </group>
  );
};

// ---------- small things ----------
// a woven basket (shallow, wide), optionally heaped with sand
export const Basket: React.FC<{ p: P3; m: THREE.Material; fill?: THREE.Material; r?: number; rot?: P3 }> = ({ p, m, fill, r = 0.3, rot = [0, 0, 0] }) => {
  const geo = useMemo(() => new THREE.LatheGeometry([[0.0, 0], [0.55, 0.02], [0.82, 0.12], [0.98, 0.34], [1.0, 0.38], [0.97, 0.39], [0.8, 0.16], [0.5, 0.06], [0, 0.05]].map(([x, y]) => new THREE.Vector2(x, y)), 28), []);
  return (
    <group position={p} rotation={rot} scale={r}>
      <mesh geometry={geo} material={m} castShadow receiveShadow />
      {fill ? <mesh material={fill} position={[0, 0.3, 0]} scale={[0.9, 0.32, 0.9]} castShadow><sphereGeometry args={[1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh> : null}
    </group>
  );
};
// a straight pole / rope from a to b
export const Pole: React.FC<{ a: P3; b: P3; r: number; m: THREE.Material; seg?: number }> = ({ a, b, r, m, seg = 10 }) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return <mesh material={m} position={A.clone().add(B).multiplyScalar(0.5)} quaternion={q} castShadow receiveShadow><cylinderGeometry args={[r * 0.85, r, L, seg]} /></mesh>;
};
// a stack of bricks: nx x nz x ny, brick 0.23 x 0.075 x 0.115 m (9 x 3 x 4.5 in), crossed course to course
export const BrickStack: React.FC<{ p: P3; m: THREE.Material; nx?: number; nz?: number; ny?: number; ry?: number; seed?: number }> = ({ p, m, nx = 6, nz = 3, ny = 8, ry = 0, seed = 5 }) => {
  const mesh = useMemo(() => {
    const R = rnd(seed), o = new THREE.Object3D(), list: THREE.Matrix4[] = [], cs: THREE.Color[] = [];
    for (let k = 0; k < ny; k++) for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      if (k === ny - 1 && R() < 0.35) continue;
      o.position.set((i - (nx - 1) / 2) * 0.245 + (k % 2 ? 0.06 : 0) + (R() - 0.5) * 0.015, 0.04 + k * 0.08, (j - (nz - 1) / 2) * 0.125 + (R() - 0.5) * 0.01);
      o.rotation.set(0, (R() - 0.5) * 0.06, 0); o.scale.set(0.23, 0.075, 0.115); o.updateMatrix(); list.push(o.matrix.clone());
      const c = 0.78 + R() * 0.3; cs.push(new THREE.Color(c, c * (0.92 + R() * 0.08), c * (0.85 + R() * 0.1)));
    }
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), m, list.length); list.forEach((q, i) => { im.setMatrixAt(i, q); im.setColorAt(i, cs[i]); });
    im.castShadow = im.receiveShadow = true; return im;
  }, [m, nx, nz, ny, seed]);
  return <group position={p} rotation={[0, ry, 0]}><primitive object={mesh} /></group>;
};

// a soft cool sky fill from the camera's side (the warm low sun is the key)
export const Fill: React.FC<{ cam: number[]; color?: string; k?: number; up?: number }> = ({ cam, color = "#A9BEDF", k = 0.4, up = 4 }) => {
  const light = useMemo(() => new THREE.DirectionalLight(color, k), [color, k]);
  light.position.set(cam[0], cam[1] + up, cam[2]); light.target.position.set(cam[3], cam[4], cam[5]); light.target.updateMatrixWorld();
  return <><primitive object={light} /><primitive object={light.target} /></>;
};

// ---------- a cut through rubble masonry: real irregular stones of mixed size, set proud of a lime mortar plane ----------
export function inPoly(pts: P2[], z: number, y: number) {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [zi, yi] = pts[i], [zj, yj] = pts[j]; if ((yi > y) !== (yj > y) && z < ((zj - zi) * (y - yi)) / (yj - yi) + zi) c = !c; }
  return c;
}
// pts: the face outline in (z, y) on the plane x = 0 (stones stand out toward -x); cell: course height; asp: stone length / height
// flat-bedded split stones: a rough rectangle (unit half-size) with chipped corners, a thin slab with a small bevel
const slabGeos: THREE.BufferGeometry[] = [];
function slabGeo(k: number) {
  if (!slabGeos[k]) {
    const R = rnd(71 + k * 13), sh = new THREE.Shape(), c = () => 0.08 + R() * 0.3, j = () => (R() - 0.5) * 0.1;
    const pts: [number, number][] = [[-1 + c(), -1 + j()], [j() * 3, -1 + j()], [1 - c(), -1 + j()], [1 + j(), -1 + c()], [1 + j(), 1 - c()], [1 - c(), 1 + j()], [j() * 3, 1 + j()], [-1 + c(), 1 + j()], [-1 + j(), 1 - c()], [-1 + j(), -1 + c()]];
    pts.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y))); sh.closePath();
    let g: THREE.BufferGeometry = new THREE.ExtrudeGeometry(sh, { depth: 1, bevelEnabled: true, bevelThickness: 0.5, bevelSize: 0.06, bevelSegments: 1, curveSegments: 1 });
    g.rotateY(-Math.PI / 2);          // shape (x, y) -> world (z, y); the face stands out toward -x
    g = g.toNonIndexed(); g.computeVertexNormals(); slabGeos[k] = g;
  }
  return slabGeos[k];
}
// laid in rough courses: course heights h[0]..h[1], stone length = course height x len; tight joints `joint`
export const RubbleFace: React.FC<{ pts: P2[]; h: [number, number]; len?: [number, number]; m: THREE.Material; seed?: number; joint?: number; rough?: number }> = ({ pts, h, len = [1.1, 2.8], m, seed = 1, joint = 0.03, rough = 0.15 }) => {
  const meshes = useMemo(() => {
    const R = rnd(seed), o = new THREE.Object3D(), per = [0, 1, 2, 3].map(() => [] as THREE.Matrix4[]), cols = [0, 1, 2, 3].map(() => [] as THREE.Color[]);
    const zs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), z0 = Math.min(...zs), z1 = Math.max(...zs), y1 = Math.max(...ys);
    const fits = (zc: number, yc: number, hz: number, hy: number) => inPoly(pts, zc, yc) && inPoly(pts, zc - hz, yc - hy) && inPoly(pts, zc + hz, yc - hy) && inPoly(pts, zc - hz, yc + hy) && inPoly(pts, zc + hz, yc + hy);
    const put = (zc: number, yc: number, hz: number, hy: number) => {
      if (hz < 0.04 || hy < 0.03 || !fits(zc, yc, hz, hy)) return false;
      const k = Math.floor(R() * 4);
      o.position.set(-0.004 * R(), yc, zc); o.rotation.set((R() - 0.5) * 0.06, (R() - 0.5) * 0.07, (R() - 0.5) * 0.07);
      o.scale.set(0.028 + R() * 0.018, hy, hz); o.updateMatrix(); per[k].push(o.matrix.clone());
      // sandstone in buff, ochre, grey-brown and the odd dark stone
      const w = R(), c = 0.7 + R() * 0.42;
      cols[k].push(w < 0.4 ? new THREE.Color(c, c * 0.95, c * 0.86) : w < 0.65 ? new THREE.Color(c * 1.05, c * 0.9, c * 0.72) : w < 0.9 ? new THREE.Color(c * 0.86, c * 0.84, c * 0.8) : new THREE.Color(c * 0.62, c * 0.58, c * 0.54));
      return true;
    };
    let y = Math.min(...ys) + joint / 2;
    while (y < y1) {
      const hc = h[0] + R() * (h[1] - h[0]);
      let z = z0 - R() * hc * 2;
      while (z < z1) {
        const L = hc * (len[0] + R() * (len[1] - len[0])), hs = hc * (0.82 + R() * 0.18);
        const zc = z + L / 2, yc = y + hs / 2 + (R() - 0.5) * rough * hc;
        if (!put(zc, yc, L / 2 - joint / 2, hs / 2 - joint / 2)) {
          // near an edge: split into smaller stones and spalls
          for (const [dz, dy, f] of [[-0.25, -0.22, 0.5], [0.25, -0.22, 0.5], [-0.25, 0.25, 0.45], [0.25, 0.25, 0.45]]) put(zc + dz * L, yc + dy * hs, (L * f) / 2 - joint / 2, (hs * f) / 2 - joint / 2);
        } else if (hs < hc * 0.9 && R() < 0.6) put(zc + (R() - 0.5) * L * 0.6, y + hs + (hc - hs) / 2, L * 0.18, (hc - hs) / 2 - joint / 3);   // pinning spall
        z += L;
      }
      y += hc;
    }
    return per.map((list, k) => { const im = new THREE.InstancedMesh(slabGeo(k), m, Math.max(1, list.length)); im.count = list.length; list.forEach((q, i) => { im.setMatrixAt(i, q); im.setColorAt(i, cols[k][i]); }); im.castShadow = im.receiveShadow = true; return im; });
  }, [pts, h[0], h[1], len[0], len[1], m, seed, joint, rough]);
  return <>{meshes.map((im, i) => <primitive key={i} object={im} />)}</>;
};

// a thin light edge where the cut plane meets a top surface (catches the light like a sliced model)
export const EdgeLine: React.FC<{ pts: P3[]; r?: number; k?: number }> = ({ pts, r = 0.014, k = 1.15 }) => {
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "catmullrom", 0), Math.max(8, pts.length * 4), r, 4, false), [pts.map((p) => p.join()).join("|"), r]);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0 * k, 0.93 * k, 0.8 * k) }), [k]);
  return <mesh geometry={geo} material={mat} />;
};
