// The real place for the "why" demos: the Godavari bed at Dowleswaram, sliced open where it stands. The cut is the
// plane x = 0 (facing the camera at -x): the river, its sand and whatever stands in it run on from there across the
// river (+x) to the far bank at XF, with palmyras on it in the haze. Up/downstream (z) the river runs on to the
// horizon. One sun, one sky, one bank for the whole series. Pure functions of t.
import React, { useMemo } from "react";
import * as THREE from "three";
import { KalLight, groundMat, sunDir, useGround } from "../../../../kaleshwaram/src/env";
import type { KalA } from "../../../../kaleshwaram/src/env";
import { Model } from "../../../../steel/src/models";
import { rnd } from "../../../../steel/src/kit";
import { Labourer } from "../../people";
import { extrudeX } from "../../kit";
import { Palmyras } from "../hero/palms";
import { EdgeLine, Fill, P2, Pole, poly } from "../section/parts";
import { ripple, samples } from "./kit";

export const XF = 240;            // the far bank (across the river)
export const AZ = 2.55;           // the sun: low, behind the camera's right shoulder, so the cut face is lit
export const ZR = 1200;           // how far the river runs up and downstream of the cut
export const DEEP = -60;          // the bottom of the cut

export const useSun = (ka: KalA) => useMemo(() => sunDir(ka, AZ, 0.38), [ka]);

// sun, sky, a cool fill from the camera side
export const Light: React.FC<{ ka: KalA; cam: number[]; span?: number }> = ({ ka, cam, span = 34 }) => (
  <>
    <KalLight a={ka} at={cam} az={AZ} span={span} minEl={0.38} sun={3.9} exposure={0.8} sky={0.7} />
    <Fill cam={cam} k={0.32} />
  </>
);

// the far bank: a low shelf of pale sand and dry grass, palmyras and scrub on it, fading into the haze
function treeRow(x0: number, z0: number, x1: number, z1: number, n: number, y: number, h0: number, h1: number, seed: number, jit = 30): [number, number, number, number][] {
  const R = rnd(seed); return Array.from({ length: n }, (_, i) => { const k = (i + R() * 0.8) / n; return [x0 + (x1 - x0) * k + (R() - 0.5) * jit, y, z0 + (z1 - z0) * k + (R() - 0.5) * jit, h0 + R() * (h1 - h0)]; });
}
export const FarBank: React.FC = () => {
  const gr = useGround();
  const m = useMemo(() => ({
    sand: gr ? groundMat(gr, "sand", 400, 1600, 6, "#E8D9BC") : new THREE.MeshStandardMaterial({ color: "#D9C8A8", roughness: 1 }),
    grass: gr ? groundMat(gr, "grass", 1800, 2400, 10, "#C9BE96") : new THREE.MeshStandardMaterial({ color: "#8C8456", roughness: 1 }),
  }), [gr]);
  const geo = useMemo(() => {
    // the bank's edge: a sandy foreshore rising gently from the water to a level shelf
    const g = new THREE.PlaneGeometry(60, 1600, 30, 80); g.rotateX(-Math.PI / 2); g.translate(XF + 30, 0, 0);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), u = (x - XF) / 60; p.setY(i, -0.5 + 5.6 * Math.min(1, Math.pow(Math.max(0, u + 0.04 * Math.sin(z * 0.03)), 0.8))); }
    g.computeVertexNormals(); return g;
  }, []);
  const palms = useMemo(() => [...treeRow(XF + 40, -700, XF + 60, 700, 110, 5.0, 12, 19, 3, 26), ...treeRow(XF + 120, -900, XF + 160, 900, 80, 5.0, 12, 18, 4, 50), ...treeRow(XF + 320, -1100, XF + 420, 1100, 70, 5.0, 12, 17, 5, 80)], []);
  return (
    <>
      <mesh geometry={geo} material={m.sand} receiveShadow />
      <mesh material={m.grass} position={[XF + 60 + 900, 5.0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[1800, 2400]} /></mesh>
      <Palmyras at={palms} />
    </>
  );
};

