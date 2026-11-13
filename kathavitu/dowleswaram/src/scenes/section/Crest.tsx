// masons-crest: on top of the work, the cut-stone cover going down on the crest. The finished courses run off to the
// right; at the working end the rubble-in-lime skin is still bare under a fresh bed of lime. Masons dress a block with
// mallet and chisel, lower the next stone into its bed, spread lime; a mortar basket, a plumb line checking the end of
// the course, chips of stone. The river lies behind, upstream of the front wall (dry-season level).
import React, { useMemo } from "react";
import * as THREE from "three";
import { KalLight, RealWater, sunDir } from "../../../../kaleshwaram/src/env";
import { Plume } from "../../../../steel/src/life";
import { SceneProps } from "../../kit";
import { Labourer } from "../../people";
import { Anicut, COURSES, COVER, CREST_Y, useAnicutMats } from "./anicut";
import { Basket, Blocks, Fill, P3, Pole } from "./parts";
import { limeMat } from "./mats";
import { Rocks, pilePts } from "../works/common";

const BX = 16;                 // the laid cover starts here; x < BX is the working end
const Y0 = CREST_Y - COVER;    // the bare skin top
export const MasonsCrestScene: React.FC<SceneProps> = ({ sa, ka, dt, cam, t, L }) => {
  const az = L.az ?? 2.2, sun = useMemo(() => sunDir(ka, az, 0.3), [ka, az]);
  const M0 = useAnicutMats(sa, dt);
  const M = useMemo(() => ({ ...M0, lime: limeMat(sa, dt, "#F4EEE2") }), [M0, sa, dt]);
  const X = useMemo(() => ({
    lime: new THREE.MeshStandardMaterial({ color: "#E6DFD0", roughness: 1 }),
    basket: new THREE.MeshStandardMaterial({ color: "#B58F5C", roughness: 1 }),
    rope: new THREE.MeshStandardMaterial({ color: "#D8CDB4", roughness: 1 }),
    bob: new THREE.MeshStandardMaterial({ color: "#3A332C", roughness: 0.55, metalness: 0.3 }),
    timber: new THREE.MeshStandardMaterial({ color: "#6E5A44", roughness: 0.95 }),
  }), []);
  // the courses on the crest only (coping + 9 crest courses), the next stones of each going down at the working end
  const crestC = COURSES.slice(0, 10);
  const chips = useMemo(() => [...pilePts([BX - 1.2, Y0, 3.4], 0.7, 0.05, 90, 5, 0.012, 0.045), ...pilePts([BX + 1.0, CREST_Y, 4.5], 0.6, 0.04, 70, 6, 0.012, 0.04)], []);
  const lay = 0.5 - 0.5 * Math.cos(t * 1.1);
  // partly laid stones beyond the line of the finished cover (racked: each course stops at a different x)
  const partial = useMemo(() => crestC.map((c, k) => ({ c, x0: BX - [1.6, 1.2, 0.8, 0.5, 0.9, 1.3, 0.7, 0.35, 0.6, 0.25][k] })), []);
  const plumb: P3 = [BX - 0.12, CREST_Y + 0.95, 2.2];
  const swing = 0.03 * Math.sin(t * 2.4);
  return (
    <>
      <KalLight a={ka} at={cam} az={az} span={14} minEl={0.3} sun={3.8} exposure={L.exposure ?? 0.84} />
      <Fill cam={cam} k={0.32} />
      <Anicut sa={sa} dt={dt} ka={ka} t={t} mats={M} sun={sun} XB={60} XR={80} nRocks={3500} water={false} bx0={BX} boulders />
      {/* the racked ends of the courses */}
      {partial.map(({ c, x0 }, k) => x0 < BX ? <Blocks key={k} courses={[c]} x0={x0} x1={BX} m={M.stone} seed={90 + k} len={[0.5, 0.9]} gap={0.018} /> : null)}
      {/* a fresh lime bed on the bare skin where the next stones go */}
      <mesh material={X.lime} position={[BX - 2.4, Y0 + 0.02, 2.9]} receiveShadow><boxGeometry args={[1.4, 0.035, 5.2]} /></mesh>
      {/* the next stone being lowered into its bed by two men */}
      <mesh material={M.stone} position={[BX - 1.75, Y0 + 0.06 + COVER / 2 + 0.07 * lay, 2.1]} rotation={[0.01 * lay, 0.08, 0]} castShadow receiveShadow><boxGeometry args={[0.85, COVER - 0.03, 0.58]} /></mesh>
      <Labourer action="lift" p={[BX - 1.85, Y0, 2.85]} ry={Math.PI} t={t} seed={3} phase={0.1} />
      <Labourer action="lift" p={[BX - 2.55, Y0, 1.95]} ry={Math.PI / 2} t={t} seed={4} phase={0.15} tint={{ turban: "#D8CFC0" }} />
      {/* dressing a block on the finished crest: mallet and chisel */}
      <mesh material={M.stone} position={[BX + 1.1, CREST_Y + 0.21, 4.1]} rotation={[0, 0.3, 0]} castShadow receiveShadow><boxGeometry args={[0.85, 0.42, 0.6]} /></mesh>
      <Labourer action="hammer" p={[BX + 1.04, CREST_Y, 4.72]} ry={Math.PI - 0.1} t={t} seed={5} phase={0.4} />
      <Labourer action="hammer" p={[BX + 2.3, CREST_Y, 2.9]} ry={-1.9} t={t} seed={6} phase={0.75} />
      <mesh material={M.stone} position={[BX + 1.75, CREST_Y + 0.2, 2.75]} rotation={[0, 0.1, 0]} castShadow receiveShadow><boxGeometry args={[0.75, 0.4, 0.55]} /></mesh>
      {/* a man spreading lime with a mamoty; a lime carrier */}
      <Labourer action="dig" p={[BX - 3.2, Y0, 4.4]} ry={2.4} t={t} seed={7} phase={0.3} />
      <Labourer action="carry" p={[BX + 4.2, CREST_Y, 0.9]} ry={1.5} t={t} seed={8} phase={0.5} />
      <Basket p={[BX - 0.55, Y0 + 0.02, 4.2]} m={X.basket} fill={X.lime} r={0.3} />
      <Basket p={[BX + 0.6, CREST_Y, 1.3]} m={X.basket} fill={X.lime} r={0.27} rot={[0, 0.5, 0]} />
      {/* the plumb line: a timber stand on the laid course, the line hanging down the course end */}
      <Pole a={[BX + 0.3, CREST_Y, 2.2]} b={[BX + 0.3, CREST_Y + 1.02, 2.2]} r={0.03} m={X.timber} />
      <Pole a={[BX + 0.3, CREST_Y + 0.98, 2.2]} b={[plumb[0] - 0.02, plumb[1], plumb[2]]} r={0.025} m={X.timber} />
      <mesh material={X.timber} position={[BX + 0.3, CREST_Y + 0.03, 2.2]} castShadow><boxGeometry args={[0.35, 0.06, 0.35]} /></mesh>
      <Pole a={plumb} b={[plumb[0] + swing, Y0 + 0.28, plumb[2]]} r={0.004} m={X.rope} seg={4} />
      <mesh material={X.bob} position={[plumb[0] + swing, Y0 + 0.2, plumb[2]]} rotation={[Math.PI, 0, 0]} castShadow><coneGeometry args={[0.035, 0.12, 12]} /></mesh>
      <Rocks pts={chips} m={M.stone} seed={9} flat={0.5} />
      {/* a shallow timber lime pan */}
      <group position={[BX - 0.9, Y0 + 0.02, 4.9]} rotation={[0, 0.3, 0]}>
        <mesh material={X.timber} position={[0, 0.06, 0]} castShadow receiveShadow><boxGeometry args={[1.0, 0.12, 0.6]} /></mesh>
        <mesh material={X.lime} position={[0, 0.125, 0]}><boxGeometry args={[0.9, 0.01, 0.5]} /></mesh>
      </group>
      <Plume p={[BX, CREST_Y + 0.3, 3.5]} t={t} n={40} rise={1.5} spread={3} size={0.8} life={6} wind={[0.4, 0.1, 0.3]} color="#EFE4D2" opacity={0.08} seed={14} />
      {/* dry season: the bed upstream is bare sand; a temporary sand bund far off holds the low river channel away */}
      <mesh material={M.sand} position={[60, 0, -34]} rotation={[0, 0, Math.PI / 2]} scale={[0.45, 1, 1]} castShadow receiveShadow><cylinderGeometry args={[2.6, 2.6, 400, 24, 1]} /></mesh>
      <RealWater a={ka} y={0.45} z0={-700} z1={-36} x0={-400} x1={800} t={t} sun={sun} color="#34503F" distortion={2} size={0.7} speed={0.7} />
    </>
  );
};
