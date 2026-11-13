// Materials for the cutaway frames (wells, trapped sand, the wall's body). All world-space, so any slice of any
// geometry shows the same real texel density:
//  - strataSand: the kit's tri-planar damp-sand photo, banded into thin river-laid layers, darker and glossier below a
//    groundwater line, with optional holes (well mouths) and a warm "locked in" glow;
//  - masonryMat: a cut face through masonry - Voronoi stones (photo rock inside each, every stone its own tone, gently
//    domed) set in lime mortar; the same shader gives rubble-in-chunam, lime concrete in the wells and the loose talus;
//  - stoneMat: dressed stone for the individual cut-stone blocks (real geometry, instanced, tinted per block).
import * as THREE from "three";
import type { SA } from "../../../../steel/src/kit";
import { DT, TexName, triMat } from "../../kit";

type Hooks = { key: string; uniforms?: Record<string, THREE.IUniform>; common?: string; color?: string; rough?: string; emissive?: string };
// add GLSL to a kit triMat (fragment has vTP = world position; `common` code is placed before triMat's own declarations,
// so functions there take positions as arguments)
export function hook(m: THREE.MeshStandardMaterial, h: Hooks) {
  const base = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    base.call(m, sh, r);
    Object.assign(sh.uniforms, h.uniforms ?? {});
    let f = sh.fragmentShader;
    if (h.common) f = f.replace("#include <common>", "#include <common>\n" + h.common);
    if (h.color) f = f.replace("#include <color_fragment>", "#include <color_fragment>\n" + h.color);
    if (h.rough) f = f.replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n" + h.rough);
    if (h.emissive) f = f.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n" + h.emissive);
    sh.fragmentShader = f;
  };
  const k0 = m.customProgramCacheKey();
  m.customProgramCacheKey = () => `${k0}-${h.key}`;
  m.needsUpdate = true;
  return m;
}

// a triMat on any photo set (e.g. the steel kit's rock face), reusing the kit's shader under another texture
export function triOn(dt: DT, set: [THREE.Texture, THREE.Texture, THREE.Texture], scale: number, tint: string, normal: number, extra: THREE.MeshStandardMaterialParameters = {}, as: TexName = "cutStone") {
  const fake = { ...dt, [as]: set } as DT;
  return triMat(fake, as, scale, tint, normal, extra);
}
export const rockSet = (sa: SA): [THREE.Texture, THREE.Texture, THREE.Texture] => [sa.rock.map, sa.rock.normalMap, sa.rock.roughnessMap];

