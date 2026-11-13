// The lime kilns built for the works (W pp.20, 34: before this the locals "burn their lime in heaps on the open ground,
// not even using a kiln"). A squat round draw-kiln of brick, mud-and-lime plastered, cracked and streaked white (refs
// 71, 72): limestone and fuel are tipped in at the top in layers, the fire burns at the bottom, and burnt white lime
// (quicklime) is raked out of the draw hole at the foot. Kiln-cut: the same kiln with a quarter cut away like a cake.
// Kiln size, ramp and draw-hole hood are illustrative.
import React, { useMemo } from "react";
import * as THREE from "three";
import { Plume } from "../../../../steel/src/life";
import { rnd } from "../../../../steel/src/kit";
import { KalLight } from "../../../../kaleshwaram/src/env";
import { SceneProps } from "../../kit";
import { Labourer, labourerTravel } from "../../people";
import { Pole, Rocks, RoundTree, pilePts, rockGeoSmooth } from "../works/common";
import { KZ, P3, QM, cycU, fr, kilnPlaster, kilnPlasterAlpha, kilnStrata, liftPoint, phaseFor, toWorld, useQMats } from "./common";

const H = 2.8, R_IN = 0.82;
const rOut = (y: number) => 1.3 + 0.03 * Math.sin((Math.PI * y) / H) - 0.2 * (y / H) + 0.012 * Math.sin(y * 9.3);
const FILL_TOP = 2.55;
const CH = { w: 0.5, h: 0.62 };   // the draw hole

const outerPts = (dr = 0) => Array.from({ length: 29 }, (_, i) => new THREE.Vector2(rOut((i / 28) * H) + dr, (i / 28) * H));
// the kiln wall as separate lathes (outer, inner, rim) so every edge is crisp; phi range for the cake cut
function wallGeos(p0: number, pl: number) {
  const outer = new THREE.LatheGeometry(outerPts(), 72, p0, pl);
  const inner = new THREE.LatheGeometry([new THREE.Vector2(R_IN, H), new THREE.Vector2(R_IN, 0)], 72, p0, pl);
  const rimP = [new THREE.Vector2(R_IN, H), new THREE.Vector2((R_IN + rOut(H)) / 2, H + 0.04), new THREE.Vector2(rOut(H), H)];
  const rim = new THREE.LatheGeometry(rimP.reverse(), 72, p0, pl);
  const plaster = new THREE.LatheGeometry(outerPts(0.022).slice(3), 72, p0, pl);
  return { outer, inner, rim, plaster };
}
// a cut face at angle phi of a shape drawn in (r, y)
function capAt(shape: THREE.Shape, phi: number) { const g = new THREE.ShapeGeometry(shape, 4); g.rotateY(phi - Math.PI / 2); return g; }
function wallShape(notch: boolean) {
  const s = new THREE.Shape(), y0 = notch ? CH.h : 0;
  s.moveTo(R_IN, y0); for (let i = 0; i <= 28; i++) { const y = (i / 28) * H; if (y >= y0) s.lineTo(rOut(y), y); }
  s.lineTo(R_IN, H); s.closePath(); return s;
}
function fillShape() { const s = new THREE.Shape(); s.moveTo(0, 0.0); s.lineTo(R_IN, 0.0); s.lineTo(R_IN, FILL_TOP); s.quadraticCurveTo(R_IN * 0.5, FILL_TOP + 0.08, 0, FILL_TOP + 0.14); s.closePath(); return s; }
// the hood around the draw hole: a brick block with an arched opening, projecting from the foot of the kiln
function hoodGeo(half: boolean) {
  const w = 0.95, h = 1.0, s = new THREE.Shape();
  s.moveTo(half ? 0 : -w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(half ? 0 : -w / 2, h); s.closePath();
  if (!half) { const a = new THREE.Path(); a.moveTo(-CH.w / 2, 0); a.lineTo(CH.w / 2, 0); a.lineTo(CH.w / 2, CH.h - CH.w / 2); a.absarc(0, CH.h - CH.w / 2, CH.w / 2, 0, Math.PI, false); a.lineTo(-CH.w / 2, 0); s.holes.push(a); }
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.6, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 12 });
  g.translate(0, 0, rOut(0) - 0.2); return g;
}

