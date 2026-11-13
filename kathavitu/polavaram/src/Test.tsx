// Polavaram look test (2026-11-02): one continuous 9 s shot in the reference style (simple shapes made real by CC0 photo
// textures, daylight from an HDR sky, ambient occlusion, depth of field, a close camera). It opens high on a gate's
// hydraulic cylinder with a worker on the pier, the cylinder pulls the radial gate up, and the camera cranes down to the
// spillway as the Godavari bursts out under the gate.
import { useFrame, useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js";
import { BokehPass } from "three/examples/jsm/postprocessing/BokehPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { sm } from "../../../src/cyclone2/stage";
import { Character } from "../../../src/lift/people";
import { loadFonts } from "../../../src/utils";
import { BAY, BAYS, box, crestProfile, extrudeZY, gatePt, loadSet, loadTex, ogee, PIER_TOP, PIERS, R, TexSet, TH0, TH1, TRUN, worldUV } from "./kit";

loadFonts();
export const POL_TEST = { fps: 30, frames: 270 };

// ---------- assets ----------
export type Assets = { concrete: TexSet; deck: TexSet; steel: TexSet; paint: TexSet; rock: TexSet; sand: TexSet; water: THREE.Texture; sky: THREE.Texture };
export function useAssets() {
  const [a, setA] = useState<Assets | null>(null);
  const [h] = useState(() => delayRender("polavaram textures", { timeoutInMilliseconds: 120000 }));
  useEffect(() => {
    Promise.all([
      loadSet("concrete_wall_008"), loadSet("concrete_floor_worn_001"), loadSet("metal_plate"), loadSet("blue_metal_plate"), loadSet("rock_face_03"), loadSet("gravelly_sand"),
      loadTex("waternormals.jpg", false),
      new HDRLoader().loadAsync(staticFile("polavaram/tex/sky_2k.hdr")),
    ]).then(([concrete, deck, steel, paint, rock, sand, water, sky]) => setA({ concrete, deck, steel, paint, rock, sand, water, sky }));
  }, []);
  return { a, h };
}

// ---------- the gate's motion: closed until 1.2 s, then the cylinders pull it open by 14 degrees ----------
const PHI_MAX = (14 * Math.PI) / 180;
const phiAt = (s: number) => PHI_MAX * sm((s - 1.2) / 7.6);
const openAt = (s: number) => Math.max(0, gatePt(TH0, R, phiAt(s))[0] - ogee(gatePt(TH0, R, phiAt(s))[1]));
const T_FLOW = (() => { for (let s = 0; s < 9; s += 0.01) if (openAt(s) > 0.04) return s; return 9; })();

// ---------- materials ----------
export function useMats(a: Assets) {
  return useMemo(() => {
    const std = (t: TexSet, color: string, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ ...t, color, aoMapIntensity: 0.7, ...extra });
    const wn = (rx: number, ry: number) => { const t = a.water.clone(); t.repeat.set(rx, ry); t.needsUpdate = true; return t; };
    return {
      concrete: std(a.concrete, "#ECE7DE"),
      deck: std(a.deck, "#D9D5CE"),
      gate: std(a.paint, "#E2E8EE", { metalness: 0.15 }),
      gateDark: std(a.paint, "#BCC7D1", { metalness: 0.15 }),
      yellow: new THREE.MeshStandardMaterial({ color: "#E3A31C", roughness: 0.42, metalness: 0.25, normalMap: a.steel.normalMap }),
      chrome: new THREE.MeshStandardMaterial({ color: "#E6E9EC", metalness: 1, roughness: 0.1 }),
      rail: new THREE.MeshStandardMaterial({ color: "#D6D3CB", metalness: 0.4, roughness: 0.45 }),
      darkSteel: new THREE.MeshStandardMaterial({ color: "#34383D", metalness: 0.6, roughness: 0.45 }),
      rubber: new THREE.MeshStandardMaterial({ color: "#151515", roughness: 0.9 }),
      asphalt: new THREE.MeshStandardMaterial({ color: "#3C3D40", roughness: 0.92, normalMap: a.sand.normalMap }),
      paint: new THREE.MeshStandardMaterial({ color: "#F2F0E8", roughness: 0.6 }),
      rock: std(a.rock, "#C2B097"),
      ground: std(a.sand, "#A79A7C"),
      lake: new THREE.MeshStandardMaterial({ color: "#2E5661", roughness: 0.06, metalness: 0.15, normalMap: wn(1, 1), normalScale: new THREE.Vector2(0.5, 0.5) }),
      pool: new THREE.MeshStandardMaterial({ color: "#3D6A6E", roughness: 0.1, metalness: 0.1, normalMap: wn(1, 1), normalScale: new THREE.Vector2(0.9, 0.9) }),
    };
  }, [a]);
}