// ---------- river sand in layers ----------
export type StrataOpts = { wl: number; scale?: number; tint?: string; glow?: [number, number, number]; holes?: [number, number, number, number][]; key?: string; dryLift?: number; sat?: number; wetK?: number; deepK?: number; shell?: number };
export function strataSand(dt: DT, o: StrataOpts) {
  const m = triMat(dt, "wetSand", o.scale ?? 2.4, o.tint ?? "#FFE6C4", 0.8);
  const holes = Array.from({ length: 6 }, (_, i) => new THREE.Vector4(...(o.holes?.[i] ?? [0, 0, 0, 0])));
  const u = { uWL: { value: o.wl }, uHoles: { value: holes }, uGlow: { value: new THREE.Color(...(o.glow ?? [0, 0, 0])) }, uDry: { value: o.dryLift ?? 1 }, uSat: { value: o.sat ?? 0.9 }, uWetK: { value: o.wetK ?? 1 }, uDeepK: { value: o.deepK ?? 0.66 }, uShell: { value: o.shell ?? 1 } };
  m.userData.u = u;   // live uniforms (e.g. the glow, set per frame)
  return hook(m, {
    key: o.key ?? "strata",
    uniforms: u,
    common: `uniform float uWL; uniform vec4 uHoles[6]; uniform vec3 uGlow; uniform float uDry; uniform float uSat; uniform float uWetK; uniform float uDeepK; uniform float uShell;
float sN(vec3 p){ return sin(p.x*1.7+p.z*1.3)*0.05 + sin(p.x*0.43-p.z*0.61+1.0)*0.12 + sin(p.x*3.1-p.z*2.7)*0.02; }
float sWetF(vec3 p){ return smoothstep(uWL + 0.1, uWL - 0.35, p.y + sN(p)*0.7); }
float sH1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float sVN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(sH1(i), sH1(i+vec2(1.0,0.0)), f.x), mix(sH1(i+vec2(0.0,1.0)), sH1(i+vec2(1.0,1.0)), f.x), f.y); }
float sGrit(vec3 p){ float y = p.y + sN(p); return smoothstep(0.6, 1.0, sin(y*1.13+4.0)); }
vec3 sBandF(vec3 p){
  float y = p.y + sN(p);
  float b = sin(y*13.0)*0.5+0.5, b2 = sin(y*3.7+2.0)*0.5+0.5;
  float silt = smoothstep(0.82, 1.0, sin(y*1.9+1.3));
  float grit = smoothstep(0.6, 1.0, sin(y*1.13+4.0));
  float pale = smoothstep(0.7, 1.0, sin(y*0.83+0.4));
  vec3 c = vec3(mix(0.88, 1.06, b) * mix(0.9, 1.06, b2));
  c = mix(c, c*vec3(0.62,0.64,0.68), silt*0.85);
  c = mix(c, c*vec3(0.9,0.78,0.64), grit*0.6);
  c = mix(c, c*vec3(1.12,1.1,1.05), pale*0.5);
  // fine laminae: thin layers that thicken, thin and fade along the bed
  float h = p.x + p.z;
  float lam = sVN(vec2(h * 0.7, y * 30.0)) * 0.6 + sVN(vec2(h * 2.3, y * 75.0)) * 0.4;
  c *= mix(0.86, 1.1, lam);
  return c;
}`,
    color: `
      for (int i = 0; i < 6; i++) { vec4 hh = uHoles[i]; if (hh.z > 0.0 && length(vTP.xz - hh.xy) < hh.z && vTP.y > hh.w) discard; }
      float sWet = sWetF(vTP);
      float sLum = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
      diffuseColor.rgb = mix(vec3(sLum), diffuseColor.rgb, uSat);
      diffuseColor.rgb *= sBandF(vTP);
      {
        vec3 an = abs(normalize(vTN));
        vec2 pp = (an.x > an.y && an.x > an.z) ? vTP.zy : (an.z > an.y ? vTP.xy : vTP.xz);
        vec2 pc = pp * 9.0, pi = floor(pc), pf = fract(pc);
        vec2 ph = fract(sin(vec2(dot(pi, vec2(12.9898, 78.233)), dot(pi, vec2(39.35, 11.13)))) * 43758.5453);
        float pr = 0.1 + 0.2 * ph.y, pd = length((pf - 0.25 - 0.5 * ph) * vec2(1.0, 1.5));
        float dens = (0.03 + 0.4 * sGrit(vTP)) * (1.0 - smoothstep(0.5, 0.8, an.y));
        float peb = ph.x < dens ? smoothstep(pr, pr - 0.06, pd) : 0.0;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.36, 0.33, 0.3) * (0.6 + 0.8 * fract(ph.y * 7.3)), peb * 0.8 * uShell);
        // shell bits: tiny pale flecks
        vec2 sc2 = pp * 23.0, si = floor(sc2); float sh = sH1(si + 3.1);
        float shell = sh < 0.035 * (0.4 + sGrit(vTP)) ? smoothstep(0.16, 0.08, length((fract(sc2) - 0.5) * vec2(1.0, 2.2))) : 0.0;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.9, 0.82), shell * uShell * (1.0 - smoothstep(0.5, 0.8, an.y)));
        // the cut plane reads a touch darker than the weathered top surfaces
        diffuseColor.rgb *= mix(0.84, 1.0, smoothstep(0.35, 0.75, an.y));
      }
      diffuseColor.rgb *= mix(vec3(1.0), mix(vec3(1.0), vec3(0.5, 0.47, 0.44), uWetK), sWet);
      diffuseColor.rgb *= mix(1.0, uDry, smoothstep(uWL + 0.8, uWL + 2.2, vTP.y));
      diffuseColor.rgb *= mix(uDeepK, 1.0, smoothstep(-16.0, -4.0, vTP.y));   // deeper = darker, so the eye stays on the work
      diffuseColor.rgb *= 1.0 - 0.3 * smoothstep(0.18, 0.0, abs(vTP.y + sN(vTP)*0.7 - uWL + 0.12));`,
    rough: `roughnessFactor *= mix(1.0, 0.35, sWet);`,
    emissive: `totalEmissiveRadiance += diffuseColor.rgb * uGlow;`,
  });
}

