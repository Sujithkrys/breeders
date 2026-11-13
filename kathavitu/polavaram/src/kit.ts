// Polavaram kit: CC0 Poly Haven texture sets (kathavitu/polavaram/public/tex), world-space UVs so every surface keeps the same
// texel size whatever its shape, and the spillway's shapes (ogee crest profile, pier outline) shared by all pieces.
import * as THREE from "three";
import { staticFile } from "remotion";

const loader = new THREE.TextureLoader();
const tex = (f: string, color: boolean) =>
  loader.loadAsync(staticFile(`polavaram/tex/${f}`)).then((t) => {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    if (color) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  });
export type TexSet = { map: THREE.Texture; normalMap: THREE.Texture; roughnessMap: THREE.Texture; aoMap: THREE.Texture };
export const loadSet = (name: string): Promise<TexSet> =>
  Promise.all([tex(`${name}_diff.jpg`, true), tex(`${name}_nor.jpg`, false), tex(`${name}_rough.jpg`, false), tex(`${name}_ao.jpg`, false)]).then(
    ([map, normalMap, roughnessMap, aoMap]) => ({ map, normalMap, roughnessMap, aoMap }),
  );
export const loadTex = tex;

// box-projected UVs in metres / `size`: each triangle takes the two axes its normal doesn't point along
export function worldUV(src: THREE.BufferGeometry, size: number) {
  const g = src.index ? src.toNonIndexed() : src;
  g.computeVertexNormals();
  const p = g.attributes.position, uv = new Float32Array(p.count * 2);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
    n.subVectors(c, b).cross(a.clone().sub(b)).normalize();
    const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
    for (let k = 0; k < 3; k++) {
      const v = [a, b, c][k];
      const [u, w] = ax >= ay && ax >= az ? [v.z, v.y] : ay >= az ? [v.x, v.z] : [v.x, v.y];
      uv[(i + k) * 2] = u / size; uv[(i + k) * 2 + 1] = w / size;
    }
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return g;
}
// a box placed in world space with world UVs (so neighbouring blocks' textures line up)
export function box(w: number, h: number, d: number, x: number, y: number, z: number, size = 4) {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(x, y, z);
  return worldUV(g, size);
}
// a 2D outline drawn in the (z, y) plane, extruded across x from x0 to x1
export function extrudeZY(pts: [number, number][], x0: number, x1: number, size = 4, curveSegments = 24) {
  const s = new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(z, y)));
  const g = new THREE.ExtrudeGeometry(s, { depth: x1 - x0, bevelEnabled: false, curveSegments });
  g.rotateY(-Math.PI / 2);   // shape x -> world z, extrusion -> world -x
  g.translate(x1, 0, 0);
  return worldUV(g, size);
}

// ---------- the spillway's dimensions (metres; y up, z downstream, crest at y = 0, z = 0) ----------
export const BAY = 16, PIER = 4, PITCH = BAY + PIER;
export const BAYS = [-PITCH, 0, PITCH];
export const PIERS = [-1.5, -0.5, 0.5, 1.5].map((k) => k * PITCH);
export const R = 17;                                 // gate radius
export const TRUN: [number, number] = [9, 15];      // trunnion (y, z)
export const TH0 = Math.asin(-TRUN[0] / R), TH1 = Math.asin((16 - TRUN[0]) / R);   // gate bottom on the crest, top 16 m up
export const PIER_TOP = 24;
// ogee crest (WES shape for ~14 m head) and a flip bucket at the toe
export const ogee = (z: number) => (z < 0 ? -0.12 * z * z : -Math.pow(z, 1.85) / 18.9);
export const OGEE_END = 27;
export function crestProfile(): [number, number][] {
  const p: [number, number][] = [[-3, -34], [-3, ogee(-3)]];
  for (let z = -3; z <= OGEE_END; z += 0.25) p.push([z, ogee(z)]);
  p.push([28, -24.9], [29.5, -26], [31.5, -26.6], [33.5, -26.4], [35.5, -25.6], [37.5, -24.4], [38, -34]);
  return p;
}
// gate point at angle th on radius r, rotated open by phi, in world (y, z)
export const gatePt = (th: number, r: number, phi: number): [number, number] => [TRUN[0] + r * Math.sin(th + phi), TRUN[1] - r * Math.cos(th + phi)];
