// Underground: the pump-house cavern (a long vaulted hall cut in rock, seven giant motors in a row, an overhead
// crane, cable trays, lamps, men at work) and the cut-away of one pump (motor on the floor, the shaft down the pit,
// the impeller spinning in its spiral casing, water drawn in from below and thrown up the delivery main).
import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { SA, makeMats, rnd, worldUV } from "../../steel/src/kit";
import { B, Beam, Cyl, Pipe } from "../../steel/src/world";
import { Model, Person } from "../../steel/src/models";
import { Plume, Walker } from "../../steel/src/life";
import { Sparks } from "../../steel/src/fx";
import { Sign } from "../../steel/src/labels";
import { KalA } from "./env";

type P3 = [number, number, number];
const KM = "kaleshwaram/models/";

// light for places the sky never reaches: a dim cool fill, reflections from the sky kept faint
export const Interior: React.FC<{ a: KalA; exposure?: number; env?: number; bg?: string }> = ({ a, exposure = 1.0, env = 0.12, bg = "#0B0D10" }) => {
  const { scene, gl } = useThree();
  useMemo(() => { gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.toneMapping = THREE.ACESFilmicToneMapping; }, [gl]);
  gl.toneMappingExposure = exposure;
  const c = useMemo(() => new THREE.Color(bg), [bg]);
  scene.environment = a.sky; scene.environmentIntensity = env; scene.background = c; scene.environmentRotation.set(0, 0, 0);
  return <hemisphereLight args={["#AEBBD0", "#3A342C", 0.22]} />;
};
// a lamp that throws a visible cone through the dusty air
const coneFade = (() => { let tx: THREE.Texture | null = null; return () => { if (!tx) { const c = document.createElement("canvas"); c.width = 8; c.height = 256; const g = c.getContext("2d")!, gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#fff"); gr.addColorStop(0.35, "#777"); gr.addColorStop(1, "#000"); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); tx = new THREE.CanvasTexture(c); } return tx; }; })();
const Lamp: React.FC<{ p: P3; power?: number; color?: string; cone?: number; len?: number; shadow?: boolean; beam?: number }> = ({ p, power = 1, color = "#FFE2B4", cone = 0.42, len = 22, shadow, beam = 0.06 }) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color, alphaMap: coneFade(), transparent: true, opacity: beam, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false }), [color, beam]);
  const lampM = useMemo(() => new THREE.MeshStandardMaterial({ color: "#FFF2DC", emissive: color, emissiveIntensity: 6 }), [color]);
  const target = useMemo(() => { const o = new THREE.Object3D(); o.position.set(p[0], p[1] - 30, p[2]); o.updateMatrixWorld(); return o; }, [p[0], p[1], p[2]]);
  return (
    <group>
      <mesh position={p} material={lampM}><boxGeometry args={[1.5, 0.22, 0.6]} /></mesh>
      <mesh position={[p[0], p[1] - len / 2, p[2]]} material={mat}><coneGeometry args={[Math.tan(cone) * len, len, 28, 1, true]} /></mesh>
      <primitive object={target} />
      <spotLight position={p} target={target} color={color} intensity={2600 * power} angle={cone + 0.12} penumbra={0.7} distance={70} decay={1.6} castShadow={shadow} shadow-mapSize={[1024, 1024]} shadow-bias={-0.0006} />
    </group>
  );
};