export function useKilnMats(m: QM) {
  return useMemo(() => {
    const pm = kilnPlaster().clone(), pa = kilnPlasterAlpha().clone(); pm.repeat.set(3, 1); pa.repeat.set(3, 1); pm.needsUpdate = pa.needsUpdate = true;
    const pn = m.rockN.clone(); pn.wrapS = pn.wrapT = THREE.RepeatWrapping; pn.repeat.set(6, 2); pn.needsUpdate = true;
    const plaster = new THREE.MeshStandardMaterial({ map: pm, alphaMap: pa, alphaTest: 0.5, normalMap: pn, normalScale: new THREE.Vector2(1.2, 1.2), roughness: 0.95, side: THREE.DoubleSide, color: "#E6D9C6", envMapIntensity: 0.5 });
    const brickCut = m.brick.clone(); brickCut.onBeforeCompile = m.brick.onBeforeCompile; brickCut.customProgramCacheKey = () => "tri-brick-ds"; brickCut.side = THREE.DoubleSide;
    const lining = m.brick.clone(); lining.onBeforeCompile = m.brick.onBeforeCompile; lining.customProgramCacheKey = () => "tri-brick-lining"; lining.color.set("#7A5E50"); lining.side = THREE.DoubleSide;
    const st = kilnStrata(false).clone(), se = kilnStrata(true).clone();
    for (const x of [st, se]) { x.repeat.set(1 / R_IN, 1 / (FILL_TOP + 0.14)); x.wrapS = x.wrapT = THREE.ClampToEdgeWrapping; x.needsUpdate = true; }
    const strata = new THREE.MeshStandardMaterial({ map: st, emissiveMap: se, emissive: "#FFFFFF", emissiveIntensity: 2.2, roughness: 0.95, side: THREE.DoubleSide });
    const hole = new THREE.MeshStandardMaterial({ color: "#120806", emissive: "#FF5A14", emissiveIntensity: 0.7, roughness: 1 });
    const wash = m.rubble.clone(); wash.onBeforeCompile = m.rubble.onBeforeCompile; wash.customProgramCacheKey = () => "tri-rubble-wash"; wash.color.set("#F3ECE2");
    return { plaster, brickCut, lining, strata, hole, wash };
  }, [m]);
}

const lumpGeo = rockGeoSmooth(3, 1);
// lumps on/at a cut face: they sit just inside the face so they bulge out of it like a real broken charge
function faceLumps(phi: number, inward: [number, number], seed: number, n: number) {
  const R = rnd(seed), groups: Record<string, number[][]> = { stone: [], fuel: [], lime: [], fire: [] };
  const ax = Math.sin(phi), az = Math.cos(phi), Ht = FILL_TOP + 0.14;
  for (let i = 0; i < n; i++) {
    const r = 0.05 + R() * (R_IN - 0.1), y = 0.03 + R() * (FILL_TOP - 0.05), v = y / Ht;
    let k = "stone";
    if (v < KZ.fireTop) k = R() < 0.45 ? "fire" : "lime"; else if (v < KZ.burnTop) k = R() < 0.75 ? "lime" : "fuel";
    else { const L = KZ.layers; for (let j = 0; j < L.length - 1; j++) if (v >= L[j] && v < L[j + 1]) k = j % 2 === 0 ? "fuel" : "stone"; }
    const s = k === "fuel" ? 0.035 + R() * 0.03 : 0.05 + R() * 0.045, d = s * 0.55;
    groups[k].push([r * ax + inward[0] * d, y, r * az + inward[1] * d, s]);
  }
  return groups;
}

