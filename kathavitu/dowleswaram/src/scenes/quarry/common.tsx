// Quarry / railway-wheel / lime-kiln / mortar frames: shared materials, phase helpers for the rigged Labourer, flying
// stone chips, procedural textures (tool marks, kiln plaster, kiln strata). Everything is a pure function of t.
import React, { useMemo } from "react";
import * as THREE from "three";
import { rnd } from "../../../../steel/src/kit";
import { groundMat, useGround } from "../../../../kaleshwaram/src/env";
import { SceneProps, triMat } from "../../kit";
import { triFrom, weaveTexture } from "../works/common";

export type P3 = [number, number, number];
export const fr = (x: number) => x - Math.floor(x);
export const sm = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

// ---------- the Labourer's own per-man variation (copied from people.tsx so we can sync a pose) ----------
const kOf = (seed: number) => fr(Math.sin(seed * 12.9898 + 4.1) * 43758.5453);
const BASE_T: Record<string, number> = { pole: 2.4, hammer: 1.05, dig: 1.7, lift: 4.2, throw: 2.6, pull: 1.5, push: 1.3, walk: 1.06, carry: 1.22 };
// the cycle phase u the Labourer will be at, for action / t / phase / speed / seed
export function cycU(action: string, t: number, phase: number, speed: number, seed: number) {
  const k = kOf(seed), T = BASE_T[action] / (speed * (0.95 + 0.1 * k));
  return fr(t / T + phase + k * 0.37);
}
// the `phase` prop that puts this man at cycle phase u at time t0 (he then keeps moving naturally from there)
export function phaseFor(action: string, u: number, t0: number, speed: number, seed: number) {
  const k = kOf(seed), T = BASE_T[action] / (speed * (0.95 + 0.1 * k));
  return u - t0 / T - k * 0.37;
}
export function cycT(action: string, speed: number, seed: number) { const k = kOf(seed); return BASE_T[action] / (speed * (0.95 + 0.1 * k)); }

// the lift motion's basket point (people.tsx "lift" track, before it goes on the head): [y, z] at phase u
type Key = number[];
function track(keys: Key[], u: number): number[] {
  const n = keys.length, x = fr(u);
  let i = n - 1; for (let k = 0; k < n; k++) if (keys[k][0] <= x) i = k;
  const k0 = keys[(i - 1 + n) % n], k1 = keys[i], k2 = keys[(i + 1) % n], k3 = keys[(i + 2) % n];
  const t1 = k1[0], t2 = k2[0] + (i + 1 >= n ? 1 : 0), s = (x - t1) / Math.max(1e-6, t2 - t1);
  const out: number[] = [];
  for (let j = 1; j < k1.length; j++) {
    const p0 = k0[j], p1 = k1[j], p2 = k2[j], p3 = k3[j], s2 = s * s, s3 = s2 * s;
    out.push(0.5 * (2 * p1 + (-p0 + p2) * s + (2 * p0 - 5 * p1 + 4 * p2 - p3) * s2 + (-p0 + 3 * p1 - 3 * p2 + p3) * s3));
  }
  return out;
}
const LIFT = [[0.0, 0.0, 0.4, 1.2, 0.85], [0.12, 0.0, 0.4, 1.2, 0.85], [0.28, 0.8, 0.36, 0.35, 0.2], [0.37, 1.45, 0.4, 0.05, 0.0], [0.47, 1.64, 0.04, 0.0, 0.0], [0.66, 1.64, 0.04, 0.0, 0.0], [0.74, 1.4, 0.4, 0.05, 0.0], [0.84, 0.8, 0.36, 0.4, 0.25], [0.93, 0.06, 0.4, 1.1, 0.75]];
export function liftPoint(u: number): [number, number] { const [y, z] = track(LIFT, u); return [Math.max(0, y), z]; }

// a point in a Labourer's local frame (he faces +Z, p, ry) -> world
export function toWorld(p: P3, ry: number, v: P3): P3 {
  const c = Math.cos(ry), s = Math.sin(ry);
  return [p[0] + v[0] * c + v[2] * s, p[1] + v[1], p[2] - v[0] * s + v[2] * c];
}

