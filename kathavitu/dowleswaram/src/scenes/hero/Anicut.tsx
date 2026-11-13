// The finished anicut's masonry for the hero frame, built in code from the 1852 section (layout.ts): a cut-stone
// skin over the whole section (tri-planar sandstone photo + the world-space detail layer), darker where the water runs
// (crest and the wet slope), a coping course along the upstream edge with the cast-iron grooved posts every 8 ft, the
// rough-stone apron below the toe. The Meshy under-sluice block (round-arched vents, cutwater piers - matches Walch
// plate 8 closely enough) with timber shutters in cast-iron grooves, the divide wall, the training wall in rubble with
// dressed quoins (as the flank wall in the Maddur photo).
import React, { useMemo } from "react";
import * as THREE from "three";
import { HAVE, addDetail, useModel } from "../../../../steel/src/models";
import { rnd } from "../../../../steel/src/kit";
import { DT, TexName, extrudeX, triMat } from "../../kit";
import { Blocks } from "../works/common";
import { APRON_L, BANK_X, BANK_Y, CREST_END, CREST_Y, FAR_X, NEAR_X, POND, POST_STEP, PROF, TAIL, TOE_Y, TOE_Z, US_D, US_H, US_K, US_X0, US_X1, VENT_SILL, VENT_W, VENT_X } from "./layout";

const DM = "dowleswaram/models/";
for (const n of ["undersluice", "country_boat", "stone_blocks", "basket"]) HAVE[DM + n] = true;
for (const n of ["tree1", "tree2", "tree3", "tree4"]) HAVE[n] = true;

// a tri-planar photo material with the world-space detail layer on top (both shader patches chained)
export function stoneTri(dt: DT, kind: TexName, scale: number, tint: string, normal: number, rep = 2.4, amount = 0.5, extra: THREE.MeshStandardMaterialParameters = {}) {
  const m = triMat(dt, kind, scale, tint, normal, extra), tri = m.onBeforeCompile;
  addDetail(m, dt.cutStone[0], 1 / rep, amount);
  const det = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => { tri.call(m, sh, r); det.call(m, sh, r); };
  m.customProgramCacheKey = () => `tri-det-${kind}-${extra.vertexColors ? 1 : 0}`;
  return m;
}
// Meshy stone, matt, with the sandstone photo laid over it in world space every `rep` metres
function meshyStone(src: THREE.Material, detail: THREE.Texture, rep = 2.6, amount = 0.55, tint?: string) {
  const m = (src as THREE.MeshStandardMaterial).clone();
  m.metalness = 0; m.metalnessMap = null; m.roughness = Math.max(0.85, m.roughness); m.envMapIntensity = 0.6;
  if (tint) m.color.multiply(new THREE.Color(tint));
  addDetail(m, detail, 1 / rep, amount);
  return m;
}

// every sub-mesh of a loaded model instanced with the given matrices
export const Inst: React.FC<{ name: string; mats: THREE.Matrix4[]; pre: THREE.Matrix4; mat?: (m: THREE.Material) => THREE.Material; shadow?: boolean }> = ({ name, mats, pre, mat, shadow = true }) => {
  const g = useModel(name);
  const meshes = useMemo(() => {
    if (!g) return [];
    g.updateMatrixWorld(true);
    const out: THREE.InstancedMesh[] = [];
    g.traverse((o) => {
      const me = o as THREE.Mesh; if (!me.isMesh) return;
      const im = new THREE.InstancedMesh(me.geometry, mat ? mat(me.material as THREE.Material) : (me.material as THREE.Material), mats.length);
      im.castShadow = shadow; im.receiveShadow = true; im.frustumCulled = false;
      const local = me.matrixWorld.clone();
      mats.forEach((mt, i) => im.setMatrixAt(i, mt.clone().multiply(pre).multiply(local)));
      im.instanceMatrix.needsUpdate = true; out.push(im);
    });
    return out;
  }, [g, mats, pre, mat, shadow]);
  return <>{meshes.map((im, i) => <primitive key={i} object={im} />)}</>;
};