// the kiln itself; cut = a quarter removed between phi 0 (+z) and pi/2 (+x)
export const KilnBody: React.FC<{ m: QM; km: ReturnType<typeof useKilnMats>; t: number; cut?: boolean }> = ({ m, km, t, cut }) => {
  const p0 = cut ? Math.PI / 2 : 0, pl = cut ? Math.PI * 1.5 : Math.PI * 2;
  const g = useMemo(() => wallGeos(p0, pl), [p0, pl]);
  const caps = useMemo(() => cut ? { wA: capAt(wallShape(true), 0), wB: capAt(wallShape(false), Math.PI / 2), fA: capAt(fillShape(), 0), fB: capAt(fillShape(), Math.PI / 2), fill: new THREE.LatheGeometry([new THREE.Vector2(0, FILL_TOP + 0.14), new THREE.Vector2(R_IN * 0.5, FILL_TOP + 0.08), new THREE.Vector2(R_IN, FILL_TOP)], 48, p0, pl) } : null, [cut, p0, pl]);
  const hood = useMemo(() => hoodGeo(!!cut), [cut]);
  const lumpsA = useMemo(() => cut ? faceLumps(0, [-1, 0], 71, 520) : null, [cut]);
  const lumpsB = useMemo(() => cut ? faceLumps(Math.PI / 2, [0, -1], 72, 520) : null, [cut]);
  // the charge's top: limestone lumps and a little fuel in the open mouth
  const topPts = useMemo(() => { const R = rnd(81), o: number[][] = []; for (let i = 0; i < 160; i++) { const a = R() * Math.PI * 2, r = Math.sqrt(R()) * (R_IN - 0.06); if (cut && a < Math.PI / 2 + 0.05) continue; const y = FILL_TOP + 0.14 * (1 - (r / R_IN) ** 2) + 0.02; o.push([r * Math.sin(a), y, r * Math.cos(a), 0.05 + R() * 0.05]); } return o; }, [cut]);
  // burnt lime and coals spilling at the draw hole
  const mouth = useMemo(() => pilePts([0, 0, rOut(0) + 0.65], 0.6, 0.28, 120, 91, 0.04, 0.09, 1.3).filter((p) => !cut || p[0] < 0), [cut]);
  const coals = useMemo(() => pilePts([0, 0, rOut(0) + 0.15], 0.22, 0.1, 30, 92, 0.03, 0.06).filter((p) => !cut || p[0] < 0), [cut]);
  // lumps of burnt lime sliding out along the channel floor (the charge sinks as lime is drawn)
  const slide = Array.from({ length: 10 }, (_, i) => { const u = fr(t * 0.18 + i / 10); return [cut ? -0.12 + (i % 3) * 0.04 : -0.15 + (i % 4) * 0.1, 0.06 + 0.25 * (1 - u) * (1 - u), 0.25 + u * (rOut(0) + 0.45), 0.045 + (i % 3) * 0.012]; });
  return (
    <group>
      <mesh geometry={g.outer} material={km.wash} castShadow receiveShadow />
      <mesh geometry={g.plaster} material={km.plaster} castShadow receiveShadow />
      <mesh geometry={g.inner} material={km.lining} receiveShadow />
      <mesh geometry={g.rim} material={m.mortarDry} castShadow receiveShadow />
      {/* iron bands round the drum (ref 71) */}
      <mesh geometry={hood} material={m.brick} castShadow receiveShadow />
      {!cut ? <mesh position={[0, 0, rOut(0) - 0.12]} material={km.hole}><boxGeometry args={[CH.w, CH.h * 2 - 0.1, 0.02]} /></mesh> : null}
      <Rocks pts={mouth} m={m.quick} seed={93} geo={lumpGeo} />
      <Plume p={[0, 0.15, rOut(0) + 0.7]} t={t} n={30} rise={0.35} spread={0.7} size={0.3} life={2.2} wind={[0.3, 0.05, 0.2]} color="#F7F5F0" opacity={0.22} seed={96} />
      <Rocks pts={coals} m={m.emberHot} seed={94} />
      <Rocks pts={topPts} m={m.limeStone} seed={95} geo={lumpGeo} />
      {slide.map(([x, y, z, s], i) => <mesh key={i} geometry={lumpGeo} material={i % 5 === 0 ? m.ember : m.quick} position={[x, y, z]} scale={s} rotation={[i, t * 0.5 + i, 0]} castShadow />)}
      {caps && lumpsA && lumpsB ? (
        <>
          <mesh geometry={caps.wA} material={km.brickCut} castShadow receiveShadow />
          <mesh geometry={caps.wB} material={km.brickCut} castShadow receiveShadow />
          <mesh geometry={caps.fA} material={km.strata} />
          <mesh geometry={caps.fB} material={km.strata} />
          <mesh geometry={caps.fill} material={m.limeStone} receiveShadow />
          {/* the channel's floor and back wall under the cut, glowing at the fire end */}
          <mesh position={[-0.13, 0.005, (R_IN + rOut(0)) / 2]} rotation={[-Math.PI / 2, 0, 0]} material={m.char}><planeGeometry args={[0.26, rOut(0) - R_IN + 0.3]} /></mesh>
          <mesh position={[-0.26, CH.h / 2, (R_IN + rOut(0)) / 2 + 0.1]} rotation={[0, Math.PI / 2, 0]} material={km.lining}><planeGeometry args={[rOut(0) - R_IN + 0.6, CH.h]} /></mesh>
          {(["stone", "fuel", "lime", "fire"] as const).map((k) => <Rocks key={`a${k}`} pts={lumpsA[k]} m={k === "stone" ? m.limeStone : k === "fuel" ? m.char : k === "lime" ? m.lime : m.emberHot} seed={k.length + 3} geo={lumpGeo} flat={0.8} />)}
          {(["stone", "fuel", "lime", "fire"] as const).map((k) => <Rocks key={`b${k}`} pts={lumpsB[k]} m={k === "stone" ? m.limeStone : k === "fuel" ? m.char : k === "lime" ? m.lime : m.emberHot} seed={k.length + 7} geo={lumpGeo} flat={0.8} />)}
        </>
      ) : null}
      <pointLight position={cut ? [0.3, 0.3, 0.3] : [0, 0.35, rOut(0) + 0.5]} color="#FF7A2A" intensity={cut ? 3 : 4} distance={cut ? 2.2 : 2.8} decay={2} />
      {/* smoke and heat from the mouth */}
      <Plume p={[0, FILL_TOP + 0.3, 0]} t={t} n={90} rise={9} spread={1.6} size={1.5} life={7} wind={[1.6, 0, -1.0]} color="#B6ADA4" opacity={0.5} seed={77} />
      <Plume p={[0, FILL_TOP + 0.2, 0]} t={t + 3} n={40} rise={3} spread={1.0} size={0.8} life={3} wind={[0.5, 0, -0.3]} color="#D6CEC4" opacity={0.35} seed={78} />
    </group>
  );
};

