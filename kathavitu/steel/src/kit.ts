// Vizag Steel film kit: CC0 Poly Haven textures (kathavitu/steel/public/tex + the Polavaram sets), the industrial-sunset HDRI,
// dusk materials (wet asphalt, rusty shells, corrugated sheds, refractory brick) and the molten-metal shader shared by
// the furnace, trough, ladles, converter and caster. Metres, y up.
import * as THREE from "three";
import { staticFile } from "remotion";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import { TexSet, worldUV, box } from "../../polavaram/src/kit";
export { worldUV, box };

const loader = new THREE.TextureLoader();
const tex = (dir: string, f: string, color: boolean) =>
  loader.loadAsync(staticFile(`${dir}/${f}`)).then((t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (color) t.colorSpace = THREE.SRGBColorSpace; return t; });
const set = (dir: string, name: string): Promise<TexSet> =>
  Promise.all([tex(dir, `${name}_diff.jpg`, true), tex(dir, `${name}_nor.jpg`, false), tex(dir, `${name}_rough.jpg`, false), tex(dir, `${name}_ao.jpg`, false)]).then(
    ([map, normalMap, roughnessMap, aoMap]) => ({ map, normalMap, roughnessMap, aoMap }));

export type SA = { waves: THREE.Texture; rust: TexSet; sheet: TexSet; corr: TexSet; asphalt: TexSet; plate: TexSet; concrete: TexSet; sand: TexSet; rock: TexSet; sky: THREE.Texture };
export function loadSteelAssets(): Promise<SA> {
  return Promise.all([
    set("steel/tex", "rusty_metal_02"), set("steel/tex", "rusty_metal_sheet"), set("steel/tex", "corrugated_iron_02"), set("steel/tex", "asphalt_02"),
    set("polavaram/tex", "metal_plate"), set("polavaram/tex", "concrete_wall_008"), set("polavaram/tex", "gravelly_sand"), set("polavaram/tex", "rock_face_03"),
    new HDRLoader().loadAsync(staticFile("steel/tex/sunset_2k.hdr")), tex("polavaram/tex", "waternormals.jpg", false),
  ]).then(([rust, sheet, corr, asphalt, plate, concrete, sand, rock, sky, waves]) => { sky.mapping = THREE.EquirectangularReflectionMapping; return { waves, rust, sheet, corr, asphalt, plate, concrete, sand, rock, sky }; });
}

