// The drawing bookends and the exploded anicut. Every scene is a pure function of t.
//  - TableScene   (drawing-table): the real 1847 plan ("PROPOSED SECTIONS of the GODAVERY ANNICUT") on the drafting
//                                  table, lamp light, dust in the light. (The 1852 "as completed" sheet is the end.)
//  - LiftScene    (drawing-lift):  on the 1847 plan, the revised section's lines stand up off the paper (hinged at its
//                                  drawn base line, downstream to the right as drawn) and
//                                  the section grows back along the work: glowing outline behind, real stone in front.
//  - EndScene     (drawing-end):   the stone section settles back down into the paper; a warm seam where it meets it.
//  - ExplodedScene (exploded-apart / exploded-labelled): one 9 m length, its layers floating apart over a pale floor.
// Desk scenes are in centimetres (the model inside is metres, scaled to the drawing's own scale, 15 px per foot);
// the exploded scene is in metres.
import React, { useMemo } from "react";
import * as THREE from "three";
import { rnd } from "../../../../steel/src/kit";
import { SceneProps } from "../../kit";
import { CREST_Y, WELL_DEPTH, Z_CREST, Z_TOE, slopeY, useAnicutMats } from "../section/anicut";
import { limeMat, stoneMat } from "../section/mats";
import { Clip, GlowLine, P3 } from "../section/parts";
import { AnicutPiece, GhostOutline, TALUS_END, dressedStone } from "./piece";
import { ExplodedSiteScene } from "./site";
import { Divider, Inkwell, LampLight, Pen, Roll, Rule, S_DRAW, SEC1, SetSquare, Sheet, Table, px2paper, useDeskTex } from "./desk";

const cl = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => { const k = cl(x); return k * k * (3 - 2 * k); };
export const SHEET_Y = 0.16, SHEET_RY = 0.035, MODEL_Y = 0.07;
export const HINGE = px2paper(SEC1.X, SEC1.bedY + 6 * 15);           // 1852 sheet: the base line under the first section's wells
// 1847 sheet, "Revised Section proposed": upstream face aligned so the toe meets the drawn toe (15 px per ft), bed 180 px under the crest
export const HINGE47 = px2paper(510, 2145 + 6 * 15);
export const DEPTH = 6.5;                                           // metres of the work grown back from the cut

// paper-local -> world (the sheet is turned by SHEET_RY about y)
export const onSheet = (x: number, y: number, z: number): P3 => { const c = Math.cos(SHEET_RY), s = Math.sin(SHEET_RY); return [x * c + z * s, SHEET_Y + y, -x * s + z * c]; };
// model (metres, anicut axes) -> world, for a section standing upright on the drawing
export const modelToWorld = (x: number, y: number, z: number): P3 => onSheet(HINGE[0] - z * S_DRAW, MODEL_Y + (y + WELL_DEPTH) * S_DRAW, HINGE[1] - x * S_DRAW);

// ---------- dust in the lamp light ----------
const Dust: React.FC<{ t: number; c: P3; r: P3; n?: number; size?: number }> = ({ t, c, r, n = 160, size = 0.05 }) => {
  const { mesh, seeds } = useMemo(() => {
    const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, 1.15, 0.95), transparent: true, opacity: 0.3, depthWrite: false, toneMapped: false });
    const im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 4), m, n); im.frustumCulled = false;
    let s = 17; const R = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    return { mesh: im, seeds: Array.from({ length: n }, () => [R(), R(), R(), R(), R()]) };
  }, [n]);
  const o = new THREE.Object3D();
  seeds.forEach((q, i) => {
    const x = c[0] + (q[0] - 0.5) * 2 * r[0] + Math.sin(t * 0.3 + q[3] * 9) * 0.8, y = c[1] + ((q[1] + t * 0.012 * (0.5 + q[4])) % 1) * r[1], z = c[2] + (q[2] - 0.5) * 2 * r[2] + Math.cos(t * 0.25 + q[4] * 7) * 0.8;
    o.position.set(x, y, z); o.scale.setScalar(size * (0.5 + q[3])); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
  });
  mesh.instanceMatrix.needsUpdate = true;
  return <primitive object={mesh} />;
};