// the yard around the kiln: an earth ramp to the rim, heaps of limestone and fuel, a second kiln smoking beyond
const KilnYard: React.FC<{ m: QM; km: ReturnType<typeof useKilnMats>; t: number }> = ({ m, km, t }) => {
  const stoneHeap = useMemo(() => pilePts([-3.2, 0, 1.4], 1.3, 0.8, 220, 101, 0.07, 0.15), []);
  const fuelHeap = useMemo(() => pilePts([3.0, 0, -1.6], 1.1, 0.6, 160, 102, 0.05, 0.11), []);
  const logs = useMemo(() => { const R = rnd(103), o: { a: P3; b: P3 }[] = []; for (let i = 0; i < 26; i++) { const x = 2.4 + R() * 1.6, z = 0.6 + R() * 0.8, y = 0.05 + Math.floor(i / 7) * 0.09, a = R() * 0.5; o.push({ a: [x - Math.cos(a) * 0.6, y, z - Math.sin(a) * 0.6], b: [x + Math.cos(a) * 0.6, y, z + Math.sin(a) * 0.6] }); } return o; }, []);
  const chips = useMemo(() => { const R = rnd(104), o: number[][] = []; for (let i = 0; i < 1400; i++) o.push([-6 + R() * 12, 0, -4 + R() * 9, 0.01 + R() * R() * 0.05]); return o; }, []);
  // ramp: a packed-earth slope from the ground up to a ledge under the rim, behind-left of the kiln
  const ramp = useMemo(() => { const g = new THREE.BoxGeometry(1.2, 1, 4.2, 4, 1, 12); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), y = p.getY(i); const top = 2.2 * (z + 2.1) / 4.2; p.setY(i, y > 0 ? top + 0.04 * Math.sin(z * 7 + p.getX(i) * 5) : -0.1); } g.computeVertexNormals(); return g; }, []);
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={m.groundSand} receiveShadow><planeGeometry args={[200, 200]} /></mesh>
      <Rocks pts={chips} m={m.lime} seed={105} flat={0.5} />
      <group position={[-1.75, 0, -2.1]} rotation={[0, -0.5, 0]}><mesh geometry={ramp} material={m.earth} castShadow receiveShadow /></group>
      <mesh position={[-1.5, 1.1, -0.5]} rotation={[0, -0.5, 0]} material={m.earth} castShadow receiveShadow><boxGeometry args={[0.9, 2.2, 0.9]} /></mesh>
      <Rocks pts={stoneHeap} m={m.limeStone} seed={106} geo={lumpGeo} />
      <Rocks pts={fuelHeap} m={m.char} seed={107} />
      {logs.map((l, i) => <Pole key={i} a={l.a} b={l.b} r={0.045} m={m.bark} />)}
      <group position={[-5.5, 0, -9]} scale={0.95}><KilnBody m={m} km={km} t={t + 2} /></group>
      <RoundTree p={[10, 0, -18]} h={7} trunk={m.trunk} leaf={m.leaf2} seed={7} />
    </>
  );
};

