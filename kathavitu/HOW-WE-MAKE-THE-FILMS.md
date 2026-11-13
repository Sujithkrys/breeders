# How we make the kathavitu films

This is the playbook behind the kathavitu explainers: Vizag Steel, Kaleshwaram, Dowleswaram, the sea bridge and the fracture film (in progress). It covers how a film goes from topic to final MP4, how we get and fix 3D assets, and the code that makes them look premium. Every code block is copied from this folder; paths are relative to the repo root.

---

## 1. The formula

A kathavitu film is a **60–150 s vertical (1080×1920) Telugu explainer of how a real thing is built or works**. Every shot is a 3D scene built in code.

- **Hook first.** A puzzle or a paradox in the first 2 seconds, for example "the river flows below, but they lifted the Godavari up a hill", or "how do you build a bridge in the sea?"
- **Process, not biography.** Problem → constraint → method → step by step → result. Name the people once and never praise them.
- **Every phrase has its own visual action.** If the voice says "bentonite holds the walls", the viewer sees slurry in the bore with a tag. A wide shot that just sits there is a failed shot.
- **One world.** The whole film lives in one consistent 3D world, never a mix of AI images, maps and 3D. When the film is about building something, stay on one site and let the structure grow stage by stage.
- **Facts are checked against sources** before the voice is recorded (reports in `kathavitu/<film>/research/`). If one small thing is wrong, people will throw stones.

## 2. Stack

| Part | Tool |
|---|---|
| Film engine | **Remotion 4** (React, frame-exact rendering) |
| 3D | **React Three Fiber + three.js**, rendered inside Remotion's `<ThreeCanvas>` |
| Models | **Meshy** library (free, mostly CC0) and a few Meshy generations made from **ChatGPT** reference images |
| People | **Rocketbox** characters (MIT) and **Mixamo** clips retargeted in code; one Meshy labourer rigged in code |
| Skies and light | Poly Haven HDRIs and textures (CC0) |
| Voice | the user's **ElevenLabs** take, paced with ffmpeg; phrase times from silence detection or MMS forced alignment |
| Sound | Mixkit SFX plus a music bed, mixed with ffmpeg |
| Render | Remotion CLI in 300-frame chunks, joined losslessly by ffmpeg |

No Blender anywhere, so everything previews live in Remotion Studio and every change is code.

## 3. From topic to final, step by step

1. **Research.** Real photos, drawings and primary sources. Notes and fact-check reports go in `research/` or `docs/`. Look at real photos before modelling a place.
2. **Script.** Telugu plus Tenglish, about 500–550 aksharas for roughly 1:45. Lock the script before building anything (it is the most expensive thing to change later).
3. **Look frames.** One still per shot, rendered with the film's own scene code and tiled into a numbered sheet (`kathavitu/scripts/dow-look.sh`, `kal-sheet.sh`, `steel-frames.sh`). The user reviews the sheet; nothing gets animated until the frames are approved.
4. **Voice.** The user records the take. A script paces it (for example 1.12–1.15×, pauses capped near 0.3 s) and measures where each phrase starts.
5. **Timeline.** A Python script turns the phrase times into `timeline.gen.ts`: which shot starts at which second. Shots, tags, captions and SFX all follow the voice.
6. **Film.** `Film.tsx` / `BridgeFilm.tsx` plays the shots on the timeline: camera moves, live actions (gates lift, concrete rises), tags and captions.
7. **QA.** A half-size 15 fps preview, 1 fps contact sheets per chunk, defects listed by film second, then targeted fixes.
8. **Final render.** Chunked render with blank and frozen-frame checks, voice muxed in at −16 LUFS, a new versioned and dated file name every time (`out/<Name>-1080p-v<N>-<date>.mp4`).

## 4. What makes it look premium

These rules came out of rejected versions. Each one cost a round.