// ---------- materials ----------
export function useQMats(p: SceneProps) {
  const { sa, dt } = p;
  const gr = useGround();
  return useMemo(() => {
    const rockSet = [sa.rock.map, sa.rock.normalMap, sa.rock.roughnessMap], rustSet = [sa.rust.map, sa.rust.normalMap, sa.rust.roughnessMap];
    const conc = [sa.concrete.map, sa.concrete.normalMap, sa.concrete.roughnessMap], sand = [sa.sand.map, sa.sand.normalMap, sa.sand.roughnessMap];
    return {
      // fresh-split sandstone (warm buff), weathered face (darker, greyer), dressed blocks (finer grain)
      face: triFrom(rockSet, "rock", 2.2, "#FFE9D2", 1.35),
      faceOld: triFrom(rockSet, "rock", 3.2, "#D9C6B0", 1.3),
      fresh: triFrom(rockSet, "rock", 1.4, "#FFF2E0", 1.1),
      dressed: triFrom(rockSet, "rock", 1.6, "#FFEBD4", 0.55),
      chip: triFrom(rockSet, "rock", 0.5, "#FFE8CC", 0.9),
      rubble: triMat(dt, "rubble", 1.4, "#E6CBA8", 1.1),
      bark: triMat(dt, "bark", 0.8, "#BCA690", 1.1),
      sleeper: triMat(dt, "bark", 0.9, "#9C8670", 1.2),
      planks: triMat(dt, "planks", 1.1, "#9A8A7A", 1.2),
      plankDark: triMat(dt, "planks", 1.1, "#6A5A4C", 1.3),
      iron: triFrom(rustSet, "rust", 0.35, "#8A8580", 0.9, { metalness: 0.3, envMapIntensity: 0.45 }),
      ironDark: triFrom(rustSet, "rust", 0.3, "#4E4842", 1.0, { metalness: 0.35, envMapIntensity: 0.4 }),
      ironWorn: triFrom(rustSet, "rust", 0.25, "#A49E98", 0.6, { metalness: 0.55, roughness: 0.55, envMapIntensity: 0.6 }),
      screw: new THREE.MeshStandardMaterial({ color: "#2E2824", metalness: 0.5, roughness: 0.55 }),
      spike: new THREE.MeshStandardMaterial({ color: "#9A948C", metalness: 0.6, roughness: 0.45, envMapIntensity: 0.8 }),
      brick: triMat(dt, "brick", 1.3, "#D9AE94", 1.1),
      lime: triFrom(rockSet, "rock", 0.9, "#F4F1EA", 0.6),
      limeStone: triFrom(rockSet, "rock", 0.8, "#B8B0A2", 1.1),
      char: triFrom(rockSet, "rock", 0.7, "#2E2926", 0.9, { roughness: 0.8 }),
      ember: new THREE.MeshStandardMaterial({ color: "#3A1A0A", emissive: "#FF6A1A", emissiveIntensity: 2.6, roughness: 1 }),
      emberHot: new THREE.MeshStandardMaterial({ color: "#5A2A0A", emissive: "#FF8A2A", emissiveIntensity: 4.5, roughness: 1 }),
      mortar: triFrom(conc, "conc", 0.6, "#FFFFFF", 1.4, { roughness: 0.22, envMapIntensity: 1.3 }),
      mortarDry: triFrom(conc, "conc", 0.9, "#E6E0D2", 1.0),
      sand: triFrom(sand, "sand", 0.8, "#E2C49C", 1.2),
      wetSand: triMat(dt, "wetSand", 1.0, "#C9AA86", 1.1, { roughness: 0.7 }),
      earth: triFrom(sand, "sand", 1.4, "#C8A27A", 1.3),
      mud: triFrom(rockSet, "rock", 1.1, "#D8B894", 1.4),
      clay: new THREE.MeshStandardMaterial({ color: "#A4573A", roughness: 0.75 }),
      rope: new THREE.MeshStandardMaterial({ color: "#9A8058", roughness: 1 }),
      basket: new THREE.MeshStandardMaterial({ map: weaveTexture(), roughness: 0.92, side: THREE.DoubleSide, color: "#E8D4B0" }),
      water: new THREE.MeshPhysicalMaterial({ color: "#8E8A7C", roughness: 0.12, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.1, transparent: true, opacity: 0.8, envMapIntensity: 1 }),
      ground: gr ? groundMat(gr, "gravel", 200, 200, 2.6, "#E0C6A4") : new THREE.MeshStandardMaterial({ color: "#B59A78", roughness: 1 }),
      groundSand: gr ? groundMat(gr, "sand", 200, 200, 2.8, "#E3CDB0") : new THREE.MeshStandardMaterial({ color: "#B59A78", roughness: 1 }),
      rockN: sa.rock.normalMap,
      quick: new THREE.MeshStandardMaterial({ color: "#F1EDE5", roughness: 0.95, normalMap: sa.rock.normalMap, normalScale: new THREE.Vector2(0.6, 0.6), envMapIntensity: 0.5 }),
      dust: triFrom(sand, "sand", 1.3, "#FFF1DE", 1.1),
      trunk: new THREE.MeshStandardMaterial({ color: "#4A3E32", roughness: 1 }),
      leaf: new THREE.MeshStandardMaterial({ color: "#4E5A2E", roughness: 0.9, side: THREE.DoubleSide }),
      leaf2: new THREE.MeshStandardMaterial({ color: "#5D6634", roughness: 0.9 }),
    };
  }, [sa, dt, gr]);
}
export type QM = ReturnType<typeof useQMats>;

