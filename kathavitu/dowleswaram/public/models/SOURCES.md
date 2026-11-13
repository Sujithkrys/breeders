# Dowleswaram anicut film models — sources

Collected 2026-11-09 from Meshy (meshy.ai) through the user's logged-in Chrome. All files are GLB, converted with
`@gltf-transform/cli@4` (D:/meshy/tools/conv_dow.sh): dedup, prune, (weld + simplify only when the source is over 60,000 triangles),
resize 2048, webp q85, quantize (KHR_mesh_quantization + EXT_texture_webp). Raw downloads are kept in D:/meshy/work/dow/<name>_src.glb.

Orientation (all files): Y is up, the model is centred on the origin (bounding box centred, so the lowest point is at y = min, NOT at 0:
lift by -min.y to stand it on the ground), scaled so the longest side is about 1 to 2 units (rescale to real size in the scene).

## Models

| Item | File | Source | Author | Licence | Triangles | Size |
|---|---|---|---|---|---|---|
| Labourer walking with a head-load basket of earth and stones (dhoti, red head-cloth, bare chest, barefoot) | worker_basket.glb | GENERATED (gen 1): ChatGPT image D:/meshy/img/dow/worker_basket_v1.png -> Meshy image-to-3D (Smart Topology 15k, Meshy 7 texture 2K), task 01a1bce5-a72f-77ab-8f9e-8d6a64c11df1 | own generation | Private (own account) | 15,248 | 1.59 MB |
| Labourer digging with a mamoty (broad hoe), bent forward | worker_dig.glb | GENERATED (gen 2): D:/meshy/img/dow/worker_dig_v1.png, task 01a1bce6-5092-76c7-bf19-64a8eb49e303 | own generation | Private (own account) | 15,230 | 1.55 MB |
| Stone dresser squatting with hammer and chisel at a sandstone block (block is part of the mesh) | worker_chisel.glb | GENERATED (gen 3): D:/meshy/img/dow/worker_chisel_v1.png, task 01a1bce6-c2b8-716a-9350-57d04f96c770 | own generation | Private (own account) | 15,806 | 1.65 MB |
| Labourer leaning forward pushing with both palms (for the tram wagon) | worker_push.glb | GENERATED (gen 4): D:/meshy/img/dow/worker_push_v1.png, task 01a1bce7-588e-7080-af21-2a7fbb5fa7f3 | own generation | Private (own account) | 15,687 | 1.40 MB |
| Bullock cart: two dark oxen, solid wooden wheels, firewood load (realistic; use this one) | bullock_cart.glb | Library: https://www.meshy.ai/posts/019eb06d-95cc-7e1f-8404-3760edc023d9 ("Oxen and Firewood Cart", Meshy 6) | bigbossturk | CC0 | 51,524 (from 1,804,096; simplifier floor, target 15,000) | 3.42 MB |
| Bullock cart, alternative: two humped oxen, spoked wheels, railed cart (single brown carved-wood look) | bullock_cart_alt.glb | Library: https://www.meshy.ai/posts/019930dd-373a-71e8-9cae-39c6ff0b360d ("Oxen Cart Model", Meshy 5) | mailtosra1 | CC0 | 16,213 (from 643,323) | 2.09 MB |
| Shallow round head-load basket (dark body, cane rim) | basket.glb | Library: https://www.meshy.ai/posts/0197b7ce-b948-7d99-8d30-308e9aa9bbde (prompt "make the oar outside of the boat", Meshy 5 Preview) | Shyntra | CC0 | 9,999 | 0.62 MB |
| Shallow woven basket bowl (light cane, faint red dot pattern) | basket_woven.glb | Library: https://www.meshy.ai/posts/019b4a0c-7949-7b3d-9f4d-3aa520abd436 ("Ancient Woven Basket", Meshy 6 Preview) | Ska-Ara | CC0 | 3,540 | 1.10 MB |
| Wooden wagon on four small iron wheels (timber tram / rail wagon stand-in) | tram_wagon.glb | Library: https://www.meshy.ai/posts/019cef9d-5bc0-79ef-846c-d48a4c3e7f6a ("Rustic Wooden Wagon", Meshy 6) | Wakeee | CC0 | 14,988 (from 559,270) | 1.56 MB |
| Stack of six cut stone blocks (beige, marble-like veining) | stone_blocks.glb | Library: https://www.meshy.ai/posts/019626f7-667a-7fa2-9bb5-3d0e1791d47a ("blocks of 6 rectangular beige marble, stacked irregularly", Meshy 5 Preview) | Kleoffea | CC0 | 14,984 (from 312,846) | 0.77 MB |
| Labourer in an A-pose for rigging (dhoti, faded red head-cloth, bare chest, barefoot) | labourer.glb (static, conv_dow.sh incl. quantize) + labourer_rig.glb (rigged in code: D:/meshy/tools/rig/rig_labourer.mjs - 21-bone skeleton, skin weights, _REGION tint attribute; metres, 1.68 m, feet on y = 0, faces +Z; not quantized) | GENERATED: ChatGPT image D:/meshy/img/dow/labourer_apose_v1.png -> Meshy image-to-3D, task 01a1bd45-9870-76ac-b894-48acf955614b. No Meshy rigging/animation used | own generation | Private (own account) | 15,767 (no simplify) | 1.40 MB / 1.87 MB |
| Wooden country boat with thatched awning | country_boat.glb | Library: https://www.meshy.ai/posts/019c27ef-b29a-7f8d-8202-6094ced20d8d ("Serenity Adrift", Meshy 6 + Meshy 6 Preview texture) | zhqxiaobu | CC0 | 17,094 (from 398,344) | 1.95 MB |