// ---------- a cut through masonry: stones in lime ----------
export type MasonryOpts = { cell: number; joint: number; asp?: number; mortar?: string; pal?: string[]; seed?: number; bump?: number; jit?: number; key: string; rough?: number };
export function masonryMat(rock: THREE.Texture, o: MasonryOpts) {
  const m = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: o.rough ?? 0.92, metalness: 0, envMapIntensity: 0.5 });
  const pal = (o.pal ?? ["#8F877C", "#6E655A", "#A3907A", "#5F5B56"]).map((c) => new THREE.Color(c));
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, {
      mRock: { value: rock }, mCell: { value: o.cell }, mJoint: { value: o.joint }, mAsp: { value: o.asp ?? 1.5 }, mMortar: { value: new THREE.Color(o.mortar ?? "#C9BFA8") },
      mPal: { value: pal }, mSeed: { value: o.seed ?? 0 }, mBump: { value: o.bump ?? 0.6 }, mJit: { value: o.jit ?? 0.8 },
    });
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vMP; varying vec3 vMN;").replace("#include <worldpos_vertex>", `#include <worldpos_vertex>
      mat4 mM = modelMatrix;
      #ifdef USE_INSTANCING
        mM = modelMatrix * instanceMatrix;
      #endif
      vMP = (mM * vec4(transformed, 1.0)).xyz; vMN = normalize(mat3(mM) * objectNormal);`);
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
uniform sampler2D mRock; uniform float mCell, mJoint, mAsp, mSeed, mBump, mJit; uniform vec3 mMortar; uniform vec3 mPal[4];
varying vec3 vMP; varying vec3 vMN;
vec2 mH2(vec2 p){ p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
float mVoro(vec2 x, out vec2 mr, out vec2 mid){
  vec2 n = floor(x), f = fract(x), mg = vec2(0.0); float md = 8.0; mr = vec2(0.0);
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 g = vec2(float(i), float(j)), o = 0.5 + mJit * (mH2(n + g) - 0.5), r = g + o - f; float d = dot(r, r);
    if (d < md) { md = d; mr = r; mg = g; } }
  md = 8.0;
  for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) {
    vec2 g = mg + vec2(float(i), float(j)), o = 0.5 + mJit * (mH2(n + g) - 0.5), r = g + o - f;
    if (dot(mr - r, mr - r) > 0.00001) md = min(md, dot(0.5 * (mr + r), normalize(r - mr))); }
  mid = mH2(n + mg + 17.3);
  return md;
}`).replace("#include <map_fragment>", `#include <map_fragment>
      vec3 man = abs(normalize(vMN)); vec2 muv; vec3 mU, mV;
      if (man.x >= man.y && man.x >= man.z) { muv = vMP.zy; mU = vec3(0.0, 0.0, 1.0); mV = vec3(0.0, 1.0, 0.0); }
      else if (man.z >= man.y) { muv = vMP.xy; mU = vec3(1.0, 0.0, 0.0); mV = vec3(0.0, 1.0, 0.0); }
      else { muv = vMP.xz; mU = vec3(1.0, 0.0, 0.0); mV = vec3(0.0, 0.0, 1.0); }
      vec2 mq = muv / mCell; mq.x /= mAsp; mq += mSeed;
      vec2 mr, mid; float me = mVoro(mq, mr, mid);
      float meM = me * mCell;
      float mStone = smoothstep(mJoint * 0.5, mJoint * 0.5 + 0.007, meM);
      int mpi = int(floor(mid.x * 3.999));
      vec3 ptint = mPal[0]; if (mpi == 1) ptint = mPal[1]; else if (mpi == 2) ptint = mPal[2]; else if (mpi == 3) ptint = mPal[3];
      vec3 rc = texture2D(mRock, muv * 0.55 + mid * 13.0).rgb;
      float rl = dot(rc, vec3(0.3, 0.59, 0.11));
      vec3 stoneC = ptint * (0.42 + 1.05 * rl) * (0.86 + 0.28 * mid.y);
      stoneC = mix(stoneC, rc * 1.45, 0.18);
      stoneC *= 1.0 - 0.22 * (1.0 - smoothstep(0.0, 0.12, me));
      float mn = texture2D(mRock, muv * 2.7 + 0.37).g;
      vec3 mortC = mMortar * (0.8 + 0.32 * mn);
      diffuseColor.rgb *= mix(mortC, stoneC, mStone);`)
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
      roughnessFactor = mix(1.0, roughnessFactor * 0.9, mStone);`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
      {
        vec2 dome = -mr; float edge = 1.0 - smoothstep(0.0, 0.16, me);
        vec2 tilt = (normalize(dome + 1e-5) * edge * 0.85 + dome * 0.3) * mStone * mBump;
        tilt += (vec2(texture2D(mRock, muv * 0.9).g, texture2D(mRock, muv * 0.9 + 0.5).g) - 0.5) * 0.35 * mStone;
        vec3 wn = normalize(vMN);
        normal = normalize(mat3(viewMatrix) * normalize(wn + tilt.x * mU + tilt.y * mV));
      }`);
  };
  m.customProgramCacheKey = () => `masonry-${o.key}`;
  m.needsUpdate = true;
  return m;
}

// dressed stone for the individual blocks (instance colours vary each block)
export function stoneMat(sa: SA, dt: DT, tint = "#C4C2BC", scale = 1.8, sat = 0.35) {
  // the rock photo is orange-brown; dressed stone here is a paler grey-buff, so most of its colour is taken out
  return hook(triOn(dt, rockSet(sa), scale, tint, 0.38, { roughness: 0.9 }), {
    key: `stone-${sat}`, uniforms: { uSS: { value: sat } }, common: "uniform float uSS;",
    color: "{ float l = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)); diffuseColor.rgb = mix(vec3(l), diffuseColor.rgb, uSS) * 1.25; }",
  });
}

// old Indian brick (the photo set is a modern bright red; pulled toward a dull, sun-faded orange-brown)
export function brickMat(dt: DT, scale = 1.0) {
  return triMat(dt, "brick", scale, "#EEC2A2", 0.9);
}

// lime mortar: the gritty sand photo, bleached and lightened
export function limeMat(sa: SA, dt: DT, tint = "#C9C0B0") {
  return hook(triOn(dt, [sa.sand.map, sa.sand.normalMap, sa.sand.roughnessMap], 0.9, tint, 0.7, { roughness: 1 }, "rubble"), {
    key: "lime", color: "{ float l = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)); diffuseColor.rgb = mix(vec3(l), diffuseColor.rgb, 0.2) * 1.2; }",
  });
}