// ---------- flying stone chips from a chisel: each impact throws a fan of chips that arc and fall ----------
// at: chisel tip (world); ry: the man's facing; T: his hammer cycle; u: his cycle phase now (impact at u = 0)
const chipGeo = (() => { const g = new THREE.TetrahedronGeometry(1, 0); g.scale(1, 0.6, 0.8); return g; })();
export const Chips: React.FC<{ at: P3; ry: number; u: number; T: number; m: THREE.Material; n?: number; seed?: number; size?: number; floorY?: number }> = ({ at, ry, u, T, m, n = 14, seed = 1, size = 0.012, floorY }) => {
  const mesh = useMemo(() => { const im = new THREE.InstancedMesh(chipGeo, m, n * 2); im.castShadow = true; im.frustumCulled = false; return im; }, [m, n]);
  const R = rnd(seed), o = new THREE.Object3D(), fy = floorY ?? at[1] - 0.6;
  const vel = Array.from({ length: n }, () => [(R() - 0.5) * 2.2, 0.8 + R() * 1.8, -0.4 - R() * 1.4, 0.5 + R() * 1.2, R() * 6]);
  for (let gen = 0; gen < 2; gen++) {
    const age = u * T + gen * T;   // this impact and the previous one
    vel.forEach(([vx, vy, vz, s, r0], i) => {
      const c = Math.cos(ry), sn = Math.sin(ry);
      const lx = vx * age, lz = vz * age;   // local: chips fly back toward the man and sideways (vz < 0)
      let y = at[1] + vy * age - 4.9 * age * age; const landed = y < fy; if (landed) y = fy + 0.004;
      const tt = landed ? (vy + Math.sqrt(vy * vy + 19.6 * (at[1] - fy))) / 9.8 : age;
      const px = vx * tt, pz = vz * tt;
      o.position.set(at[0] + (landed ? px : lx) * c + (landed ? pz : lz) * sn, y, at[2] - (landed ? px : lx) * sn + (landed ? pz : lz) * c);
      o.rotation.set(r0 + age * 9, r0 * 2 + age * 7, 0); o.scale.setScalar(size * s * (gen ? 0.9 : 1));
      if (age > 1.6) o.scale.setScalar(0);
      o.updateMatrix(); mesh.setMatrixAt(gen * n + i, o.matrix);
    });
  }
  mesh.instanceMatrix.needsUpdate = true;
  return <primitive object={mesh} />;
};