// ---------- static structure: crest body, piers, trunnion blocks, deck, railings, lamps, abutments, lake, hills ----------
// bare: only the 3-bay spillway itself (crest, piers, deck, railings, lamps) so it can be repeated along a long row
export const Structure: React.FC<{ m: ReturnType<typeof useMats>; bare?: boolean }> = ({ m, bare }) => {
  const g = useMemo(() => {
    const concrete = [extrudeZY(crestProfile(), -32, 32, 5)];
    for (const px of PIERS) {
      concrete.push(extrudeZY([[-8, -34], [26, -34], [26, 0], [13, PIER_TOP], [-8, PIER_TOP]], px - 2, px + 2, 5));
      const nose = new THREE.CylinderGeometry(2, 2, PIER_TOP + 34, 32, 1, false, Math.PI, Math.PI); nose.translate(px, (PIER_TOP - 34) / 2, -8);
      concrete.push(worldUV(nose, 5));
    }
    for (const bx of BAYS) for (const sx of [-1, 1]) {
      concrete.push(box(0.7, 3.2, 3.4, bx + sx * (BAY / 2 - 0.35), TRUN[0], TRUN[1]));                 // trunnion block
      concrete.push(box(1.4, 1.4, 1.8, bx + sx * (BAY / 2 - 0.7), PIER_TOP - 1.0, 3.6));               // hoist bracket
    }
    const deck = [box(64.2, 1.2, 6.6, 0, PIER_TOP + 0.6, 9.3, 5)];
    for (const z of [6.15, 12.45]) deck.push(box(64.2, 0.95, 0.3, 0, PIER_TOP + 1.65, z, 3));        // parapets
    for (const px of PIERS) deck.push(box(3.9, 0.25, 14, px, PIER_TOP + 0.12, -1, 3));                // pier-top hoist platforms
    // railings on the pier tops (posts every 1.8 m, two rails)
    const rails: THREE.BufferGeometry[] = [];
    for (const px of PIERS) for (const sx of [-1, 1]) {
      const x = px + sx * 1.8;
      for (let z = -7.6; z <= 5.8; z += 1.8) rails.push(box(0.07, 1.1, 0.07, x, PIER_TOP + 0.8, z, 1));
      for (const y of [0.75, 1.3]) rails.push(box(0.06, 0.06, 13.6, x, PIER_TOP + y, -0.9, 1));
    }
    // lamp posts on the downstream parapet
    const lamps: THREE.BufferGeometry[] = [];
    for (const x of [-26, -10, 10, 26]) {
      const p = new THREE.CylinderGeometry(0.09, 0.13, 7, 12); p.translate(x, PIER_TOP + 4.6, 12.45); lamps.push(worldUV(p, 1));
      lamps.push(box(0.12, 0.12, 1.6, x, PIER_TOP + 8.05, 11.75, 1), box(0.5, 0.16, 0.7, x, PIER_TOP + 7.95, 11.0, 1));
    }
    // abutments cut into the hills either side, and the river bed downstream
    const rock = [box(240, 62, 150, 152, -6, -5, 9), box(240, 62, 150, -152, -6, -5, 9), box(360, 44, 640, 225, -12, 390, 9), box(360, 44, 640, -225, -12, 390, 9)];
    const ground = [box(240, 1, 150, 152, 25.5, -5, 7), box(240, 1, 150, -152, 25.5, -5, 7)];
    // distant hills around the reservoir (Papikonda): displaced grid, green below and rock above, under the fog
    const hills = new THREE.PlaneGeometry(6000, 2850, 220, 120); hills.rotateX(-Math.PI / 2); hills.translate(0, 0, -1575);
    const hp = hills.attributes.position, col = new Float32Array(hp.count * 3);
    const n2 = (x: number, z: number) => Math.sin(x * 0.0021 + Math.sin(z * 0.0017) * 2) * Math.cos(z * 0.0024 - x * 0.0009) + 0.5 * Math.sin(x * 0.0061 + z * 0.0043) * Math.cos(z * 0.0071);
    for (let i = 0; i < hp.count; i++) {
      const x = hp.getX(i), z = hp.getZ(i);
      const hill = Math.max(sm((Math.abs(x) - 300 - 0.35 * Math.max(0, -z - 200)) / 260), sm((-z - 1900) / 400));
      const hgt = 10 + hill * (70 + 130 * (0.5 + 0.5 * n2(x, z)));
      hp.setY(i, hgt);
      const r = sm((hgt - 90) / 90), c = new THREE.Color("#6E7A43").lerp(new THREE.Color("#8C8270"), r);
      col.set([c.r, c.g, c.b], i * 3);
    }
    hills.setAttribute("color", new THREE.BufferAttribute(col, 3)); hills.computeVertexNormals();
    return { concrete: mergeGeometries(concrete, false), deck: mergeGeometries(deck, false), rails: mergeGeometries(rails, false), lamps: mergeGeometries(lamps, false), rock: mergeGeometries(rock, false), ground: mergeGeometries(ground, false), hills };
  }, []);
  const hillMat = useMemo(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), []);
  const water = (x0: number, x1: number, z0: number, z1: number, y: number, size: number) => {
    const p = new THREE.PlaneGeometry(x1 - x0, z1 - z0); p.rotateX(-Math.PI / 2); p.translate((x0 + x1) / 2, y, (z0 + z1) / 2);
    return worldUV(p, size);
  };
  const lakes = useMemo(() => mergeGeometries([water(-32, 32, -90, -0.9, 14, 18), water(-3000, 3000, -3000, -90, 14, 18)], false), []);
  const pool = useMemo(() => water(-200, 200, 33, 700, -23.2, 10), []);
  return (
    <>
      <mesh geometry={g.concrete} material={m.concrete} castShadow receiveShadow />
      <mesh geometry={g.deck} material={m.deck} receiveShadow />
      <mesh geometry={g.rails} material={m.rail} castShadow />
      <mesh geometry={g.lamps} material={m.darkSteel} castShadow />
      {bare ? null : <>
      <mesh geometry={g.rock} material={m.rock} receiveShadow castShadow />
      <mesh geometry={g.ground} material={m.ground} receiveShadow />
      <mesh geometry={g.hills} material={hillMat} receiveShadow />
      <mesh geometry={lakes} material={m.lake} receiveShadow />
      <mesh geometry={pool} material={m.pool} /></>}
      {/* the road on the deck: asphalt with dashed centre line */}
      <mesh position={[0, PIER_TOP + 1.215, 9.3]} material={m.asphalt} receiveShadow><boxGeometry args={[64, 0.03, 5.6]} /></mesh>
      {Array.from({ length: 16 }, (_, k) => <mesh key={k} position={[-30 + k * 4, PIER_TOP + 1.235, 9.3]} material={m.paint}><boxGeometry args={[2, 0.01, 0.14]} /></mesh>)}
    </>
  );
};

