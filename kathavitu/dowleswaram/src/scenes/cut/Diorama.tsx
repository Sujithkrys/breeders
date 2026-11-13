// THE BUILD, IN ONE CONTINUOUS SHOT: a see-through slice of the Godavari bed (water semi-transparent, the riverbed cut
// open on the near face) where the anicut is built step by step in front of the camera, the camera gliding from step
// to step with no cut. Sourced steps (facts.md): a sand bund round the section, water baled out, a wall on bare sand
// would sink, so two rows of 6 ft wells are sunk, front wall (7 ft) and rear wall on them, sand locked between, rubble
// in lime over it, cut stone on top (crest 19 ft), the long back slope, massive loose boulders below.
// Everything is a function of the scene clock t (seconds, 0 -> END); KEY holds when each step happens (set to the voice).
import React, { useMemo } from "react";
import * as THREE from "three";
import { rnd } from "../../../../steel/src/kit";
import { KalLight } from "../../../../kaleshwaram/src/env";
import { Tg } from "../../../../steel/src/Frames";
import { DowLook, SceneProps } from "../../kit";
import { Labourer } from "../../people";
import { useAnicutMats } from "../section/anicut";
import { ShapeWater } from "../site/common";
import { Palmyras } from "../hero/palms";

export const KEY = { bund: [0, 4], drain: [4, 9], sink: [9, 12.5], wells: [12.5, 18], walls: [18, 23], sand: [23, 26], rubble: [26, 29], cut: [29, 31.5], slope: [31.5, 36.5], end: [36.5, 44] } as const;
export const END = 44;
const k = (r: readonly [number, number], t: number) => { const v = Math.max(0, Math.min(1, (t - r[0]) / (r[1] - r[0]))); return v * v * (3 - 2 * v); };
const X0 = 5, XL = 34;                     // the work along the line: x 5..39
const W = 1.2;                             // the river outside, dry season
const IN: [number, number, number, number] = [4, 40, -6, 30];   // inside the bund (x0, x1, z0, z1)
const CREST = 3.66, CW = 5.8, TOE = 14.3;  // crest height, crest width (19 ft), toe of the slope
// the anicut's section in (z, y): front wall face at z = 0, flat crest, long slope down to the toe
const BODY: [number, number][] = [[0, -0.2], [0, CREST], [CW, CREST], [TOE, 0.5], [TOE + 0.4, 0.5], [TOE + 0.4, -0.2]];
const CORE: [number, number][] = [[1.2, 0], [1.2, 2.7], [CW, 2.7], [13.2, 0.25], [13.2, 0]];
const SKIN: [number, number][] = [[0, CREST - 0.35], [0, CREST], [CW, CREST], [TOE, 0.5], [TOE, 0.2], [CW, CREST - 0.35]];
function prism(pts: [number, number][], len: number) {
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(z, y))), { depth: len, bevelEnabled: false });
  g.rotateY(-Math.PI / 2); g.translate(len, 0, 0); return g;   // local x 0..len along the line, z/y as the section
}
const Arrow: React.FC<{ a: [number, number, number]; b: [number, number, number]; color: string; o: number }> = ({ a, b, color, o }) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  const m = useMemo(() => new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false }), [color]); m.opacity = o;
  if (o <= 0.01) return null;
  return <group position={a} quaternion={q}><mesh material={m} position={[0, L * 0.4, 0]} scale={[0.12, L * 0.8, 0.12]}><cylinderGeometry args={[1, 1, 1, 8]} /></mesh><mesh material={m} position={[0, L * 0.88, 0]} scale={[0.35, L * 0.24, 0.35]}><coneGeometry args={[1, 1, 12]} /></mesh></group>;
};