// the river's own sand, cut open: `top` is the bed in the stretch that matters (z ascending); flat rippled bed outside
// it out to +-ZR; down to DEEP; from the cut (x = 0) across to the far bank
export function bedTop(top: P2[]): P2[] {
  const z0 = top[0][0], z1 = top[top.length - 1][0];
  return [...samples(-ZR, z0 - 40, ripple, 4), ...samples(z0 - 39.5, z0 - 4, ripple, 0.5), ...samples(z0 - 4 + 0.1, z0 - 0.05, ripple, 0.1), ...top, ...samples(z1 + 0.05, z1 + 4, ripple, 0.1), ...samples(z1 + 4.5, z1 + 40, ripple, 0.5), ...samples(z1 + 40.5, ZR, ripple, 4)];
}
export const Ground: React.FC<{ top: P2[]; m: THREE.Material; x1?: number }> = ({ top, m, x1 = XF + 2 }) => {
  const key = top.map((p) => p.join()).join("|");
  const { g, edge } = useMemo(() => {
    const t = bedTop(top);
    return { g: extrudeX(poly([[-ZR, DEEP], ...t, [ZR, DEEP]]), 0, x1), edge: t.filter(([z]) => z > -60 && z < 80).map(([z, y]) => [-0.006, y + 0.004, z] as [number, number, number]) };
  }, [key, x1]);
  return <><mesh geometry={g} material={m} castShadow receiveShadow /><EdgeLine pts={edge} r={0.016} k={1.05} /></>;
};

// a country boat with a boatman poling it (the library boat model and the rigged labourer)
const poleM = new THREE.MeshStandardMaterial({ color: "#7A6450", roughness: 0.8 });
export const Boat: React.FC<{ p: [number, number, number]; ry: number; t: number; L?: number; seed?: number }> = ({ p, ry, t, L = 8, seed = 1 }) => (
  <group position={[p[0], p[1] - 0.4 + 0.03 * Math.sin(t * 1.4 + seed), p[2]]} rotation={[0.01 * Math.sin(t * 1.1 + seed), ry, 0.015 * Math.sin(t * 1.3 + seed)]}>
    <Model name="dowleswaram/models/country_boat" force L={L} />
    <Labourer action="push" p={[-L * 0.37, 0.5, 0]} ry={-Math.PI / 2} t={t} seed={seed} phase={seed * 0.3} />
    <Pole a={[-L * 0.46, 0.6, 0.3]} b={[-L * 0.64, 5.2, 0.8]} r={0.04} m={poleM} />
  </group>
);

// ---------- life beyond the cut: a dry sandbank (lanka) in the river with a few people watching from it, birds ----------
// (people only ever on dry sand, never in the water: placed by fractions u, w of the bank's half-length / half-width,
// well inside its waterline)
export const Shoal: React.FC<{ c: [number, number, number]; s: [number, number, number]; t: number; people?: [number, number, number, string?][] }> = ({ c, s, t, people = [] }) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({ color: "#D8C6A4", roughness: 0.95, metalness: 0, envMapIntensity: 0.6 }), []);
  const topY = (x: number, z: number) => c[1] + s[1] * Math.sqrt(Math.max(0, 1 - ((x - c[0]) / s[0]) ** 2 - ((z - c[2]) / s[2]) ** 2));
  return (
    <>
      <mesh material={m} position={c} scale={s} receiveShadow castShadow><sphereGeometry args={[1, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      {people.map(([u, w, ry, a], i) => { const x = c[0] + u * s[0], z = c[2] + w * s[2]; return <Labourer key={i} action={(a as "idle" | "carry" | "walk") ?? "idle"} p={[x, topY(x, z), z]} ry={ry} t={t} seed={i * 3 + 1} phase={i * 0.37} tint={i % 3 === 1 ? { turban: "#8E2A22" } : i % 3 === 2 ? { dhoti: "#D8CBB0", turban: null } : undefined} />; })}
    </>
  );
};
export { Birds } from "../hero/birds";