// ---------- a radial gate, built around its trunnion axis (local origin), rotated open by phi ----------
export const Gate: React.FC<{ m: ReturnType<typeof useMats>; x: number; phi: number }> = ({ m, x, phi }) => {
  const g = useMemo(() => {
    const W = BAY - 0.1, h = W / 2;
    const arc = (r0: number, r1: number, a0: number, a1: number): [number, number][] => {
      const p: [number, number][] = [];
      for (let k = 0; k <= 40; k++) { const a = a0 + ((a1 - a0) * k) / 40; p.push([-r0 * Math.cos(a), r0 * Math.sin(a)]); }
      for (let k = 40; k >= 0; k--) { const a = a0 + ((a1 - a0) * k) / 40; p.push([-r1 * Math.cos(a), r1 * Math.sin(a)]); }
      return p;
    };
    const skin = extrudeZY(arc(R, R - 0.14, TH0, TH1), -h, h, 3);
    // vertical stiffeners behind the skin plate
    const ribs: THREE.BufferGeometry[] = [];
    for (let k = 0; k <= 8; k++) { const rx = -h + 0.6 + (k * (W - 1.2)) / 8; ribs.push(extrudeZY(arc(R - 0.14, R - 0.6, TH0, TH1), rx - 0.03, rx + 0.03, 2)); }
    // horizontal girders: web + inner flange, set radially
    const girders: THREE.BufferGeometry[] = [];
    for (const f of [0.05, 0.36, 0.67, 0.95]) {
      const th = TH0 + (TH1 - TH0) * f;
      const web = new THREE.BoxGeometry(W, 0.07, 1.1); web.translate(0, 0, -(R - 0.69)); web.rotateX(th);
      const fl = new THREE.BoxGeometry(W, 0.55, 0.07); fl.translate(0, 0, -(R - 1.26)); fl.rotateX(th);
      girders.push(worldUV(web, 2), worldUV(fl, 2));
    }
    // arms: two per side from the trunnion hub to the girders, with a brace between them
    const beam = (a: THREE.Vector3, b: THREE.Vector3, w: number, d: number) => {
      const len = a.distanceTo(b), q = new THREE.BoxGeometry(w, len, d);
      q.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()));
      q.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
      return worldUV(q, 2);
    };
    const P = (th: number, r: number, xx: number) => new THREE.Vector3(xx, r * Math.sin(th), -r * Math.cos(th));
    const arms: THREE.BufferGeometry[] = [];
    for (const sx of [-1, 1]) {
      const hub = new THREE.Vector3(sx * 7.25, 0, 0);
      const lo = P(TH0 + 0.1, R - 1.3, sx * 6.9), hi = P(TH1 - 0.08, R - 1.3, sx * 6.9);
      arms.push(beam(hub, lo, 0.5, 0.75), beam(hub, hi, 0.5, 0.75));
      arms.push(beam(lo.clone().lerp(hub, 0.45), hi.clone().lerp(hub, 0.45), 0.3, 0.35));
      const hc = new THREE.CylinderGeometry(0.62, 0.62, 1.1, 28); hc.rotateZ(Math.PI / 2); hc.translate(sx * 7.3, 0, 0); arms.push(worldUV(hc, 2));
      // cylinder lug at the top of the gate
      arms.push(beam(P(TH1 - 0.03, R - 0.3, sx * 7.0), P(TH1 - 0.03, R - 0.95, sx * 7.0), 0.35, 0.5));
    }
    const seal = new THREE.BoxGeometry(W, 0.14, 0.3); seal.translate(0, 0, -(R - 0.08)); seal.rotateX(TH0);
    return { skin, ribs: mergeGeometries(ribs, false), girders: mergeGeometries(girders, false), arms: mergeGeometries(arms, false), seal };
  }, []);
  return (
    <group position={[x, TRUN[0], TRUN[1]]} rotation={[phi, 0, 0]}>
      <mesh geometry={g.skin} material={m.gate} castShadow receiveShadow />
      <mesh geometry={g.ribs} material={m.gateDark} castShadow receiveShadow />
      <mesh geometry={g.girders} material={m.gateDark} castShadow receiveShadow />
      <mesh geometry={g.arms} material={m.gate} castShadow receiveShadow />
      <mesh geometry={g.seal} material={m.rubber} />
    </group>
  );
};