- **Real models beat code-built machines.** Code-built cranes and dams read cheap ("cartoonish"). The look jumped when the main objects became Meshy models with photographic textures.
- **Close and varied shots.** Aim for 2–3 s shots, mostly close or macro shots of real parts (gate jets, hoists, gauges, people working), and only a few wide reveals. Never the same subject at the same distance twice in a row.
- **Plain daylight.** Use normal daylight with the sun from the camera side. Dramatic sunsets, glow fog and lens glare were rejected as distracting.
- **Matte materials.** Meshy models come out polished (chrome transformers, mirror pipes), so cap metalness and raise roughness in code (section 6.2). Water reflects only the sky; a planar mirror turns tall objects into wobbly streaks.
- **Aged surfaces.** Concrete and steel get weathering in the shader (patches, rain streaks, tide band, algae), plus a world-space detail texture so big surfaces have pores up close.
- **Coloured like the real machine, part by part.** Never tint a whole model one flat colour (the floating crane is a yellow boom and house, a brown deck, a red hull and a dark hook block).
- **Physics that reads true.** Vehicles face the way they drive, trains sit on the rails, ships float with a waterline, and nothing hangs from a rope that comes from nowhere.
- **Tags are flat DOM chips** projected from 3D points and kept inside the frame, out of the caption band and off each other. 3D sprite labels smeared in the post pass.
- **One continuous camera** (sea bridge v4/v5): no cuts and no fades. The camera glides through keyframes on a spline, so the whole film reads as one take.

## 5. 3D assets: where they come from

### 5.1 The order we try things

1. **Meshy library, free.** Search meshy.ai's community models, check the licence on the model page (most are CC0) and download the GLB. This is the default for everything except the hero object.
2. **Meshy generation, paid, only for the hero object.** Hard cap: **30 credits per film**, about 2 generations at 15 credits each with Smart Topology. High Detail costs 35, so we avoid it. Make a clean reference image of the object in **ChatGPT** first (one object, plain background), then run Meshy image-to-3D on it. Ask before every paid click.
3. **Code** for everything that is generic (slabs, water, terrain, bracing, plates, screws), styled to sit next to the real models.

Each film logs every model in `public/models/SOURCES.md`: item, file, source URL or generation task, author, licence, triangles and size.

Examples of hero generations: Vizag Steel's torpedo ladle car and LD converter, Kaleshwaram's pier, gate and pump motor, Dowleswaram's present barrage bay, the sea bridge's crane on our trestle (`b_fcrane2`), and the fracture film's radius and ulna bones and X-ray machine.

### 5.2 Shrinking a Meshy GLB

Raw exports are 100k–2M triangles. `kathavitu/tools/meshy/conv.sh` brings a model down to about 30k triangles and 2K WebP textures with glTF-Transform:

```bash
# conv.sh <src.glb> <name> <texsize> <targetTris>
G="npx -y @gltf-transform/cli@4"
$G dedup "$SRC" $W/1.glb
$G prune $W/1.glb $W/2.glb
if [ "$T0" -gt 60000 ]; then
  $G weld $W/2.glb $W/4.glb
  for E in 0.01 0.03; do                       # simplify in up to two passes
    R=$(node -e "console.log(Math.max(0.002,$TARGET/$TC).toFixed(4))")
    $G simplify $W/4.glb $W/4b.glb --ratio $R --error $E && mv $W/4b.glb $W/4.glb
  done
fi
$G resize   $W/4.glb $W/5.glb --width $TEX --height $TEX
$G webp     $W/5.glb $W/6.glb --quality 85
$G quantize $W/6.glb "$OUT"
```

Heavy models make renders crawl on this laptop, so every model goes through this before it goes into a scene.

### 5.3 People

- **Rocketbox characters** (MIT) for the fracture film: the patient in a hoodie, a doctor in a white coat and a surgeon in scrubs. They are converted from FBX with FBX2glTF. Their face rig works by moving bones: blink means sliding the eyelid bone, and the jaw rotates.
- **Mixamo clips** (walk, trip, sit, reach) are retargeted onto the Rocketbox `Bip01` skeleton in code (`kathavitu/fracture/src/retarget.ts`). The function compares the two rest poses bone by bone, then bakes a new clip:

```ts
export function retargetMixamo(target: THREE.Object3D, source: THREE.Object3D, clip: THREE.AnimationClip, fps = 30): THREE.AnimationClip {
  const T = byName(target), S = byName(source);
  ...
  for (const t of names) {
    const [s, tc, sc] = M[t];                       // target bone, its source bone, and their child bones
    let A = new THREE.Quaternion();
    if (tc && sc && T[tc] && S[sc]) {               // rotation that lines the two bones' directions up
      const dt = wp(T[tc]).sub(wp(T[t])).normalize(), ds = wp(S[sc]).sub(wp(S[s])).normalize();
      A = new THREE.Quaternion().setFromUnitVectors(dt, ds);
    }
    rest[t] = { A, sRest: wq(S[s]), tRest: wq(T[t]) };
  }
  // hips height ratio scales the root motion; then the clip is sampled frame by frame into a new clip
```

  Pitfall: a retargeted clip can be shorter than you expect. Holding past its end wraps back to the first pose, so always clamp to `clip.duration - 0.03`.
- **One labourer for Dowleswaram:** a single Meshy A-pose model rigged entirely in code (`kathavitu/tools/meshy/rig/rig_labourer.mjs`). It measures joints from cross-sections, builds 21 bones and computes skin weights from body regions. That one figure then does every action (dig, carry, hammer, push, throw), at 0 extra credits. Rule: never generate several posed figures. Static posed people are useless in a film.

## 6. The code that does the work

### 6.1 Loading a model the way Remotion needs it

`kathavitu/steel/src/models.tsx`. Remotion must wait until a GLB is loaded before it captures a frame, so each model holds a `delayRender` handle. Models are normalised (centred, feet on y = 0) so a scene can place them by height in metres.

```tsx
export const Model: React.FC<{ name: string; h?: number; L?: number; p?: [number, number, number]; ry?: number;
  tint?: string; plain?: string; along?: boolean; flip?: boolean; force?: boolean }> = (props) => {
  const [handle] = useState(() => (have ? delayRender(`model ${name}`, { timeoutInMilliseconds: 180000 }) : null));
  const { advance } = useThree();
  const [g, setG] = useState<THREE.Group | null>(null);
  useEffect(() => { if (have) load(name).then((m) => setG(m)); }, [name, have]);
  ...
  useEffect(() => { if (inst && handle !== null) { advance(performance.now()); requestAnimationFrame(() => continueRender(handle)); } }, [inst, handle, advance]);
  const size = g!.userData.size as THREE.Vector3, k = L ? L / Math.max(size.x, size.z) : (h ?? 1) / size.y;
  // `along`: turn the model so its long side runs along z (rail vehicles); `flip` turns it end for end
  const yaw = (along && size.x > size.z ? Math.PI / 2 : 0) + (flip ? Math.PI : 0);
  return <group position={p} rotation={[0, ry, 0]} scale={k}><group rotation={[0, yaw, 0]}><primitive object={inst} /></group></group>;
};
```

Usage in a scene: `<Model name="b_crawler" h={14} p={[12, 0, -6]} ry={0.4} />`.

### 6.2 Taking the chrome off Meshy models

Applied once, at load time:

```ts
// Meshy models come out polished (chrome transformers, mirror pipes); real plant steel is painted
// and dusty, so cap the metal and keep the surface matt-ish
if (mat && (name.startsWith("kaleshwaram/") || name.startsWith("b_")) && mat.isMeshStandardMaterial) {
  mat.metalness = Math.min(mat.metalness, name.startsWith("b_") ? 0.05 : 0.25);
  mat.roughness = Math.max(mat.roughness, name.startsWith("b_") ? 0.75 : 0.6);
  mat.metalnessMap = null; mat.envMapIntensity = 0.7; mat.needsUpdate = true;
}
```

### 6.3 Real pores on big concrete

A single 2K texture spread over a 90 m barrage is soft up close. `addDetail` lays a Poly Haven concrete photo over it in world space, tri-planar, about every 3 m:

```ts
export function addDetail(mat: THREE.MeshStandardMaterial, tex: THREE.Texture, scale = 1 / 3.0, amount = 0.7) {
  mat.onBeforeCompile = (sh) => {
    ...
      .replace("#include <map_fragment>", `#include <map_fragment>
        vec3 dw = pow(abs(normalize(vDNrm)), vec3(4.0)); dw /= (dw.x + dw.y + dw.z);
        vec3 dp = vDPos * detailScale;
        float dX = texture2D(detailMap, dp.zy).g, dY = texture2D(detailMap, dp.xz).g, dZ = texture2D(detailMap, dp.xy).g;
        float dv = dX * dw.x + dY * dw.y + dZ * dw.z;
        diffuseColor.rgb *= clamp(1.0 + detailAmount * 2.6 * (dv - 0.33), 0.55, 1.35);`);
  };
}
```