export const HALL = { w: 34, wall: 19, len: 210, pitch: 24, n: 7, z0: -12 };
const unitZ = (i: number) => HALL.z0 - i * HALL.pitch;
export const Cavern: React.FC<{ sa: SA; ka: KalA; t: number }> = ({ sa, ka, t }) => {
  const m = useMemo(() => makeMats(sa), [sa]);
  const { w, wall, len } = HALL, zc = 20 - len / 2;
  // the vault: an arch over the hall, lined, with ribs
  const vault = useMemo(() => {
    const s = new THREE.Shape(), R = w / 2 + 0.2, rise = 11; s.moveTo(-R - 3, 0);
    for (let k = 0; k <= 40; k++) { const a = Math.PI - (k / 40) * Math.PI; s.lineTo(Math.cos(a) * R, Math.sin(a) * rise); }
    s.lineTo(R + 3, 0); s.lineTo(R + 3, rise + 6); s.lineTo(-R - 3, rise + 6); s.lineTo(-R - 3, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false, curveSegments: 4 }); g.translate(0, wall, 20 - len); return worldUV(g, 7);
  }, []);
  const rib = useMemo(() => { const R = w / 2 - 0.1, rise = 10.8, pts: THREE.Vector3[] = []; for (let k = 0; k <= 30; k++) { const a = Math.PI - (k / 30) * Math.PI; pts.push(new THREE.Vector3(Math.cos(a) * R, wall + Math.sin(a) * rise, 0)); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.45, 6, false); }, []);
  const floorM = useMemo(() => { const f = (m.concrete as THREE.MeshStandardMaterial).clone(); f.color.set("#6F7478"); f.roughness = 0.62; f.metalness = 0.05; f.envMapIntensity = 1.0; return f; }, [m]);
  const wallM = useMemo(() => { const f = (m.concrete as THREE.MeshStandardMaterial).clone(); f.color.set("#9A9690"); return f; }, [m]);
  const green = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3F5C4A", roughness: 0.6, metalness: 0.2 }), []);
  const cables = useMemo(() => { const R = rnd(5); return Array.from({ length: 9 }, (_, i) => ({ dy: 0.1 + i * 0.06, c: ["#1A1A1C", "#2A2D31", "#8A2A20", "#1F3A6E"][Math.floor(R() * 4)], dx: (i % 3) * 0.16 })); }, []);
  return (
    <>
      <Interior a={ka} exposure={0.92} env={0.16} />
      {/* shell: polished floor, concrete walls up to the crane beam, shotcrete vault with ribs, the far end wall */}
      <B s={[w, 1, len]} p={[0, -0.5, zc]} m={floorM} uv={6} />
      {[-1, 1].map((k) => <B key={k} s={[1.2, wall, len]} p={[k * (w / 2 + 0.6), wall / 2, zc]} m={wallM} uv={5} />)}
      {[-1, 1].map((k) => <B key={k} s={[0.3, 3.2, len]} p={[k * (w / 2 - 0.05), 1.6, zc]} m={green} uv={4} />)}
      <mesh geometry={vault} material={m.rock} receiveShadow />
      {Array.from({ length: 18 }, (_, i) => <mesh key={i} geometry={rib} position={[0, 0, 14 - i * 12]} material={wallM} />)}
      <B s={[w + 2, wall + 12, 1.5]} p={[0, (wall + 12) / 2, 20 - len]} m={wallM} uv={6} />
      {/* crane beams on corbels along both walls, the overhead crane across the hall */}
      {[-1, 1].map((k) => <group key={k}><B s={[1.4, 1.6, len]} p={[k * (w / 2 - 0.9), wall - 2.4, zc]} m={wallM} uv={4} /><B s={[0.25, 0.3, len]} p={[k * (w / 2 - 0.9), wall - 1.45, zc]} m={m.steel} />
        {Array.from({ length: 18 }, (_, i) => <B key={i} s={[1.5, 2.6, 1.2]} p={[k * (w / 2 - 0.6), wall - 4.4, 14 - i * 12]} m={wallM} uv={3} />)}</group>)}
      <group position={[0, wall - 1.3, unitZ(2) + 11]}>
        {[-1.6, 1.6].map((z) => <B key={z} s={[w - 2.2, 2.2, 1.0]} p={[0, 1.1, z]} m={m.yellow} uv={3} />)}
        {[-1, 1].map((k) => <B key={k} s={[1.6, 1.6, 5.4]} p={[k * (w / 2 - 1.2), 0.8, 0]} m={m.darkSteel} />)}
        <B s={[4.4, 2.0, 4.2]} p={[3.5, 2.6, 0]} m={m.yellow} uv={3} /><Sign text="250 T" p={[3.5, 2.6, 2.14]} h={1.0} color="#141414" />
        {[-0.6, 0.6].map((dx) => <Cyl key={dx} r={0.05} h={7} p={[3.5 + dx, -3.2, 0]} m={m.steel} seg={6} />)}
        <B s={[2.2, 1.0, 0.9]} p={[3.5, -7, 0]} m={m.darkSteel} /><mesh position={[3.5, -8, 0]} material={m.darkSteel}><torusGeometry args={[0.7, 0.2, 8, 18, Math.PI]} /></mesh>
      </group>
      {/* seven units: the motor on its plinth, a railed floor opening, the unit board, a local control cabinet */}
      {Array.from({ length: HALL.n }, (_, i) => <group key={i} position={[0, 0, unitZ(i)]}>
        <Model name={`${KM}motor`} force h={9.4} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} material={m.yellow}><ringGeometry args={[6.1, 6.35, 48]} /></mesh>
        <group position={[10.5, 0, 4]}><B s={[2.6, 2.3, 0.9]} p={[0, 1.15, 0]} m={m.sheet} uv={2} /><B s={[2.0, 0.5, 0.05]} p={[0, 1.8, 0.48]} m={m.glass} shadow={false} />{[-0.7, 0, 0.7].map((x) => <mesh key={x} position={[x, 1.1, 0.47]} material={x === 0 ? m.lamp : m.red}><sphereGeometry args={[0.07, 10, 10]} /></mesh>)}</group>
        <Sign text={`UNIT ${i + 1}`} p={[-w / 2 + 0.12, 6.4, 0]} ry={Math.PI / 2} h={1.5} color="#F2F2F2" bg="#1E3A6E" />
      </group>)}
      {/* services: cable trays and a fire main along one wall, a ventilation duct under the crown, floor lanes */}
      <B s={[0.9, 0.08, len]} p={[w / 2 - 0.9, 9.5, zc]} m={m.steel} shadow={false} />
      {cables.map((c, i) => <mesh key={i} position={[w / 2 - 1.25 + c.dx, 9.6 + c.dy, zc]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.05, 0.05, len, 6]} /><meshStandardMaterial color={c.c} roughness={0.6} /></mesh>)}
      <Cyl r={0.22} h={len} p={[-w / 2 + 0.6, 4.2, zc]} m={m.red} axis="z" seg={12} />
      <Cyl r={1.5} h={len} p={[0, wall + 8.2, zc]} m={m.sheet} axis="z" seg={20} uv={6} />
      {[-13.2, 13.2].map((x) => <B key={x} s={[0.25, 0.02, len]} p={[x, 0.02, zc]} m={m.yellow} shadow={false} />)}
      {/* lamps down both sides, each throwing a cone through the haze */}
      {Array.from({ length: 9 }, (_, i) => [-1, 1].map((k) => <Lamp key={`${i}${k}`} p={[k * 9.5, wall + 4.2, 6 - i * 23]} power={i < 4 ? 0.85 : 0.6} shadow={i === 1 && k === 1} beam={(i + (k > 0 ? 1 : 0)) % 2 ? 0.07 : 0} />))}
      <pointLight position={[0, 14, 24]} color="#BFD4F0" intensity={900} distance={90} decay={1.8} />
      <pointLight position={[0, 16, 20 - len + 12]} color="#8FB4E8" intensity={5000} distance={120} decay={1.6} />
      <Plume p={[0, 1, unitZ(2)]} t={t} n={40} rise={16} spread={30} size={16} life={9} wind={[0, 0, -3]} color="#C8C8CC" opacity={0.04} seed={3} />
      {/* men for scale: two at the first unit, one on its walkway, one walking the lane, a pair far down the hall */}
      <Person who="worker2" p={[-3.2, 0, 5.2]} ry={2.5} /><Person who="worker1" p={[-1.6, 0, 4.4]} ry={-2.7} /><Person who="man2" p={[7.6, 0, unitZ(0) + 7]} ry={-2.2} />
      <Person who="worker4" p={[-9, 0, unitZ(1) + 5]} ry={0.6} />
      <Walker who="worker3" from={[12.4, 0, unitZ(0) + 14]} to={[12.4, 0, unitZ(1)]} t={t} />
    </>
  );
};

