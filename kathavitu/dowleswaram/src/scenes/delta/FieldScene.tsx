// One piece of delta farmland seen twice from the same spot (a match cut):
//  - 1830s, a failed season: cracked clay, dead stubble, a dry field channel, a worn bund, a ragged hut, one farmer looking on.
//  - 1890s: the same channel brimming, water running through a small masonry outlet into green paddy standing in water.
// Water levels step down canal > channel > fields, so it flows the right way. People stand on bunds or ankle-deep only.
// The layout, hut, outlet and boat are illustrative; only the caption figures come from facts.md.
import React, { useMemo } from "react";
import * as THREE from "three";
import { rnd } from "../../../../steel/src/kit";
import { Model } from "../../../../steel/src/models";
import { KalLight } from "../../../../kaleshwaram/src/env";
import { SceneProps, triMat } from "../../kit";
import { Labourer } from "../../people";
import { Palmyras } from "../hero/palms";
import { Blades, P4, Terrain, Veil, Water } from "./common";
import { CANAL_W, CHAN_W, CX, HUT, PADDY_W, Z0, ZC, colDry, colWet, fieldH, hDry, hWet, isField } from "./field";
import { Haystack, Hut, Outlet, Plough, Pour, Tree, TreeLine } from "./fieldProps";

export const FIELD_CAM = [-0.8, 2.6, 8, 1.0, -1.5, -31, 46, 0.03];
const inView = (x: number, z: number, pad = 0.8) => { const D = 8 - z; return D > 1 && Math.abs(x - (-0.8 + 1.8 * (D / 39))) < 0.27 * D + pad; };
const PALMS: P4[] = [[-17, 0.6, -77, 16], [-11.5, 0.6, -77.4, 14.5], [-24, 0.6, -76.8, 17], [13, 0.6, -77, 15.5], [19.5, 0.6, -77.3, 17], [16, 0.6, -76.6, 13.5], [-8, 0.3, -106, 15], [29, 0.3, -106, 16], [-33, 0.3, -106, 14.5], [36, 0.3, -106.5, 15.5],
  ...Array.from({ length: 26 }, (_, i): P4 => [((i * 61) % 340) - 170 + (i % 3) * 7, 0, -170 - (i % 4) * 75, 13.5 + (i % 5) * 0.9])];

function plants(wet: boolean) {
  const R = rnd(wet ? 31 : 47), near: number[][] = [], mid: number[][] = [], grass: number[][] = [];
  // foreground field: rows of seedlings (wet) or cut stubble (dry)
  for (let z = 6; z > -7.4; z -= wet ? 0.3 : 0.26) for (let x = -7; x < 8; x += wet ? 0.28 : 0.22) {
    const px = x + (R() - 0.5) * 0.05, pz = z + (R() - 0.5) * 0.05; if (!inView(px, pz) || !isField(px, pz)) continue;
    if (!wet && (R() < 0.3 || Math.sin(px * 0.9 + 2) * Math.sin(pz * 0.7) > 0.45)) continue;
    near.push(wet ? [px, 0, pz, 0.24 + R() * 0.07, 0.42] : [px, fieldH(px, pz, false), pz, 0.07 + R() * 0.07, 0.3]);
  }
  // the fields beyond: standing paddy (wet) or stubble (dry), thinning with distance
  for (let z = -11; z > -128;) {
    const D = 8 - z, far = z < -80, s = wet ? (far ? 0.9 : 0.25 + D * 0.004) : 0.34 + D * 0.012;
    if (z < -59 && z > -79) { z = -79.5; continue; }
    for (let x = -0.8 - 0.27 * D - 2; x < -0.8 + 0.33 * D + 2; x += s) {
      const px = x + (R() - 0.5) * s * 0.6, pz = z + (R() - 0.5) * s * 0.6; if (!isField(px, pz)) continue;
      if (!wet && (R() < 0.4 || far)) continue;
      mid.push(wet ? [px, 0, pz, 0.55 + R() * 0.12, far ? 2.6 : 0.85 + D * 0.006] : [px, fieldH(px, pz, false), pz, 0.08 + R() * 0.08, 0.4]);
    }
    z -= s;
  }
  // tufts on the bunds and banks
  for (let i = 0; i < (wet ? 5200 : 1500); i++) {
    const z = 5 - Math.pow(R(), 1.4) * 120, D = 8 - z, x = -0.8 + (R() - 0.45) * 0.62 * D, y = fieldH(x, z, wet);
    if (y < (wet ? 0.24 : 0.17) || Math.hypot(x - HUT[0], z - HUT[1]) < 5.4) continue;
    grass.push([x, y - 0.02, z, 0.22 + R() * 0.22, 0.45 + D * 0.004]);
  }
  return { near, mid, grass };
}