// ---------- canvas textures ----------
const cache: Record<string, THREE.Texture> = {};
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, r: () => number) => void, srgb = true) {
  if (cache[key]) return cache[key];
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d")!;
  let s = 1234; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  draw(g, r);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return (cache[key] = t);
}
// diagonal pick / chisel strokes left on a quarried face (dark grooves with pale bruised edges), on transparent
export function toolMarks() {
  return canvasTex("toolmarks", 1024, 1024, (g, r) => {
    g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, 1024, 1024);
    for (let band = 0; band < 9; band++) {
      const y0 = band * 118 + r() * 30, ang = (band % 2 ? 1 : -1) * (0.45 + r() * 0.2);
      for (let i = 0; i < 46; i++) {
        const x = r() * 1024, y = y0 + r() * 90, L = 30 + r() * 70, w = 2 + r() * 3.5;
        g.save(); g.translate(x, y); g.rotate(ang + (r() - 0.5) * 0.15);
        g.fillStyle = `rgba(90,58,34,${0.22 + r() * 0.25})`; g.fillRect(-L / 2, -w / 2, L, w);
        g.fillStyle = `rgba(255,236,205,${0.25 + r() * 0.3})`; g.fillRect(-L / 2, w / 2, L, 1.5);
        g.restore();
      }
    }
  });
}
// a line of wedge holes along a split: dark rectangular slots
export function wedgeSlots() {
  return canvasTex("wedges", 512, 64, (g) => {
    g.clearRect(0, 0, 512, 64);
    for (let i = 0; i < 8; i++) { const x = 20 + i * 62; g.fillStyle = "rgba(40,24,12,0.9)"; g.fillRect(x, 18, 22, 28); g.fillStyle = "rgba(255,230,190,0.5)"; g.fillRect(x, 46, 22, 3); }
  });
}
// kiln plaster (multiplied over a tri-planar mud texture): pale lime wash, white drips from the rim, soft rust and
// soot stains, fine short cracks; alpha = where the plaster still clings (ragged bare patches, mostly low down)
export function kilnPlaster() {
  return canvasTex("kilnplaster3", 1024, 512, (g, r) => {
    g.fillStyle = "#E4DACB"; g.fillRect(0, 0, 1024, 512);
    g.filter = "blur(6px)";
    for (let i = 0; i < 220; i++) { const x = r() * 1024, y = r() * 512, rr = 8 + r() * 40; g.fillStyle = r() < 0.55 ? `rgba(255,252,246,${0.15 + r() * 0.25})` : r() < 0.7 ? `rgba(170,110,70,${0.08 + r() * 0.14})` : `rgba(90,80,70,${0.06 + r() * 0.1})`; g.beginPath(); g.ellipse(x, y, rr * 1.6, rr, r() * 3, 0, 6.3); g.fill(); }
    g.filter = "blur(1.5px)";
    for (let i = 0; i < 160; i++) { const x = r() * 1024, L = 30 + r() * 220; const gr = g.createLinearGradient(0, 0, 0, L); gr.addColorStop(0, "rgba(255,255,252,0.7)"); gr.addColorStop(1, "rgba(255,255,252,0)"); g.fillStyle = gr; g.fillRect(x, 0, 1.5 + r() * 3.5, L); }
    for (let i = 0; i < 30; i++) { const x = r() * 1024, y = r() * 300, L = 30 + r() * 120; g.fillStyle = `rgba(150,80,40,${0.1 + r() * 0.15})`; g.fillRect(x, y, 2 + r() * 3, L); }
    g.filter = "none";
    g.strokeStyle = "rgba(70,50,36,0.45)"; g.lineWidth = 1;
    for (let i = 0; i < 90; i++) { let x = r() * 1024, y = r() * 512; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 16; y += (r() - 0.2) * 14; g.lineTo(x, y); } g.stroke(); }
    for (const y of [150, 310]) { g.fillStyle = "rgba(110,80,60,0.25)"; g.fillRect(0, y, 1024, 3); }
    const gr = g.createLinearGradient(0, 300, 0, 512); gr.addColorStop(0, "rgba(120,84,56,0)"); gr.addColorStop(1, "rgba(120,84,56,0.45)"); g.fillStyle = gr; g.fillRect(0, 300, 1024, 212);
  });
}
export function kilnPlasterAlpha() {
  return canvasTex("kilnplasterA3", 512, 256, (g, r) => {
    g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 20; i++) {
      const cx = r() * 512, cy = 140 + Math.pow(r(), 0.5) * 116, R0 = 4 + r() * 13;
      g.fillStyle = "#000000";
      for (let k = 0; k < 16; k++) { const a = r() * 6.3, d = r() * R0; g.beginPath(); g.ellipse(cx + Math.cos(a) * d * 1.6, cy + Math.sin(a) * d * 0.6, 3 + r() * R0 * 0.5, 2 + r() * R0 * 0.3, r(), 0, 6.3); g.fill(); }
    }
  }, false);
}

