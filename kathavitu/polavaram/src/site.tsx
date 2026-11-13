// The Polavaram site at real scale (metres; river flows towards +z, the right bank is -x). One terrain and one set of
// structures, with `stage` deciding what exists: 0 the untouched river, 1 the spillway rising on dry land in its own
// channel, 2 cofferdams closing the river and the Godavari turned through the spillway, 3 the 2020 flood breaking the
// unfinished upstream cofferdam, 4 the finished earth-and-rock dam with the reservoir full.
import React, { useMemo } from "react";
import * as THREE from "three";
import { sm } from "../../../src/cyclone2/stage";
import { box, extrudeZY, TexSet, worldUV } from "./kit";
import { Crane, Barge } from "./vehicles";
import { DumpTruck2 as DumpTruck } from "./machines";

export type Stage = 0 | 1 | 2 | 3 | 4;
// ---------- terrain ----------
// a compressed "model" layout (like the reference videos): the real river and spillway are over a kilometre wide each,
// which in a 9:16 frame leaves every structure a speck
const RIVER_HALF = 300, SPILL_HALF = 400;
export const SPILL_C = -1050;
export const SPILL_PATH: [number, number][] = [[0, -1800], [-750, -1100], [SPILL_C, -500], [SPILL_C, 600], [-750, 1200], [0, 1900]];
export const SPILL_X0 = SPILL_C - 399, SPILL_X1 = SPILL_C + 399;   // spillway crest line across the spill channel at z = 0
const segDist = (x: number, z: number, a: [number, number], b: [number, number]) => {
  const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz);
};
const pathDist = (x: number, z: number, p: [number, number][]) => { let d = 1e9; for (let i = 0; i < p.length - 1; i++) d = Math.min(d, segDist(x, z, p[i], p[i + 1])); return d; };
const noise = (x: number, z: number) => Math.sin(x * 0.0023 + Math.sin(z * 0.0019) * 2) * Math.cos(z * 0.0027 - x * 0.0011) + 0.5 * Math.sin(x * 0.0071 + z * 0.0053) * Math.cos(z * 0.0083);
// ground height: high banks near the dam (the spillway is cut into the right-bank hill), lower plains downstream,
// the Papikonda hills closing in upstream; river and (from stage 1) the spill channel carved to the bed
export function groundY(x: number, z: number, stage: Stage) {
  let land = 62 - 34 * sm((z - 500) / 900) + 6 * noise(x, z);
  land += 260 * sm((Math.abs(x) - 2700) / 900) * (0.6 + 0.4 * noise(x * 0.5, z * 0.5));
  land += 220 * sm((-z - 1800) / 1200) * sm((Math.abs(x) - RIVER_HALF - 250) / 500) * (0.55 + 0.45 * noise(x * 0.7, z));
  const bank = (d: number, half: number) => 1 - sm((d - half) / 100);
  let carve = bank(Math.abs(x), RIVER_HALF);
  // while the spillway is being built the channel is dug but plugged at both ends, so it stays dry
  if (stage >= 1) carve = Math.max(carve, bank(pathDist(x, z, SPILL_PATH), SPILL_HALF) * (stage === 1 ? 1 - sm((Math.abs(z) - 1500) / 250) : 1));
  return land * (1 - carve) + (-2 + 1.5 * noise(x * 3, z * 3)) * carve;
}
const Terrain: React.FC<{ stage: Stage; sand: TexSet }> = ({ stage, sand }) => {
  const { geo, mat } = useMemo(() => {
    const g = new THREE.PlaneGeometry(14000, 14000, 360, 360); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position, uv = g.attributes.uv, col = new Float32Array(p.count * 3);
    const grass = new THREE.Color("#3C5A22"), dry = new THREE.Color("#6E7438"), bed = new THREE.Color("#9C8868"), rock = new THREE.Color("#7E776A"), dust = new THREE.Color("#B39B74"), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), y = groundY(x, z, stage);
      p.setY(i, y); uv.setXY(i, x / 30, z / 30);
      const n = 0.5 + 0.5 * noise(x * 4, z * 4);
      c.copy(grass).lerp(dry, n * 0.45);
      if (y > 230) c.lerp(rock, 0.6 * sm((y - 230) / 150));
      const site = (1 - sm((Math.abs(z) - 950) / 300)) * (1 - sm((Math.abs(x + 520) - 1050) / 250));
      if (stage >= 1 && stage < 4) c.lerp(dust, site * 0.75);
      c.lerp(bed, 1 - sm((y - 4) / 14));
      col.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
    const nm = sand.normalMap.clone(); nm.needsUpdate = true;
    return { geo: g, mat: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, normalMap: nm, normalScale: new THREE.Vector2(0.6, 0.6) }) };
  }, [stage, sand]);
  return <><mesh geometry={geo} material={mat} receiveShadow /><Trees stage={stage} /></>;
};
// forest on the banks and hills (none in the channels, the work site or under the reservoir): one instanced mesh for
// trunks and one for crowns, sizes and greens varied per tree
const Trees: React.FC<{ stage: Stage }> = ({ stage }) => {
  const meshes = useMemo(() => {
    let seed = 5; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const spots: [number, number, number, number][] = [];
    for (let i = 0; i < 26000 && spots.length < 7000; i++) {
      const x = (rnd() - 0.5) * 12000, z = (rnd() - 0.5) * 12000, y = groundY(x, z, stage);
      const water = stage === 4 && z < 0 ? 50 : stage === 3 ? 42 : 16;
      const site = stage >= 1 && stage < 4 && Math.abs(z) < 1000 && x > -1650 && x < 560;
      if (y < water || y > 420 || site || rnd() > 0.55 + 0.4 * noise(x * 2.5, z * 2.5)) continue;
      spots.push([x, y, z, 14 + rnd() * 16]);
    }
    const crown = new THREE.IcosahedronGeometry(1, 1), trunk = new THREE.CylinderGeometry(0.12, 0.18, 1, 6);
    const cm = new THREE.InstancedMesh(crown, new THREE.MeshStandardMaterial({ roughness: 0.95 }), spots.length);
    const tm = new THREE.InstancedMesh(trunk, new THREE.MeshStandardMaterial({ color: "#4A3A2A", roughness: 1 }), spots.length);
    const o = new THREE.Object3D(), c = new THREE.Color();
    spots.forEach(([x, y, z, s], k) => {
      o.position.set(x, y + s * 0.95, z); o.scale.set(s * 0.62, s * 0.55, s * 0.62); o.rotation.set(0, k, 0); o.updateMatrix(); cm.setMatrixAt(k, o.matrix);
      c.setHSL(0.24 + 0.06 * Math.sin(k * 1.7), 0.42, 0.2 + 0.07 * Math.cos(k * 2.3)); cm.setColorAt(k, c);
      o.position.set(x, y + s * 0.3, z); o.scale.set(s * 0.6, s * 0.6, s * 0.6); o.updateMatrix(); tm.setMatrixAt(k, o.matrix);
    });
    cm.castShadow = tm.castShadow = true; cm.receiveShadow = true;
    return { cm, tm };
  }, [stage]);
  return <><primitive object={meshes.cm} /><primitive object={meshes.tm} /></>;
};