// ---------- hydraulic hoist: barrel hinged on the pier bracket, chrome rod to the gate's top lug ----------
export const Hoist: React.FC<{ m: ReturnType<typeof useMats>; x: number; phi: number }> = ({ m, x, phi }) => {
  const a = new THREE.Vector3(x, PIER_TOP - 1.0, 3.6);
  const [gy, gz] = gatePt(TH1 - 0.03, R - 0.62, phi), b = new THREE.Vector3(x, gy, gz);
  const dir = b.clone().sub(a), len = dir.length(); dir.normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  const at = (d: number) => a.clone().addScaledVector(dir, d);
  const BL = 3.9, rodL = Math.max(0.2, len - BL - 0.2);
  return (
    <>
      <mesh position={at(BL / 2).toArray()} quaternion={q} material={m.yellow} castShadow><cylinderGeometry args={[0.3, 0.3, BL, 28]} /></mesh>
      {[0.25, BL - 0.2].map((d) => <mesh key={d} position={at(d).toArray()} quaternion={q} material={m.yellow} castShadow><cylinderGeometry args={[0.36, 0.36, 0.22, 28]} /></mesh>)}
      <mesh position={at(BL + rodL / 2).toArray()} quaternion={q} material={m.chrome} castShadow><cylinderGeometry args={[0.13, 0.13, rodL, 20]} /></mesh>
      <mesh position={b.toArray()} quaternion={q} material={m.darkSteel} castShadow><boxGeometry args={[0.3, 0.45, 0.42]} /></mesh>
      <mesh position={a.toArray()} rotation={[0, 0, Math.PI / 2]} material={m.darkSteel} castShadow><cylinderGeometry args={[0.2, 0.2, 0.9, 16]} /></mesh>
      {/* the oil hoses running up to the pier top */}
      <mesh position={at(1.2).add(new THREE.Vector3(0.38, 0.4, 0)).toArray()} quaternion={q} material={m.rubber}><cylinderGeometry args={[0.05, 0.05, 2.4, 8]} /></mesh>
    </>
  );
};

