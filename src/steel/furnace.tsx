// The blast furnace, modelled on a modern 3,200 m³ furnace: the steel shell inside a braced tower, platforms, the
// bustle pipe with tuyere stocks, the bell-less top fed by an inclined conveyor, four uptakes joining into the
// downcomer and dust catcher, three hot-blast stoves with their chimney, and the cast house on stilts with the
// trough, skimmer, runner spout, taphole drill and mud gun. `cut` removes the front half and shows the section:
// ore/coke layers, the cohesive zone, raceways, dripping iron, slag and the iron pool. Metres, axis at the origin.
import React, { useMemo } from "react";
import * as THREE from "three";
import { SM, hotMaterial, rnd, setT } from "./kit";
import { B, Beam, Cyl, Gallery, P3, Pipe } from "./world";
import { Model } from "./models";
import { Sparks, dot } from "./fx";

export const SHELL_Y = 7, FLOOR = 9, TOP = 38, TUY = 6, TAPY = 2.6;      // shell base (world y), cast floor, shell height, tuyere / taphole (local)
export const PROF: [number, number][] = [[6.8, 0], [6.8, 5], [7.2, 6.5], [8.2, 10], [8.2, 13], [7.4, 20], [6.2, 29], [5.4, 35], [5.4, 38]];
export const prof = (y: number) => { for (let i = 1; i < PROF.length; i++) if (y <= PROF[i][1]) { const [r0, y0] = PROF[i - 1], [r1, y1] = PROF[i]; return r0 + (r1 - r0) * ((y - y0) / (y1 - y0)); } return PROF[PROF.length - 1][0]; };
const LEVELS = [FLOOR, 20, 31, 42, 53, 64], COL = 13;

const poly = (pts: [number, number][], uv = 3) => {
  const g = new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))));
  const p = g.attributes.position, u = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { u[i * 2] = p.getX(i) / uv; u[i * 2 + 1] = p.getY(i) / uv; }
  g.setAttribute("uv", new THREE.BufferAttribute(u, 2)); return g;
};
const profPts = (y0: number, y1: number, off = 0, step = 0.5) => { const out: [number, number][] = []; for (let y = y0; y < y1; y += step) out.push([prof(y) + off, y]); out.push([prof(y1) + off, y1]); return out; };