// ---------- molten metal: a flowing emissive surface (dark crust islands over orange-white liquid) ----------
const moltenVS = `varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vW = (modelMatrix * vec4(position,1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`;
const moltenFS = `uniform float uT; uniform float uHeat; uniform vec2 uFlow; uniform float uScale; uniform float uCrust; varying vec2 vUv; varying vec3 vW;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; for(int k=0;k<5;k++){ v += a*n(p); p = p*2.03 + 7.1; a *= .5; } return v; }
void main(){
  vec2 p = (vW.xz + vW.y * 0.37) * uScale - uFlow * uT;
  float c = fbm(p + fbm(p * 0.7 + uT * 0.15) * 1.6);
  float liquid = smoothstep(uCrust + 0.12, uCrust - 0.12, c);
  vec3 crust = vec3(0.22, 0.03, 0.0), orange = vec3(1.0, 0.36, 0.04);
  vec3 col = mix(crust, orange, liquid) + vec3(0.55, 0.24, 0.03) * pow(liquid, 3.0);
  col *= uHeat;
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function moltenMaterial(heat = 1.05, flow: [number, number] = [0.6, 0], scale = 0.9, crust = 0.62) {
  return new THREE.ShaderMaterial({ vertexShader: moltenVS, fragmentShader: moltenFS, uniforms: { uT: { value: 0 }, uHeat: { value: heat }, uFlow: { value: new THREE.Vector2(...flow) }, uScale: { value: scale }, uCrust: { value: crust } }, side: THREE.DoubleSide });
}
export const setT = (m: THREE.Material, t: number) => { const u = (m as THREE.ShaderMaterial).uniforms; if (u && u.uT) u.uT.value = t; };
// a plain glowing material (hot billets, coke): k = 0 dull red .. 1 yellow-white
export function hotMaterial(k: number, rough = 0.6) {
  const c = new THREE.Color().setHSL(0.012 + 0.075 * k, 1, 0.34 + 0.16 * k);
  return new THREE.MeshStandardMaterial({ color: "#1A0600", emissive: c, emissiveIntensity: 0.75 + 1.25 * k, roughness: rough, metalness: 0 });
}

export const sm = (x: number) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
export const rnd = (seed: number) => { let s = seed * 9301 + 49297; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; };
export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ---------- the dusk material set ----------
export function makeMats(a: SA) {
  const std = (t: TexSet, color: string, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ ...t, color, aoMapIntensity: 0.8, ...extra });
  const rep = (t: TexSet, r: number) => { const o: TexSet = { map: t.map.clone(), normalMap: t.normalMap.clone(), roughnessMap: t.roughnessMap.clone(), aoMap: t.aoMap.clone() }; for (const k of Object.values(o)) { k.repeat.set(r, r); k.needsUpdate = true; } return o; };
  return {
    rust: std(a.rust, "#9A8C80", { metalness: 0.35 }),
    rustDark: std(a.rust, "#5C5148", { metalness: 0.4 }),
    sheet: std(a.sheet, "#8E8A86", { metalness: 0.4 }),
    corr: std(a.corr, "#8C8F93", { metalness: 0.5 }),
    corrRed: std(a.corr, "#7A3E32", { metalness: 0.3 }),
    plate: std(a.plate, "#6E7378", { metalness: 0.6, roughness: 0.6 }),
    asphalt: std(a.asphalt, "#55575A", { envMapIntensity: 0.25 }),
    earth: new THREE.MeshStandardMaterial({ map: a.sand.map, normalMap: a.sand.normalMap, normalScale: new THREE.Vector2(0.5, 0.5), aoMap: a.sand.aoMap, color: "#A88E72", roughness: 1, envMapIntensity: 0.12 }),
    earthDark: std(rep(a.sand, 1), "#6E5A4A", { envMapIntensity: 0.3 }),
    grass: new THREE.MeshStandardMaterial({ map: a.sand.map, normalMap: a.sand.normalMap, color: "#66713E", roughness: 1, envMapIntensity: 0.12 }),
    leaf: new THREE.MeshStandardMaterial({ color: "#2C4222", roughness: 1, envMapIntensity: 0.3 }),
    leaf2: new THREE.MeshStandardMaterial({ color: "#3B5429", roughness: 1, envMapIntensity: 0.3 }),
    leaf3: new THREE.MeshStandardMaterial({ color: "#4A5F2C", roughness: 1, envMapIntensity: 0.3 }),
    trunk: new THREE.MeshStandardMaterial({ color: "#4A3A2C", roughness: 0.95 }),
    hill: new THREE.MeshStandardMaterial({ color: "#5A6845", roughness: 1, envMapIntensity: 0.15, vertexColors: true, side: THREE.DoubleSide }),
    orange: new THREE.MeshPhysicalMaterial({ color: "#C8502A", roughness: 0.5, metalness: 0.1, clearcoat: 0.3 }),
    white: new THREE.MeshStandardMaterial({ color: "#E6E2DA", roughness: 0.6 }),
    cloth: new THREE.MeshStandardMaterial({ color: "#D8D2C4", roughness: 0.9, side: THREE.DoubleSide }),
    gravel: std(a.sand, "#4A4440"),
    sandbar: std(a.sand, "#C8B48E", { roughness: 1 }),
    concrete: std(a.concrete, "#8E8A84"),
    rock: std(a.rock, "#6B655E"),
    ore: std(rep(a.rock, 3), "#5A2A1E", { roughness: 0.95 }),
    coal: std(rep(a.rock, 3), "#17171A", { roughness: 0.6, metalness: 0.1, envMapIntensity: 0.5 }),
    lime: std(rep(a.rock, 3), "#B9B2A4", { roughness: 0.9 }),
    sinter: std(rep(a.rock, 4), "#3A2E2A", { roughness: 0.9 }),
    brick: std(rep(a.concrete, 2), "#8A5A3C", { roughness: 0.9 }),
    darkSteel: new THREE.MeshStandardMaterial({ color: "#2A2D31", metalness: 0.7, roughness: 0.45 }),
    steel: new THREE.MeshStandardMaterial({ color: "#8E959C", roughness: 0.35, metalness: 0.85 }),
    chrome: new THREE.MeshStandardMaterial({ color: "#E8EBEE", roughness: 0.08, metalness: 1 }),
    yellow: new THREE.MeshPhysicalMaterial({ color: "#E8A820", roughness: 0.35, metalness: 0.15, clearcoat: 0.6 }),
    red: new THREE.MeshPhysicalMaterial({ color: "#B8362A", roughness: 0.4, metalness: 0.1, clearcoat: 0.5 }),
    navy: new THREE.MeshPhysicalMaterial({ color: "#1B2A3C", roughness: 0.45, metalness: 0.2, clearcoat: 0.4 }),
    yellowWorn: std(a.sheet, "#C79A2E", { metalness: 0.35 }),
    // machine paint: worn painted steel (the sheet-metal texture under a dull colour), not flat plastic colours
    blue: std(a.sheet, "#4A6488", { metalness: 0.35 }),
    green: std(a.sheet, "#4F7458", { metalness: 0.35 }),
    rubber: new THREE.MeshStandardMaterial({ color: "#151515", roughness: 0.9 }),
    glass: new THREE.MeshPhysicalMaterial({ color: "#20303C", roughness: 0.05, metalness: 0.3, clearcoat: 1 }),
    refractory: std(rep(a.concrete, 1.5), "#84695A", { roughness: 0.95 }),
    graphite: new THREE.MeshStandardMaterial({ color: "#3B3B3E", roughness: 0.5, metalness: 0.5 }),
    lamp: new THREE.MeshStandardMaterial({ color: "#FFD08A", emissive: "#FFB24A", emissiveIntensity: 4, roughness: 0.3 }),
    lampWhite: new THREE.MeshStandardMaterial({ color: "#FFF4E0", emissive: "#FFEFD0", emissiveIntensity: 3, roughness: 0.3 }),
    slag: new THREE.MeshStandardMaterial({ color: "#6B5A3C", emissive: "#5A2800", emissiveIntensity: 0.6, roughness: 0.85 }),
    molten: moltenMaterial(),
    moltenSlow: moltenMaterial(1.0, [0.12, 0.05], 1.1, 0.54),
    hot: hotMaterial(0.7), hot2: hotMaterial(0.45), hot3: hotMaterial(0.2),
    water: new THREE.MeshStandardMaterial({ color: "#1F5068", roughness: 0.12, metalness: 0.1 }),
    copper: new THREE.MeshStandardMaterial({ color: "#C0703A", roughness: 0.32, metalness: 0.9 }),
    flag: new THREE.MeshStandardMaterial({ color: "#C4261C", roughness: 0.85, side: THREE.DoubleSide }),
    mat: std(rep(a.sand, 2), "#7C5A4A", { roughness: 1 }),
    sea: new THREE.MeshStandardMaterial({ color: "#1B5570", roughness: 0.16, metalness: 0.25, normalMap: a.waves, normalScale: new THREE.Vector2(0.55, 0.55), envMapIntensity: 1.1 }),
    foam: new THREE.MeshStandardMaterial({ color: "#DCE8EA", roughness: 0.6, transparent: true, opacity: 0.55, depthWrite: false }),
    frozen: new THREE.MeshStandardMaterial({ color: "#3A3634", roughness: 0.95, metalness: 0.3 }),
  };
}
export type SM = ReturnType<typeof makeMats>;