### 6.4 Weathering: what took the "fake" off the sea bridge

`kathavitu/bridge/src/BridgeLooks.tsx`. Procedural noise in world space gives patches and rain streaks, a darker tide band, and algae near the waterline:

```ts
function weather(mat: THREE.MeshStandardMaterial, kind: "concrete" | "steel" | "marine") {
  ...
  float pa = wn3(vWP * 0.11) * 0.55 + wn3(vWP * 0.6) * 0.3 + wn3(vWP * 3.0) * 0.15;   // patches at 3 scales
  float st = wn3(vec3((vWP.x + vWP.z) * 2.1, vWP.y * 0.07, 3.0));                     // vertical rain streaks
  c *= 0.86 + 0.24 * pa;
  c *= 1.0 - 0.24 * smoothstep(0.58, 0.9, st);
  float tide = smoothstep(2.8, 1.6, vWP.y) * smoothstep(-3.0, -0.6, vWP.y);           // tide band
  c = mix(c, c * vec3(0.52, 0.55, 0.50), tide * 0.9);
  float alg = smoothstep(1.0, 0.25, vWP.y) * smoothstep(-2.5, -0.3, vWP.y) * (0.55 + 0.45 * wn3(vWP * 1.7));
  c = mix(c, vec3(0.13, 0.16, 0.11), alg * 0.75);                                     // algae at the waterline
  ...
  mat.customProgramCacheKey = () => "weather-" + kind;
}
```

### 6.5 The post pass, with the clamp that saved Kaleshwaram

`kathavitu/kaleshwaram/src/env.tsx`. The chain is a clamp, then ambient occlusion (GTAO), then mild bloom. Polished Meshy metal under an HDRI sun produced NaN pixels, and bloom smeared them across the whole frame, so a clamp pass runs first:

```ts
const ClampShader = { ...
  fragmentShader: "uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv);
    if (!(c.r == c.r) || !(c.g == c.g) || !(c.b == c.b)) c.rgb = vec3(0.0);
    gl_FragColor = vec4(clamp(c.rgb, 0.0, 24.0), 1.0); }",
};
c.addPass(new ShaderPass(ClampShader));
const ao = new GTAOPass(scene, camera, size.width, size.height);
if (glow > 0) c.addPass(new UnrealBloomPass(new THREE.Vector2(size.width, size.height), glow, 0.4, 3.0));
```

Also: transparent meshes need normals (GTAO reads them), and transparent sprites render as dark squares in this pass, so don't use sprites for effects.

### 6.6 Looks: one scene function for the sheet and the film

Each shot is a **look**: an id, a camera `[x, y, z, targetX, targetY, targetZ, fov]` and a scene. The look-frame sheet and the film render the same looks, so what the user approves on the sheet is exactly what plays in the film. Look ids carry meaning, for example `p-*` wide drone steps, `q-*` closer top views, and `s16b` step 16 shot b in the bridge film.

### 6.7 Timing from the voice

The timeline is generated, never typed by hand. `kathavitu/bridge/src/timeline.gen.ts`:

```ts
// GENERATED by kathavitu/scripts/bridge-timeline.py
export const SHOTS: [string, number, ShotOpt?][] = [
  ["s01a", 0],
  ["s02a", 4.48],
  ["s02b", 6.96],
  ["p-1", 9.0],
  ["q-1", 12.86],
  ...
```

- The anchors are words in the Tenglish line, so a shot starts on the word it shows.
- Phrase times come from `ffmpeg silencedetect` plus an akshara-count fit (`bridge-align.py`, `kal-align2.py`), or from Meta MMS forced alignment (`kal-mms.py`) when silences are not enough. Whisper loops on this Telugu voice and runs out of RAM.
- First check that the take contains the whole script. A truncated take once got silently squeezed into the timeline.

