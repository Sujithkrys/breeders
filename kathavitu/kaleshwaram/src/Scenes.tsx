// The other worlds of the Kaleshwaram film: the real valley from the air, the giant staircase the water climbs (with
// nine Charminars stacked beside it for scale), the tunnel under the hills, the delivery outlet at the top reservoir,
// the power lines that feed the pumps, and the cut-away under the barrage where the sand washed out.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { continueRender, delayRender, staticFile } from "remotion";
import { RealA, RealGround, levelY, toLocal } from "../../polavaram/src/realsite";
import { SA, makeMats, rnd, worldUV } from "../../steel/src/kit";
import { B, Cyl, Hills, Pipe, Trees, row } from "../../steel/src/world";
import { Model, Person } from "../../steel/src/models";
import { Plume, Walker } from "../../steel/src/life";
import { Sparks } from "../../steel/src/fx";
import { foamTexture } from "../../polavaram/src/Test";
import { Interior } from "./Pump";
import { KalA, KalLight, RealWater, churnTexture, groundOn, sunDir, useGround } from "./env";
import { Pour, Rapids } from "./water";

type P3 = [number, number, number];
const KM = "kaleshwaram/models/";

// camera without touching the fog; haze that thickens with distance
export const KCam: React.FC<{ cam: number[]; near?: number; far?: number }> = ({ cam, near = 0.5, far = 12000 }) => {
  const { camera } = useThree(), c = camera as THREE.PerspectiveCamera;
  c.fov = cam[6]; c.near = near; c.far = far; c.position.set(cam[0], cam[1], cam[2]); c.lookAt(cam[3], cam[4], cam[5]); c.updateProjectionMatrix();
  return null;
};
export const Haze: React.FC<{ color?: string; near: number; far: number }> = ({ color = "#B9AFC0", near, far }) => { const { scene } = useThree(); scene.fog = new THREE.Fog(color, near, far); return null; };
export const NoHaze: React.FC = () => { const { scene } = useThree(); scene.fog = null; return null; };
const waterMat = (a: KalA, color: string, rep: number, ns = 0.5) => { const n = a.normals.clone(); n.wrapS = n.wrapT = THREE.RepeatWrapping; n.repeat.set(rep, rep); n.needsUpdate = true; return new THREE.MeshPhysicalMaterial({ color, roughness: 0.38, metalness: 0, normalMap: n, normalScale: new THREE.Vector2(ns, ns), clearcoat: 0.45, clearcoatRoughness: 0.18, envMapIntensity: 0.7 }); };

// ---------- the real valley at Medigadda from the air ----------
export function useKalSite() {
  const [a, setA] = useState<RealA | null>(null);
  const [h] = useState(() => delayRender("kaleshwaram terrain", { timeoutInMilliseconds: 180000 }));
  useEffect(() => {
    Promise.all([
      new THREE.TextureLoader().loadAsync(staticFile("kaleshwaram/geo/site_s2.jpg")),
      fetch(staticFile("kaleshwaram/geo/site_dem.f32")).then((r) => r.arrayBuffer()),
      fetch(staticFile("kaleshwaram/geo/site_dem.json")).then((r) => r.json()),
    ]).then(([tex, buf, info]) => { tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 16; setA({ tex, dem: new Float32Array(buf), info }); });
  }, []);
  useEffect(() => { if (a) requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h))); }, [a, h]);
  return a;
}
export const BARRAGE_LL: [number, number] = [80.0892, 18.7038];
export const AXIS = Math.PI / 4 + 0.12;            // the barrage lies NE-SW across a river that runs to the south-east
export const sitePt = (a: RealA, asl: number): P3 => { const p = toLocal(a, BARRAGE_LL[0], BARRAGE_LL[1]); return [p.x, levelY(a, asl), p.z]; };
export const Aerial: React.FC<{ site: RealA; ka: KalA; cam: number[]; t: number; fill?: number; az?: number }> = ({ site, ka, cam, t, fill = 1, az = 0.9 }) => {
  const c = sitePt(site, 100), pond = useMemo(() => waterMat(ka, "#2A5868", 40, 0.25), [ka]);
  pond.normalMap!.offset.set(t * 0.002, t * 0.004);
  const concrete = useMemo(() => new THREE.MeshStandardMaterial({ color: "#E4DED2", roughness: 0.8 }), []);
  const road = useMemo(() => new THREE.MeshStandardMaterial({ color: "#35363A", roughness: 0.9 }), []);
  return (
    <>
      <KalLight a={ka} at={cam} az={az} span={7000} sun={3.0} exposure={0.84} minEl={0.55} />
      <RealGround a={site} warm={ka.warm ? 1 : 0.3} />
      <group position={[c[0], 0, c[2]]} rotation={[0, AXIS, 0]}>
        {/* the pond upstream: the sandy river bed drowned as the gates close (it only reaches the river's own bed) */}
        <mesh position={[0, levelY(site, 86.5 + 7.5 * fill), -5200]} rotation={[-Math.PI / 2, 0, 0]} material={pond}><planeGeometry args={[24000, 10400]} /></mesh>
        {/* the barrage: a pale line of piers across the river with the road on top, each pier throwing a shadow */}
        <mesh position={[0, levelY(site, 97), 0]} material={concrete} castShadow><boxGeometry args={[1700, 40, 34]} /></mesh>
        {Array.from({ length: 58 }, (_, i) => <mesh key={i} position={[-840 + i * 29.5, levelY(site, 96), 38]} material={concrete} castShadow><boxGeometry args={[8, 38, 86]} /></mesh>)}
        <mesh position={[0, levelY(site, 111), 44]} material={road}><boxGeometry args={[1760, 3, 20]} /></mesh>
      </group>
    </>
  );
};