// ---------- structures ----------
const PIER_PITCH = (SPILL_X1 - SPILL_X0) / 48;
const Spillway: React.FC<{ m: SiteMats; built: number; gatesUp: number; noGates?: boolean }> = ({ m, built, gatesUp, noGates }) => {
  const g = useMemo(() => {
    const body = extrudeZY([[-34, -6], [-34, 26], [-8, 28.5], [6, 27.5], [26, 18], [64, 4], [84, 1], [84, -6]], SPILL_X0 - 6, SPILL_X1 + 6, 10);
    const walls = [box(6, 66, 150, SPILL_X0 - 9, 27, 20, 10), box(6, 66, 150, SPILL_X1 + 9, 27, 20, 10)];
    return { body, walls: worldUV(walls[0], 10), walls2: walls[1] };
  }, []);
  const piers = useMemo(() => {
    const geo = worldUV(new THREE.BoxGeometry(4.6, 34, 58), 8), im = new THREE.InstancedMesh(geo, m.concrete, 49), o = new THREE.Object3D();
    for (let k = 0; k <= 48; k++) {
      const h = k / 48 < built ? 1 : Math.max(0.15, 1 - (k / 48 - built) * 6);
      o.position.set(SPILL_X0 + k * PIER_PITCH, 26 + 17 * h, 2); o.scale.set(1, h, 1); o.updateMatrix(); im.setMatrixAt(k, o.matrix);
    }
    im.castShadow = im.receiveShadow = true; return im;
  }, [m, built]);
  const gates = useMemo(() => {
    const geo = new THREE.BoxGeometry(PIER_PITCH - 4.8, 20, 1.4), im = new THREE.InstancedMesh(geo, m.gate, 48), o = new THREE.Object3D();
    const n = Math.round(48 * built);
    for (let k = 0; k < 48; k++) {
      o.position.set(SPILL_X0 + (k + 0.5) * PIER_PITCH, k < n ? 37 + gatesUp * 14 : -200, -6); o.rotation.set(-0.12 - gatesUp * 0.3, 0, 0); o.updateMatrix(); im.setMatrixAt(k, o.matrix);
    }
    im.castShadow = true; return im;
  }, [m, built, gatesUp]);
  const deck = built >= 0.999;
  return (
    <>
      <mesh geometry={g.body} material={m.concrete} castShadow receiveShadow />
      <mesh geometry={g.walls} material={m.concrete} castShadow receiveShadow />
      <mesh geometry={g.walls2} material={m.concrete} castShadow receiveShadow />
      <primitive object={piers} />
      {noGates ? null : <primitive object={gates} />}
      {deck ? <mesh position={[(SPILL_X0 + SPILL_X1) / 2, 61, 14]} material={m.deck} castShadow receiveShadow><boxGeometry args={[SPILL_X1 - SPILL_X0 + 8, 2.2, 14]} /></mesh> : null}
    </>
  );
};
// trapezoid embankment across the river at z, crest height y, crest width w, side slope 1:s
const Embankment: React.FC<{ z: number; y: number; w: number; s: number; x0: number; x1: number; mat: THREE.Material; gap?: [number, number] }> = ({ z, y, w, s, x0, x1, mat, gap }) => {
  const geos = useMemo(() => {
    const prof: [number, number][] = [[z - w / 2 - y * s, -4], [z + w / 2 + y * s, -4], [z + w / 2, y], [z - w / 2, y]];
    return gap ? [extrudeZY(prof, x0, gap[0], 12), extrudeZY(prof, gap[1], x1, 12)] : [extrudeZY(prof, x0, x1, 12)];
  }, [z, y, w, s, x0, x1, gap]);
  return <>{geos.map((g, k) => <mesh key={k} geometry={g} material={mat} castShadow receiveShadow />)}</>;
};
// a flat water surface over a rectangle (terrain above the level hides it, so rectangles can be generous)
const Water: React.FC<{ x0: number; x1: number; z0: number; z1: number; y: number; mat: THREE.Material }> = ({ x0, x1, z0, z1, y, mat }) => {
  const g = useMemo(() => { const p = new THREE.PlaneGeometry(x1 - x0, z1 - z0); p.rotateX(-Math.PI / 2); p.translate((x0 + x1) / 2, y, (z0 + z1) / 2); return worldUV(p, 170); }, [x0, x1, z0, z1, y]);
  return <mesh geometry={g} material={mat} receiveShadow />;
};
// white water down a slope (spillway glacis, a breach): a strip with foam streaks
const Rapids: React.FC<{ x0: number; x1: number; pts: [number, number][]; mat: THREE.Material }> = ({ x0, x1, pts, mat }) => {
  const g = useMemo(() => {
    const geo = new THREE.PlaneGeometry(1, 1, 8, pts.length - 1), p = geo.attributes.position, uv = geo.attributes.uv;
    for (let j = 0; j < pts.length; j++) for (let i = 0; i <= 8; i++) {
      const k = j * 9 + i; p.setXYZ(k, x0 + ((x1 - x0) * i) / 8, pts[j][1], pts[j][0]); uv.setXY(k, (i / 8) * (x1 - x0) / 40, (pts[j][0] - pts[0][0]) / 40);
    }
    geo.computeVertexNormals(); return geo;
  }, [x0, x1, pts]);
  return <mesh geometry={g} material={mat} />;
};
const Powerhouse: React.FC<{ m: SiteMats }> = ({ m }) => (
  <group position={[470, 34, 300]}>
    <mesh material={m.concrete} castShadow receiveShadow><boxGeometry args={[240, 34, 70]} /></mesh>
    <mesh position={[0, 18, 0]} material={m.roof} castShadow><boxGeometry args={[242, 2, 72]} /></mesh>
    {Array.from({ length: 12 }, (_, k) => <mesh key={k} position={[-110 + k * 20, -2, -70]} rotation={[0.5, 0, 0]} material={m.steel} castShadow><cylinderGeometry args={[3.5, 3.5, 90, 16]} /></mesh>)}
  </group>
);