// the men: one tipping a basket of limestone in at the rim, one coming up the ramp with a head load, one raking
// white lime out of the draw hole with a mamoty, one lifting a basket of lime
const KilnMen: React.FC<{ m: QM; t: number; t0: number; cut?: boolean }> = ({ m, t, t0, cut }) => {
  const tipP: P3 = [-1.38, 2.2, -0.56], tipRy = Math.atan2(1.38, 0.56);
  const uTip = cycU("lift", t, phaseFor("lift", 0.36, t0, 1, 41), 1, 41);
  const [by, bz] = liftPoint(Math.min(uTip, 0.39));
  const bw = toWorld(tipP, tipRy, [0, by, bz]);
  const pour = Array.from({ length: 7 }, (_, i) => { const a = fr(t * 0.9 + i / 7); return [bw[0] + 0.6 * Math.sin(tipRy) + (i % 3 - 1) * 0.06, bw[1] - 0.05 - 2.6 * a * a, bw[2] + 0.6 * Math.cos(tipRy) + (i % 2) * 0.05, 0.05 + (i % 3) * 0.01]; });
  const rakeP: P3 = [1.2, 0, 2.0];
  const lp: P3 = [2.3, 0, 0.5], lry = -2.0;
  const [ly, lz] = liftPoint(cycU("lift", t, phaseFor("lift", 0.22, t0, 1, 44), 1, 44));
  const lb = toWorld(lp, lry, [0, ly, lz]);
  const limePts = useMemo(() => pilePts([0, 0.06, 0], 0.2, 0.12, 14, 45, 0.05, 0.08), []);
  const rampRy = -0.5 + Math.PI, rampBase: P3 = [-0.2, 0, -4.0];
  return (
    <>
      <Labourer action="lift" p={tipP} ry={tipRy} t={Math.min(t, t0 + 0.4)} seed={41} phase={phaseFor("lift", 0.36, t0, 1, 41)} prop={false} tint={{ dhoti: "#EDE4D6", turban: "#F2EBDF" }} />
      <group position={toWorld(tipP, tipRy, [0, by + 0.05, bz + 0.18])} rotation={[0, tipRy, 0]}>
        <group rotation={[1.0, 0, 0]}>
          <mesh material={m.basket} castShadow><cylinderGeometry args={[0.3, 0.17, 0.17, 18, 1, true]} /></mesh>
          <Rocks pts={limePts} m={m.limeStone} seed={46} geo={lumpGeo} />
        </group>
      </group>
      {pour.map(([x, y, z, s], i) => y > FILL_TOP ? <mesh key={i} geometry={lumpGeo} material={m.limeStone} position={[x, y, z]} scale={s} rotation={[i, i * 2, t * 3]} castShadow /> : null)}
      {!cut ? <Labourer action="carry" p={toWorld(rampBase, rampRy, [0, 0, 0])} ry={-0.5 + Math.PI} t={t} seed={42} phase={0.3} /> : null}
      <Labourer action="dig" p={rakeP} ry={Math.atan2(-1.2, -0.3)} t={t} seed={43} phase={0.1} speed={0.8} tint={{ dhoti: "#E4D6C2", turban: "#B0462C" }} />
      {cut ? null : <><Labourer action="lift" p={lp} ry={lry} t={t} seed={44} phase={phaseFor("lift", 0.22, t0, 1, 44)} prop={false} tint={{ dhoti: "#F2EADC", turban: "#EDE5D8" }} />
      <group position={lb}>
        <mesh material={m.basket} castShadow><cylinderGeometry args={[0.3, 0.17, 0.17, 18, 1, true]} /></mesh>
        <Rocks pts={limePts} m={m.quick} seed={47} geo={lumpGeo} />
      </group></>}
      {/* lime dust where the rake drags */}
      <Plume p={[0.2, 0.1, rOut(0) + 0.6]} t={t} n={40} rise={0.6} spread={0.8} size={0.35} life={2.4} wind={[0.5, 0.1, 0.2]} color="#F2EEE6" opacity={0.3} seed={48} />
    </>
  );
};