// ---------- the water released under the gate: a sheet over the crest, foam streaks, spray ----------
const NX = 24, NZ = 140, Z1 = 33;
const FLOW_SPEED = 13;
export function foamTexture() {
  const c = document.createElement("canvas"); c.width = 256; c.height = 1024;
  const g = c.getContext("2d")!;
  g.fillStyle = "#000"; g.fillRect(0, 0, 256, 1024);
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  g.filter = "blur(2px)";
  for (let i = 0; i < 380; i++) {
    const x = rnd() * 256, y = rnd() * 1024, w = 0.6 + rnd() * 2.2, h = 50 + rnd() * 220;
    g.fillStyle = `rgba(255,255,255,${0.12 + rnd() * 0.45})`;
    g.beginPath(); g.ellipse(x, y, w, h, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(x, y + 1024, w, h, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(x, y - 1024, w, h, 0, 0, Math.PI * 2); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
export const Flow: React.FC<{ m: ReturnType<typeof useMats>; a: Assets; s: number }> = ({ a, s }) => {
  const { geo, top, mats, clip } = useMemo(() => {
    const geo = new THREE.PlaneGeometry(1, 1, NX, NZ), top = new THREE.PlaneGeometry(1, 1, NX, NZ);
    const clip = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);
    const foam = foamTexture();
    const n = a.water.clone(); n.repeat.set(1.5, 4); n.needsUpdate = true;
    const body = new THREE.MeshStandardMaterial({ color: "#4F8086", roughness: 0.07, metalness: 0.05, normalMap: n, normalScale: new THREE.Vector2(1.4, 1.4), transparent: true, opacity: 0.9, clippingPlanes: [clip], side: THREE.DoubleSide });
    const froth = new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.85, alphaMap: foam, transparent: true, depthWrite: false, clippingPlanes: [clip], side: THREE.DoubleSide });
    return { geo, top, mats: { body, froth, n, foam }, clip };
  }, [a]);
  const phi = phiAt(s), [yb, zb] = gatePt(TH0, R, phi), open = Math.max(0, yb - ogee(zb));
  const h0 = open * 0.62, z0 = zb - 1.2;
  for (const [G, lift] of [[geo, 0], [top, 0.06]] as const) {
    const p = G.attributes.position, uv = G.attributes.uv;
    for (let j = 0; j <= NZ; j++) {
      const z = z0 + ((Z1 - z0) * j) / NZ, d = Math.max(0, z - zb);
      const hz = h0 * (0.42 + 0.58 * Math.exp(-d / 5)) + 0.05;
      for (let i = 0; i <= NX; i++) {
        const k = j * (NX + 1) + i, x = -BAY / 2 + 0.06 + ((BAY - 0.12) * i) / NX;
        const edge = Math.min(i, NX - i) === 0 ? 0.25 : 1;          // the sheet rolls down a little at the pier walls
        p.setXYZ(k, x, ogee(z) + hz * edge + lift, z);
        uv.setXY(k, i / NX, (z - z0) / 7);
      }
    }
    p.needsUpdate = true; uv.needsUpdate = true; G.computeVertexNormals();
  }
  clip.constant = s < T_FLOW ? -999 : zb + FLOW_SPEED * (s - T_FLOW);
  mats.n.offset.set(0, s * 2.6); mats.foam.offset.set(0, s * 2.1);
  mats.froth.opacity = 0.85 * Math.min(1, open / 1.2);
  return (
    <>
      <mesh geometry={geo} material={mats.body} />
      <mesh geometry={top} material={mats.froth} />
      <Spray s={s} zb={zb} y0={ogee(zb)} h0={h0} front={clip.constant} />
    </>
  );
};
// white spray thrown off the jet: each droplet's path is a pure function of time (born at the lip, flies, falls, fades)
const N_SPRAY = 700;
const Spray: React.FC<{ s: number; zb: number; y0: number; h0: number; front: number }> = ({ s, zb, y0, h0, front }) => {
  const { geo, mat, seeds } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N_SPRAY * 3), 3));
    geo.setAttribute("alpha", new THREE.BufferAttribute(new Float32Array(N_SPRAY), 1));
    let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const seeds = Array.from({ length: N_SPRAY }, () => [rnd(), rnd(), rnd(), rnd(), rnd()]);
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      vertexShader: "attribute float alpha; varying float vA; void main(){ vA = alpha; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = 260.0 / -mv.z; gl_Position = projectionMatrix * mv; }",
      fragmentShader: "varying float vA; void main(){ vec2 d = gl_PointCoord - 0.5; float r = dot(d,d); if (r > 0.25) discard; gl_FragColor = vec4(vec3(0.97), vA * (1.0 - r * 4.0) * 0.55); }",
    });
    return { geo, mat, seeds };
  }, []);
  const p = geo.attributes.position as THREE.BufferAttribute, al = geo.attributes.alpha as THREE.BufferAttribute;
  for (let i = 0; i < N_SPRAY; i++) {
    const [r0, r1, r2, r3, r4] = seeds[i], life = 0.9 + r3 * 0.8;
    const age = (s - T_FLOW + r4 * life) % life;
    const zs = zb + r2 * 3.5;
    const z = zs + (5 + r1 * 8) * age, y = y0 + h0 * (0.6 + r0 * 0.6) + (1.5 + r1 * 3) * age - 4.9 * age * age;
    const ok = s > T_FLOW && z < front && h0 > 0.2;
    p.setXYZ(i, -BAY / 2 + 0.4 + r0 * (BAY - 0.8), Math.max(ogee(z) + 0.1, y), z);
    al.setX(i, ok ? (1 - age / life) * Math.min(1, h0 / 1.5) : 0);
  }
  p.needsUpdate = true; al.needsUpdate = true;
  return <points geometry={geo} material={mat} frustumCulled={false} />;
};

