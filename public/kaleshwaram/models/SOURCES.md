# Kaleshwaram film models — sources

Collected 2026-11-05 from Meshy (meshy.ai) through the user's logged-in Chrome. All files are GLB, converted with
`@gltf-transform/cli@4` (D:/meshy/tools/conv2.sh): dedup, prune, (weld + simplify only when the source is over 60,000 triangles),
resize, webp q85, quantize (KHR_mesh_quantization + EXT_texture_webp).

## Models

| Item | File | Source | Author | Licence | Triangles | Size |
|---|---|---|---|---|---|---|
| Vertical pump-motor unit (hero) | motor.glb | GENERATED (gen 1): ChatGPT image D:/meshy/img/motor_v1.png -> Meshy image-to-3D, task 01a1ac2c-e20f-733d-87d2-7b7cbe46cea4 | own generation | Private (own account) | 27,341 | 1.54 MB |
| Pump impeller / Francis-type runner | impeller.glb | GENERATED (gen 2): D:/meshy/img/impeller_v1.png, task 01a1ac2d-f8aa-739d-9230-e335eb921c80 | own generation | Private (own account) | 30,388 | 1.12 MB |
| Barrage pier, tall version (use this one) | pier.glb | GENERATED (gen 7): D:/meshy/img/pier_v3.png, task 01a1ac47-ab00-725d-a37c-4cdc80872df2 | own generation | Private (own account) | 14,532 | 1.83 MB |
| Barrage pier, first attempt (too low: height is 0.43 of length) | pier_low.glb | GENERATED (gen 3): D:/meshy/img/pier_v2.png, task 01a1ac3a-09e5-722e-9171-e6c224aed81c | own generation | Private (own account) | 15,670 | 1.47 MB |
| Radial (tainter) gate | gate.glb | GENERATED (gen 4): D:/meshy/img/gate_v1.png, task 01a1ac3b-ee77-7046-88d5-79efb0b9ef78 | own generation | Private (own account) | 21,639 | 1.56 MB |
| Stop-log gantry crane | gantry.glb | GENERATED (gen 5): D:/meshy/img/gantry_v1.png, task 01a1ac3d-f729-7204-8671-d44664412aa5 | own generation | Private (own account) | 18,281 | 1.01 MB |
| Two-storey control building | controlroom.glb | GENERATED (gen 6): D:/meshy/img/controlroom_v1.png, task 01a1ac40-0e62-7130-bf41-9dc700a2a59a | own generation | Private (own account) | 12,821 | 0.72 MB |
| Delivery pipe section with butterfly valve | valve.glb | GENERATED (gen 8): D:/meshy/img/valve_v1.png, task 01a1ac5e-a6c5-74ce-b5de-431d1c8616c0 | own generation | Private (own account) | 14,306 | 0.72 MB |
| Charminar | charminar.glb | Library: https://www.meshy.ai/posts/019d209f-19ad-72e8-9e24-292e0810d069 ("Charminar", Meshy 6) | contact | CC0 | 40,444 (from 1,897,940; simplifier floor, target 15,000) | 1.60 MB |
| Lattice transmission tower | pylon.glb | Library: https://www.meshy.ai/posts/019f94de-3ebb-77eb-8b6b-ba1d7e028179 ("Power Transmission Tower", Meshy 6) | fabrizio.ceramponi | CC0 | 11,928 (from 224,346) | 0.78 MB |
| Power transformer | transformer.glb | Library: https://www.meshy.ai/posts/01990b90-2e49-7eed-99ec-848ea60f6e02 ("Power Transformer Design", Meshy 5) | badoow1968 | CC0 | 20,505 (from 1,354,666; simplifier floor, target 12,000) | 1.24 MB |
| Steel pipe section with flanges | pipe.glb | Library: https://www.meshy.ai/posts/019c52eb-5eb8-74ae-b150-4ca42bfe46d6 ("Cracked Industrial Pipe", Meshy 6 + Meshy 6 Preview texture) | Vistaful | CC0 | 21,513 (from 1,044,777; simplifier floor, target 10,000) | 1.28 MB |
| White SUV | suv.glb | Library: https://www.meshy.ai/posts/palisade-2026-01a03423-3c9e-7ef3-b4e3-72a259cb66a5 ("Palisade 2026", Meshy 7) | Keefe_3D (name as shown on the search card) | CC0 | 11,918 (from 1,986,398) | 0.81 MB |
| Tracked excavator | excavator.glb | Library: https://www.meshy.ai/posts/019b313f-7b6e-7eb3-94cb-ac76a504fd77 ("Excavator Power") | 2277916924 | CC0 | 14,997 (from 672,554) | 0.59 MB |
| Wooden rowboat | boat.glb | Library: https://www.meshy.ai/posts/019ce6ea-4b52-7123-8471-2b7f30709b03 ("The Wooden Rowboat", Meshy 6 + Meshy 6 Preview texture) | nickel.ebay.com | CC0 | 7,999 (from 401,668) | 0.67 MB |
| Engineer, orange helmet, orange shirt, dark dungarees | engineer1.glb | Library: https://www.meshy.ai/posts/019ac12b-493c-7c9a-b6c8-c4ad53077d5c ("Male engineer wearing safety helmet, coveralls, black jeans, safety glasses and safety shoes.", Meshy 6 Preview) | chest_pakineng | CC0 | 10,072 (from 500,108) | 0.62 MB |
| Engineer, orange helmet + orange jacket; RIGGED, 9 animations, rest pose is a T-pose | engineer2.glb | Library: https://www.meshy.ai/posts/0196c06c-88f8-71ee-b81b-ed113f778061 ("realistic naval worker, man, scientist, engeneer t-pos…", Meshy 5 Preview, animated post; downloaded as GLB, all animations) | KULTRA | CC0 | 10,000 | 1.00 MB |
| Elderly Indian farmer, turban, dhoti | farmer1.glb | Library: https://www.meshy.ai/posts/01995cff-1d5f-7907-a69f-08ba1b379115 ("A hyper-realistic 3D model of an Indian farmer…", Meshy 5) | ROWDYPRD | CC0 | 18,549 (10,886 quads; not simplified, source under the 60k threshold; target was 10,000) | 0.77 MB |
| White egret, standing | bird.glb | Library: https://www.meshy.ai/posts/White-Egret-in-the-Marsh-01a02a0e-4da0-7a52-b111-f2a495196f30 ("シラサギ", Meshy 7) | chasuke (name as shown on the search card) | CC0 | 4,000 (from 3,110,748) | 0.24 MB |
| EOT overhead crane (same file as steel/models/crane.glb, copied) | crane2.glb | Library: https://www.meshy.ai/3d-models/steel-mill-module07-01a0378c-a030-759f-9c40-557aa075655b ("Steel mill Module07") | m.spersia | CC0 | 9,986 | 0.85 MB |
| Electrical cabinet, double door | panel.glb | Library: https://www.meshy.ai/posts/019f4211-d1b1-7b6a-9132-1b5825f17a62 ("Industrial Electrical Cabinet", Meshy 6) | Arthur | CC0 | 7,982 (from 362,896) | 0.44 MB |