// ---------- the section face (local shell coordinates, drawn on z = 0) ----------
const Section: React.FC<{ m: SM; t: number; frozen?: boolean; blast?: boolean; hot?: number }> = ({ m, t, frozen, blast, hot = 1 }) => {
  const g = useMemo(() => {
    const side = (s: number) => poly([...profPts(0, TOP).map(([x, y]) => [s * x, y] as [number, number]), ...profPts(0, TOP, 0.75).reverse().map(([x, y]) => [s * x, y] as [number, number])]);
    const fill = (y0: number, y1: number) => poly([...profPts(y0, y1).map(([x, y]) => [-x, y] as [number, number]), ...profPts(y0, y1).reverse()]);
    const bands: { g: THREE.BufferGeometry; coke: boolean }[] = [];
    for (let y = 15, k = 0; y < 34.5; y += 1.0, k++) { const r0 = prof(y) - 0.02, r1 = prof(y + 1) - 0.02, sag = 1.3; bands.push({ g: poly([[-r0, y], [0, y - sag], [r0, y], [r1, y + 1], [0, y + 1 - sag], [-r1, y + 1]]), coke: k % 2 === 0 }); }
    const w = prof(12) - 0.3;
    const vee = poly([[-w, 11.6], [0, 18.2], [w, 11.6], [w - 1.9, 11.6], [0, 15.8], [-w + 1.9, 11.6]]);
    return { left: side(-1), right: side(1), coke: fill(4.2, 15), top: fill(33, 34.5), bands, vee, pool: poly([[-6.8, 0.5], [6.8, 0.5], [6.8, 3.2], [-6.8, 3.2]]), slag: poly([[-6.8, 3.2], [6.8, 3.2], [6.8, 4.2], [-6.8, 4.2]]), pad: poly([[-7.6, -1.8], [7.6, -1.8], [7.6, 0.5], [-7.6, 0.5]]) };
  }, []);
  // chunks standing proud of the layers: ore (red-brown) and coke (black)
  const chunks = useMemo(() => {
    const R = rnd(11), mk = (mat: THREE.Material, coke: boolean, n: number) => {
      const mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), mat, n), o = new THREE.Object3D(); let i = 0;
      while (i < n) {
        const y = 4.4 + R() * 30, r = prof(y) - 0.5, x = (R() * 2 - 1) * r, k = Math.floor(y - 15 + 1.3 * (1 - Math.abs(x) / r));
        const isCoke = k < 0 || k % 2 === 0;
        if (isCoke !== coke) continue;
        o.position.set(x, y, 0.08 + R() * 0.12); o.rotation.set(R() * 3, R() * 3, R() * 3); o.scale.setScalar(coke ? 0.16 + R() * 0.2 : 0.1 + R() * 0.14); o.updateMatrix(); mesh.setMatrixAt(i++, o.matrix);
      }
      return mesh;
    };
    return { ore: mk(m.ore, false, 700), coke: mk(m.coal, true, 900) };
  }, [m]);
  const drops = useMemo(() => {
    const n = 220, geo = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), R = rnd(3), seed = new Float32Array(n);
    for (let i = 0; i < n; i++) { pos[i * 3] = (R() * 2 - 1) * 6; pos[i * 3 + 2] = 0.3; seed[i] = R(); }
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); return { geo, seed };
  }, []);
  const dp = drops.geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < dp.count; i++) dp.setY(i, 12.5 - ((drops.seed[i] * 8.4 + t * 2.6) % 8.4)); dp.needsUpdate = true;
  setT(m.moltenSlow, t);
  const race = hotMaterial(0.6), core = hotMaterial(0.95), veeM = hotMaterial(0.3 * hot);
  const z = (k: number) => 0.02 * k;
  return (
    <group>
      <mesh geometry={g.left} material={m.refractory} position={[0, 0, z(2)]} />
      <mesh geometry={g.right} material={m.refractory} position={[0, 0, z(2)]} />
      <mesh geometry={g.pad} material={m.graphite} position={[0, 0, z(1)]} />
      <mesh geometry={g.coke} material={m.coal} position={[0, 0, z(1)]} />
      {g.bands.map((b, i) => <mesh key={i} geometry={b.g} material={b.coke ? m.coal : m.ore} position={[0, 0, z(1)]} />)}
      <mesh geometry={g.pool} material={frozen ? m.frozen : m.moltenSlow} position={[0, 0, z(3)]} />
      <mesh geometry={g.slag} material={frozen ? m.frozen : m.slag} position={[0, 0, z(3)]} />
      {!frozen ? <mesh geometry={g.vee} material={veeM} position={[0, 0, z(3)]} /> : null}
      <primitive object={chunks.ore} /><primitive object={chunks.coke} />
      {/* tuyeres through the wall at both sides, raceways glowing in front of them */}
      {[-1, 1].map((s) => <group key={s}>
        <mesh position={[s * (prof(TUY) + 0.9), TUY, 0.1]} rotation={[0, 0, s * Math.PI / 2]} material={m.chrome}><cylinderGeometry args={[0.22, 0.42, 2.6, 14]} /></mesh>
        {!frozen ? <><mesh position={[s * (prof(TUY) - 1.6), TUY, z(4)]} material={race}><circleGeometry args={[1.5, 32]} /></mesh><mesh position={[s * (prof(TUY) - 1.2), TUY, z(5)]} material={core}><circleGeometry args={[0.7, 24]} /></mesh></> : null}
        {blast ? <mesh position={[s * (prof(TUY) - 3.2), TUY + 0.4, 0.4]} rotation={[0, 0, s * (Math.PI / 2 + 0.12)]}><coneGeometry args={[2.0, 6.5, 32, 1, true]} /><meshBasicMaterial color="#FF5A2A" transparent opacity={0.32} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} /></mesh> : null}
      </group>)}
      {/* the taphole through the right wall */}
      <mesh position={[prof(TAPY) + 0.4, TAPY, z(6)]} material={frozen ? m.frozen : core}><planeGeometry args={[1.2, 0.35]} /></mesh>
      {!frozen ? <points geometry={drops.geo}><pointsMaterial color="#FFB040" size={0.42} map={dot()} sizeAttenuation transparent opacity={0.95} toneMapped={false} depthWrite={false} /></points> : null}
      {!frozen ? <><pointLight position={[0, 7, 6]} color="#FF7A1A" intensity={500 * hot} distance={40} decay={2} /><pointLight position={[0, 2, 5]} color="#FF8A2A" intensity={300 * hot} distance={30} decay={2} /></> : null}
      {/* frozen: cracks across the dead hearth */}
      {frozen ? [[-4, 1.2, 0.5], [1.5, 2.4, -0.4], [4.5, 1.0, 0.9]].map(([x, y, r], i) => <mesh key={i} position={[x, y, z(7)]} rotation={[0, 0, r]}><planeGeometry args={[0.08, 2.6]} /><meshBasicMaterial color="#0C0C0C" /></mesh>) : null}
    </group>
  );
};