export const FieldScene: React.FC<SceneProps & { wet: boolean }> = ({ ka, dt, t, wet }) => {
  const m = useMemo(() => ({
    soil: wet ? triMat(dt, "riverbed", 2.2, "#FFFFFF", 0.8, { vertexColors: true }) : triMat(dt, "riverbed", 2.1, "#EBD3AA", 1.4, { vertexColors: true }),
    far: new THREE.MeshStandardMaterial({ color: wet ? "#5C9636" : "#CBB68E", roughness: 1 }),
    sail: new THREE.MeshStandardMaterial({ color: "#B98F5A", roughness: 0.9, side: THREE.DoubleSide }),
    mast: new THREE.MeshStandardMaterial({ color: "#6A4E36", roughness: 0.9 }),
  }), [dt, wet]);
  const P = useMemo(() => plants(wet), [wet]);
  const W = useMemo(() => ({
    paddy: [[-44, 12], [44, 12], [44, -59.6], [-44, -59.6]] as [number, number][],
    paddy2: [[-44, -78.6], [44, -78.6], [44, -130], [-44, -130]] as [number, number][],
    chan: [[CX - 1.55, Z0 + 1.3], [CX + 1.55, Z0 + 1.3], [CX + 1.55, -64], [CX - 1.55, -64]] as [number, number][],
    canal: [[-44, -62.6], [44, -62.6], [44, -75.4], [-44, -75.4]] as [number, number][],
  }), []);
  const oz = Z0 + 1.6;
  const sail = useMemo(() => new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(3.4, 0.3), new THREE.Vector2(0, 4.6)]), []);
  return (
    <>
      {wet
        ? <KalLight a={ka} at={[0, 0, 0, 0, 0, -26]} az={0.55} span={52} sun={3.5} exposure={0.84} minEl={0.6} env={0.75} />
        : <KalLight a={ka} at={[0, 0, 0, 0, 0, -26]} az={2.25} span={52} sun={4.2} exposure={0.95} minEl={0.95} env={0.55} />}
      <Veil c={[0, -3, 0]} r={1500} h={wet ? 240 : 330} color={wet ? "#DDE7E6" : "#E6D5B2"} opacity={wet ? 0.6 : 0.95} />
      <Terrain h={wet ? hWet : hDry} col={wet ? colWet : colDry} x0={-44} x1={44} z0={-130} z1={12} dx={0.22} m={m.soil} />
      <mesh position={[0, -0.04, -928]} rotation={[-Math.PI / 2, 0, 0]} material={m.far} receiveShadow><planeGeometry args={[3600, 1600]} /></mesh>
      <TreeLine color={wet ? "#4E8038" : "#8E8660"} />
      <Palmyras at={PALMS} shadow />
      <Hut p={[HUT[0], 0.5, HUT[1]]} wet={wet} />
      <Tree p={[HUT[0] - 3.6, 0.4, HUT[1] - 2.6]} wet={wet} />
      {wet ? (
        <>
          <Blades at={P.near} hue={[0.24, 0.3]} sat={0.78} lum={[0.36, 0.5]} n={4} w={0.016} bend={0.3} spread={0.06} seed={3} />
          <Blades at={P.mid} hue={[0.21, 0.28]} sat={0.8} lum={[0.36, 0.5]} n={14} w={0.022} bend={0.3} spread={0.16} seed={8} />
          <Blades at={P.grass} hue={[0.2, 0.27]} sat={0.6} lum={[0.28, 0.42]} n={10} w={0.03} bend={0.5} spread={0.2} seed={5} />
          <Water a={ka} y={PADDY_W} outline={W.paddy} t={t} color="#77806A" k={0.22} size={0.45} speed={0.3} rough={0.22} env={0.9} order={1} />
          <Water a={ka} y={PADDY_W} outline={W.paddy2} t={t} color="#6F7660" k={0.16} size={0.45} speed={0.3} rough={0.3} env={0.75} order={1} />
          <Water a={ka} y={CHAN_W} outline={W.chan} t={t} color="#66786A" k={0.4} size={0.5} speed={1.2} rough={0.34} env={0.7} order={1} />
          <Water a={ka} y={CANAL_W} outline={W.canal} t={t} color="#62766C" k={0.35} size={0.8} speed={0.8} dir={[1, 0]} rough={0.36} env={0.7} order={1} />
          <Outlet dt={dt} z={oz} />
          <Pour z={oz} t={t} />
          <Haystack p={[HUT[0] + 4.4, 0.3, HUT[1] - 2.5]} />
          <Model name="dowleswaram/models/country_boat" force L={11} p={[-7, CANAL_W - 0.4, ZC]} ry={0} />
          <mesh position={[-7.4, CANAL_W + 3.0, ZC]} material={m.mast} castShadow><cylinderGeometry args={[0.07, 0.09, 6, 8]} /></mesh>
          <mesh position={[-7.3, CANAL_W + 1.3, ZC]} rotation={[0, 0.3, 0]} material={m.sail} castShadow><shapeGeometry args={[sail]} /></mesh>
          <Labourer action="carry" p={[CX - 2.5, fieldH(CX - 2.5, oz + 0.9, true), oz + 0.9]} ry={1.35} t={t} seed={3} tint={{ dhoti: "#E9E2D0", turban: "#B5462E" }} />
          <Labourer action="dig" prop={false} p={[2.9, 0, -6.4]} ry={-2.3} t={t} phase={0.4} seed={8} tint={{ dhoti: "#D9C9A6", turban: "#E3D9C3" }} />
          <Labourer action="carry" p={[CX + 1.75, fieldH(CX + 1.75, -24, true), -24]} ry={0} t={t} seed={12} />
        </>
      ) : (
        <>
          <Blades at={P.near} hue={[0.09, 0.12]} sat={0.42} lum={[0.34, 0.48]} n={7} w={0.03} bend={0.14} spread={0.14} seed={3} />
          <Blades at={P.mid} hue={[0.09, 0.12]} sat={0.4} lum={[0.34, 0.48]} n={7} w={0.035} bend={0.14} spread={0.14} seed={8} />
          <Blades at={P.grass} hue={[0.1, 0.14]} sat={0.42} lum={[0.4, 0.56]} n={9} w={0.025} bend={0.6} spread={0.18} seed={5} />
          <Plough p={[0.25, fieldH(0.25, 0.4, false) + 0.02, 0.4]} ry={0.55} />
          <Labourer action="dig" p={[CX - 1.75, fieldH(CX - 1.75, Z0, false), Z0]} ry={Math.PI - 0.4} t={t} seed={5} tint={{ dhoti: "#D8CDB6", turban: "#C9BFA8" }} />
        </>
      )}
    </>
  );
};
export const FamineScene: React.FC<SceneProps> = (p) => <FieldScene {...p} wet={false} />;
export const CanalScene: React.FC<SceneProps> = (p) => <FieldScene {...p} wet />;