### 6.8 One continuous camera

`kathavitu/bridge/src/BridgeFilm.tsx`. With `CONTINUOUS = true` every shot's camera becomes a keyframe, and a Catmull-Rom (Hermite) spline glides through them, so the film is one take:

```ts
const pathCam = (s: number): number[] => {
  const K = (KEYS ??= camKeys());
  let i = 0; while (i < K.length - 2 && K[i + 1].t <= s) i++;
  const p0 = K[Math.max(0, i - 1)], p1 = K[i], p2 = K[i + 1], p3 = K[Math.min(K.length - 1, i + 2)];
  const h = Math.max(1e-3, p2.t - p1.t), u = Math.max(0, Math.min(1, (s - p1.t) / h)), u2 = u * u, u3 = u2 * u;
  return p1.c.map((_, j) => {
    const m1 = ((p2.c[j] - p0.c[j]) / Math.max(1e-3, p2.t - p0.t)) * h, m2 = ((p3.c[j] - p1.c[j]) / Math.max(1e-3, p3.t - p1.t)) * h;
    return (2 * u3 - 3 * u2 + 1) * p1.c[j] + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * p2.c[j] + (u3 - u2) * m2;
  });
};
```

Shots in the `HOLD` set keep their framing, then glide once. Callouts are data (`EXTRA_TAGS`: text, a world point and an entry time).

### 6.9 Characters that touch things: two-bone IK

`kathavitu/fracture/src/Character.tsx`. This puts a hand exactly on a target (the X-ray table, the patient's wrist) after the mocap pose is applied, with the elbow bending toward a pole point:

```ts
export function reach(rig: Rig, side: "L" | "R", target: THREE.Vector3, pole: THREE.Vector3) {
  const ua = rig.bones[`Bip01_${side}_UpperArm`], fa = rig.bones[`Bip01_${side}_Forearm`], hd = rig.bones[`Bip01_${side}_Hand`];
  const S = ua.getWorldPosition(new THREE.Vector3()), E = fa.getWorldPosition(new THREE.Vector3()), H = hd.getWorldPosition(new THREE.Vector3());
  const a = S.distanceTo(E), b = E.distanceTo(H), d = Math.min(a + b - 1e-4, Math.max(Math.abs(a - b) + 1e-4, S.distanceTo(target)));
  const dir = target.clone().sub(S).normalize(), T = S.clone().addScaledVector(dir, d);
  // the elbow: on the circle round the shoulder-target line, toward the pole
  const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x));
  const pv = pole.clone().sub(S); pv.sub(dir.clone().multiplyScalar(pv.dot(dir))).normalize();
  const Eo = S.clone().addScaledVector(dir, x).addScaledVector(pv, h);
  aim(ua, S, E, Eo);                       // turn the upper arm so the elbow lands on Eo
  aim(fa, E2, H2, T);                      // then the forearm so the hand lands on the target
}
```

### 6.10 Breaking a real Meshy bone in code

`kathavitu/fracture/src/RealBones.tsx`. Meshy generated the radius and ulna as one fused mesh. The code:

1. splits the mesh into connected pieces, and if they are fused, finds in each height slice the widest empty gap between the two bones;
2. takes the piece that is wider at the wrist as the radius;
3. cuts the radius along a jagged line about a fifth of the way up from the wrist (a Colles' fracture), and caps the broken face with a ragged disc of spongy bone;
4. measures the bone's own axis, so the steel plate and screws sit along it.

```ts
// sort the radius triangles to either side of a jagged line round the bone
for (let t = 0; t < rad.length; t += 3) {
  ...
  const a = Math.atan2(cz - cB.z, cx - cB.x);
  (cy > yBreak + rr * 0.32 * jagF(a) ? A : B).push(rad[t], rad[t + 1], rad[t + 2]);
}
```

`RealForearm` then places the two pieces inside the character's forearm bone, and `crack` (0 → 1) pushes the wrist piece out of line.

### 6.11 The X-ray look

The monitor shows the real bones rendered live into a render target with a fresnel shader: bright at the edges, dark in the middle, just like a radiograph.

```ts
export const xrayBoneMat = () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
  vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0);
    vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `varying vec3 vN; varying vec3 vV; void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(vV)));
    float k = 0.05 + 0.42 * pow(f, 2.2); gl_FragColor = vec4(vec3(0.86, 0.92, 1.0) * k, 1.0); }`,
});
```