// ---------- the furnace ----------
export const BlastFurnace: React.FC<{ m: SM; t?: number; cut?: boolean; frozen?: boolean; blast?: boolean; hot?: number; p?: P3; ry?: number; stoves?: boolean; charge?: boolean }> = ({ m, t = 0, cut, frozen, blast, hot = 1, p = [0, 0, 0], ry = 0, stoves = true, charge }) => {
  const arc = cut ? Math.PI : Math.PI * 2;
  const shell = useMemo(() => new THREE.LatheGeometry(PROF.map(([r, y]) => new THREE.Vector2(r + 0.75, y)), 72, Math.PI / 2, arc), [arc]);
  const inner = useMemo(() => new THREE.LatheGeometry(PROF.map(([r, y]) => new THREE.Vector2(r, y)), 72, Math.PI / 2, arc), [arc]);
  const zs = cut ? [-COL] : [-COL, COL];
  const tuy = useMemo(() => Array.from({ length: 20 }, (_, i) => (i / 20) * Math.PI * 2 + 0.16).filter((a) => !cut || Math.sin(a) > 0.05), [cut]);
  return (
    <group position={p} rotation={[0, ry, 0]}>
      {/* foundation */}
      <Cyl r={10.5} h={SHELL_Y} p={[0, SHELL_Y / 2, 0]} m={m.concrete} seg={48} uv={6} />
      <group position={[0, SHELL_Y, 0]}>
        <mesh geometry={shell} material={m.rust} castShadow receiveShadow />
        {cut ? <mesh geometry={inner} material={m.refractory} /> : null}
        {[4.6, 9.2, 13.8, 18.5, 23, 27.5, 32, 36.5].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.rustDark} castShadow><torusGeometry args={[prof(y) + 0.95, 0.26, 10, 72, arc]} /></mesh>)}
        {/* cooling-stave boxes around the bosh */}
        {Array.from({ length: 28 }, (_, i) => (i / 28) * Math.PI * 2).filter((a) => !cut || Math.sin(a) > 0.02).map((a) => [8.2, 11, 16].map((y) => <mesh key={`${a}${y}`} position={[Math.cos(a) * (prof(y) + 0.9), y, -Math.sin(a) * (prof(y) + 0.9)]} rotation={[0, a, 0]} material={m.sheet} castShadow><boxGeometry args={[0.5, 1.6, 1.1]} /></mesh>))}
        {/* bustle pipe and the tuyere stocks */}
        <mesh position={[0, 8.6, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.sheet} castShadow><torusGeometry args={[11, 0.95, 14, 72, arc]} /></mesh>
        {tuy.map((a) => <Beam key={a} a={[Math.cos(a) * 11, 8.6, -Math.sin(a) * 11]} b={[Math.cos(a) * (prof(TUY) + 0.7), TUY, -Math.sin(a) * (prof(TUY) + 0.7)]} w={0.55} m={m.rust} />)}
        {cut ? <Section m={m} t={t} frozen={frozen} blast={blast} hot={hot} /> : null}
        {cut && charge ? <Sparks p={[0, TOP + 2, 0.4]} dir={[0, -1, 0]} t={t} n={260} speed={5} spread={0.75} life={0.9} size={0.34} color="#5A2E22" seed={41} /> : null}
      </group>
      {/* the tower: four columns, girders and X-bracing, decks at each level */}
      {[-COL, COL].map((x) => zs.map((z) => <B key={`${x}${z}`} s={[1.3, LEVELS[5], 1.3]} p={[x, LEVELS[5] / 2, z]} m={m.rustDark} uv={2} />))}
      {LEVELS.slice(1).map((y, li) => <group key={y}>
        {zs.map((z) => <B key={z} s={[COL * 2, 0.9, 0.6]} p={[0, y, z]} m={m.rustDark} uv={2} />)}
        {[-COL, COL].map((x) => <B key={x} s={[0.6, 0.9, cut ? COL : COL * 2]} p={[x, y, cut ? -COL / 2 : 0]} m={m.rustDark} uv={2} />)}
        {/* no bracing across the taphole side at cast-floor level: the trough, drill and mud gun work there */}
        {zs.filter((z) => !(li === 0 && z > 0)).map((z) => <group key={z}><Beam a={[-COL, LEVELS[li], z]} b={[COL, y, z]} w={0.35} m={m.rustDark} /><Beam a={[COL, LEVELS[li], z]} b={[-COL, y, z]} w={0.35} m={m.rustDark} /></group>)}
        {!cut ? [-COL, COL].map((x) => <group key={x}><Beam a={[x, LEVELS[li], -COL]} b={[x, y, COL]} w={0.35} m={m.rustDark} /><Beam a={[x, LEVELS[li], COL]} b={[x, y, -COL]} w={0.35} m={m.rustDark} /></group>) : null}
        {/* deck with handrail */}
        {y < 50 ? <mesh position={[0, y + 0.46, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.plate} receiveShadow castShadow><ringGeometry args={[prof(Math.min(TOP, y - SHELL_Y)) + 1.2, COL * 1.05, 48, 1, 0, arc]} /></mesh>
          : <B s={[COL * 2, 0.3, cut ? COL : COL * 2]} p={[0, y + 0.46, cut ? -COL / 2 : 0]} m={m.plate} uv={3} />}
        {zs.map((z) => <B key={z} s={[COL * 2, 0.08, 0.08]} p={[0, y + 1.6, z * 1.02]} m={m.yellow} shadow={false} />)}
      </group>)}
      {/* furnace top: gas seal cone, the bell-less top hoppers, uptakes joining into the downcomer */}
      <Cyl r={3.2} r2={6.1} h={4} p={[0, SHELL_Y + TOP + 2, 0]} m={m.rust} seg={32} />
      <Cyl r={3.2} h={5} p={[0, SHELL_Y + TOP + 6.5, 0]} m={m.sheet} seg={24} />
      <Cyl r={4.2} r2={2.4} h={5} p={[0, SHELL_Y + TOP + 11.5, 0]} m={m.sheet} seg={24} />
      <B s={[9, 3, 7]} p={[0, SHELL_Y + TOP + 15.5, 0]} m={m.corr} uv={3} />
      {[[-1, -1], [1, -1], ...(cut ? [] : [[-1, 1], [1, 1]])].map(([sx, sz]) => <Pipe key={`${sx}${sz}`} pts={[[sx * 4.4, SHELL_Y + TOP + 1, sz * 4.4], [sx * 6, SHELL_Y + TOP + 12, sz * 6], [sx * 5.5, SHELL_Y + TOP + 24, sz * 5], [sx * 2, SHELL_Y + TOP + 31, sz * 1.5], [0, SHELL_Y + TOP + 33, 0]]} r={1.0} m={m.rust} />)}
      <Pipe pts={[[0, SHELL_Y + TOP + 33, 0], [-10, SHELL_Y + TOP + 31, -3], [-26, 46, -8], [-34, 28, -9]]} r={1.5} m={m.rust} />
      {/* dust catcher */}
      <Cyl r={5.2} h={14} p={[-34, 21, -9]} m={m.rust} seg={32} uv={5} />
      <Cyl r={5.2} r2={1.2} h={6} p={[-34, 31, -9]} m={m.rust} seg={32} />
      <Cyl r={1.2} r2={5.2} h={7} p={[-34, 10.5, -9]} m={m.rust} seg={32} />
      {[[-3.6, -3.6], [3.6, -3.6], [-3.6, 3.6], [3.6, 3.6]].map(([dx, dz]) => <B key={`${dx}${dz}`} s={[0.6, 15, 0.6]} p={[-34 + dx, 7.5, -9 + dz]} m={m.rustDark} />)}
      {/* the inclined charging conveyor up to the top */}
      <Gallery from={[-120, 6, -34]} to={[-5, SHELL_Y + TOP + 16, -3]} m={m} w={3.4} />
      {/* hot-blast stoves, their chimney and the hot-blast main into the bustle pipe */}
      {stoves ? <>
        {[0, 1, 2].map((i) => <group key={i} position={[32 + i * 11.5, 0, -18]}>
          <Cyl r={4.7} h={36} p={[0, 18, 0]} m={m.sheet} seg={36} uv={6} />
          <mesh position={[0, 36, 0]} material={m.sheet} castShadow><sphereGeometry args={[4.7, 36, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
          {[6, 14, 22, 30].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.rustDark}><torusGeometry args={[4.85, 0.16, 8, 48]} /></mesh>)}
          <Cyl r={0.9} h={7} p={[0, 12, 5.5]} m={m.rust} axis="z" seg={14} />
        </group>)}
        <Pipe pts={[[62, 12, -11], [20, 12, -11], [14, 14, -6], [11, SHELL_Y + 8.6, -2.5]]} r={1.25} m={m.rust} />
        <Pipe pts={[[62, 4, -24], [24, 4, -24]]} r={0.9} m={m.sheet} />
        <Model name="stack" h={70} p={[72, 0, -22]} fallback={<><Cyl r={2.0} r2={2.8} h={70} p={[72, 35, -22]} m={m.concrete} seg={24} uv={6} /><Cyl r={2.1} h={2.5} p={[72, 64, -22]} m={m.red} seg={24} /></>} />
      </> : null}
    </group>
  );
};