// ---------- the desk with everything on it; `children` stand on the sheet (paper-local) ----------
type Lay = { roll?: [number, number, number]; ink?: [number, number]; pen?: [number, number] };
const Desk: React.FC<SceneProps & { lamp?: P3; k?: number; exposure?: number; lay?: Lay; plan?: boolean; children?: React.ReactNode }> = ({ ka, dt, t, lamp = [-48, 62, -42], k = 1, exposure = 1, lay = {}, plan = false, children }) => {
  const tx = useDeskTex();
  if (!tx) return null;
  return (
    <>
      <LampLight ka={ka} lamp={lamp} at={[0, 0, -8]} k={k} exposure={exposure} />
      <Table dt={dt} />
      {/* the 1847 "proposed sections" sheet under the 1852 drawing, and a blank sheet of notes paper */}
      {/* under the main sheet: in 1847 a blank sheet; at the end the 1847 plan lies under the 1852 drawing */}
      <Sheet map={plan ? null : tx.d1847} tint={plan ? "#DCCBA6" : "#FFFFFF"} fibre={tx.fibre} p={[-12, 0.02, -5]} ry={0.2} curl={{ tl: 0.9, wave: 0.02, edge: 0.0 }} seed={4} />
      <Sheet map={null} fibre={tx.fibre} tint="#D9C7A2" w={21} h={29} p={[24, 0.015, 12]} ry={-0.32} curl={{ br: 0.8, wave: 0.02, edge: 0.0 }} seed={6} />
      <Sheet map={plan ? tx.d1847 : tx.d1852} fibre={tx.fibre} p={[0, SHEET_Y, 0]} ry={SHEET_RY} curl={{ br: 1.4, bl: 0.5, wave: 0.045, edge: 0.1 }} seed={2}>{children}</Sheet>
      <Roll fibre={tx.fibre} map={tx.d1847} p={[(lay.roll ?? [-30, -31, 0.85])[0], 0, (lay.roll ?? [-30, -31, 0.85])[1]]} ry={(lay.roll ?? [-30, -31, 0.85])[2]} />
      <Inkwell p={[(lay.ink ?? [25, -19])[0], 0, (lay.ink ?? [25, -19])[1]]} />
      <Pen p={[(lay.pen ?? [20, -2])[0], SHEET_Y + 0.05, (lay.pen ?? [20, -2])[1]]} ry={2.606} />
      <Divider p={[-9, SHEET_Y + 0.28, 15]} ry={0.55} />
      <SetSquare dt={dt} p={[-36, 0.05, 2]} ry={-0.35} />
      <Rule p={[1.5, SHEET_Y + 0.07, 23.4]} ry={0.03} />
      <Dust t={t} c={[-2, 1, -14]} r={[14, 9, 12]} n={60} size={0.03} />
    </>
  );
};

// ---------- the section standing on the sheet (paper-local), grown `solid` m of stone and `ghost` m of outline ----------
const Standing: React.FC<SceneProps & { alpha: number; solid: number; ghost: number; back?: number; sink?: number; seam?: number; glowK?: number; plan?: boolean }> = ({ sa, dt, alpha, solid, ghost, back = DEPTH, sink = 0, seam = 0, glowK = 1, plan = false }) => {
  const M0 = useAnicutMats(sa, dt, [0, 0, 0], "#FFE6C4", { wetK: 0.1, deepK: 0.9, key: "drw" });
  // under the warm lamp the field materials read too orange: paler dressed stone, lighter sand
  const M = useMemo(() => { M0.locked.color.setRGB(1.3, 1.24, 1.12); M0.sand.color.setRGB(1.25, 1.2, 1.1); (M0.locked.userData.u.uSat as { value: number }).value = 0.55; (M0.sand.userData.u.uSat as { value: number }).value = 0.55; return { ...M0, stone: dressedStone(sa, dt, "#EDE5D6", 0.3, 1.3), rubble: stoneMat(sa, dt, "#E2D5C0", 0.9, 0.45), rock: stoneMat(sa, dt, "#CDBFAA", 1.2, 0.45), lime: limeMat(sa, dt, "#F2EEE6") }; }, [M0, sa, dt]);
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), -(SHEET_Y + MODEL_Y - 0.01)), []);
  const g: [number, number, number] = [1.25 * glowK, 0.62 * glowK, 0.2 * glowK];
  // where the paper cuts the sinking section: the cut level in model metres and how far downstream it reaches
  const yCut = sink - WELL_DEPTH, zCut = yCut <= 0.05 ? TALUS_END + 1.2 : (() => { let z = Z_CREST; while (z < Z_TOE && slopeY(z) > yCut) z += 0.05; return z; })();
  const z0 = yCut <= 0.05 ? -2.2 : -0.3;
  const body = (
    <group position={[(plan ? HINGE47 : HINGE)[0], MODEL_Y, (plan ? HINGE47 : HINGE)[1]]} rotation={[alpha, 0, 0]}>
      {/* 1852 sheet: downstream to the left (mirrored); 1847 plan: downstream to the right. Either way the cut faces the viewer */}
      <group rotation={[0, plan ? Math.PI / 2 : -Math.PI / 2, 0]} scale={plan ? [S_DRAW, S_DRAW, S_DRAW] : [-S_DRAW, S_DRAW, S_DRAW]}>
        <group position={[0, WELL_DEPTH - sink, 0]}>
          {solid > 0.08 ? <group position={[back - solid, 0, 0]}><AnicutPiece M={M} body={M.lime} len={solid} bed nRocks={Math.round(42 * solid)} /></group> : null}
          {ghost > 0.02 && back - solid > 0.02 ? <GhostOutline x0={Math.max(0, Math.min(ghost, back - solid))} x1={0} r={0.055} color={g} /> : null}
          {seam > 0 ? <GlowLine pts={[[0, yCut + 0.03, z0], [0, yCut + 0.03, zCut], [back, yCut + 0.03, zCut], [back, yCut + 0.03, z0], [0, yCut + 0.03, z0]]} r={0.07} color={[1.25 * seam, 0.62 * seam, 0.2 * seam]} /> : null}
        </group>
      </group>
    </group>
  );
  return sink > 0 ? <Clip plane={plane}>{body}</Clip> : body;
};

