// "Why it holds" and "The wall": the anicut cut open across the river (section as completed, 1852 drawing).
//  - SandScene: the whole low, wide section - the river held at the crest, the sheet down the concave slope, the
//    rough-stone apron, and the river's own sand confined between the two rows of wells (front wall / toe), glowing;
//    seepage streams in the sand run in from upstream, from the tailwater and deep under the work, and stop at the
//    wells and walls.
//  - BodyScene: close on the crest - the 4 ft skin of rubble in lime under its cut-stone cover, the sand core, the
//    front wall on its 6 ft well, the 19 ft dimension across the crest, cast-iron posts on the upstream edge.
import React, { useMemo } from "react";
import { KalLight, sunDir } from "../../../../kaleshwaram/src/env";
import { Plume } from "../../../../steel/src/life";
import { SceneProps } from "../../kit";
import { Anicut, CREST_Y, FRONT, SHAPES, WELLS, WELL_DEPTH, Z_CREST, useAnicutMats } from "./anicut";
import { DimLine, Fill, GlowLine, P2, Path, Seep, inPoly } from "./parts";
import * as THREE from "three";
import { rnd } from "../../../../steel/src/kit";

const UPF = -FRONT.foot - 0.06;    // the faces the water meets
const SEEP: Path[] = [
  // from upstream, into the front wall and its wells
  { pts: [[-12, -0.3], [-7, -0.5], [-3, -0.4], [UPF, -0.25]], n: 6, speed: 1.0 },
  { pts: [[-14, -1.6], [-8, -1.5], [-3.5, -1.1], [UPF, -0.9]], n: 7, speed: 1.05, phase: 0.3 },
  { pts: [[-15, -3.0], [-8, -2.9], [-3, -2.2], [UPF, -1.6]], n: 7, speed: 0.95, phase: 0.6 },
  // deep streams running under the work, bending up to stop under the wells
  { pts: [[-16, -4.6], [-8, -4.7], [-2, -4.0], [0.6, -2.0]], n: 8, speed: 0.9, phase: 0.15 },
  { pts: [[-17, -6.4], [-6, -6.6], [4, -6.4], [10, -5.2], [13.0, -3.6], [WELLS.rear, -WELL_DEPTH - 0.1]], n: 12, speed: 1.0, phase: 0.45 },
  { pts: [[-18, -8.6], [-8, -8.8], [2, -8.4], [9, -7.0], [12.6, -4.6], [13.4, -WELL_DEPTH - 0.1]], n: 12, speed: 0.95, phase: 0.75 },
  { pts: [[-18, -10.8], [-6, -11.0], [-1, -9.0], [0.4, -5.0], [0.6, -WELL_DEPTH - 0.1]], n: 10, speed: 0.9, phase: 0.3 },
  // the long way round: deep under both rows of wells and up again into the bed downstream (upstream -> downstream)
  { pts: [[-18, -5.0], [-6, -5.4], [4, -5.6], [12, -5.2], [17, -4.0], [22, -2.2], [27, -0.6]], n: 12, speed: 1.0, phase: 0.2 },
  { pts: [[-19, -7.4], [-6, -7.8], [6, -7.8], [15, -6.8], [21, -4.6], [27, -2.0], [32, -0.5]], n: 13, speed: 0.95, phase: 0.55 },
];
// a thin smooth sheet over the crest and down the S-curved slope: a touch of white where it tips over the edge and at
// the toe, otherwise clear water with flow streaks (no ribs)
const THIN = (f: number) => (f < 0.1 ? 0 : f < 0.22 ? 0.22 * Math.sin(((f - 0.1) / 0.12) * Math.PI) : f > 0.9 ? 0.25 * ((f - 0.9) / 0.1) : 0.03);
export const SandScene: React.FC<SceneProps> = ({ sa, ka, dt, cam, t, L }) => {
  const az = L.az ?? 1.82, sun = useMemo(() => sunDir(ka, az, 0.32), [ka, az]);
  const M = useAnicutMats(sa, dt, [0, 0, 0], "#EAD6B8", { wetK: 0.3, deepK: 1.0, key: "-lite" });
  const k = 0.8 + 0.12 * Math.sin(t * 2.2);
  (M.locked.userData.u.uGlow.value as { setRGB: (r: number, g: number, b: number) => void }).setRGB(1.0 * k, 0.55 * k, 0.16 * k);
  const outline = useMemo(() => SHAPES.locked.map(([z, y]) => [-0.03, y, z] as [number, number, number]), []);
  return (
    <>
      <KalLight a={ka} at={cam} az={az} span={30} minEl={0.32} sun={3.8} exposure={L.exposure ?? 0.82} />
      <Fill cam={cam} k={0.95} color="#C8D2E6" />
      <Plume p={[10, 0.9, 16]} t={t} n={70} rise={2.5} spread={20} size={3} life={6} wind={[1.5, 0, 2]} color="#FFFFFF" opacity={0.1} seed={6} />
      <Anicut sa={sa} dt={dt} ka={ka} t={t} mats={M} sun={sun} XB={50} XR={40} sheetOpacity={0.62} boulders nRocks={3200} rapids={false} tw={0.12} foam={THIN} />
      <GlowLine pts={[...outline, outline[0]]} r={0.045} color={[2.4, 1.25, 0.4]} />
      <Seep paths={SEEP} t={t} size={1.5} color={[0.25, 0.95, 1.8]} />
      {/* the wells and walls stop it: a cool line on the faces the water meets */}
      <GlowLine pts={[[-0.04, FRONT.foot, UPF + 0.02], [-0.04, -WELL_DEPTH, UPF + 0.02]]} r={0.04} color={[0.2, 0.8, 1.5]} />
    </>
  );
};