// ---------- camera, light, render ----------
// a slow push on the hoist from above the reservoir, inside the bay (0-3 s; from downstream the road deck hides it and from
// over the pier the pier does), a crane up over the
// deck and round to face the bay from downstream (3-6.6 s), a slow push (6.6-9 s). The piers wall each bay in, so the
// hero view has to be nearly head-on.
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const CRANE = new THREE.CatmullRomCurve3([V(2.4, 29.6, -13.5), V(4, 58, 26), V(3, 22, 76)]);
const CRANE_T = new THREE.CatmullRomCurve3([V(7, 21.0, 1.5), V(3, 8, 4), V(0, 3, 6)]);
const camAt = (s: number): number[] => {
  const L = (a: THREE.Vector3, b: THREE.Vector3, u: number) => a.clone().lerp(b, Math.min(1, Math.max(0, u)));
  let p: THREE.Vector3, t: THREE.Vector3, fov: number;
  if (s < 3) { p = L(V(1.8, 31, -16.5), CRANE.getPoint(0), s / 3); t = L(V(7, 20.8, 1.5), CRANE_T.getPoint(0), s / 3); fov = 34; }
  else if (s < 6.6) { const u = sm((s - 3) / 3.6); p = CRANE.getPoint(u); t = CRANE_T.getPoint(u); fov = 34 + 6 * u; }
  else { const u = (s - 6.6) / 2.4; p = L(CRANE.getPoint(1), V(2.6, 20.4, 67), u); t = L(CRANE_T.getPoint(1), V(0, 3.4, 6), u); fov = 40; }
  return [p.x, p.y, p.z, t.x, t.y, t.z, fov, 1];
};
const Rig: React.FC<{ s: number }> = ({ s }) => {
  const { camera, gl, scene } = useThree();
  const v = camAt(s), c = camera as THREE.PerspectiveCamera;
  c.fov = v[6]; c.near = 0.3; c.far = 8000; c.position.set(v[0], v[1], v[2]); c.lookAt(v[3], v[4], v[5]); c.updateProjectionMatrix();
  useMemo(() => { gl.localClippingEnabled = true; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; scene.fog = new THREE.Fog("#C9D3D9", 260, 2600); }, [gl, scene]);
  return null;
};
const Sky: React.FC<{ a: Assets }> = ({ a }) => {
  const { gl, scene } = useThree();
  useMemo(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 0.95;
    a.sky.mapping = THREE.EquirectangularReflectionMapping;
    scene.background = a.sky; scene.environment = a.sky; scene.environmentIntensity = 1.15; scene.backgroundIntensity = 1;
  }, [gl, scene, a]);
  return null;
};
const Sun: React.FC = () => {
  const light = useMemo(() => {
    const l = new THREE.DirectionalLight("#FFF3E2", 2.6);
    l.position.set(18, 135, 92); l.target.position.set(0, 4, 4);
    l.castShadow = true; l.shadow.mapSize.set(2048, 2048);
    const sc = l.shadow.camera; sc.left = -42; sc.right = 42; sc.top = 42; sc.bottom = -42; sc.near = 20; sc.far = 320;
    l.shadow.bias = -0.0004; l.shadow.normalBias = 0.04;
    return l;
  }, []);
  return <><primitive object={light} /><primitive object={light.target} /></>;
};
// ao = false for flat scenes (maps): the AO pass also shades sprite label quads, drawing a box behind them
export const Output: React.FC<{ focus: number; blur: number; ao?: boolean }> = ({ focus, blur, ao: useAo = true }) => {
  const { gl, scene, camera, size } = useThree();
  const { composer, bokeh } = useMemo(() => {
    const c = new EffectComposer(gl, new THREE.WebGLRenderTarget(size.width, size.height, { samples: 4, type: THREE.HalfFloatType }));
    c.addPass(new RenderPass(scene, camera));
    const ao = new GTAOPass(scene, camera, size.width, size.height);
    ao.updateGtaoMaterial({ radius: 1.6, distanceExponent: 1.5, thickness: 2, scale: 1 });
    ao.blendIntensity = 0.85;
    if (useAo) c.addPass(ao);
    const b = new BokehPass(scene, camera, { focus: 10, aperture: 0, maxblur: 0.01 });
    c.addPass(b);
    c.addPass(new OutputPass());
    return { composer: c, bokeh: b };
  }, [gl, scene, camera]);
  useFrame(() => {
    if (composer.renderTarget1.width !== size.width || composer.renderTarget1.height !== size.height) { composer.setPixelRatio(1); composer.setSize(size.width, size.height); }
    const cam = camera as THREE.PerspectiveCamera, u = bokeh.uniforms as Record<string, { value: number }>;
    u.nearClip.value = cam.near; u.farClip.value = cam.far; u.focus.value = focus; u.aperture.value = 0.00055 * blur; u.maxblur.value = 0.009 * blur;
    composer.render();
  }, 1);
  return null;
};
export const Ready: React.FC<{ h: number }> = ({ h }) => { useEffect(() => { requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h))); }, [h]); return null; };