export type SiteMats = ReturnType<typeof useSiteMats>;
export function useSiteMats(t: { concrete: TexSet; deck: TexSet; paint: TexSet; rock: TexSet; sand: TexSet; water: THREE.Texture }, foam: THREE.Texture) {
  return useMemo(() => {
    const wn = () => { const n = t.water.clone(); n.needsUpdate = true; return n; };
    return {
      concrete: new THREE.MeshStandardMaterial({ ...t.concrete, color: "#ECE7DE", aoMapIntensity: 0.6 }),
      deck: new THREE.MeshStandardMaterial({ ...t.deck, color: "#D3CFC8" }),
      gate: new THREE.MeshStandardMaterial({ ...t.paint, color: "#E2E8EE", metalness: 0.15 }),
      rock: new THREE.MeshStandardMaterial({ ...t.rock, color: "#B5AA98" }),
      embank: new THREE.MeshStandardMaterial({ ...t.sand, color: "#B9A27E" }),
      roof: new THREE.MeshStandardMaterial({ color: "#9AA6AE", roughness: 0.6, metalness: 0.3 }),
      steel: new THREE.MeshStandardMaterial({ color: "#7F878E", roughness: 0.4, metalness: 0.7 }),
      river: new THREE.MeshStandardMaterial({ color: "#284B53", roughness: 0.08, metalness: 0.12, normalMap: wn(), normalScale: new THREE.Vector2(0.55, 0.55) }),
      flood: new THREE.MeshStandardMaterial({ color: "#6B5236", roughness: 0.25, metalness: 0.05, normalMap: wn(), normalScale: new THREE.Vector2(2.2, 2.2) }),
      foam: new THREE.MeshStandardMaterial({ color: "#EEF3F2", roughness: 0.7, alphaMap: foam, transparent: true, opacity: 0.95, depthWrite: false }),
      foamBrown: new THREE.MeshStandardMaterial({ color: "#C9B392", roughness: 0.7, alphaMap: foam, transparent: true, opacity: 0.95, depthWrite: false }),
    };
  }, [t, foam]);
}