export const BodyScene: React.FC<SceneProps> = ({ sa, ka, dt, cam, t, L }) => {
  const az = L.az ?? 1.8, sun = useMemo(() => sunDir(ka, az, 0.32), [ka, az]);
  const M = useAnicutMats(sa, dt, [0, 0, 0], "#EAD6B8", { wetK: 0.35, deepK: 1.0, key: "-lite" });
  return (
    <>
      <KalLight a={ka} at={cam} az={az} span={22} minEl={0.32} sun={3.8} exposure={L.exposure ?? 0.82} />
      <Fill cam={cam} k={0.7} color="#C8D2E6" />
      <Plume p={[8, 2.5, 6]} t={t} n={50} rise={3} spread={14} size={2.4} life={8} wind={[1, 0, 1.5]} color="#FFE2B8" opacity={0.07} seed={8} />
      <Anicut sa={sa} dt={dt} ka={ka} t={t} mats={M} sun={sun} XB={45} XR={70} nRocks={5200} boulders rapids={false} tw={0.12} sheetOpacity={0.62} foam={THIN} />
      <DimLine xd={-0.3} y={CREST_Y + 1.0} z0={0} z1={Z_CREST} down={0.85} w={0.045} />
    </>
  );
};

// sand-close: close on the cut face where the river sand is trapped behind the front wall, under the skin - real grains
// (quartz, dark mineral, red-brown, shell bits) standing proud of the face, the front wall's rubble and its well at the
// left, a soft warm glow on the locked sand.
const Grains: React.FC<{ poly: P2[]; z0: number; z1: number; y0: number; y1: number; n: number; seed?: number }> = ({ poly, z0, z1, y0, y1, n, seed = 5 }) => {
  const mesh = useMemo(() => {
    const R = rnd(seed), g = new THREE.IcosahedronGeometry(1, 1), m = new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.9, metalness: 0, envMapIntensity: 0.4 });
    const list: THREE.Matrix4[] = [], cols: THREE.Color[] = [], o = new THREE.Object3D();
    for (let i = 0; i < n * 3 && list.length < n; i++) {
      const z = z0 + R() * (z1 - z0), y = y0 + R() * (y1 - y0);
      if (!inPoly(poly, z, y) || !inPoly(poly, z - 0.04, y) || !inPoly(poly, z + 0.04, y)) continue;
      const big = R() < 0.03, r = big ? 0.005 + R() * 0.007 : 0.0022 + Math.pow(R(), 2) * 0.004;
      o.position.set(-0.002 - r * 0.25, y, z); o.rotation.set(R() * 6, R() * 6, R() * 6); o.scale.set(r * 0.5, r * (0.8 + R() * 0.4), r * (0.8 + R() * 0.5)); o.updateMatrix(); list.push(o.matrix.clone());
      const w = R(), c = (0.75 + R() * 0.35) * 0.62;
      cols.push(w < 0.6 ? new THREE.Color(c * 0.72, c * 0.58, c * 0.4) : w < 0.75 ? new THREE.Color(c * 0.8, c * 0.72, c * 0.58) : w < 0.88 ? new THREE.Color(c * 0.7, c * 0.45, c * 0.3) : w < 0.99 ? new THREE.Color(c * 0.3, c * 0.28, c * 0.27) : new THREE.Color(0.85, 0.82, 0.76));
    }
    const im = new THREE.InstancedMesh(g, m, list.length); list.forEach((q, i) => { im.setMatrixAt(i, q); im.setColorAt(i, cols[i]); });
    im.castShadow = false; im.receiveShadow = true; return im;
  }, [poly, z0, z1, y0, y1, n, seed]);
  return <primitive object={mesh} />;
};
export const SandCloseScene: React.FC<SceneProps> = ({ sa, ka, dt, cam, t, L }) => {
  const az = L.az ?? 1.7, sun = useMemo(() => sunDir(ka, az, 0.32), [ka, az]);
  const M = useAnicutMats(sa, dt, [0, 0, 0], "#E2CCAE", { wetK: 0.55, deepK: 0.95, scale: 0.7, key: "-close", shell: 0.12 });
  const k = 0.32 + 0.06 * Math.sin(t * 2.2);
  (M.locked.userData.u.uGlow.value as { setRGB: (r: number, g: number, b: number) => void }).setRGB(1.0 * k, 0.55 * k, 0.16 * k);
  const outline = useMemo(() => SHAPES.locked.map(([z, y]) => [-0.012, y, z] as [number, number, number]), []);
  return (
    <>
      <KalLight a={ka} at={cam} az={az} span={10} minEl={0.34} sun={3.6} exposure={L.exposure ?? 0.86} />
      <Fill cam={cam} k={0.6} color="#C8D2E6" />
      <Anicut sa={sa} dt={dt} ka={ka} t={t} mats={M} sun={sun} XB={30} XR={30} nRocks={1600} sheetOpacity={0.7} />
      <Grains poly={SHAPES.locked} z0={1.2} z1={3.0} y0={-1.2} y1={2.2} n={14000} />
      <GlowLine pts={[...outline, outline[0]]} r={0.018} color={[2.2, 1.15, 0.38]} />
    </>
  );
};
