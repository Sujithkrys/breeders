// ---------- props ----------
// wood: a procedural grain texture (drawn once); iron: dark forged with a worn bright edge (vertex colours)
let grainTx: THREE.Texture | null = null;
function grain() {
  if (grainTx) return grainTx;
  const c = document.createElement("canvas"); c.width = 64; c.height = 512; const g = c.getContext("2d")!;
  g.fillStyle = "#7A5A3C"; g.fillRect(0, 0, 64, 512);
  let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 70; i++) { const x = r() * 64, w = 0.6 + r() * 2.2; g.fillStyle = r() < 0.5 ? `rgba(60,38,22,${0.25 + r() * 0.35})` : `rgba(160,124,86,${0.15 + r() * 0.25})`; g.fillRect(x, 0, w, 512); }
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(40,26,16,${0.2 + r() * 0.3})`; g.fillRect(0, r() * 512, 64, 0.8 + r() * 2); }   // grime bands where the hands go
  grainTx = new THREE.CanvasTexture(c); grainTx.wrapS = grainTx.wrapT = THREE.RepeatWrapping; grainTx.colorSpace = THREE.SRGBColorSpace;
  return grainTx;
}
let woodM: THREE.MeshStandardMaterial | null = null;
const wood = () => (woodM ??= new THREE.MeshStandardMaterial({ map: grain(), color: "#E8D8C4", roughness: 0.8 }));
const iron = new THREE.MeshStandardMaterial({ color: "#FFFFFF", vertexColors: true, roughness: 0.55, metalness: 0.55 });
const ironPlain = new THREE.MeshStandardMaterial({ color: "#3C3733", roughness: 0.6, metalness: 0.5 });
const stoneM = new THREE.MeshStandardMaterial({ color: "#B79A7A", roughness: 0.95 });
const ropeM = new THREE.MeshStandardMaterial({ color: "#9A8058", roughness: 1 });
const HANDLE = 1.05;
const handleGeo = new THREE.CylinderGeometry(0.017, 0.02, HANDLE, 8).translate(0, HANDLE / 2, 0);
// mamoty blade: a forged plate, narrow at the eye and broad at the edge, curved along its length and dished across
// (the edge curls toward the man), dark iron with a worn bright cutting edge
const bladeGeo = (() => {
  const g = new THREE.BoxGeometry(0.2, 0.01, 0.23, 8, 1, 10), p = g.attributes.position, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i) + 0.115;   // z: 0 at the eye .. 0.23 at the edge
    const k = z / 0.23; x *= 0.62 + 0.38 * k; y += 0.06 * k * k + 0.03 * Math.pow(x / 0.1, 2) * k; p.setXYZ(i, x, y, z);
    const e = sm(0.82, 1, k), c = 0.16 + 0.05 * Math.sin(x * 90 + z * 40) * (1 - e) + 0.42 * e;
    col.set([c * 1.05, c, c * 0.95], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
})();
const Hoe: React.FC<{ top: THREE.Vector3; dir: THREE.Vector3 }> = ({ top, dir }) => {
  // handle along +Y from just above the top grip to the eye; the blade hangs back from the eye at ~70 deg (local +Z)
  const x = V(1, 0, 0), y = dir.clone().normalize(), z = x.clone().cross(y).normalize(); x.copy(y.clone().cross(z));
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  return (
    <group position={top.clone().addScaledVector(y, -0.05)} quaternion={q}>
      <mesh geometry={handleGeo} material={wood()} castShadow />
      <group position={[0, HANDLE - 0.03, 0]} rotation={[0.45, 0, 0]}><mesh geometry={bladeGeo} material={iron} castShadow /></group>
      <mesh position={[0, HANDLE - 0.03, 0.0]} material={ironPlain} castShadow><cylinderGeometry args={[0.03, 0.026, 0.07, 10]} /></mesh>
    </group>
  );
};
// a stone-dresser's hammer (iron head on a short handle) and chisel
const Hammer: React.FC<{ hand: THREE.Vector3; dir: THREE.Vector3 }> = ({ hand, dir }) => {
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir.clone().normalize());
  return (
    <group position={hand} quaternion={q}>
      <mesh position={[0, 0.13, 0]} material={wood()} castShadow><cylinderGeometry args={[0.014, 0.016, 0.34, 8]} /></mesh>
      <mesh position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]} material={ironPlain} castShadow><cylinderGeometry args={[0.032, 0.035, 0.13, 10]} /></mesh>
    </group>
  );
};
const Bar: React.FC<{ a: THREE.Vector3; b: THREE.Vector3; r: number; m: THREE.Material }> = ({ a, b, r, m }) => {
  const d = b.clone().sub(a), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize());
  return <mesh position={a.clone().add(b).multiplyScalar(0.5)} quaternion={q} material={m} castShadow><cylinderGeometry args={[r, r, d.length(), 8]} /></mesh>;
};
const HeadLoad: React.FC<{ m: THREE.Matrix4; seed: number }> = ({ m, seed }) => {
  const pos = V(), q = new THREE.Quaternion(), s = V(); m.decompose(pos, q, s);
  const pts = useMemo(() => pilePts([0, 0.07, 0], 0.17, 0.1, 9, 50 + seed, 0.05, 0.085), [seed]);
  return (
    <group position={pos} quaternion={q}>
      <Model name="dowleswaram/models/basket" force L={0.5} p={[0, -0.02, 0]} />
      <Rocks pts={pts} m={stoneM} seed={3 + (seed % 3)} />
    </group>
  );
};
const stoneGeo = (() => { const g = new THREE.IcosahedronGeometry(0.12, 1); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.15 * Math.sin(x * 31) * Math.sin(z * 23); p.setXYZ(i, x * k * 1.15, y * k * 0.8, z * k); } g.computeVertexNormals(); return g; })();