export const Site: React.FC<{ stage: Stage; m: SiteMats; sand: TexSet; extra?: React.ReactNode }> = ({ stage, m, sand, extra }) => {
  const UPC = -650, DNC = 650;                 // cofferdam lines
  const glacis: [number, number][] = [[-10, 29], [6, 28], [26, 18.5], [64, 4.6], [84, 1.6], [180, 11]];
  return (
    <>
      <Terrain stage={stage} sand={sand} />
      {stage >= 1 ? <Spillway m={m} built={stage === 1 ? 0.62 : 1} gatesUp={stage >= 2 ? 1 : 0} /> : null}
      {/* cofferdams: the upstream one is unfinished (a gap) in the 2020 flood */}
      {stage >= 2 && stage < 4 ? <Embankment z={UPC} y={46} w={12} s={2.4} x0={-470} x1={470} mat={m.rock} gap={stage === 3 ? [40, 180] : undefined} /> : null}
      {stage >= 2 ? <Embankment z={DNC} y={30} w={10} s={2.2} x0={-470} x1={470} mat={m.rock} /> : null}
      {stage === 4 ? <Embankment z={0} y={58} w={16} s={2.5} x0={-520} x1={520} mat={m.embank} /> : null}
      {stage === 4 ? <mesh position={[0, 58.2, 0]} material={m.deck} receiveShadow><boxGeometry args={[1040, 0.4, 10]} /></mesh> : null}
      {stage === 4 ? <Powerhouse m={m} /> : null}
      {/* water */}
      {stage <= 1 ? <Water x0={-4000} x1={4000} z0={-8000} z1={8000} y={12} mat={m.river} /> : null}
      {stage === 2 ? <><Water x0={-4000} x1={4000} z0={-8000} z1={-34} y={24} mat={m.river} /><Water x0={-4000} x1={4000} z0={60} z1={8000} y={9} mat={m.river} /></> : null}
      {stage === 2 ? <Rapids x0={SPILL_X0} x1={SPILL_X1} pts={glacis} mat={m.foam} /> : null}
      {stage === 3 ? <><Water x0={-4000} x1={4000} z0={-8000} z1={UPC} y={40} mat={m.flood} /><Water x0={-4000} x1={4000} z0={UPC} z1={8000} y={22} mat={m.flood} />
        <Rapids x0={40} x1={180} pts={[[UPC - 70, 40.2], [UPC - 10, 37], [UPC + 40, 30], [UPC + 120, 23], [UPC + 400, 22.3]]} mat={m.foamBrown} />
        <Rapids x0={SPILL_X0} x1={SPILL_X1} pts={glacis} mat={m.foamBrown} /></> : null}
      {stage === 4 ? <><Water x0={-4000} x1={4000} z0={-8000} z1={-40} y={46} mat={m.river} /><Water x0={-4000} x1={4000} z0={60} z1={8000} y={9} mat={m.river} /></> : null}
      {extra}
    </>
  );
};