// ---------- the climb: river at 100 m, the fields at 618 m ----------
// One honest picture of the problem, not a count of lifts: the Godavari runs left to right along the bottom in its
// sandy channel, held by three barrages one after another (Medigadda, Annaram, Sundilla; each pool only 10-20 m above
// the last, as in reality), a pump house beside each; behind it the land climbs 518 m in one long rough slope to a
// plateau with the top reservoir and the fields. Metres above the river; x along the river (it flows towards -x).
export const TOP = 518;
export const BARRAGES = [{ x: -620, pool: 2, name: "Medigadda" }, { x: -180, pool: 22, name: "Annaram" }, { x: 260, pool: 32, name: "Sundilla" }];
export const PLATEAU_Z = -1550;                 // where the climb reaches the top
const ss = (x: number) => { const v = Math.max(0, Math.min(1, x)); return v * v * (3 - 2 * v); };
const n2 = (x: number, z: number) => Math.sin(x * 0.013 + 1.7 * Math.sin(z * 0.009)) * Math.cos(z * 0.016 - 1.1 * Math.sin(x * 0.007)) + 0.5 * Math.sin(x * 0.041 + z * 0.029) * Math.cos(z * 0.037 - x * 0.021) + 0.25 * Math.sin(x * 0.11) * Math.cos(z * 0.093);
const bedAt = (x: number) => -6 + 20 * ss((x - BARRAGES[1].x) / 40) + 10 * ss((x - BARRAGES[2].x) / 40);
export const groundH = (x: number, z: number) => {
  const d = Math.abs(z + 30 * Math.sin(x * 0.004)), bed = bedAt(x) + 3 * n2(x * 2, z * 2);
  const banks = bed + (40 - bed) * ss((d - 330) / 140);                        // the wide sandy channel and gentle banks (tops ~40 m)
  const climb = z < 0 ? (TOP - 40) * ss((-z - 520) / (-PLATEAU_Z - 520)) : 0;   // the long climb behind
  const onSlope = ss((-z - 450) / 300), rough = ss((d - 420) / 100) * ((0.35 + 0.65 * onSlope) * (12 * n2(x, z) + 4 * n2(x * 3, z * 3)) + onSlope * (38 * n2(x * 0.45 + 300, z * 0.45) + 45 * Math.sin(x * 0.0065 + Math.sin(z * 0.003) * 1.5) * ss((-z - 600) / 500) * ss((PLATEAU_Z + 80 - z) / -300 + 1)));
  const ridge = z < -500 ? 60 * ss((Math.abs(x) - 650) / 400) * ss((-z - 600) / 600) : 0;
  return banks + climb + rough + ridge;
};
export const Stairs: React.FC<{ sa: SA; ka: KalA; cam: number[]; t: number; charminars?: number; u?: number; az?: number }> = ({ sa, ka, cam, t, charminars = 0, u = 1, az = 0.6 }) => {
  const m = useMemo(() => makeMats(sa), [sa]);
  const sun = sunDir(ka, az, 0.3);
  const land = useMemo(() => {
    const W = 3000, D = 4000, NX = 300, NZ = 400, g = new THREE.PlaneGeometry(W, D, NX, NZ); g.rotateX(-Math.PI / 2); g.translate(0, 0, 1800 - D / 2);
    const p = g.attributes.position, col = new Float32Array(p.count * 3), grass = new THREE.Color("#6E7F43"), scrub = new THREE.Color("#8A8550"), rock = new THREE.Color("#8C7A68"), rockD = new THREE.Color("#6A5C50"), sandC = new THREE.Color("#C2B08A"), forest = new THREE.Color("#4C6238"), crop = new THREE.Color("#8FA24A"), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) p.setY(i, groundH(p.getX(i), p.getZ(i)));
    g.computeVertexNormals();
    const nrm = g.attributes.normal;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), y = p.getY(i), steep = 1 - nrm.getY(i), v = 0.5 + 0.5 * n2(x * 1.7 + 40, z * 1.7);
      c.copy(grass).lerp(scrub, v * 0.7).lerp(forest, ss((n2(x * 0.6 - 90, z * 0.6 + 30) - 0.1) * 2) * 0.8);
      if (y > TOP - 30) c.lerp(crop, 0.5 * (0.5 + 0.5 * Math.sin(x * 0.05) * Math.sin(z * 0.04)));
      if (y < bedAt(x) + 10 && Math.abs(z) < 480) c.lerp(sandC, 0.8);
      c.lerp(rockD.clone().lerp(rock, v), ss((steep - 0.2) / 0.3));
      col.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 60, p.getZ(i) / 60);
    const src = m.rock as THREE.MeshStandardMaterial;
    return { g, mat: new THREE.MeshStandardMaterial({ vertexColors: true, map: src.map, normalMap: src.normalMap, roughness: 0.95, envMapIntensity: 0.5 }) };
  }, [m]);
  const lake = useMemo(() => waterMat(ka, "#2C6C86", 14, 0.3), [ka]);
  lake.normalMap!.offset.set(t * 0.004, t * 0.006);
  const pipeM = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8FA3B5", roughness: 0.4, metalness: 0.5 }), []);
  const flowM = useMemo(() => new THREE.MeshBasicMaterial({ color: "#8FE6FF", transparent: true, opacity: 0.95, toneMapped: false }), []);
  const fields = useMemo(() => { const R = rnd(12), cols = ["#8FA24A", "#A9B257", "#6F9044", "#C2B85E", "#7C9A3E", "#B3A24E"]; return Array.from({ length: 70 }, () => ({ x: (R() * 2 - 1) * 900, z: PLATEAU_Z - 60 - R() * 420, w: 40 + R() * 70, d: 30 + R() * 60, r: R() * 0.5, c: cols[Math.floor(R() * cols.length)] })).filter((f) => Math.hypot(f.x / 1.3, f.z - (PLATEAU_Z - 220)) > 200); }, []);
  const trees = useMemo(() => { const R = rnd(31), out: [number, number][] = []; for (let i = 0; i < 6000 && out.length < 2200; i++) { const x = (R() * 2 - 1) * 1300, z = 1500 - R() * 3300; if (Math.abs(z) < 470) continue; const e = 3, steep = Math.abs(groundH(x + e, z) - groundH(x - e, z)) + Math.abs(groundH(x, z + e) - groundH(x, z - e)); if (steep > 7 || n2(x * 0.6 - 90, z * 0.6 + 30) < -0.1) continue; out.push([x, z]); } return out; }, []);
  const treeI = useMemo(() => {
    const R = rnd(7), o = new THREE.Object3D(), n = trees.length;
    const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.5, 0.9, 1, 6), m.trunk, n), crowns = [m.leaf, m.leaf2, m.leaf3].map((mat) => new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), mat, n));
    trees.forEach(([x, z], i) => { const y = groundH(x, z), hh = 9 + R() * 8; o.position.set(x, y + hh * 0.2, z); o.rotation.set(0, 0, 0); o.scale.set(1, hh * 0.4, 1); o.updateMatrix(); trunk.setMatrixAt(i, o.matrix);
      crowns.forEach((cm, k) => { o.position.set(x + (R() - 0.5) * 3, y + hh * (0.5 + 0.14 * k), z + (R() - 0.5) * 3); o.rotation.set(R() * 3, R() * 3, 0); o.scale.setScalar(hh * (0.27 - 0.04 * k)); o.updateMatrix(); cm.setMatrixAt(i, o.matrix); }); });
    for (const k of [trunk, ...crowns]) { k.castShadow = true; k.receiveShadow = true; }
    return [trunk, ...crowns];
  }, [trees, m]);
  // the main climbing up the slope from the last pool to the top (one line, drawn on as the water climbs)
  const main = useMemo(() => { const pts: THREE.Vector3[] = []; for (let k = 0; k <= 40; k++) { const z = -380 + (PLATEAU_Z + 40 + 380) * (k / 40), x = 330 + 60 * Math.sin(k * 0.25); pts.push(new THREE.Vector3(x, groundH(x, z) + 3, z)); } return new THREE.CatmullRomCurve3(pts); }, []);
  const mainGeo = useMemo(() => new THREE.TubeGeometry(main, 200, 3.2, 10, false), [main]);
  const lakeZ = PLATEAU_Z - 220;
  const pools = [[-1600, BARRAGES[0].x, -3], [BARRAGES[0].x, BARRAGES[1].x, BARRAGES[0].pool], [BARRAGES[1].x, BARRAGES[2].x, BARRAGES[1].pool], [BARRAGES[2].x, 1600, BARRAGES[2].pool]];
  return (
    <>
      <KalLight a={ka} at={cam} az={az} span={1300} sun={ka.warm ? 3.2 : 2.9} exposure={0.86} minEl={0.5} />
      <mesh geometry={land.g} material={land.mat} receiveShadow castShadow />
      {treeI.map((o, i) => <primitive key={i} object={o} />)}
      {/* the river: one pool behind each barrage, a little higher each time */}
      {pools.map(([x0, x1, y], i) => <RealWater key={i} a={ka} y={y} x0={x0} x1={x1} z0={-430} z1={430} t={t} sun={sun} color="#2F5148" distortion={1.6} size={1.4} speed={0.6} />)}
      {BARRAGES.map((b, i) => {
        const bed = bedAt(b.x - 30), top = b.pool + 9;
        return <group key={i}>
          {/* piers and gates across the channel */}
          {Array.from({ length: 53 }, (_, k) => <B key={k} s={[22, top - bed + 4, 3.4]} p={[b.x, (top + bed) / 2, -400 + k * 15.4]} m={m.concrete} uv={4} />)}
          {Array.from({ length: 52 }, (_, k) => <B key={k} s={[0.8, b.pool - bed + 1, 12]} p={[b.x + 4, (b.pool + bed) / 2, -392.3 + k * 15.4]} m={m.sheet} uv={3} />)}
          <B s={[8, 1.4, 820]} p={[b.x - 3, top + 2.6, 0]} m={m.concrete} uv={4} />
          {/* its pump house on the bank and the mains up to the next pool */}
          <Model name={`${KM}pumphouse`} force h={30} p={[b.x - 70, 40, 520]} ry={Math.PI} />
          {i < 2 ? [0, 1, 2].map((j) => <Pipe key={j} pts={[[b.x - 40, 46, 505 - j * 8], [b.x + 30, 46, 505 - j * 8], [b.x + 60, 44, 470 - j * 8], [b.x + 80, BARRAGES[i + 1].pool + 3, 420 - j * 8]]} r={2} m={pipeM} seg={8} />) : null}
        </group>;
      })}
      {/* the long climb: one main from the last pool to the top, water travelling up it */}
      <mesh geometry={mainGeo} material={pipeM} castShadow receiveShadow />
      {Array.from({ length: 10 }, (_, j) => { const f = ((t * 0.08 + j / 10) % 1) * u; const p = main.getPoint(f); return u > 0 ? <mesh key={j} position={p}><sphereGeometry args={[3.6, 12, 10]} /><primitive object={flowM} attach="material" /></mesh> : null; })}
      {/* the top: Kondapochamma Sagar and the fields the water was lifted for */}
      <mesh position={[0, TOP + 2, lakeZ]} rotation={[-Math.PI / 2, 0, 0]} scale={[230, 160, 1]} material={lake}><circleGeometry args={[1, 64]} /></mesh>
      {fields.map((f, i) => <mesh key={i} position={[f.x, groundH(f.x, f.z) + 0.6, f.z]} rotation={[-Math.PI / 2, 0, f.r]}><planeGeometry args={[f.w, f.d]} /><meshStandardMaterial color={f.c} roughness={1} /></mesh>)}
      {/* nine Charminars, one on another, from the river up */}
      {Array.from({ length: Math.min(9, Math.ceil(charminars)) }, (_, i) => <Model key={i} name={`${KM}charminar`} force h={56} p={[-60, groundH(-60, -470) + i * 56, -470]} />)}
      <Hills m={m} r={3200} h={TOP + 120} from={Math.PI * 0.95} to={Math.PI * 2.05} seed={3} />
    </>
  );
};