The sea bridge uses the same idea for its x-ray drilling shots: the sea turns see-through, and the casings, the drill bit going down to rock at 40 m, the bentonite and the concrete rising all show.

## 7. Rendering on a 7.8 GB laptop

`kathavitu/scripts/dow-film.sh` is shared by Dowleswaram and the sea bridge. Kaleshwaram and Steel have their own `*-final.sh` built on the same idea.

```bash
# bundle once, then render in 300-frame chunks with a fresh browser each (memory never builds up)
npx remotion bundle kathavitu/dowleswaram/src/entry.ts --public-dir=D:/render/dow/pubslim --out-dir=$B
npx remotion render $B ${COMP:-DowFilm} "$W/$R.mp4" --frames=$R --image-format=jpeg --jpeg-quality=95 \
  --scale=$SC --muted --gl=angle --concurrency=${CONC:-2} --timeout=400000 --crf=16
# every chunk: count blank frames (lost 3D context) and frozen frames (a stall); re-render with concurrency 1 if any
# join losslessly, mux the voice at -16 LUFS, then patch 1-3 frame scene-load flashes (dow-deflash.py)
ffmpeg -f concat -safe 0 -i $W/list.txt -c copy $W/video.mp4
ffmpeg -i $W/video.mp4 -i "$VO" -map 0:v -map 1:a -c:v copy -af "loudnorm=I=-16:TP=-1.5:LRA=11,apad" -c:a aac -b:a 192k ...
```

Example, the sea bridge final:

```bash
CONC=1 COMP=BridgeFilm FPS=40 NAME=SeaBridge TL=kathavitu/bridge/src/timeline.gen.ts bash kathavitu/scripts/dow-film.sh v5
```

What we learned:

- **Use `CONC=1` on this laptop.** Concurrency 2 swapped memory and crashed the browser. One chunk takes about 2–3 minutes.
- **Use a slim public folder** (`dow-pub.sh`, hard links). Remotion copies `public/` for every render; copying only what the film uses saves disk and about 25 s per chunk.
- **Render look frames twice and keep the second.** The first frame after a scene switch can still show the previous scene.
- **Only one render at a time.** A lock folder makes parallel callers wait their turn.
- **Never overwrite a render.** Every output gets a new version and date in its name.
- Clear stale `remotion-webpack-bundle-*` folders when D: fills up.

## 8. The films

| Film | Length | Hero assets | What it taught us |
|---|---|---|---|
| Vizag Steel | 2:22 | Meshy furnace, torpedo car, converter, ladle, crane; rigged walkers | Every shot needs life (smoke, walkers, moving machines); real models and close framing |
| Kaleshwaram | 2:38 | Meshy pier, gate, pump motor, pump house; HDRI skies | The look jumped with real models; clamp before bloom; matte water; too long and too dense for virality |
| Dowleswaram | 1:54 | Meshy anicut segment, barrage bay; one labourer rigged in code | Every shot must match its exact line; one structure built continuously in a cutaway |
| Sea bridge | 1:40 | Library crawler crane, rig, tug, barge, floating crane; our trestle crane | One top angle with the bridge in frame; weathering; one continuous camera; every step a visible action |
| Fracture | in progress | Rocketbox people, Mixamo clips, Meshy bones and X-ray machine | Retargeting, IK, breaking a real mesh, a live X-ray |

## 9. Where things are

```
kathavitu/<film>/src        scenes, looks, film, timeline.gen.ts
kathavitu/<film>/public     models (+ SOURCES.md), textures, voice, SFX
kathavitu/<film>/research   fact-check reports and notes
kathavitu/scripts/          look sheets, timelines, voice pacing, audio mix, final renders
kathavitu/tools/meshy/      conv.sh (GLB optimiser), rig/ (code rig for the labourer)
kathavitu/references/       the viral explainer reference reels
```

After a fresh clone, run `kathavitu\link-public.cmd` once so Remotion finds each film's `public/` folder.