// the stage-1 work front: a crawler crane setting a gate between finished piers, trucks on the haul road
export const SpillwayWork: React.FC<{ m: SiteMats }> = ({ m }) => {
  const k = Math.round(48 * 0.62) - 3, x = SPILL_X0 + (k + 0.5) * PIER_PITCH;
  return (
    <>
      <Crane p={[x, 28.5, 48]} ry={Math.PI} boomLen={62} boomAng={1.0} hook={18}>
        <mesh position={[0, -11, 0]} material={m.gate} castShadow><boxGeometry args={[PIER_PITCH - 4.8, 20, 1.4]} /></mesh>
      </Crane>
      <DumpTruck p={[x + 60, 28.5, 70]} ry={Math.PI / 2} />
      <DumpTruck p={[x + 95, 28.5, 76]} ry={-Math.PI / 2} load={false} />
      <DumpTruck p={[x - 70, 28.5, 64]} ry={Math.PI / 2 + 0.2} />
    </>
  );
};
// glowing chevrons along a path on the water, the way the reference videos show water moving
export const FlowArrows: React.FC<{ pts: [number, number][]; y: number; size: number; color?: string; every?: number; shift?: number }> = ({ pts, y, size, color = "#47B4FF", every = 2.6, shift = 0 }) => {
  const { geo, curve, n } = useMemo(() => {
    const s = new THREE.Shape([new THREE.Vector2(0, 1), new THREE.Vector2(0.9, -0.2), new THREE.Vector2(0.45, -0.2), new THREE.Vector2(0, 0.35), new THREE.Vector2(-0.45, -0.2), new THREE.Vector2(-0.9, -0.2)]);
    const geo = new THREE.ShapeGeometry(s); geo.rotateX(-Math.PI / 2);
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, y, z))), n = Math.max(1, Math.floor(curve.getLength() / (size * every)));
    return { geo, curve, n };
  }, [pts, y, size, every]);
  // arrows march along the path as `shift` grows (one arrow spacing per unit)
  const list = Array.from({ length: n }, (_, k) => { const u = (((k + 0.5 + shift) / n) % 1 + 1) % 1, p = curve.getPointAt(u), d = curve.getTangentAt(u); return { p, ry: Math.atan2(-d.x, -d.z) }; });
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.92, depthWrite: false, toneMapped: false }), [color]);
  return <>{list.map((a, k) => <mesh key={k} geometry={geo} material={mat} position={a.p.toArray()} rotation={[0, a.ry, 0]} scale={size} />)}</>;
};
export { Barge };