// ---------- one pump, cut open ----------
// The pit is cut in rock: motor at floor level (y = 0), shaft down to the impeller at y = -17 in a spiral casing, the
// suction bend coming up from the tunnel below, the delivery main leaving the casing and climbing away to the right.
const flowTex = (() => { let tx: THREE.Texture | null = null; return () => { if (!tx) { const c = document.createElement("canvas"); c.width = 256; c.height = 1024; const g = c.getContext("2d")!; g.fillStyle = "#1E6E96"; g.fillRect(0, 0, 256, 1024); let s = 3; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); g.filter = "blur(3px)"; for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(190,235,255,${0.12 + r() * 0.42})`; g.beginPath(); g.ellipse(r() * 256, r() * 1024, 2 + r() * 5, 40 + r() * 150, 0, 0, 6.3); g.fill(); } tx = new THREE.CanvasTexture(c); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.colorSpace = THREE.SRGBColorSpace; } return tx; }; })();
export const PumpCut: React.FC<{ sa: SA; ka: KalA; t: number }> = ({ sa, ka, t }) => {
  const m = useMemo(() => makeMats(sa), [sa]);
  const waterM = useMemo(() => { const tx = flowTex().clone(); tx.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: tx, emissive: "#17628E", emissiveMap: tx, emissiveIntensity: 0.5, roughness: 0.3, metalness: 0, transparent: true, opacity: 0.9 }); }, []);
  const pitM = useMemo(() => { const c = (m.concrete as THREE.MeshStandardMaterial).clone(); c.color.set("#77787A"); return c; }, [m]);
  waterM.map!.offset.y = -t * 0.9;
  const steelCut = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5E6B76", roughness: 0.4, metalness: 0.75, side: THREE.DoubleSide }), []);
  const rockM = useMemo(() => { const r = (m.rock as THREE.MeshStandardMaterial).clone(); r.color.set("#4E4640"); return r; }, [m]);
  const Y = -17, R = 6.4;
  const suction: P3[] = [[-15, Y - 14, 0], [-7, Y - 14, 0], [-1.6, Y - 12.4, 0], [0, Y - 8, 0], [0, Y - 3, 0]];
  const main: P3[] = [[R - 0.4, Y, 2.4], [R + 5, Y, 2.4], [R + 9, Y + 2.5, 2.4], [R + 11, Y + 9, 2.4], [R + 11, Y + 60, 2.4]];
  const tube = (pts: P3[], r: number, arc = Math.PI * 2, start = 0) => { const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "catmullrom", 0.25), 80, r, 28, false); void arc; void start; return g; };
  const gSuc = useMemo(() => tube(suction, 2.4), []), gSucW = useMemo(() => tube(suction, 2.05), []), gMain = useMemo(() => tube(main, 1.9), []), gMainW = useMemo(() => tube(main, 1.6), []);
  // only the back half of each pipe wall is kept (z < its axis), so the water inside shows
  const half = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, -1), 0.05), []), halfMain = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, -1), 2.45), []);
  const cutSteel = useMemo(() => { const c = steelCut.clone(); c.clippingPlanes = [half]; return c; }, []), cutSteelMain = useMemo(() => { const c = steelCut.clone(); c.clippingPlanes = [halfMain]; return c; }, []);
  const { gl } = useThree(); gl.localClippingEnabled = true;
  return (
    <>
      <Interior a={ka} exposure={0.9} env={0.22} bg="#0A0C0F" />
      {/* the rock and concrete the pit is cut in: floor slab of the hall above, pit walls behind */}
      <B s={[90, 80, 4]} p={[0, -40, -9]} m={rockM} uv={8} />
      <B s={[90, 1.2, 26]} p={[0, -0.6, 4]} m={pitM} uv={5} shadow={false} />
      <B s={[22, 34, 1.2]} p={[0, -17.5, -7.4]} m={pitM} uv={5} />
      {[-1, 1].map((k) => <B key={k} s={[1.4, 34, 14]} p={[k * 11.4, -17.5, -0.5]} m={pitM} uv={5} />)}
      {/* motor on the floor, the shaft down the pit through two guide bearings */}
      <Model name={`${KM}motor`} force h={9.4} />
      <Cyl r={0.55} h={15.5} p={[0, -7.8, 0]} m={m.chrome} seg={24} />
      {[-4.5, -10.5].map((y) => <group key={y} position={[0, y, 0]}><Cyl r={1.5} h={0.9} p={[0, 0, 0]} m={m.darkSteel} seg={24} />{[0, 1, 2, 3].map((k) => <Beam key={k} a={[Math.cos(k * 1.57 + 0.78) * 1.4, 0, Math.sin(k * 1.57 + 0.78) * 1.4]} b={[Math.cos(k * 1.57 + 0.78) * 10.6, 0, Math.sin(k * 1.57 + 0.78) * 6.2]} w={0.4} m={m.darkSteel} />)}</group>)}
      {/* the spiral casing (back half), the impeller spinning inside, water whirling round it */}
      <mesh position={[0, Y, 0]} rotation={[Math.PI / 2, 0, 0]} material={cutSteel}><torusGeometry args={[R, 2.1, 20, 64]} /></mesh>
      <mesh position={[0, Y, -0.1]} rotation={[Math.PI / 2, 0, Math.PI]} material={waterM}><torusGeometry args={[R, 1.7, 16, 48, Math.PI]} /></mesh>
      <group position={[0, Y - 2.2, 0]} rotation={[0, -t * 5.2, 0]}><Model name={`${KM}impeller`} force h={4.6} /></group>
      <Cyl r={3.9} h={0.5} p={[0, Y + 2.9, 0]} m={m.darkSteel} seg={36} />
      <Sparks p={[0, Y + 0.4, 0.6]} dir={[1, 0.2, 0.4]} t={t} n={900} speed={7} spread={1.3} life={0.7} size={0.07} seed={7} color="#CFF0FF" />
      {/* suction bend from the tunnel below, the delivery main climbing away: steel shell cut open, water rushing inside */}
      <mesh geometry={gSuc} material={cutSteel} /><mesh geometry={gSucW} material={waterM} />
      <mesh geometry={gMain} material={cutSteelMain} /><mesh geometry={gMainW} material={waterM} />
      {[Y + 16, Y + 30, Y + 44].map((y) => <mesh key={y} position={[R + 11, y, 2.4]} rotation={[Math.PI / 2, 0, 0]} material={m.darkSteel}><torusGeometry args={[2.05, 0.2, 8, 28]} /></mesh>)}
      {/* light: cool on the water, warm from the hall above */}
      <pointLight position={[6, Y + 3, 12]} color="#9FD8FF" intensity={700} distance={60} decay={1.7} />
      <pointLight position={[-8, Y - 6, 10]} color="#7FC4F0" intensity={420} distance={45} decay={1.7} />
      <spotLight position={[12, 20, 22]} color="#FFE0B0" intensity={1500} angle={0.6} penumbra={0.6} distance={90} decay={1.5} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006} />
      <pointLight position={[-12, 6, 14]} color="#FFD9A8" intensity={380} distance={50} decay={1.7} />
      <Person who="worker2" p={[6.2, 0, 4.6]} ry={-0.8} /><Person who="worker1" p={[-6.8, 0, 5.4]} ry={0.7} />
      {[-1, 1].map((k) => <B key={k} s={[18, 1.1, 0.08]} p={[0, 0.55, k * 6.6 + 1.4]} m={m.yellow} shadow={false} />)}
    </>
  );
};
void Pipe; void Plume;