// ---------- the tunnel under the hills ----------
export const Tunnel: React.FC<{ sa: SA; ka: KalA; t: number }> = ({ sa, ka, t }) => {
  const m = useMemo(() => makeMats(sa), [sa]);
  const R = 6, LEN = 520;
  const shell = useMemo(() => { const s = new THREE.Shape(); s.moveTo(-R - 1.2, -R); s.lineTo(-R - 1.2, 0); s.absarc(0, 0, R + 1.2, Math.PI, 0, true); s.lineTo(R + 1.2, -R); s.lineTo(R, -R); s.lineTo(R, 0); s.absarc(0, 0, R, 0, Math.PI, false); s.lineTo(-R, -R); s.lineTo(-R - 1.2, -R); const g = new THREE.ExtrudeGeometry(s, { depth: LEN, bevelEnabled: false, curveSegments: 40 }); g.translate(0, 0, -LEN + 20); return worldUV(g, 5); }, []);
  const lining = useMemo(() => { const c = (m.concrete as THREE.MeshStandardMaterial).clone(); c.color.set("#7F7D79"); c.side = THREE.DoubleSide; c.roughness = 0.8; return c; }, [m]);
  const water = useMemo(() => { const w = waterMat(ka, "#1B556E", 3, 0.45); w.envMapIntensity = 0.25; w.roughness = 0.2; w.emissive = new THREE.Color("#0A2A3A"); w.emissiveIntensity = 0.6; return w; }, [ka]);
  water.normalMap!.repeat.set(2, 50); water.normalMap!.offset.set(0, t * 0.55);
  const foam = useMemo(() => { const tx = foamTexture(); tx.repeat.set(1.5, 22); return new THREE.MeshBasicMaterial({ color: "#BFE0EC", alphaMap: tx, transparent: true, opacity: 0.32, depthWrite: false, toneMapped: false }); }, []);
  foam.alphaMap!.offset.y = t * 0.6;
  const joint = useMemo(() => new THREE.TorusGeometry(R - 0.02, 0.07, 6, 48, Math.PI), []);
  return (
    <>
      <Interior a={ka} exposure={0.95} env={0.04} bg="#020405" />
      <mesh geometry={shell} material={lining} receiveShadow />
      {Array.from({ length: 64 }, (_, i) => <mesh key={i} geometry={joint} position={[0, 0, 12 - i * 8]} material={m.darkSteel} />)}
      {/* the water running through, foam lines on it */}
      <mesh position={[0, -2.4, -LEN / 2 + 20]} rotation={[-Math.PI / 2, 0, 0]} material={water}><planeGeometry args={[R * 2, LEN]} /></mesh>
      <mesh position={[0, -2.36, -LEN / 2 + 20]} rotation={[-Math.PI / 2, 0, 0]} material={foam}><planeGeometry args={[R * 2 - 1, LEN]} /></mesh>
      {/* inspection walkway with handrail, cable tray, lamps along the crown: pools of light, dark between them */}
      <B s={[1.4, 0.2, LEN]} p={[R - 1.3, -1.2, -LEN / 2 + 20]} m={m.plate} uv={3} />
      <B s={[0.06, 0.06, LEN]} p={[R - 2.0, -0.1, -LEN / 2 + 20]} m={m.yellow} shadow={false} />
      {Array.from({ length: 80 }, (_, i) => <B key={i} s={[0.06, 1.1, 0.06]} p={[R - 2.0, -0.65, 16 - i * 6.4]} m={m.yellow} shadow={false} />)}
      <B s={[0.5, 0.08, LEN]} p={[-R + 1.1, 2.6, -LEN / 2 + 20]} m={m.steel} shadow={false} />
      <Cyl r={0.09} h={LEN} p={[-R + 1.1, 2.75, -LEN / 2 + 20]} m={m.rubber} axis="z" seg={6} />
      {Array.from({ length: 16 }, (_, i) => <group key={i} position={[0, R - 0.5, 2 - i * 30]}>
        <B s={[1.6, 0.16, 0.5]} p={[0, 0, 0]} m={m.lampWhite} shadow={false} />
        {i < 6 ? <pointLight color="#FFDDB0" intensity={150 - i * 12} distance={26} decay={1.9} /> : null}
      </group>)}
      <pointLight position={[0, 1, -LEN + 80]} color="#8FC4FF" intensity={3200} distance={240} decay={1.5} />
      <Plume p={[0, -2, -40]} t={t} n={40} rise={4} spread={10} size={5} life={4} wind={[0, 0, -10]} color="#CFE6F2" opacity={0.06} seed={5} />
      <Person who="worker2" p={[R - 1.3, -1.1, -14]} ry={2.9} /><Walker who="worker3" from={[R - 1.3, -1.1, -4]} to={[R - 1.3, -1.1, -40]} t={t} />
    </>
  );
};