export const DioramaScene: React.FC<SceneProps> = ({ sa, ka, dt, t }) => {
  const am = useAnicutMats(sa, dt);
  const g = useMemo(() => {
    const body = prism(BODY, XL), core = prism(CORE, XL), skin = prism(SKIN, XL);
    const ring = new THREE.CylinderGeometry(0.9, 0.9, 1.8, 20, 1, true);
    const vol = new THREE.MeshStandardMaterial({ color: "#3E7286", transparent: true, opacity: 0.38, roughness: 0.2, depthWrite: false });
    const ghost = new THREE.MeshStandardMaterial({ color: "#C8563E", transparent: true, opacity: 0.75, roughness: 0.8 });
    const bund = new THREE.MeshStandardMaterial({ color: "#C9B48E", roughness: 1 });
    const R = rnd(11), rocks: [number, number, number, number, number][] = [];
    for (let i = 0; i < 220; i++) rocks.push([X0 + R() * XL, TOE + 0.6 + R() * 11, 0.25 + R() * 0.3, 0.35 + R() * 0.45, R()]);
    return { body, core, skin, ring, vol, ghost, bund, rocks };
  }, []);
  const bund = k(KEY.bund, t) * (1 - 0.85 * k([KEY.end[0], KEY.end[0] + 3], t));
  const win = W * (1 - k(KEY.drain, t)) - 0.15 * k(KEY.drain, t);          // the water inside the bund, baled down
  const sink = k(KEY.sink, t), ghostOn = t > KEY.sink[0] && t < KEY.sink[1] + 0.6 ? 1 - k([KEY.sink[1], KEY.sink[1] + 0.6], t) : 0;
  const wellK = (i: number) => k([KEY.wells[0] + i * 0.14, KEY.wells[0] + i * 0.14 + 3.0], t);
  const fw = k(KEY.walls, t), sand = k(KEY.sand, t), rub = k(KEY.rubble, t), cut = k(KEY.cut, t), slope = k(KEY.slope, t);
  const back = k([KEY.end[0] + 1, KEY.end[0] + 5], t);                      // the river comes back (held below the crest)
  const pond = W + (CREST - 0.5 - W) * back, tail = W - 0.4 * back;
  const wellX = Array.from({ length: 17 }, (_, i) => X0 + 1 + i * 2);
  const palms = useMemo(() => { const R = rnd(4), out: [number, number, number, number][] = []; for (let i = 0; i < 90; i++) { const far = i % 2 ? -205 - R() * 40 : 255 + R() * 40; out.push([-300 + R() * 650, 2.4, far, 13 + R() * 6]); } return out; }, []);
  return (
    <>
      <KalLight a={ka} at={[0, 0, 0, 22, 1, 8]} az={2.3} span={60} sun={3.9} exposure={0.84} minEl={0.3} env={0.6} />
      {/* the river all round the slice, far banks with palms */}
      <ShapeWater a={ka} y={W - 0.05} outline={[[-500, -500], [550, -500], [550, 550], [-500, 550]]} holes={[[[0, -24], [44, -24], [44, 36], [0, 36]]]} t={t} color="#4E7C8A" distortion={1.0} size={1.2} speed={0.8} env={0.8} rough={0.25} />
      {[[-200, 260], [260, 300]].map(([z, w], i) => <mesh key={i} material={g.bund} position={[22, -2.5, z]} scale={[700, 5.5, w / 3]} receiveShadow><sphereGeometry args={[1, 48, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>)}
      <Palmyras at={palms} />
      {/* the riverbed, cut open on the near face (sand in strata) */}
      <mesh material={am.sand} position={[22, -3, 6]} scale={[44, 6, 60]} receiveShadow><boxGeometry /></mesh>
      {/* the river outside the bund: see-through volume + moving surface */}
      {[[0, 44, -24, IN[2]], [0, 44, IN[3], 36], [0, IN[0], IN[2], IN[3]], [IN[1], 44, IN[2], IN[3]]].map(([x0, x1, z0, z1], i) => {
        const lv = z1 <= 0.01 ? pond : z0 >= 14 ? tail : (pond + tail) / 2;
        return <mesh key={i} material={g.vol} position={[(x0 + x1) / 2, lv / 2, (z0 + z1) / 2]} scale={[x1 - x0, Math.max(0.01, lv), z1 - z0]}><boxGeometry /></mesh>;
      })}
      <ShapeWater a={ka} y={pond} outline={[[0, -24], [44, -24], [44, IN[2]], [0, IN[2]]]} t={t} color="#4E7C8A" distortion={1.0} size={1.0} speed={0.8} env={0.8} rough={0.25} />
      <ShapeWater a={ka} y={tail} outline={[[0, IN[3]], [44, IN[3]], [44, 36], [0, 36]]} t={t} color="#4E7C8A" distortion={1.3} size={1.0} speed={1.4} env={0.8} rough={0.25} />
      {/* 1. the sand bund round the section */}
      {bund > 0.01 ? [[IN[0], (IN[2] + IN[3]) / 2, 1.2, (IN[3] - IN[2]) / 2 + 1.2], [IN[1], (IN[2] + IN[3]) / 2, 1.2, (IN[3] - IN[2]) / 2 + 1.2], [(IN[0] + IN[1]) / 2, IN[2], (IN[1] - IN[0]) / 2 + 1.2, 1.2], [(IN[0] + IN[1]) / 2, IN[3], (IN[1] - IN[0]) / 2 + 1.2, 1.2]].map(([x, z, sx, sz], i) =>
        <mesh key={i} material={g.bund} position={[x, -0.2, z]} scale={[sx, 1.9 * bund, Math.min(sz, 1.3) === sz ? sz : sz]} castShadow receiveShadow><sphereGeometry args={[1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>) : null}
      {/* 2. the water inside, baled down until the sand shows */}
      {win > 0.02 && back < 0.5 ? <><mesh material={g.vol} position={[(IN[0] + IN[1]) / 2, win / 2, (IN[2] + IN[3]) / 2]} scale={[IN[1] - IN[0], win, IN[3] - IN[2]]}><boxGeometry /></mesh>
        <ShapeWater a={ka} y={win} outline={[[IN[0], IN[2]], [IN[1], IN[2]], [IN[1], IN[3]], [IN[0], IN[3]]]} t={t} color="#4E7C8A" distortion={0.6} size={1.0} speed={0.3} env={0.8} rough={0.25} /></> : null}
      {/* 3. the problem: a wall on bare sand tilts and sinks (water seeping under it) */}
      {ghostOn > 0 ? <group position={[22, -1.3 * sink, 1]} rotation={[0, 0, 0.12 * sink]}><mesh material={g.ghost} position={[0, 1.4, 0]} scale={[8, 2.8, 1.4]} castShadow><boxGeometry /></mesh></group> : null}
      {[16, 20, 24, 28].map((x, i) => <Arrow key={i} a={[x, -0.6, -3]} b={[x, -0.6, 4]} color="#2F8FE0" o={ghostOn * Math.min(1, sink * 2)} />)}
      {/* 4. the wells: two rows of brick rings sinking into the sand as it is dug out of them */}
      {fw < 0.98 ? [0.6, TOE - 0.2].flatMap((z, r) => wellX.map((x, i) => { const w = wellK(i + r * 3); return w > 0 ? <mesh key={`${r}${i}`} geometry={g.ring} material={am.brick} position={[x, 0.9 + 0.15 * (1 - w) - 2.0 * w, z]} castShadow /> : null; })) : null}
      {/* 5. front wall and rear wall rising course by course on the wells */}
      {fw > 0 ? <><mesh material={am.stone} position={[X0 + XL / 2, (2.13 * fw) / 2 - 0.1, 0.6]} scale={[XL, 2.13 * fw + 0.2, 1.2]} castShadow receiveShadow><boxGeometry /></mesh>
        <mesh material={am.stone} position={[X0 + XL / 2, (1.0 * fw) / 2 - 0.1, TOE - 0.2]} scale={[XL, 1.0 * fw + 0.2, 1.2]} castShadow receiveShadow><boxGeometry /></mesh></> : null}
      {/* 6. sand locked in between */}
      {sand > 0 ? <mesh geometry={g.core} material={am.locked} position={[X0, 0, 0]} scale={[1, sand, 1]} receiveShadow /> : null}
      {/* 7. rubble in lime over it, laid along the line; then the cut-stone top */}
      {rub > 0 ? <mesh geometry={g.body} material={am.rubble} position={[X0, 0, 0]} scale={[rub, 1, 1]} castShadow receiveShadow /> : null}
      {cut > 0 ? <mesh geometry={g.skin} material={am.farSkin} position={[X0, 0.03, 0]} scale={[cut, 1, 1]} castShadow receiveShadow /> : null}
      {/* 8. the loose boulders tipped below the slope */}
      {g.rocks.map(([x, z, y, s, d], i) => { const f = k([KEY.slope[0] + 0.4 + d * 3.6, KEY.slope[0] + 1.2 + d * 3.6], t); return f > 0 ? <mesh key={i} material={am.rock} position={[x, y + 6 * (1 - f), z]} rotation={[i, i * 1.3, i * 0.7]} scale={[s * 1.2, s, s * 1.1]} castShadow><dodecahedronGeometry args={[1, 0]} /></mesh> : null; })}
      {[10, 18, 26, 34].map((x, i) => <Arrow key={i} a={[x, CREST + 0.6, CW - 0.5]} b={[x, 1.0, TOE + 3]} color="#2F8FE0" o={k([KEY.slope[0], KEY.slope[0] + 0.8], t) * (1 - k([KEY.slope[1] - 0.6, KEY.slope[1]], t))} />)}
      {/* the people at each step */}
      {t < KEY.drain[1] ? [[8, 1.6, IN[2] + 0.6, "carry"], [20, 1.6, IN[2] + 0.4, "lift"], [32, 1.6, IN[3] - 0.4, "lift"], [12, 1.6, IN[3] - 0.6, "carry"]].map(([x, y, z, a], i) => <Labourer key={`b${i}`} action={a as "carry"} p={[x as number, (y as number) * bund, z as number]} ry={i % 2 ? Math.PI : 0} t={t} seed={70 + i} />) : null}
      {t > KEY.wells[0] && t < KEY.walls[1] ? [[9, 3.2], [17, -1.6], [25, 3.0], [33, -1.8]].map(([x, z], i) => <Labourer key={`w${i}`} action={i % 2 ? "lift" : "dig"} p={[x, 0, z]} ry={i % 2 ? 0.3 : -2.8} t={t} seed={80 + i} />) : null}
      {t > KEY.rubble[0] && t < KEY.end[0] ? [[X0 + XL * rub - 1, CREST, 2.5], [X0 + XL * cut - 1, CREST, 4], [14, 0.4, TOE + 3]].map(([x, y, z], i) => <Labourer key={`m${i}`} action={i === 2 ? "carry" : "hammer"} p={[x, y, z]} ry={-Math.PI / 2} t={t} seed={90 + i} />) : null}
    </>
  );
};

// the camera's path through the build (keys in scene seconds), eased between keys
const CAMS: [number, number[]][] = [
  [0, [-14, 30, 52, 20, 0, 6, 40]], [KEY.drain[0], [-10, 24, 44, 20, 0, 8, 40]], [KEY.sink[0], [-2, 13, 27, 20, 0, 2, 40]],
  [KEY.wells[0], [0, 11, 25, 18, -0.6, 5, 40]], [KEY.walls[0], [-2, 12, 28, 18, 0.8, 6, 40]], [KEY.sand[0], [-2, 13, 28, 18, 1.4, 6, 40]],
  [KEY.rubble[0], [0, 12, 26, 16, 2.2, 5, 40]], [KEY.cut[1], [-2, 13, 30, 18, 2, 8, 40]], [KEY.slope[0], [-6, 13, 42, 18, 1, 14, 40]],
  [KEY.end[0], [-10, 15, 46, 20, 1, 12, 40]], [END, [-16, 24, 54, 20, 1, 8, 40]],
];
export const dioramaCam = (t: number): number[] => {
  let i = 0; while (i < CAMS.length - 2 && CAMS[i + 1][0] <= t) i++;
  const [ta, a] = CAMS[i], [tb, b] = CAMS[i + 1], u = Math.max(0, Math.min(1, (t - ta) / (tb - ta))), e = u * u * (3 - 2 * u);
  return [...a.map((v, j) => v + (b[j] - v) * e), 0.02];
};
const tag = (r: readonly [number, number], t: number, x: Tg) => (t > r[0] + 0.3 && t < r[1] + 0.2 ? [x] : []);
export const dioramaTags = (t: number): Tg[] => [
  ...tag(KEY.bund, t, { t: "Sand bund", at: [20, 1.8, IN[2]], dy: -160 }),
  ...tag(KEY.drain, t, { t: "Water baled out", at: [22, 0.2, 12], dy: -160 }),
  ...tag(KEY.sink, t, { t: "On bare sand it sinks", at: [22, 0.6, 1], dy: -170 }),
  ...tag(KEY.wells, t, { t: "6 ft wells, two rows", at: [17, 0, 0.6], dy: -170 }),
  ...tag(KEY.walls, t, { t: "Front wall + rear wall", at: [20, 2.1, 0.6], dy: -170 }),
  ...tag(KEY.sand, t, { t: "Sand locked between", at: [20, 2, 6], dy: -170 }),
  ...tag(KEY.rubble, t, { t: "Rubble in lime", at: [14, CREST, 3], dy: -170 }),
  ...tag(KEY.cut, t, { t: "Cut stone top - 19 ft", at: [16, CREST, 3], dy: -170 }),
  ...tag(KEY.slope, t, { t: "Slope + boulder apron", at: [20, 0.8, TOE + 5], dy: -170 }),
];
export const DIORAMA_LOOKS: DowLook[] = [
  { id: "build-cut", Scene: DioramaScene, cam: dioramaCam(20), camFn: dioramaCam, tagsFn: dioramaTags, t: 20, sky: "cloud", haze: [150, 1600], hazeColor: "#D8C8AE", glow: 0.1, label: "The build" },
];