Texture size: 2048 for motor, impeller, pier, pier_low, gate; 1024 for everything else.
Page screenshots: D:/meshy/shots/k_<name>.jpg. Raw downloads: D:/meshy/raw (<name>_src.glb for generations, k_<name>_src.glb for library models).

## Generations (8 used, 15 credits each)

Route: reference image made in ChatGPT (chat https://chatgpt.com/c/6aec95c8-84f4-83ee-b47b-091540578b80), saved in D:/meshy/img, uploaded to
Meshy image-to-3D (https://www.meshy.ai/workspace). Meshy settings for all: Smart Topology, model Meshy T2.5, Texture on (Meshy 7, 2K),
Pose off, licence Private. Poly Count: 30,000 for motor and impeller; 25,000 for pier, pier_low and gate; 20,000 for gantry; 15,000 for
controlroom and valve. Each generation is charged as 5 credits (mesh) + 10 credits (texture).

ChatGPT prompts (each one asked for a square 1:1 photoreal single object, 3/4 view slightly from above, plain light-grey studio background):

1. motor_v1.png — "Create an image (square 1:1). A photoreal product-style render of ONE object only: the visible top of a giant vertical pump-motor unit as it stands on the floor of a pump house. A huge squat vertical cylinder (the stator housing) painted pale industrial green-grey, with a stepped smaller cylinder and a shallow domed cap on top; a band of vertical ribbed cooling fins around the middle of the big cylinder; a circular steel-grating walkway with a yellow handrail running all the way around it at mid-height; one steel access ladder from the floor up to the walkway; a few pipes and one grey junction box on the side; everything sitting on a low round concrete plinth. It is enormous: about 9 m tall and 8 m wide. The whole object is in frame with clear margin on all sides, seen in a 3/4 view slightly from above. Plain light-grey studio background, soft even light. Photoreal, clean lightly-used industrial paint and steel. No people, no text or numbers, no logos, no floor clutter, no building around it."
2. impeller_v1.png — "Create another image (square 1:1), same style. A photoreal product-style render of ONE object only: a very large centrifugal pump impeller (a Francis-type runner) resting with its axis vertical. Polished stainless steel with a brushed satin finish. A ring of about 13 thick, smoothly curved blades held between an upper crown plate and a lower band ring, the blade openings clearly visible all around the side; a central hub with a short thick vertical shaft stub with a bolted flange on top. Perfectly rotationally symmetric about the vertical axis. About 4 m in diameter and 2.5 m tall. […same framing, background and exclusions…] no stand, no floor clutter."
3. pier_v1.png (not used: two corbels on one side), then pier_v2.png (used for pier_low.glb) — "…a single concrete pier of a river barrage. It is a long, thin, tall vertical wall, about 36 m long, 4 m wide and 26 m tall, with flat vertical long sides. The upstream end is a rounded semicircular nose (full height); the downstream end slopes down at about 45 degrees. On each long side, about a third of the way up, one square concrete corbel (trunnion block) with a steel pin. On top a narrow steel platform with yellow handrails along both long edges. Weathered grey concrete: horizontal formwork lines, dark vertical rain streaks, and a dark green-brown algae and tide band along the bottom few metres. […] No water, no river, no gates, no other piers, no bridge deck, no people, no text or numbers, no logos, no ground clutter." Correction for v2: only ONE corbel on the visible side, a third of the way up and two thirds of the way along from the nose; nothing on the platform but the walkway and handrails.
4. pier_v3.png (used for pier.glb) — same pier "with corrected proportions: the pier must be much TALLER. It is 36 m long, 26 m tall and only 4 m thick, so its height is about three quarters of its length - a tall, thin slab standing on its long thin base", everything else kept.
5. gate_v1.png — "…a single radial (tainter) gate of a river barrage, with no pier and no concrete. A curved steel skin plate 15 m wide and 15 m tall (a segment of a cylinder with a horizontal axis, the smooth convex side facing upstream/away), stiffened on its concave back by horizontal girders and vertical ribs, and on each side two triangular steel arms that converge to a round trunnion hub located behind the plate (one hub on the left side, one hub on the right side, on the same horizontal axis). Painted dull blue-grey, worn, streaked with rust and water stains at the bottom. […] seen in a 3/4 view from behind and slightly from above, so the girders, the arms and both trunnion hubs are clearly visible."
6. gantry_v1.png — "…a stop-log gantry crane of a river barrage. A yellow steel portal frame about 12 m tall and 10 m wide standing on four legs, each leg ending in a rail bogie with steel wheels; a boxy machinery house with a small window on top of the cross girder; a hook block hanging on steel ropes in the middle of the portal opening; a steel ladder with safety cage on one leg. Weathered yellow industrial paint with chips, rust streaks and grime. […] No rails, no dam, no water…"
7. controlroom_v1.png — "…a small two-storey government control building for a river barrage or pump house in India. Plain reinforced-concrete and plaster walls painted cream with one horizontal blue band; a flat roof with a parapet, a black plastic water tank and a thin antenna mast on it; windows with steel grilles and small concrete sunshades; an external concrete staircase with a steel railing going up one side to the first floor; a blank rectangular signboard area above the entrance door (no lettering at all). Slightly weathered: rain streaks, dust, faded paint. […] No people, no vehicles, no trees, no text or numbers anywhere…"
8. valve_v1.png — "…a short section of a huge steel water delivery pipe, 3 m in diameter and about 6 m long, lying horizontally on two low steel saddle supports, with heavy bolted flanges at both ends and in the middle a big butterfly valve body between two bolted flanges, with a gearbox actuator and a handwheel mounted on top of the valve. Painted industrial blue, lightly weathered, with a few rust streaks at the flange bolts. The pipe ends are open so the round bore is visible. […]"

## Credits

- Before: 1,120. After: 1,000. Spent: 120 (8 generations at 15). Library downloads cost nothing.
- Cap for this job: 135 (raised from 60 during the job). 15 left unused under the cap.

## Geometry notes (measured from the vertex data of the converted files)

- Every static model is normalised by Meshy to about 1 unit (generations) or 2 units (library) on its longest side, with the origin at the
  centre of the bounding box: scale to metres and lift by half the height. Y is up in all files.
- motor.glb: 0.86 x 0.95 x 0.87 (x, y, z). Axis of revolution is Y at x = z = 0 (dome and upper housing are centred within 0.001 units; the
  lower slices are off by up to 0.03 because of the ladder, pipes and junction box).
- impeller.glb: 0.95 x 0.58 x 0.95. Axis of revolution is Y at x = z = 0 (every height slice is centred within 0.004 units).
- pier.glb: 0.955 long (X) x 0.629 tall (Y) x 0.111 thick (Z, including the corbels; the wall itself is about 0.065 thick, from z = -0.023 to
  +0.04). Rounded nose at -X. Sloping end at +X: the top starts to fall at x = +0.33 and drops to about y = +0.15 at the end (the top
  quarter of the height), below that the end face is vertical. Corbel with pin at x = +0.13..+0.17, y = -0.18..-0.155 (about 23% of the
  way up): on the -Z face it sticks out 0.03 (to z = -0.053); on the +Z face only a small pin/block sticks out about 0.015 (to z = +0.057).
- pier_low.glb: 0.952 (X) x 0.410 (Y) x 0.108 (Z). Rounded nose at +X, sloping end at -X (opposite to pier.glb). Corbel on the -Z face only,
  around x = -0.12.
- gate.glb: 0.948 wide (X) x 0.853 tall (Y) x 0.441 deep (Z). The skin plate is at -Z and bulges towards -Z (plate mid-height at z = -0.22,
  top and bottom edges at z = -0.03): the convex face points to -Z. Girders, arms and hubs are on the +Z side. Two trunnion hubs, one at each
  X end: x = -0.474..-0.395 and +0.397..+0.472, centred at about y = -0.025, z = +0.145 (hub disc about 0.15 across). Pivot axis: the line
  parallel to X through (y -0.025, z +0.145). The plate's radius of curvature is about 0.56, so its true centre would be near z = +0.33:
  the hubs sit closer to the plate than the centre of curvature.
- gantry.glb: 0.900 (X, span between the leg pairs) x 0.952 (Y) x 0.596 (Z, travel direction; bogies reach z = +-0.298).
- valve.glb: 0.956 (X, pipe axis) x 0.647 (Y) x 0.478 (Z). Gearbox and handwheel on top, handwheel towards +Z.
- controlroom.glb: 0.864 (X) x 0.953 (Y, including antenna) x 0.764 (Z).
- suv.glb: 1.898 long (X) x 0.700 x 0.869. Bonnet at -X (the car faces -X).
- excavator.glb: 0.651 x 1.463 x 1.998 (Z is the long side). Tracks and cab in the -Z half, boom and bucket reach to +Z.
- boat.glb: 1.997 long (X) x 0.438 x 0.753.
- pylon.glb: 1.316 (X, cross-arms and wire stubs) x 1.898 (Y) x 0.340 (Z). The tower shaft stands at x = -0.06, not at 0.
- transformer.glb: 1.997 (X) x 1.524 (Y) x 1.184 (Z). panel.glb: 1.900 (X) x 1.838 (Y) x 0.921 (Z). charminar.glb: 1.18 x 1.89 x 1.18.
- bird.glb: 0.784 x 1.900 x 1.901. Beak towards +Z, tail towards -Z.
- engineer1.glb (0.737 x 1.899 x 0.424) and farmer1.glb (0.804 x 2.001 x 0.702): toes towards +Z.
- engineer2.glb: skinned, Mixamo-style skeleton, in metres, feet at y = 0, toes towards +Z, about 1.62 m to the top of the head. Rest pose is
  a T-pose (hands at x = +-0.61, shoulder height). Clips: Casual_Walk, Listening_Gesture, Proud_Strut, Running, Sit_to_Stand_Transition_M,
  Stand_and_Chat, Stand_to_Sit_Transition_M, Step_to_Sit_Transition, Walking (1.03 s).

## Notes

- Not simplified to target (Meshy's auto-UV islands lock vertices; the simplifier stops at a 3% error bound): charminar 40,444 (target
  15,000), pipe 21,513 (target 10,000), transformer 20,505 (target 12,000). farmer1 stays at 18,549 because conv2.sh only simplifies
  sources above 60,000 triangles.
- Converted files were not opened in a viewer after conversion; descriptions come from the Meshy page before download.
- pipe.glb is titled "Cracked Industrial Pipe": it has a visible crack along the top of the casing.
- suv.glb is a model of a real car design (Hyundai Palisade 2026, per the author's note). Published as CC0 on Meshy.
- crane2.glb is a copy of D:/Breeders/public/steel/models/crane.glb (already collected for the steel film); no better yellow EOT crane was
  found with "overhead crane" and "gantry crane".
- Downloaded but not used: k_charminar_b_src.glb ("Charminar Majesty" by Ambala_Graphics, CC0, 1,809,724 triangles),
  k_boat_wreck_unused_src.glb (a wrecked boat lying on its side with debris under it). A 4.8 M-triangle transformer
  ("Power Transformer for Power Substation" by ZNMediaProductions) was downloaded and then replaced by the lighter one.
- Tools added in D:/meshy/tools: conv2.sh, gen.sh and up.sh (guarded upload + Generate: checks page, cost = 15, poly count), gpt2.sh,
  drag.mjs, verts.mjs, axis.mjs, prof.mjs, hub.mjs, face.mjs (vertex-data measurements; nothing from a GLB is executed).