// ---------- the mouth of the twin tunnels: the canal from Yellampalli runs into the hill ----------
// The portal is a Meshy model (made from a reference of a real tunnel headwall cut in rock), arch facing +z, floor at
// y = 0. The canal runs in from +z between sloping concrete linings; the hill rises behind and around the headwall.
export const Portal: React.FC<{ sa: SA; ka: KalA; cam: number[]; t: number; az?: number; twin?: boolean }> = ({ sa, ka, cam, t, az = 1.1, twin = true }) => {
  const m = useMemo(() => makeMats(sa), [sa]);
  const sun = sunDir(ka, az, 0.35);
  const H = 17, GAP = 26;
  const land = useMemo(() => {
    const g = new THREE.PlaneGeometry(1400, 1400, 160, 160); g.rotateX(-Math.PI / 2); g.translate(0, 0, 200);
    const p = g.attributes.position, col = new Float32Array(p.count * 3), grass = new THREE.Color("#6F7F40"), dry = new THREE.Color("#9A8E5A"), rock = new THREE.Color("#7C6A58"), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      // the hill comes down right onto the back of the headwalls, and its rock sides wrap the cutting
      const W2 = twin ? 30 : 16;
      const behind = (H + 5) * ss((-z - 1) / 5) + 36 * ss((-z - 40) / 220) + 5 * n2(x * 1.4, z * 1.4);
      const side = (H + 3) * ss((Math.abs(x) - W2) / 10) * ss((44 - z) / 38) + 3 * n2(x * 2.2, z * 2.2);
      const bank = 9 * ss((Math.abs(x) - 34) / 40) + 4 * n2(x * 2, z * 2);
      let y = Math.max(behind, side, bank);
      if (Math.abs(x) < W2 - 2 && z > -1) y = Math.min(y, -1);
      const cut = 1 - ss((Math.abs(x) - W2) / 20);
      p.setY(i, y);
      c.copy(grass).lerp(dry, 0.5 + 0.5 * n2(x * 3, z * 3)); if (z < 10 && y > 6) c.lerp(rock, 0.7 * (1 - cut * 0.4));
      col.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 14, p.getZ(i) / 14);
    const src = m.rock as THREE.MeshStandardMaterial;
    return { g, mat: new THREE.MeshStandardMaterial({ vertexColors: true, map: src.map, normalMap: src.normalMap, roughness: 0.95, envMapIntensity: 0.45 }) };
  }, [m, twin]);
  const xs = twin ? [-GAP / 2, GAP / 2] : [0];
  const gr = useGround(), landM = useMemo(() => groundOn(land.mat, gr), [land, gr]);
  const foam = useMemo(() => { const tx = foamTexture(); tx.repeat.set(2, 10); return new THREE.MeshBasicMaterial({ color: "#E8ECE6", alphaMap: tx, transparent: true, opacity: 0.35, depthWrite: false, toneMapped: false }); }, []);
  foam.alphaMap!.offset.y = t * 0.35;
  return (
    <>
      <KalLight a={ka} at={cam} az={az} span={120} sun={ka.warm ? 3.3 : 3.0} exposure={0.84} minEl={0.38} />
      <mesh geometry={land.g} material={landM} receiveShadow castShadow />
      {xs.map((x) => <Model key={x} name={`${KM}portal`} force h={H} p={[x, -1.2, -2]} />)}
      {/* the canal: lined bed and sloping sides, water running in towards the portals */}
      <B s={[2 * GAP + 30, 1, 400]} p={[0, -3.2, 198]} m={m.concrete} uv={8} shadow={false} />
      {[-1, 1].map((k) => <B key={k} s={[1.2, 9, 400]} p={[k * (GAP / 2 + 15), 0.5, 198]} m={m.concrete} uv={6} rot={[0, 0, k * 0.5]} />)}
      <RealWater a={ka} y={1.2} x0={-GAP / 2 - 15} x1={GAP / 2 + 15} z0={-6} z1={400} t={t} sun={sun} color="#3A5A50" distortion={2.4} size={1.4} speed={1.6} />
      <mesh position={[0, 1.24, 140]} rotation={[-Math.PI / 2, 0, 0]} material={foam}><planeGeometry args={[GAP + 26, 300]} /></mesh>
      {/* walkway rail on the headwall, a man there for scale, a pick-up by the canal */}
      <Person who="worker2" p={[GAP / 2 + 3, H - 1.2, 1]} ry={0.3} />
      <Model name={`${KM}suv`} force L={4.8} p={[GAP / 2 + 26, 7.5, 40]} ry={1.4} />
      <Trees m={m} at={[...row(-60, 30, -110, 380, 14), ...row(64, 30, 120, 380, 14), ...row(-120, -40, 130, -70, 12)]} h={12} seed={23} focus={[0, 60]} near={20} />
      <Hills m={m} r={2200} h={200} from={0} to={Math.PI * 2} seed={29} />
    </>
  );
};