// dust drifting through the lamplight over the desk (the table shot's life; everything is a function of t)
const Motes: React.FC<{ t: number }> = ({ t }) => {
  const { im, seeds } = React.useMemo(() => {
    const R = rnd(77), seeds = Array.from({ length: 260 }, () => [R(), R(), R(), R()]);
    const im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 4), new THREE.MeshBasicMaterial({ color: "#FFF4DC", transparent: true, opacity: 0.55, depthWrite: false }), seeds.length);
    im.frustumCulled = false; return { im, seeds };
  }, []);
  const o = new THREE.Object3D();
  seeds.forEach(([a, b, c, d], i) => {
    const x = -22 + a * 44 + 3 * Math.sin(t * 0.35 + d * 9), z = -30 + b * 50 + 2 * Math.cos(t * 0.3 + a * 7), y = 2 + ((c * 26 + t * (0.6 + d)) % 26);
    o.position.set(x, y, z); o.scale.setScalar(0.035 + 0.05 * d); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
  });
  im.instanceMatrix.needsUpdate = true;
  return <primitive object={im} />;
};
export const TableScene: React.FC<SceneProps> = (p) => <><Desk {...p} plan lay={{ roll: [10, -29, 0.05], ink: [-10, -18], pen: [20, 10] }} /><Motes t={p.t} /></>;

export const LiftScene: React.FC<SceneProps> = (p) => {
  const { t } = p;
  const up = ease((t - 0.2) / 1.0), grow = ease((t - 0.8) / 1.4), mat = ease((t - 1.3) / 1.6);
  return (
    <Desk {...p} plan exposure={0.95} lay={{ roll: [34, -26, 0.9], ink: [27, -12], pen: [24, 22] }}>
      <Standing {...p} plan alpha={-Math.PI / 2 * (1 - up)} ghost={DEPTH * grow} solid={DEPTH * mat} />
    </Desk>
  );
};

export const EndScene: React.FC<SceneProps> = (p) => {
  const { t } = p;
  const s = 0.26 * ease((t - 0.3) / 2.6);
  return (
    <Desk {...p} k={1.12} exposure={1.0} lamp={[-40, 58, -30]} lay={{ roll: [-27, -30, 0.7], ink: [24, -22] }}>
      <Standing {...p} alpha={0} solid={DEPTH} ghost={DEPTH} sink={s * (CREST_Y + WELL_DEPTH + 0.4)} seam={1.1} glowK={0} />
    </Desk>
  );
};

// ---------- exploded view over the real site (metres): see ./site.tsx ----------
export const explodeAt = (_L: { id: string }, t: number) => 0.15 + 0.85 * ease(t / 2.2);
export const ExplodedScene: React.FC<SceneProps> = (p) => <ExplodedSiteScene {...p} e={explodeAt(p.L, p.t)} />;