// ---------- the anicut ----------
function anicutGeo(x0: number, x1: number) {
  const s = new THREE.Shape(); s.moveTo(0, -1.2);
  for (const [z, y] of PROF) s.lineTo(z, y);
  s.lineTo(PROF[PROF.length - 1][0], -1.2); s.lineTo(0, -1.2);
  const g = extrudeX(s, x0, x1).toNonIndexed();
  // darker where the water runs: the crest under its thin sheet, the wet slope, the toe; dry sides stay pale
  const p = g.attributes.position, n = new THREE.Vector3(), col = new Float32Array(p.count * 3);
  g.computeVertexNormals(); const nr = g.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    const z = p.getZ(i), y = p.getY(i); n.fromBufferAttribute(nr, i);
    let c = 0.92;
    if (n.y > 0.3 && z > CREST_END - 0.4) c = 0.62 + 0.1 * Math.max(0, (y - TOE_Y) / (CREST_Y - TOE_Y));
    else if (n.y > 0.3) c = 0.68;
    else if (z < 0.05) c = 0.55;
    col.set([c, c * 0.98, c * 0.96], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return g;
}
// the rough-stone apron: a low heap of loose stone from the toe wall downstream (its surface; boulders on top near us)
function apronGeo(x0: number, x1: number) {
  const s = new THREE.Shape(), z0 = TOE_Z + 0.45, z1 = TOE_Z + APRON_L;
  s.moveTo(z0, -0.8); s.lineTo(z0, TOE_Y - 0.25); s.lineTo(z0 + 2.5, TOE_Y - 0.45); s.lineTo(z0 + 5.5, TAIL - 0.15); s.lineTo(z1, 0.35); s.lineTo(z1 + 2.5, -0.3); s.lineTo(z1 + 2.5, -0.8); s.lineTo(z0, -0.8);
  return extrudeX(s, x0, x1);
}
export const CodeAnicut: React.FC<{ dt: DT; rockM: THREE.Material; tint?: string; posts?: boolean }> = ({ dt, rockM, tint = "#E9D2B4", posts: showPosts = false }) => {   // no iron posts: in 1852 they were still only an estimate
  const m = useMemo(() => ({
    skin: stoneTri(dt, "cutStone", 2.6, tint, 0.9, 2.2, 0.55, { vertexColors: true }),
    coping: stoneTri(dt, "cutStone", 1.6, "#DCC3A2", 1.0, 2.0, 0.5),
    iron: new THREE.MeshStandardMaterial({ color: "#2B2622", metalness: 0.35, roughness: 0.62, envMapIntensity: 0.5 }),
  }), [dt, tint]);
  const geo = useMemo(() => ({ near: anicutGeo(NEAR_X, 0), far: anicutGeo(FAR_X, NEAR_X + 0.02), apNear: apronGeo(NEAR_X, -0.2), apFar: apronGeo(FAR_X, NEAR_X + 0.02) }), []);
  // coping course along the upstream edge (dressed blocks ~3 ft long) and the cast-iron posts every 8 ft
  const coping = useMemo(() => { const R = rnd(29), out: number[][] = []; for (let x = -0.5; x > NEAR_X; x -= 0.95) out.push([x, CREST_Y - 0.12, 0.32, 0.92, 0.3 + R() * 0.03, 0.62, (R() - 0.5) * 0.01]); return out; }, []);
  const posts = useMemo(() => {
    const N = Math.floor(-NEAR_X / POST_STEP), g = new THREE.BoxGeometry(0.13, 0.95, 0.15), im = new THREE.InstancedMesh(g, m.iron, N * 2), o = new THREE.Object3D();
    for (let i = 0; i < N; i++) {
      const x = -1.2 - i * POST_STEP;
      o.position.set(x, CREST_Y + 0.62, 0.32); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); o.updateMatrix(); im.setMatrixAt(i * 2, o.matrix);
      o.position.set(x, CREST_Y + 1.1, 0.32); o.scale.set(1.5, 0.05, 1.4); o.updateMatrix(); im.setMatrixAt(i * 2 + 1, o.matrix);   // cap
    }
    im.castShadow = im.receiveShadow = true; im.computeBoundingSphere(); return im;
  }, [m]);
  return (
    <>
      <mesh geometry={geo.near} material={m.skin} castShadow receiveShadow />
      <mesh geometry={geo.far} material={m.skin} receiveShadow />
      <mesh geometry={geo.apNear} material={rockM} receiveShadow castShadow />
      <mesh geometry={geo.apFar} material={rockM} receiveShadow />
      <Blocks b={coping} m={m.coping} />
      {showPosts ? <primitive object={posts} /> : null}
    </>
  );
};

// one copy of a Meshy model with the sandstone detail (cloned materials), standing at p, turned ry, length L
export const StoneModel: React.FC<{ name: string; L: number; p: [number, number, number]; ry?: number; rep?: number; tint?: string; detail: THREE.Texture }> = ({ name, L, p, ry = 0, rep = 2.4, tint, detail }) => {
  const g = useModel(DM + name);
  const obj = useMemo(() => {
    if (!g) return null;
    const c = g.clone(true);
    c.traverse((o) => { const me = o as THREE.Mesh; if (me.isMesh) { me.material = meshyStone(me.material as THREE.Material, detail, rep, 0.6, tint); me.castShadow = me.receiveShadow = true; } });
    return c;
  }, [g, detail, rep, tint]);
  if (!obj || !g) return null;
  const size = g.userData.size as THREE.Vector3, k = L / Math.max(size.x, size.z);
  return <group position={p} rotation={[0, ry, 0]} scale={k}><primitive object={obj} /></group>;
};