// ---------- the outfall at the top reservoir ----------
const OUT_L = 96, OUT_Y = -2, OUT_Z = -38, OUT_DEBUG = true, MOUTHS = [-19.5, -6.6, 6.4, 19.3], MOUTH_Y = 20.5, MOUTH_Z = -27;
export const Outlet: React.FC<{ sa: SA; ka: KalA; cam: number[]; t: number; az?: number }> = ({ sa, ka, cam, t, az = 1.0 }) => {
  const m = useMemo(() => makeMats(sa), [sa]);
  const sun = sunDir(ka, az, 0.26);
  // the spreading white water: churned patches that fade out towards their edge
  const spread = useMemo(() => { const tx = churnTexture(); tx.repeat.set(1.4, 1.4); const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!, gr = g.createRadialGradient(128, 128, 10, 128, 128, 128); gr.addColorStop(0, "#fff"); gr.addColorStop(0.55, "#999"); gr.addColorStop(1, "#000"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); void tx; return new THREE.MeshBasicMaterial({ color: "#EEF2F0", alphaMap: new THREE.CanvasTexture(c), transparent: true, opacity: 0.22, depthWrite: false, toneMapped: false }); }, []);
  // the shore: land rising gently away from the water on three sides
  const shore = useMemo(() => {
    const g = new THREE.PlaneGeometry(2400, 2400, 150, 150); g.rotateX(-Math.PI / 2); g.translate(0, 0, 600);
    const p = g.attributes.position, col = new Float32Array(p.count * 3), a = new THREE.Color("#6F8046"), b2 = new THREE.Color("#8C8A55"), s2 = new THREE.Color("#B5A27A"), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), d = Math.max(Math.abs(x) - 150 - Math.max(0, z) * 0.22, -z - 6), up = ss(d / 70);
      const y = -6 + up * (20 + 10 * n2(x, z)) + ss((d - 260) / 500) * 60;
      p.setY(i, z < -6 && Math.abs(x) < 62 ? Math.min(y, -6) : y);
      c.copy(a).lerp(b2, 0.5 + 0.5 * n2(x * 2, z * 2)); if (y < 2.5) c.lerp(s2, 0.8);
      col.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 15, p.getZ(i) / 15);
    return g;
  }, []);
  const gr = useGround();
  const shoreM = useMemo(() => groundOn(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, envMapIntensity: 0.4 }), gr), [gr]);
  return (
    <>
      <KalLight a={ka} at={cam} az={az} span={170} sun={ka.warm ? 3.4 : 3.0} exposure={0.84} minEl={0.4} />
      <RealWater a={ka} y={0} z0={-8} z1={2600} t={t} sun={sun} color="#2C5560" distortion={2.2} size={0.5} speed={0.8} />
      <mesh geometry={shore} material={shoreM} receiveShadow />
      {/* the headwall: four delivery mains come up the slope behind and burst out over the stilling basin */}
      {/* the outfall structure (Meshy model from a reference of a real delivery cistern), standing in for the plain wall */}
      <Model name={`${KM}outfall`} force L={OUT_L} p={[0, OUT_Y, OUT_Z]} />
      {OUT_DEBUG ? null : <B s={[124, 30, 16]} p={[0, 0, -22]} m={m.concrete} uv={6} />}
      {/* water leaving each of the outfall's four mouths and tumbling down its stepped chute into the reservoir */}
      {MOUTHS.map((x, i) => <group key={x}>
        <Pour p={[x, MOUTH_Y - 2.4, MOUTH_Z + 0.4]} dir={[0, 1]} v={4.6} w={6.4} th={2.2} floor={13} t={t + i * 0.7} seed={i + 1} spread={1.25} />
        <Rapids pts={[[x, 13.2, MOUTH_Z + 5], [x, 9, MOUTH_Z + 15], [x, 4.2, MOUTH_Z + 28], [x, 0.5, MOUTH_Z + 44], [x, 0.25, MOUTH_Z + 70]]} w0={8} w1={14} t={t + i} hump={1.2} speed={8} seed={i + 3} fade={0.6} />
        <mesh position={[x, 0.22, 34]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 2.2, 1]} material={spread}><circleGeometry args={[9, 32]} /></mesh>
        <Plume p={[x, 1, 16]} t={t + i} n={70} rise={6} spread={9} size={2.4} life={2.2} wind={[1, 0, 6]} color="#FFFFFF" opacity={0.14} seed={i + 1} />
      </group>)}
      {[-1, 1].map((k) => <B key={k} s={[4, 12, 40]} p={[k * 60, 0, 0]} m={m.concrete} uv={5} />)}
      <B s={[700, 40, 260]} p={[0, -4.4, -160]} m={m.earth} uv={10} />
      <mesh position={[0, 15.62, -160]} rotation={[-Math.PI / 2, 0, 0]} material={m.grass} receiveShadow><planeGeometry args={[700, 260]} /></mesh>
      <Trees m={m} at={[...row(-230, -60, 230, -70, 15), ...row(-260, -130, 260, -150, 12), ...row(-150, 60, -210, 520, 13), ...row(150, 60, 210, 520, 13)]} h={12} seed={7} focus={[-60, 20]} near={18} />
      <Model name={`${KM}controlroom`} force h={9} p={[86, 15.6, -44]} />
      <Model name={`${KM}pylon`} force h={44} p={[-150, 15.6, -110]} /><Model name={`${KM}pylon`} force h={44} p={[160, 15.6, -190]} />
      <Hills m={m} r={2600} h={260} from={0} to={Math.PI * 2} seed={11} />
    </>
  );
};