// ---------- the cast house: a floor on stilts around the taphole side (+z), roofed, open at the far end ----------
export const CH = { w: 44, z0: 5, z1: 48, roof: 27, hole: 42 };
export const CastHouse: React.FC<{ m: SM; t: number; tap: number; p?: P3; walls?: boolean; drill?: number }> = ({ m, t, tap, p = [0, 0, 0], walls = true, drill = 0 }) => {
  setT(m.molten, t);
  const { w, z0, z1, roof, hole } = CH, d = z1 - z0, zc = (z0 + z1) / 2, fill = Math.min(1, tap * 1.3);
  const roofG = useMemo(() => { const s = new THREE.Shape(); s.moveTo(-w / 2 - 1, 0); s.lineTo(0, 5); s.lineTo(w / 2 + 1, 0); s.lineTo(w / 2 + 1, -0.3); s.lineTo(0, 4.7); s.lineTo(-w / 2 - 1, -0.3); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, roof, z0); return g; }, []);
  const tapZ = prof(TAPY) + 0.75, tapY = SHELL_Y + TAPY;
  return (
    <group position={p}>
      {/* floor slab with the pouring hole over the track, on columns */}
      <B s={[w, 0.9, hole - 2 - z0]} p={[0, FLOOR - 0.45, (z0 + hole - 2) / 2]} m={m.concrete} uv={5} />
      <B s={[w, 0.9, z1 - hole - 2]} p={[0, FLOOR - 0.45, (hole + 2 + z1) / 2]} m={m.concrete} uv={5} />
      {[-1, 1].map((s) => <B key={s} s={[w / 2 - 2.2, 0.9, 4]} p={[s * (w / 4 + 1.1), FLOOR - 0.45, hole]} m={m.concrete} uv={5} />)}
      {[-w / 2 + 1, -8, 8, w / 2 - 1].map((x) => [z0 + 6, zc, z1 - 1].map((z) => <B key={`${x}${z}`} s={[1.1, roof, 1.1]} p={[x, roof / 2, z]} m={m.rustDark} uv={2} />))}
      {/* roof with trusses and lights */}
      <mesh geometry={roofG} material={m.corr} castShadow receiveShadow />
      {[z0 + 6, zc, z1 - 1].map((z) => <group key={z}><Beam a={[-w / 2, roof - 0.4, z]} b={[w / 2, roof - 0.4, z]} w={0.5} m={m.rustDark} /><Beam a={[-w / 2, roof - 0.4, z]} b={[0, roof + 4.4, z]} w={0.4} m={m.rustDark} /><Beam a={[w / 2, roof - 0.4, z]} b={[0, roof + 4.4, z]} w={0.4} m={m.rustDark} /></group>)}
      {walls ? [-1, 1].map((s) => <B key={s} s={[0.3, roof - 16, d]} p={[s * (w / 2 + 0.6), (roof + 16) / 2, zc]} m={m.corr} uv={3} />) : null}
      {[-1, 1].map((s) => <B key={s} s={[0.1, 0.1, d]} p={[s * (w / 2 - 0.3), FLOOR + 1.1, zc]} m={m.yellow} shadow={false} />)}
      {[16, 30, 42].map((z) => <group key={z}><B s={[1.6, 0.25, 0.7]} p={[0, roof - 1.2, z]} m={m.lampWhite} shadow={false} /><pointLight position={[0, roof - 2.5, z]} color="#FFEBD0" intensity={900} distance={70} decay={2} /></group>)}
      {/* overhead crane rail and crane */}
      {[-1, 1].map((s) => <B key={s} s={[0.6, 1.0, d]} p={[s * (w / 2 - 2.2), roof - 5, zc]} m={m.yellow} uv={3} />)}
      <B s={[w - 4, 1.4, 1.2]} p={[0, roof - 4, 34]} m={m.yellow} uv={3} />
      <B s={[3, 1.6, 2.4]} p={[8, roof - 3.2, 34]} m={m.orange} />
      {/* main trough from the taphole: refractory walls, iron inside; skimmer; slag runner to the left; iron runner on to the tilting spout */}
      <group position={[0, FLOOR, 0]}>
        {[-1, 1].map((s) => <B key={s} s={[0.8, 1.3, 16]} p={[s * 1.5, 0.65, tapZ + 8.4]} m={m.refractory} uv={2} />)}
        <B s={[2.2, 0.5, 16]} p={[0, 0.25, tapZ + 8.4]} m={m.sinter} uv={2} />
        <B s={[3.8, 2.2, 0.6]} p={[0, 1.4, tapZ + 13]} m={m.refractory} uv={2} />                                    {/* skimmer */}
        {[-1, 1].map((s) => <B key={s} s={[0.6, 0.9, hole - 3 - (tapZ + 16.4)]} p={[s * 1.0, 0.45, (tapZ + 16.4 + hole - 3) / 2]} m={m.refractory} uv={2} />)}
        <B s={[1.4, 0.3, hole - 3 - (tapZ + 16.4)]} p={[0, 0.15, (tapZ + 16.4 + hole - 3) / 2]} m={m.sinter} uv={2} />
        {[-1, 1].map((s) => <B key={s} s={[10, 0.9, 0.6]} p={[-7, 0.45, tapZ + 11.4 + s * 0.9]} m={m.refractory} uv={2} />)}
        <B s={[10, 0.3, 1.2]} p={[-7, 0.15, tapZ + 11.4]} m={m.sinter} uv={2} />
        {/* the liquids */}
        {tap > 0 ? <>
          <mesh position={[0, 0.5 + 0.55 * fill, tapZ + 8.4]} rotation={[-Math.PI / 2, 0, 0]} material={m.molten}><planeGeometry args={[2.2, 16]} /></mesh>
          <mesh position={[0, 0.3 + 0.4 * fill, (tapZ + 16.4 + hole - 3) / 2]} rotation={[-Math.PI / 2, 0, 0]} material={m.molten}><planeGeometry args={[1.4, hole - 3 - (tapZ + 16.4)]} /></mesh>
          <mesh position={[-7, 0.3 + 0.35 * fill, tapZ + 11.4]} rotation={[-Math.PI / 2, 0, 0]} material={m.slag}><planeGeometry args={[10, 1.2]} /></mesh>
          {/* the jet from the taphole, arcing into the trough */}
          <mesh material={m.molten}><tubeGeometry args={[new THREE.CatmullRomCurve3([new THREE.Vector3(0, TAPY + SHELL_Y - FLOOR, tapZ), new THREE.Vector3(0, TAPY + SHELL_Y - FLOOR - 0.1, tapZ + 1.6), new THREE.Vector3(0, 1.3, tapZ + 3.4), new THREE.Vector3(0, 0.9, tapZ + 4.4)]), 24, 0.2, 12, false]} /></mesh>
          <pointLight position={[0, 3, tapZ + 6]} color="#FF8A2A" intensity={900 * fill} distance={45} decay={2} />
          <pointLight position={[0, 2.5, tapZ + 24]} color="#FF8A2A" intensity={500 * fill} distance={40} decay={2} />
        </> : null}
        {/* the tilting runner spout over the hole */}
        <group position={[0, 0.2, hole - 2.6]} rotation={[0.3, 0, 0]}><B s={[2.4, 0.5, 3.4]} p={[0, 0, 0.8]} m={m.rustDark} />{[-1, 1].map((s) => <B key={s} s={[0.5, 0.9, 3.4]} p={[s * 0.95, 0.4, 0.8]} m={m.refractory} />)}</group>
      </group>
      {/* the clay plug in the taphole when closed */}
      <mesh position={[0, tapY, tapZ + 0.2]} rotation={[Math.PI / 2, 0, 0]} material={tap > 0 ? hotMaterial(1) : m.graphite}><cylinderGeometry args={[0.32, 0.42, 0.7, 16]} /></mesh>
      <mesh position={[0, tapY, tapZ + 0.1]} rotation={[0, 0, 0]} material={m.refractory}><torusGeometry args={[0.75, 0.3, 10, 24]} /></mesh>
      {/* taphole drill (right): slewing column, boom, the drill rod driven into the hole by `drill` 0..1 */}
      <group position={[6.5, FLOOR, tapZ + 5.5]}>
        <Cyl r={0.6} h={2.6} p={[0, 1.3, 0]} m={m.yellowWorn} seg={18} />
        <Cyl r={0.85} h={0.3} p={[0, 0.15, 0]} m={m.darkSteel} seg={18} />
        {/* the boom slews over the trough and dips to the hole; the hammer carriage runs along it, pushing the rod in */}
        <group position={[0, 2.3, 0]} rotation={[0, Math.atan2(-6.5, -5.5) + Math.PI, 0]}><group rotation={[-0.2, 0, 0]}>
          <B s={[0.5, 0.6, 8.2]} p={[0, 0.25, -3.2]} m={m.yellowWorn} uv={2} />
          <B s={[0.9, 0.9, 1.5]} p={[0, 0.85, -0.6 - drill * 1.3]} m={m.darkSteel} />
          <Cyl r={0.3} h={1.0} p={[0, 0.85, 0.5 - drill * 1.3]} m={m.orange} axis="z" seg={14} />
          <Cyl r={0.08} h={6.6} p={[0, -0.12, -4.9 - drill * 1.3]} m={m.chrome} axis="z" seg={10} />
          <B s={[0.3, 0.5, 0.3]} p={[0, -0.05, -7.2]} m={m.darkSteel} />
        </group></group>
      </group>
      {/* mud gun (left), parked */}
      <group position={[-8.5, FLOOR, tapZ + 4]} rotation={[0, -1.9, 0]}>
        <Cyl r={0.7} h={3} p={[0, 1.5, 0]} m={m.yellow} seg={18} />
        <B s={[0.9, 0.9, 6]} p={[0, 2.8, 2.4]} m={m.yellow} />
        <Cyl r={0.75} h={3.2} p={[0, 2.8, 5.6]} m={m.orange} axis="z" seg={18} />
        <Cyl r={0.3} r2={0.75} h={1.4} p={[0, 2.8, 7.9]} m={m.steel} axis="z" seg={18} />
      </group>
    </group>
  );
};
// a 30-storey building beside the furnace, for scale
export const ScaleBuilding: React.FC<{ p: P3; m: SM; floors?: number }> = ({ p, m, floors = 30 }) => (
  <group position={p}>
    <B s={[20, floors * 3, 16]} p={[0, (floors * 3) / 2, 0]} m={m.white} uv={3} />
    {Array.from({ length: floors }, (_, i) => <B key={i} s={[20.3, 1.3, 16.3]} p={[0, i * 3 + 1.9, 0]} m={m.glass} shadow={false} />)}
  </group>
);