// ---------- the clip ----------
export const Caption: React.FC<{ s: number; a: number; b: number; children: React.ReactNode }> = ({ s, a, b, children }) => {
  const k = sm((s - a) / 0.25) * (1 - sm((s - b) / 0.25));
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1160, textAlign: "center", opacity: k, fontFamily: "Inter, Geist, sans-serif", fontWeight: 700, fontSize: 64, lineHeight: 1.2, color: "#fff", textShadow: "0 2px 18px rgba(0,0,0,0.45), 0 1px 3px rgba(0,0,0,0.5)" }}>{children}</div>
  );
};
export const O: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: "#FF7A1A" }}>{children}</span>;
export const Label: React.FC<{ s: number; a: number; b: number; text: string }> = ({ s, a, b, text }) => {
  const k = sm((s - a) / 0.3) * (1 - sm((s - b) / 0.3));
  return <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", opacity: k, fontFamily: "Inter, Geist, sans-serif", fontWeight: 800, fontSize: 54, letterSpacing: 1, color: "#fff", textShadow: "0 2px 14px rgba(0,0,0,0.4)" }}>{text}</div>;
};

export const PolavaramTest: React.FC<{ bare?: boolean }> = ({ bare }) => {
  const f = useCurrentFrame(), { fps, width, height } = useVideoConfig(), s = f / fps;
  const { a, h } = useAssets();
  const v = camAt(s), focus = Math.hypot(v[0] - v[3], v[1] - v[4], v[2] - v[5]);
  return (
    <AbsoluteFill style={{ background: "#AFC3D0" }}>
      {a ? (
        <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} style={{ position: "absolute", inset: 0 }}>
          <Scene a={a} s={s} />
          <Rig s={s} />
          <Output focus={focus} blur={v[7]} />
          <Ready h={h} />
        </ThreeCanvas>
      ) : null}
      {bare ? null : <>
      <Label s={s} a={0.3} b={3.3} text="Hydraulic Hoist" />
      <Label s={s} a={5.6} b={9.5} text="Radial Gate" />
      <Caption s={s} a={0.4} b={3.4}>Cylinder <O>gate</O> ni paiki laaguthundhi</Caption>
      <Caption s={s} a={5.4} b={9.5}>Godavari neeru <O>bayataki</O> dhookuthundhi</Caption>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 70, textAlign: "center", fontFamily: "Inter, Geist, sans-serif", fontWeight: 600, fontSize: 26, color: "rgba(255,255,255,0.75)" }}>kathavitu</div>
      </>}
    </AbsoluteFill>
  );
};
const Scene: React.FC<{ a: Assets; s: number }> = ({ a, s }) => {
  const m = useMats(a), phi = phiAt(s);
  return (
    <>
      <Sky a={a} />
      <Sun />
      <hemisphereLight args={["#DCE8F2", "#8A7A62", 0.8]} />
      <Structure m={m} />
      {BAYS.map((x) => <Gate key={x} m={m} x={x} phi={x === 0 ? phi : 0} />)}
      {BAYS.map((x) => [-1, 1].map((sx) => <Hoist key={`${x}${sx}`} m={m} x={x + sx * 7.0} phi={x === 0 ? phi : 0} />))}
      <Flow m={m} a={a} s={s} />
      {/* a worker on the pier top watching the hoist */}
      <Character who="pete" anim="inspect" t={s} p={[PIERS[2] - 0.6, PIER_TOP + 0.25, 2.6]} ry={-Math.PI / 2 - 0.35} />
    </>
  );
};