// ---------- a lift: the pump house by its forebay, the delivery mains climbing the hill, the outfall on top ----------
// The pump house and the outfall are Meshy models made from reference images of real ones. Metres; the pump house
// stands at the origin with its forebay in front (+z); the mains run up the slope towards -z.
const MAINS_TOP = 80, SLOPE0 = -40, SLOPE1 = -470;
// a steep bank right behind the hall (the pump house's own pipe bank climbs it), then the long gentle climb
const BANK = 27;
const mainsH = (x: number, z: number) => {
  const bank = BANK * ss((-z - 14) / 58) * ss((70 - Math.abs(x + 8)) / 40 + 1);
  const up = ss((SLOPE0 - z) / (SLOPE0 - SLOPE1)), side = ss((Math.abs(x) - 90) / 200);
  return Math.max(bank, up * MAINS_TOP) + side * (10 + 8 * n2(x, z)) + 1.5 * n2(x * 3, z * 3) * (0.3 + up);
};
export const Mains: React.FC<{ sa: SA; ka: KalA; cam: number[]; t: number; az?: number; pumpRy?: number; pumpL?: number; noMains?: boolean }> = ({ sa, ka, cam, t, az = 1.0, pumpRy = -Math.PI / 2, pumpL = 95, noMains }) => {
  const m = useMemo(() => makeMats(sa), [sa]);
  const sun = sunDir(ka, az, 0.35);
  const land = useMemo(() => {
    const g = new THREE.PlaneGeometry(1600, 1600, 200, 200); g.rotateX(-Math.PI / 2); g.translate(0, 0, -200);
    const p = g.attributes.position, col = new Float32Array(p.count * 3), grass = new THREE.Color("#73833F"), dry = new THREE.Color("#9A8F5C"), soil = new THREE.Color("#A9785A"), rock = new THREE.Color("#857563"), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      let y = mainsH(x, z);
      if (x > -70 && x < 70 && z > 44 && z < 130) y = Math.min(y, -7);                      // the forebay basin
      p.setY(i, y);
    }
    g.computeVertexNormals();
    const nrm = g.attributes.normal;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), steep = 1 - nrm.getY(i), v = 0.5 + 0.5 * n2(x * 1.3 + 7, z * 1.3);
      c.copy(grass).lerp(dry, v * 0.8);
      if (Math.abs(x) < 120 && z > -70 && z < 25) c.lerp(soil, 0.75);                         // the bare red yard round the pump house
      if (x > -46 && x < 30 && z < -60 && z > SLOPE1 - 10) c.lerp(soil, 0.55);                  // the cleared strip the mains run in
      c.lerp(rock, ss((steep - 0.25) / 0.3));
      col.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 16, p.getZ(i) / 16);
    const src = m.rock as THREE.MeshStandardMaterial;
    return { g, mat: new THREE.MeshStandardMaterial({ vertexColors: true, map: src.map, normalMap: src.normalMap, roughness: 0.95, envMapIntensity: 0.45 }) };
  }, [m]);
  const gr = useGround(), landM = useMemo(() => groundOn(land.mat, gr), [land, gr]);
  const pipeM = useMemo(() => new THREE.MeshStandardMaterial({ color: "#7E93A6", roughness: 0.45, metalness: 0.45 }), []);
  const xs = [-33, -23, -13, -3, 7, 17];
  // each main: out of the back of the hall, along the yard, up the cleared strip, into the outfall on top
  const mains = useMemo(() => xs.map((x) => { const pts: P3[] = [[x, BANK + 2.2, -72]]; for (let k = 1; k <= 16; k++) { const z = -72 - (k / 16) * (-72 - SLOPE1 - 30); pts.push([x, Math.max(mainsH(x, z), BANK) + 2.6, z]); } pts.push([x, MAINS_TOP + 4.6, SLOPE1 - 12]); return pts; }), []);
  const saddles = useMemo(() => { const out: P3[] = []; for (let k = 0; k < 15; k++) { const z = -84 - k * 25; for (const x of xs) out.push([x, Math.max(mainsH(x, z), BANK), z]); } return out; }, []);
  return (
    <>
      <KalLight a={ka} at={cam} az={az} span={320} sun={ka.warm ? 3.3 : 3.0} exposure={0.82} minEl={0.38} />
      <mesh geometry={land.g} material={landM} receiveShadow castShadow />
      {/* the forebay: Godavari water led up to the pump house intake */}
      <RealWater a={ka} y={-2.5} x0={-70} x1={70} z0={44} z1={130} t={t} sun={sun} color="#3E4A3A" distortion={1.6} size={1.2} speed={0.5} />
      {[-1, 1].map((k) => <B key={k} s={[3, 9, 88]} p={[k * 71.5, -3, 87]} m={m.concrete} uv={5} />)}
      {/* the concrete apron the pump house stands on, the intake wall dropping into the forebay, its railing */}
      <B s={[146, 1.2, 24]} p={[0, -0.5, 32]} m={m.concrete} uv={6} />
      <B s={[146, 9, 1.6]} p={[0, -4.4, 44.6]} m={m.concrete} uv={5} />
      <B s={[146, 0.06, 0.06]} p={[0, 1.15, 44.2]} m={m.yellow} shadow={false} />
      {Array.from({ length: 37 }, (_, i) => <B key={i} s={[0.07, 1.1, 0.07]} p={[-72 + i * 4, 0.6, 44.2]} m={m.yellow} shadow={false} />)}
      <B s={[146, 9, 3]} p={[0, -3, 131.5]} m={m.concrete} uv={5} />
      <Model name={`${KM}pumphouse`} force L={pumpL} p={[0, 0, -5]} ry={pumpRy} />
      {noMains ? null : mains.map((pts, i) => <Pipe key={i} pts={pts} r={1.9} m={pipeM} seg={18} />)}
      {saddles.map((p, i) => <B key={i} s={[7.5, 3.2, 3]} p={[p[0], p[1] + 1.2, p[2]]} m={m.concrete} uv={3} />)}
      <Model name={`${KM}outfall`} force L={70} p={[0, MAINS_TOP - 2, SLOPE1 - 45]} ry={Math.PI} />
      {/* the yard: transformers, a tower, vehicles, men */}
      {[-90, -76, -62].map((x) => <Model key={x} name={`${KM}transformer`} force h={7} p={[x, 0.2, -18]} />)}
      <Model name={`${KM}pylon`} force h={46} p={[-140, mainsH(-140, -60), -60]} />
      <Model name={`${KM}pylon`} force h={46} p={[-170, mainsH(-170, -320), -320]} />
      <Model name={`${KM}suv`} force L={4.8} p={[58, 0.1, 10]} ry={-0.6} />
      <Model name="truck" L={7.5} along p={[85, 0.1, -10 + (t * 5) % 60]} ry={0} />
      <Person who="worker2" p={[40, 0.1, 18]} ry={2.6} /><Person who="man2" p={[42, 0.1, 19.2]} ry={-2.4} />
      <Walker who="worker3" from={[30, 0.1, 22]} to={[-30, 0.1, 22]} t={t} />
      <Trees m={m} at={[...row(-120, 60, -120, -500, 16), ...row(120, 60, 120, -500, 16), ...row(-260, 120, -240, -600, 14), ...row(250, 120, 240, -600, 14), ...row(-90, 170, 90, 170, 7)]} h={12} seed={17} focus={[40, 60]} near={18} />
      <Hills m={m} r={2400} h={180} from={0} to={Math.PI * 2} seed={19} />
    </>
  );
};