## Anicut structures (hero models, added 2026-11-09)

ChatGPT reference images were made in the same chat as the workers, with the 1896 drawing D:/flow/dowleswaram/plate_p59.jpg
attached as reference; then Meshy image-to-3D, Smart Topology 30,000 polys, Meshy 7 texture 2K, 15 credits each. Converted
with conv_dow.sh at target 30,000 (none was over 60k, so no simplification), textures 2048.

| Item | File | Source | Author | Licence | Triangles | Size |
|---|---|---|---|---|---|---|
| Straight anicut segment (~12 m): flat cut-stone crest, sloping cut-stone apron, curtain wall, rubble talus; flat cut ends | anicut_segment.glb | GENERATED (dow gen 5): D:/meshy/img/dow/anicut_segment_v1.png, task 01a1bcfc-b2b9-7750-9593-dda93cee3e8a | own generation | Private (own account) | 31,874 | 2.40 MB |
| Under-sluice block: 5 cut-stone piers with cutwaters, 4 semicircular arched vents, gate grooves, deck | undersluice.glb | GENERATED (dow gen 6): D:/meshy/img/dow/undersluice_v1.png, task 01a1bd02-8330-7505-a9fd-5bc5aac47546 | own generation | Private (own account) | 31,019 | 2.54 MB |
| Canal head-sluice: wall with 6 arched openings, gate grooves, parapet, splayed stepped wing walls | head_sluice.glb | GENERATED (dow gen 7): D:/meshy/img/dow/head_sluice_v1.png, task 01a1bd06-3aa2-720e-ab9c-d60695fe307c | own generation | Private (own account) | 29,577 | 2.58 MB |
| Abutment: curved battered masonry wing wall with a stone stair, joined to a short stub of crest + apron | abutment.glb | GENERATED (dow gen 8): D:/meshy/img/dow/abutment_v1.png, task 01a1bd09-013f-756f-a83d-5a1f087f60d9 | own generation | Private (own account) | 27,976 | 2.33 MB |

## Facing

| File | Facing / long axis | Height axis | Bounding box (x, y, z) |
|---|---|---|---|
| worker_basket.glb | faces +Z, walking toward +Z | Y | 0.37 x 0.95 x 0.42 |
| worker_dig.glb | faces +Z, hoe blade strikes at +Z | Y | 0.61 x 0.95 x 0.83 |
| worker_chisel.glb | faces +Z, stone block in front of him at +Z | Y | 0.85 x 0.95 x 0.94 |
| worker_push.glb | faces +Z, palms push toward +Z (body is long in Z) | Y | 0.21 x 0.74 x 0.96 |
| bullock_cart.glb | oxen at -X, cart travels toward -X | Y | 1.90 x 0.82 x 0.99 |
| bullock_cart_alt.glb | oxen at -X, travels toward -X | Y | 1.99 x 0.87 x 1.24 |
| tram_wagon.glb | long axis X | Y | 1.90 x 0.76 x 1.57 |
| country_boat.glb | long axis X | Y | 2.00 x 0.48 x 0.49 |
| basket.glb / basket_woven.glb | round, open side +Y | Y | 2.0 x 0.47 x 2.0 / 1.9 x 0.62 x 1.9 |
| stone_blocks.glb | roughly cubic stack | Y | 2.0 x 2.0 x 2.0 |
| anicut_segment.glb | crest runs along X (cut ends at +X and -X); apron slopes down toward +Z = DOWNSTREAM; short vertical upstream wall at -Z | Y | 0.96 x 0.26 x 0.45 (scale so X = 12 m) |
| undersluice.glb | pier row along X; vents pass through in Z; cutwater noses on +Z (so +Z is UPSTREAM here: rotate 180 deg about Y to match anicut_segment) | Y | 0.95 x 0.39 x 0.27 |
| head_sluice.glb | arched wall along X, front face +Z; wing walls splay back toward -Z | Y | 0.95 x 0.24 x 0.23 |
| abutment.glb | stair + curved wall at -X, weir stub runs toward +X; stub's sloping apron faces +Z (same downstream side as anicut_segment) | Y | 0.96 x 0.33 x 0.57 |

## barrage_bay.glb (2026-11-09, agent tdy)
- barrage_bay.glb: one bay of the Sir Arthur Cotton Barrage. Source: generated, Meshy (image to 3D, Meshy 7, Smart Topology, texture on, 15,000 polys, Private), **15 credits** (screen showed 397 before, 382 after), task 01a1c162-3a90-7637-931a-f0efd57bd908, 2026-11-09. Reference image: ChatGPT (D:/meshy/img/today/bay_v1.png, from refs 34/35/36). Licence: own generation (Private, own account). 13,504 triangles, 1.68 MB (conv_dow.sh, 2048 textures).
- Axes: 0.95 (X) x 0.565 (Y) x 0.593 (Z). Meshy split the bay into two parallel parts: at -Z a solid weathered concrete wall (pier; its own deck and railing on top above source y = 0.07) with the rounded footing at -X; at +Z a portal (two legs, the grey riveted hoist girder with motor housing above source y = 0.09). Today.tsx uses the -Z wall (cut below the deck) as the pier and the +Z girder top as the hoist girder.