// the kiln charge in section (u = radius 0..1, v = height 0..1 of the kiln): alternate layers of limestone lumps and
// fuel (charcoal and split wood), the fire zone at the bottom where the stone has burnt to white lime.
// FIRE_V / ZONES are shared with the 3D lumps that sit on the cut face.
export const KZ = { fireTop: 0.17, burnTop: 0.36, layers: [0.36, 0.42, 0.52, 0.57, 0.68, 0.73, 0.84, 0.88] };
export function kilnStrata(emissive: boolean) {
  return canvasTex(emissive ? "strataE2" : "strata2", 512, 1024, (g, r) => {
    const H = 1024, Y = (v: number) => H - v * H;
    g.fillStyle = emissive ? "#000" : "#2A2420"; g.fillRect(0, 0, 512, H);
    const lumps = (v0: number, v1: number, cols: string[], s0: number, s1: number, n: number) => {
      for (let i = 0; i < n; i++) { const x = r() * 512, y = Y(v0 + r() * (v1 - v0)), w = s0 + r() * (s1 - s0), h = w * (0.6 + r() * 0.4); g.fillStyle = cols[Math.floor(r() * cols.length)]; g.beginPath(); for (let k = 0; k < 7; k++) { const a = (k / 7) * 6.283, rr = 0.75 + r() * 0.35; g.lineTo(x + Math.cos(a) * w * rr, y + Math.sin(a) * h * rr); } g.closePath(); g.fill(); }
    };
    if (emissive) {
      // only the fire glows: coals at the bottom and a warm ramp into the burning zone
      const gr = g.createLinearGradient(0, Y(0), 0, Y(KZ.burnTop)); gr.addColorStop(0, "rgba(255,120,30,0.9)"); gr.addColorStop(0.45, "rgba(255,90,20,0.35)"); gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr; g.fillRect(0, Y(KZ.burnTop), 512, Y(0) - Y(KZ.burnTop));
      lumps(0.02, KZ.fireTop, ["#FF7A20", "#FFB040", "#FF5A10"], 8, 22, 260);
      return;
    }
    const stone = ["#B5AC9C", "#A89E8C", "#C2B9A8", "#9C9282"], fuel = ["#1E1A18", "#2C2622", "#3A2E26", "#4A3626"], white = ["#F4F2EC", "#ECE8DE", "#FAF8F2", "#E2DDD2"];
    // fire zone: glowing coals + white burnt lime
    lumps(0.0, KZ.fireTop, ["#5A2A10", "#7A3410", "#3A1A0A"], 10, 26, 260); lumps(0.02, KZ.fireTop, white, 14, 30, 90);
    // burning zone: lime turning white among the last fuel
    lumps(KZ.fireTop, KZ.burnTop, white, 16, 34, 240); lumps(KZ.fireTop, KZ.burnTop, fuel, 6, 14, 120);
    // alternate layers above
    const L = KZ.layers;
    for (let i = 0; i < L.length - 1; i++) {
      const fuelLayer = i % 2 === 0, v0 = L[i], v1 = L[i + 1];
      if (fuelLayer) { lumps(v0, v1, fuel, 6, 16, 420); for (let k = 0; k < 14; k++) { const x = r() * 512, y = Y(v0 + r() * (v1 - v0)); g.fillStyle = "#5A4030"; g.fillRect(x, y, 40 + r() * 70, 5 + r() * 4); } }
      else lumps(v0, v1, stone, 18, 36, 300);
      // a blend: a few stones from the next layer
      lumps(v0, v0 + 0.015, fuelLayer ? stone : fuel, 8, 18, 40);
    }
    lumps(L[L.length - 1], 1, stone, 18, 34, 120);
    // gaps
    for (let i = 0; i < 900; i++) { g.fillStyle = "rgba(10,8,6,0.5)"; g.fillRect(r() * 512, r() * H, 3, 3); }
  });
}