export const KilnOutScene: React.FC<SceneProps> = (props) => {
  const { ka, cam, t } = props, m = useQMats(props), km = useKilnMats(m);
  void labourerTravel;
  return (
    <>
      <KalLight a={ka} at={cam} az={-0.9} span={8} sun={3.8} exposure={0.78} minEl={0.26} env={0.55} />
      <KilnYard m={m} km={km} t={t} />
      <KilnBody m={m} km={km} t={t} />
      <KilnMen m={m} t={t} t0={props.L.t ?? 3} />
      <Plume p={[0, 1.2, 1.5]} t={t} n={140} rise={1.6} spread={6} size={0.018} life={9} wind={[0.4, 0.2, 0.3]} color="#FFE7B8" opacity={0.9} seed={49} />
    </>
  );
};

export const KilnCutScene: React.FC<SceneProps> = (props) => {
  const { ka, cam, t } = props, m = useQMats(props), km = useKilnMats(m);
  return (
    <>
      <KalLight a={ka} at={cam} az={-0.4} span={8} sun={3.6} exposure={0.8} minEl={0.3} env={0.6} />
      <KilnYard m={m} km={km} t={t} />
      <KilnBody m={m} km={km} t={t} cut />
      <KilnMen m={m} t={t} t0={props.L.t ?? 3} cut />
    </>
  );
};