// ---------- the power lines that feed the pumps ----------
export const Power: React.FC<{ sa: SA; ka: KalA; cam: number[]; t: number; az?: number }> = ({ sa, ka, cam, t, az = 0.8 }) => {
  const m = useMemo(() => makeMats(sa), [sa]);
  const field = useMemo(() => new THREE.MeshStandardMaterial({ color: "#7A8548", map: (m.grass as THREE.MeshStandardMaterial).map, roughness: 1, envMapIntensity: 0.15 }), [m]);
  const N = 9, at = (i: number): P3 => [-34 + i * 7, 0, 40 - i * 150];
  const wires = useMemo(() => { const out: THREE.TubeGeometry[] = []; for (let i = 0; i < N - 1; i++) for (const [dx, hy] of [[-9.5, 30], [9.5, 30], [-7, 37.5], [7, 37.5], [0, 44]] as [number, number][]) { const a = at(i), b = at(i + 1), pts: THREE.Vector3[] = []; for (let k = 0; k <= 12; k++) { const u = k / 12; pts.push(new THREE.Vector3(a[0] + dx + (b[0] - a[0]) * u, hy - 9 * Math.sin(u * Math.PI), a[2] + (b[2] - a[2]) * u)); } out.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.1, 5, false)); } return out; }, []);
  const wireM = useMemo(() => new THREE.MeshStandardMaterial({ color: "#1B1C1E", roughness: 0.5, metalness: 0.6 }), []);
  const patches = useMemo(() => { const R = rnd(8), cols = ["#7E8C46", "#8D9150", "#6C8244", "#9A9558", "#748A42"]; return Array.from({ length: 70 }, () => ({ x: -700 + R() * 1400, z: -160 - R() * 1300, w: 50 + R() * 100, d: 40 + R() * 90, c: cols[Math.floor(R() * cols.length)] })).filter((f) => Math.abs(f.x - 40) > 30); }, []);
  return (
    <>
      <KalLight a={ka} at={cam} az={az} span={260} sun={3.2} exposure={0.82} minEl={0.2} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={field} receiveShadow><planeGeometry args={[6000, 6000]} /></mesh>
      {patches.map((f, i) => <mesh key={i} position={[f.x, 0.05, f.z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[f.w, f.d]} /><meshStandardMaterial color={f.c} roughness={1} /></mesh>)}
      {Array.from({ length: N }, (_, i) => <Model key={i} name={`${KM}pylon`} force h={46} p={at(i)} />)}
      {wires.map((g, i) => <mesh key={i} geometry={g} material={wireM} castShadow />)}
      {/* the substation the line runs to */}
      <group position={[60, 0, -1160]}>
        <B s={[180, 0.4, 120]} p={[0, 0.2, 0]} m={m.gravel} uv={6} shadow={false} />
        <B s={[70, 22, 40]} p={[40, 11, -30]} m={m.concrete} uv={6} /><B s={[74, 1.6, 44]} p={[40, 22.8, -30]} m={m.navy} />
      </group>
      <Trees m={m} at={[...row(-160, 30, -220, -900, 20), ...row(120, 60, 200, -900, 20), ...row(-70, -260, -100, -700, 8), ...row(-150, 120, -110, 100, 3), ...row(40, 128, 96, 110, 4)]} h={11} seed={9} focus={[-60, 110]} near={16} />
      <B s={[8, 0.1, 3000]} p={[40, 0.06, -900]} m={m.asphalt} uv={5} shadow={false} />
      <Model name="truck" L={7.5} along p={[40, 0.1, 30 - t * 8]} ry={Math.PI} />
      <Person who="man2" p={[-46, 0, 56]} ry={2.4} /><Person who="worker4" p={[-44.4, 0, 57]} ry={-2.6} />
      {/* a transformer yard by the first tower */}
      <B s={[46, 0.3, 26]} p={[-2, 0.15, 62]} m={m.gravel} uv={5} shadow={false} />
      {[-12, 2, 16].map((x) => <Model key={x} name={`${KM}transformer`} force h={7.5} p={[x, 0.3, 62]} />)}
      {Array.from({ length: 13 }, (_, i) => <B key={i} s={[0.12, 2.4, 0.12]} p={[-26 + i * 4, 1.5, 75.2]} m={m.steel} shadow={false} />)}
      {[1.0, 1.9, 2.6].map((y) => <B key={y} s={[48, 0.05, 0.05]} p={[-2, y, 75.2]} m={m.steel} shadow={false} />)}
      <Hills m={m} r={2600} h={300} from={0} to={Math.PI * 2} seed={13} />
    </>
  );
};