// the under-sluice (cutwaters upstream: the model has them at +z, so it is turned end for end), shutters, walls
// the under-sluice as built (Walch plate 8, ref 11): a solid masonry block the height of the training wall, pierced at
// bed level by a row of small round-arched vents about 6 ft high, timber gates on the upstream face
export const VS = 0.55, VH = 1.95;   // vent sill and height (straight part + the round head)
function lowSluiceGeo() {
  const sh = new THREE.Shape(); sh.moveTo(US_X0, -1.2); sh.lineTo(US_X1, -1.2); sh.lineTo(US_X1, US_H); sh.lineTo(US_X0, US_H); sh.lineTo(US_X0, -1.2);
  for (const x of VENT_X) { const r = VENT_W / 2, h = new THREE.Path(); h.moveTo(x - r, VS); h.lineTo(x - r, VS + VH - r); h.absarc(x, VS + VH - r, r, Math.PI, 0, true); h.lineTo(x + r, VS); h.lineTo(x - r, VS); sh.holes.push(h); }
  const g = new THREE.ExtrudeGeometry(sh, { depth: US_D, bevelEnabled: false, curveSegments: 16 }); g.computeVertexNormals(); return g;
}
export const Sluice: React.FC<{ dt: DT; open: number[]; rubble: THREE.Material; low?: boolean }> = ({ dt, open, rubble, low = false }) => {
  const m = useMemo(() => ({
    wall: stoneTri(dt, "cutStone", 3.0, "#E8D2B6", 0.95),
    coping: stoneTri(dt, "cutStone", 1.6, "#D9C2A2", 1.1),
    quoin: stoneTri(dt, "cutStone", 1.3, "#E6CFAE", 0.9),
    floor: triMat(dt, "rubble", 2.2, "#A89078", 1),
    planks: triMat(dt, "planks", 0.9, "#8A6E54", 1.25),
    iron: new THREE.MeshStandardMaterial({ color: "#2B2622", metalness: 0.35, roughness: 0.6, envMapIntensity: 0.5 }),
  }), [dt]);
  const divide = useMemo(() => {
    const s = new THREE.Shape(), x0 = -0.5, x1 = US_X0 + 0.05, zN = -4, z1 = US_D + 1.2;
    s.moveTo(x0, zN + 1.6); s.lineTo((x0 + x1) / 2, zN); s.lineTo(x1, zN + 1.6); s.lineTo(x1, z1);
    s.absarc((x0 + x1) / 2, z1, (x1 - x0) / 2, 0, Math.PI, false); s.lineTo(x0, zN + 1.6);
    const g = new THREE.ExtrudeGeometry(s, { depth: 4.7, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 2, curveSegments: 16 });
    g.rotateX(Math.PI / 2); g.translate(0, 4.7, 0); g.computeVertexNormals();
    return g;
  }, []);
  // dressed quoins at the downstream corners of the training wall, long and short in alternate courses
  const quoins = useMemo(() => {
    const out: number[][] = [], zE = 8.5, h = 0.42;
    for (let k = 0; k * h < BANK_Y + 0.4; k++) {
      const y = -0.4 + k * h, long = k % 2 === 0;
      out.push([US_X1 + (long ? 0.55 : 0.32), y, zE - (long ? 0.32 : 0.55), long ? 1.1 : 0.64, h - 0.02, long ? 0.64 : 1.1, 0]);
      out.push([BANK_X - (long ? 0.32 : 0.55), y, zE - (long ? 0.55 : 0.32), long ? 0.64 : 1.1, h - 0.02, long ? 1.1 : 0.64, 0]);
    }
    return out;
  }, []);
  // the flank wall between the under-sluice channel and the anicut (as in the Maddur photo): rubble, its top stepping
  // down with the anicut's slope to below the toe, dressed quoins at its downstream end
  const flank = useMemo(() => {
    const s = new THREE.Shape(), zE = TOE_Z + 1.6, yE = TOE_Y + 1.15;
    s.moveTo(-2.5, -1.2); s.lineTo(-2.5, 4.7); s.lineTo(US_D + 0.8, 4.7); s.lineTo(US_D + 3.2, 3.9); s.lineTo(zE, yE); s.lineTo(zE, -1.2); s.lineTo(-2.5, -1.2);
    return extrudeX(s, -0.62, US_X0 + 0.05);
  }, []);
  const flankQuoins = useMemo(() => {
    const out: number[][] = [], zE = TOE_Z + 1.6, h = 0.4;
    for (let k = 0; -1.0 + k * h < TOE_Y + 1.1; k++) {
      const y = -1.0 + k * h, long = k % 2 === 0;
      out.push([-0.62 + (long ? 0.5 : 0.3), y, zE - (long ? 0.3 : 0.5), long ? 1.0 : 0.6, h - 0.02, long ? 0.6 : 1.0, 0]);
      out.push([US_X0 + 0.05 - (long ? 0.3 : 0.5), y, zE - (long ? 0.5 : 0.3), long ? 0.6 : 1.0, h - 0.02, long ? 1.0 : 0.6, 0]);
    }
    return out;
  }, []);
  const shutterZ = US_D * 0.42, GH = POND + 0.6 - VENT_SILL;
  const lowGeo = useMemo(() => lowSluiceGeo(), []);
  return (
    <>
      {low ? <>
        <mesh geometry={lowGeo} material={m.wall} castShadow receiveShadow />
        {/* voussoir rings round each vent head and a coping along the top */}
        {VENT_X.map((x) => <mesh key={x} position={[x, VS + VH - VENT_W / 2, US_D + 0.01]} material={m.quoin}><ringGeometry args={[VENT_W / 2, VENT_W / 2 + 0.38, 24, 1, 0, Math.PI]} /></mesh>)}
        <mesh position={[(US_X0 + US_X1) / 2, US_H + 0.08, US_D / 2]} material={m.coping} castShadow receiveShadow><boxGeometry args={[US_X1 - US_X0 + 0.3, 0.16, US_D + 0.3]} /></mesh>
        {/* timber gates on the upstream face: shut ones over their vent, open ones hauled up above it */}
        {VENT_X.map((x, i) => { const up = open.includes(i), y0 = up ? VS + VH + 0.15 : VS - 0.05, hh = VH + 0.15; return <group key={i}>
          <mesh position={[x, y0 + hh / 2, -0.12]} material={m.planks} castShadow receiveShadow><boxGeometry args={[VENT_W + 0.3, hh, 0.16]} /></mesh>
          {[0.25, 0.5, 0.75].map((f) => <mesh key={f} position={[x, y0 + hh * f, -0.21]} material={m.iron}><boxGeometry args={[VENT_W + 0.2, 0.05, 0.02]} /></mesh>)}
        </group>; })}
      </> : <>
      <StoneModel name="undersluice" L={US_X1 - US_X0} p={[(US_X0 + US_X1) / 2, 0, (0.266 * US_K) / 2]} ry={Math.PI} detail={dt.cutStone[0]} tint="#B49C8C" />
      {/* timber shutters in cast-iron grooves: shut ones down on the sill, open ones hauled up clear of the water */}
      {VENT_X.map((x, i) => {
        const up = open.includes(i), y0 = up ? POND + 0.12 : VENT_SILL, hh = up ? 0.7 : POND + 0.25 - VENT_SILL;
        return <group key={i}>
          <mesh position={[x, y0 + hh / 2, shutterZ]} material={m.planks} castShadow receiveShadow><boxGeometry args={[VENT_W + 0.16, hh, 0.16]} /></mesh>
          {[0.25, 0.5, 0.75].map((f) => <mesh key={f} position={[x, y0 + hh * f, shutterZ - 0.09]} material={m.iron}><boxGeometry args={[VENT_W + 0.1, 0.05, 0.02]} /></mesh>)}
          {[-1, 1].map((sx) => <mesh key={sx} position={[x + sx * (VENT_W / 2 + 0.07), VENT_SILL + GH / 2, shutterZ]} material={m.iron} castShadow><boxGeometry args={[0.1, GH, 0.24]} /></mesh>)}
        </group>;
      })}
      </>}
      <mesh geometry={divide} material={m.wall} castShadow receiveShadow />
      <mesh geometry={flank} material={rubble} castShadow receiveShadow />
      <Blocks b={flankQuoins} m={m.quoin} />
      <mesh position={[US_X0 / 2 - 0.25, 4.76, (US_D - 4.6) / 2]} material={m.coping} castShadow receiveShadow><boxGeometry args={[US_X0 + 0.75, 0.14, US_D + 2.6]} /></mesh>
      {/* training wall on the bank side: rubble with dressed quoins and a coping */}
      <mesh position={[(US_X1 + BANK_X) / 2, BANK_Y / 2 - 0.4, -4]} material={rubble} castShadow receiveShadow><boxGeometry args={[BANK_X - US_X1, BANK_Y + 0.8, 25]} /></mesh>
      <Blocks b={quoins} m={m.quoin} />
      <mesh position={[(US_X1 + BANK_X) / 2, BANK_Y + 0.07, -4]} material={m.coping} castShadow receiveShadow><boxGeometry args={[BANK_X - US_X1 + 0.3, 0.16, 25.4]} /></mesh>
      {/* the vent channel floor below the block */}
      <mesh position={[(US_X0 + US_X1) / 2, TAIL - 0.75, US_D + 12]} material={m.floor} receiveShadow><boxGeometry args={[US_X1 - US_X0, 0.3, 24]} /></mesh>
    </>
  );
};
