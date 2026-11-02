// Photo-textured 3D heads: our own head model (an ellipsoid shaped to the person's head, with nose, cheek and chin
// relief) carries the reference image projected from the front, so the face is the real face. UVs are baked from the
// model's rest shape, so the face sticks to the head when it turns. The sides and back fade to hair/skin colour, and
// the image is lightly flattened into tones so it sits in our illustrated world; outlines come from the 3D silhouette.
import React, { useMemo } from "react";
import * as THREE from "three";
import { useTextures } from "../cyclone/kit";
import { V3 } from "./stage";

export type FaceProj = {
  img: string; W: number; H: number;        // the reference image and its pixel size
  cx: number; cy: number; k: number;         // image pixel of the head origin, pixels per metre
  rx: number; ryTop: number; ryBot: number; rz: number;
  taper: (y: number) => number;              // width factor by height (−1 chin … 1 crown)
  bumps: [number, number, number, number, number][];
  back: string; skin: string; hairBelow: number;   // colours off the front; hair above this local y (metres)
};

const sm = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function build(f: FaceProj, seg = 96) {
  const g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.75)), a = g.attributes.position as THREE.BufferAttribute;
  const uv = new Float32Array(a.count * 2), front = new Float32Array(a.count);
  for (let i = 0; i < a.count; i++) {
    const d = new THREE.Vector3(a.getX(i), a.getY(i), a.getZ(i)).normalize();
    let r = 1;
    for (const [x, y, z, amt, w] of f.bumps) r += amt * Math.exp(-d.distanceToSquared(new THREE.Vector3(x, y, z).normalize()) / (w * w));
    const k = f.taper(d.y);
    const X = d.x * r * f.rx * k, Y = d.y * r * (d.y > 0 ? f.ryTop : f.ryBot), Z = d.z * r * f.rz * (0.6 + 0.4 * k);
    a.setXYZ(i, X, Y, Z);
    uv[i * 2] = (f.cx + X * f.k) / f.W;
    uv[i * 2 + 1] = 1 - (f.cy - Y * f.k) / f.H;
    front[i] = sm(-0.05, 0.38, d.z);
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  g.setAttribute("aFront", new THREE.BufferAttribute(front, 1));
  g.computeVertexNormals();
  return g;
}
// UVs for any extra part (ears) at a given offset/scale inside the head frame
function projectPart(g0: THREE.BufferGeometry, f: FaceProj, off: V3, scl: V3, facing: number) {
  const g = g0.clone(), a = g.attributes.position as THREE.BufferAttribute, uv = new Float32Array(a.count * 2), front = new Float32Array(a.count);
  for (let i = 0; i < a.count; i++) {
    const X = a.getX(i) * scl[0] + off[0], Y = a.getY(i) * scl[1] + off[1];
    uv[i * 2] = (f.cx + X * f.k) / f.W; uv[i * 2 + 1] = 1 - (f.cy - Y * f.k) / f.H; front[i] = facing;
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); g.setAttribute("aFront", new THREE.BufferAttribute(front, 1));
  return g;
}

const VS = `attribute float aFront; varying vec2 vUv; varying float vFront; varying vec3 vN; varying float vY; uniform float uScaleY;
void main(){ vUv = uv; vFront = aFront; vN = normalize(mat3(modelMatrix) * normal); vY = position.y * uScaleY; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); }`;
const FS = `uniform sampler2D map; uniform vec3 uBack; uniform vec3 uSkin; uniform float uHairBelow; uniform vec3 uSun; varying vec2 vUv; varying float vFront; varying vec3 vN; varying float vY;
void main(){
  vec3 c = texture2D(map, vUv).rgb;
  vec3 off = vY > uHairBelow ? uBack : uSkin;
  c = mix(off, c, vFront);
  // sit it in the illustrated world: a little flattening into tones, and our sun on top of the photo's own light
  vec3 q = floor(c * 9.0 + 0.5) / 9.0; c = mix(c, q, 0.3);
  float d = dot(normalize(vN), normalize(uSun));
  c *= 0.86 + 0.2 * smoothstep(-0.2, 0.6, d);
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`;

export const ProjectedHead: React.FC<{ f: FaceProj; ears?: { off: V3; scl: V3 }[] }> = ({ f, ears = [] }) => {
  const tex = useTextures([f.img]);
  const geo = useMemo(() => build(f), [f]);
  const earGeos = useMemo(() => { const s = new THREE.SphereGeometry(1, 20, 16); return ears.map((e) => projectPart(s, f, e.off, e.scl, 1)); }, [f, ears]);
  const mat = useMemo(() => tex ? new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS,
    uniforms: { map: { value: tex[0] }, uBack: { value: new THREE.Color(f.back) }, uSkin: { value: new THREE.Color(f.skin) }, uHairBelow: { value: f.hairBelow }, uSun: { value: new THREE.Vector3(-0.55, 0.75, 0.42) }, uScaleY: { value: 1 } } }) : null, [tex, f]);
  if (!mat) return null;
  return (
    <group>
      <mesh geometry={geo} material={mat} />
      {ears.map((e, i) => <mesh key={i} geometry={earGeos[i]} material={mat} position={e.off} scale={e.scl} />)}
    </group>
  );
};

// the two faces, measured on the reference images (1024×1536)
export const BATTU_FACE: FaceProj = {
  img: "cyclone/chars/battu.png", W: 1024, H: 1536, cx: 507, cy: 200, k: 893,
  rx: 0.142, ryTop: 0.172, ryBot: 0.138, rz: 0.125,
  taper: (y) => 1 - 0.2 * sm(-0.1, -0.95, y),
  bumps: [[0, -0.26, 1, 0.14, 0.2], [-0.45, -0.5, 0.8, 0.06, 0.3], [0.45, -0.5, 0.8, 0.06, 0.3], [0, -0.85, 0.5, 0.05, 0.3], [-0.3, -0.02, 0.95, -0.03, 0.15], [0.3, -0.02, 0.95, -0.03, 0.15]],
  back: "#1C1718", skin: "#B5754C", hairBelow: -0.02,
};
export const CHANDU_FACE: FaceProj = {
  img: "cyclone/chars/chandu.png", W: 1024, H: 1536, cx: 512, cy: 150, k: 904,
  rx: 0.09, ryTop: 0.128, ryBot: 0.114, rz: 0.1,
  taper: (y) => 1 - 0.32 * sm(0.0, -0.95, y),
  bumps: [[0, -0.15, 1, 0.12, 0.13], [-0.45, -0.1, 0.85, 0.04, 0.25], [0.45, -0.1, 0.85, 0.04, 0.25], [0, -0.85, 0.5, 0.05, 0.25], [-0.32, 0.02, 0.95, -0.03, 0.13], [0.32, 0.02, 0.95, -0.03, 0.13]],
  back: "#2A1A14", skin: "#C99272", hairBelow: -0.06,
};