// ---------- under the barrage: sand, the raft, the cut-off walls, and the water that found a way through ----------
// x runs with the river (upstream to the left); the block is cut along the flow so the face shows the foundation.
export const Foundation: React.FC<{ sa: SA; ka: KalA; cam: number[]; t: number; u?: number; az?: number }> = ({ sa, ka, cam, t, u = 1, az = 1.2 }) => {
  const m = useMemo(() => makeMats(sa), [sa]);
  const sink = 1.2 * Math.max(0, Math.min(1, (u - 0.55) / 0.35)) * 2.2;       // drawn a little larger than life so it reads
  const cavity = Math.max(0, Math.min(1, (u - 0.2) / 0.5));
  const sand = useMemo(() => { const c = (m.sandbar as THREE.MeshStandardMaterial).clone(); c.color.set("#C7AE7C"); return c; }, [m]);
  const sandDark = useMemo(() => { const c = (m.sandbar as THREE.MeshStandardMaterial).clone(); c.color.set("#A88E60"); return c; }, [m]);
  const pond = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#3E87A0", roughness: 0.32, transparent: true, opacity: 0.62, clearcoat: 0.4, envMapIntensity: 0.7, depthWrite: false }), []);
  const seep = useMemo(() => new THREE.MeshBasicMaterial({ color: "#59C8F5", transparent: true, opacity: 0.85, toneMapped: false }), []);
  const voidM = useMemo(() => new THREE.MeshBasicMaterial({ color: "#1A120C" }), []);
  const path = useMemo(() => new THREE.CatmullRomCurve3([[-78, 0, 16.2], [-66, -6, 16.2], [-60, -17.5, 16.2], [-52, -18.5, 16.2], [-40, -8, 16.2], [-10, -6.2, 16.2], [30, -6.4, 16.2], [50, -9, 16.2], [58, -15.5, 16.2], [64, -13, 16.2], [70, -2, 16.2]].map((p) => new THREE.Vector3(...(p as P3))), false, "catmullrom", 0.3), []);
  const pathG = useMemo(() => new THREE.TubeGeometry(path, 160, 0.5, 8, false), [path]);
  const pebbles = useMemo(() => { const R = rnd(4), n = 900, im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), sandDark, n), o = new THREE.Object3D(); for (let i = 0; i < n; i++) { o.position.set(-120 + R() * 240, -5 - R() * 40, 16.05); o.scale.setScalar(0.12 + R() * 0.3); o.rotation.set(R() * 3, R() * 3, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } return im; }, [sandDark]);
  const deckM = useMemo(() => { const c = (m.concrete as THREE.MeshStandardMaterial).clone(); c.color.set("#9A968E"); return c; }, [m]);
  return (
    <>
      <KalLight a={ka} at={cam} az={az} span={170} sun={3.0} exposure={0.84} minEl={0.5} />
      {/* the ground in section: river sand in bands, pebbles in the face */}
      <B s={[260, 46, 60]} p={[0, -27, -14]} m={sand} uv={7} />
      {[-14, -24, -36].map((y, i) => <B key={y} s={[260.2, 3 + i, 0.3]} p={[0, y, 16.02]} m={sandDark} uv={7} shadow={false} />)}
      <primitive object={pebbles} />
      {/* raft, the cut-off walls at both ends */}
      <group position={[0, -sink * 0.5, 0]}>
        <B s={[112, 4, 60]} p={[0, -2, -14]} m={deckM} uv={6} />
        <B s={[2.4, 13, 60]} p={[-56, -10.5, -14]} m={deckM} uv={5} /><B s={[2.4, 10, 60]} p={[56, -9, -14]} m={deckM} uv={5} />
      </group>
      {/* two piers on the raft with a gate between them; the near pier goes down with the raft */}
      <group position={[0, -sink, 0]} rotation={[0, 0, -sink * 0.006]}><Model name={`${KM}pier`} force h={27} p={[4, 0, 9]} /></group>
      <group position={[0, -sink * 0.4, 0]}><Model name={`${KM}pier`} force h={27} p={[4, 0, -13]} /></group>
      <group position={[-12, -sink * 0.7, -2]} rotation={[0, Math.PI / 2, 0]}><Model name={`${KM}gate`} force L={15.2} /></group>
      <B s={[9.4, 1.1, 34]} p={[22, 27 - sink * 0.7, -2]} m={deckM} uv={5} rot={[sink * 0.02, 0, 0]} />
      {/* the pond held behind the gate, thin water below */}
      <mesh position={[-71, 6, -14]} material={pond}><boxGeometry args={[118, 12, 59.6]} /></mesh>
      <mesh position={[92, 0.8, -14]} material={pond}><boxGeometry args={[76, 1.6, 59.6]} /></mesh>
      {/* the leak: water creeps under the upstream wall, along under the raft, and out below, carrying sand with it */}
      <mesh geometry={pathG} material={seep} />
      {Array.from({ length: 26 }, (_, i) => { const f = (t * 0.07 + i / 26) % 1, p = path.getPointAt(f); return <mesh key={i} position={[p.x, p.y, 16.5]} material={i % 2 ? sandDark : seep}><sphereGeometry args={[i % 2 ? 0.55 : 0.38, 8, 8]} /></mesh>; })}
      {cavity > 0 ? <mesh position={[14, -5.2 - sink * 0.5, 16.12]} scale={[26 * cavity, 2.6 * cavity + 0.4, 1]} material={voidM}><circleGeometry args={[1, 40]} /></mesh> : null}
      {sink > 0.2 ? [[-6, 0.3], [9, -0.25], [26, 0.2]].map(([x, r], i) => <mesh key={i} position={[x, -2 - sink * 0.5, 16.14]} rotation={[0, 0, r]} material={voidM}><planeGeometry args={[0.22, 4.2]} /></mesh>) : null}
      <Sparks p={[70, -1.5, 12]} dir={[0.4, 1, 0]} t={t} n={160} speed={3} spread={0.8} life={0.9} size={0.5} seed={3} color="#C9A86A" />
      {/* around: the river bed beyond, banks far off */}
      <B s={[1600, 46, 900]} p={[0, -27, -494]} m={sand} uv={12} shadow={false} />
      <Hills m={m} r={2200} h={220} from={Math.PI} to={Math.PI * 2} seed={5} />
      <Person who="worker2" p={[24, 27.6 - sink * 0.7, 10]} ry={0.4} /><Person who="man2" p={[20, 27.6 - sink * 0.7, 9]} ry={-0.2} />
    </>
  );
};
void Pipe; void Plume; void Walker; void Sparks; void Trees; void row;
