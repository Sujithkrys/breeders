# Dowleswaram film: sheet v3 brief (shared by every agent)

## The film
"Dowleswaram anicut — how it was built" (1847–52), for the Telugu channel kathavitu. 9:16 vertical (1080×1920), under 2 minutes, about 49 shots of 2–3 s each. The voice-over is script v6 (Telugu); on-screen captions are Tenglish. The user wants it **top-notch**: beautiful 3D engineering cutaways and setups, real-looking objects with life, every shot interesting to watch. The bar is "viral explainer" (GT-Explains style): one coherent world, real assets, and process shown step by step.

We are making a **look sheet**: one finished still per shot, at final quality, with the film's own label, tags and caption. After the sheet is approved the shots get animated, so build every scene as a pure function of `t` (time, in seconds) so it can animate later. In the still, pick a `t` where things are mid-action.

## Code (Remotion 4 + React Three Fiber, three 0.186). Project D:/Breeders
- `src/dowleswaram/kit.tsx`
  - `DowLook` type (id, Scene, cam [px,py,pz, tx,ty,tz, fovDeg, dofBlur], t, sky "day"|"clear"|"cloud", haze [near,far], hazeColor, glow, label, tags, cap).
  - `triMat(dt, kind, scale, tint, normal)`: world-space tri-planar Poly Haven photo materials. Kinds: cutStone, rubble, brick, bark, wetSand, riverbed, planks.
  - `SEC` / `anicutShape()` / `extrudeX()`.
- `src/dowleswaram/Look.tsx`
  - `ORDER` = the film order of look ids.
  - `DowScene` renders one look: lights and sky come from the Kaleshwaram env (`ka`), plus haze, camera, DOF/AO/bloom output.
  - Read it to see what your Scene receives: `{ sa, ka, dt, cam, t, L }`.
- **Existing scenes to read and learn from (and reuse parts of):**
  - `scenes/section/*`: 1852 section, wells, sand body, seepage particles `Seep`, `FlowSheet`, `DimLine`, `GlowLine`, `Clip`, `RubbleFace`, `Blocks`/`layBlocks`.
  - `scenes/works/*`: Railway, Closing, chute water, rocks, palms, poles.
  - `scenes/hero/*`: the finished anicut, `CodeAnicut`, water sheet/foam/spray, palms, sluices.
  - `scenes/Branches.tsx`: real DEM + Sentinel terrain of the four arms.
- **Animated people:** `src/dowleswaram/people.tsx`.
  - Usage: `<Labourer action="walk|carry|dig|hammer|push|throw|lift|pull|idle" p ry t phase speed amp seed s tint prop>`, plus `labourerTravel()`.
  - It is ONE rigged man doing every motion. Use it for all people: vary tint/seed/phase, never freeze everyone in the same pose, and use crowds of clones.
  - Motion test: `out/Dowleswaram-motion-test-v3-2026-11-09.mp4`.
- **Library models:** `public/dowleswaram/models` (see SOURCES.md): bullock carts, baskets, tram wagon, stone blocks, country boat, etc. Kaleshwaram/steel assets are also loaded (`ka`, `sa`).
- **Labels and captions:** from `../../polavaram/Test`, import `O` (highlighted word inside a caption). Look at `scenes/Section.tsx` and `scenes/Works.tsx` for the look-entry format, including `tags`.

## Rendering (one weak GPU, low RAM: only one render at a time)
- `bash scripts/dow-look.sh <unique-name> <id1,id2,...> [scale]`
  - Writes `D:/render/dow/<name>/keep-<id>.jpg` and `D:/render/dow/<name>_sheet.jpg`.
  - A lock folder queues callers, so other agents may make you wait. That is normal; never delete the lock and never kill processes.
- Prefix your render names with your agent tag (e.g. `drw1`, `drw2`…). The script wipes the folder of the name you give it.
- Test at scale 0.35, the final check at 0.5. Batch several ids per render; don't render one frame at a time over and over.
- Use the Read tool to look at every render and judge it honestly before you call it done.

## Hard rules
- **Meshy: 0 credits.** Do not open Meshy or generate anything paid. Build in code plus the library models above.
- **Facts:** only from `D:/flow/dowleswaram/research/facts.md`.
  - Allowed numbers: 19 ft crest, 6 ft wells, 400 t/day, 10,000 workers (at one stage), 1847, 1850, 1852, 3.6 km, ~₹9 lakh, 5 lakh tons in 20 years, ~120 years.
  - Do not invent other numbers.
- **Reference pictures:** look at them in `D:/flow/dowleswaram/ref` (REFS.md lists them).
  - Key: 01 (1852 sections), 03/04 (1890s photos of water over the crest), 09 (palmyra tripods closing 1849), 07 (works railways map), 11 (under-sluices plate), 70 (1868 wudder stone workers photo), 71/72 (traditional lime kilns).
  - Match real materials, proportions and clothing (dhoti, turban, bare chest/vest).
- **Look:**
  - Every shot is a CLOSE 3D scene of real objects with life (people working, dust, water moving), like the approved Vizag Steel film.
  - Varied angles, mostly close detail, crisp and readable.
  - No mirror water, no chrome, no gold, no glow fog, no gradient tiles, no tinted dark backgrounds, no map/terrain diagrams unless your shot list says so.
  - Diagram shots (cutaways, demos) should still look like real material (sand grains, stone, brick, water), cut open cleanly. Glowing helper lines are allowed sparingly.
- **Labels:** no "Step 1/2…" anywhere. Labels are short, e.g. "1847", "Quarry Hill", "Foundation". Fonts are sans only (already handled).
- **Captions:** keep the caption, the label and the tags clear of the main action (the caption sits at the bottom; the label is top-left).
- **Your files:**
  - Edit only your own files, plus new files you create under your own subfolder.
  - Do not edit `Look.tsx`, `kit.tsx`, `people.tsx` or other agents' files.
  - If you need a shared change, copy the helper into your folder.
- **Disk:** C: and E: are full; all temp files go on D:. Don't save script/VO text files anywhere.
- **Finish time:** aim for about 60–90 minutes.

## When you finish, report
- Your look ids and the `keep-*.jpg` path for each, at scale 0.5.
- An honest one-line rating per frame, plus anything still weak.

## REALISM RULES (added after the user's review — these override anything above)
Sources: facts.md (W = Walch 1896), photos refs 03/04 (1890s), 31/32/34/35 (today), 09 (1849 closing), 54 (dry-season sandbank).
1. **Building happens only in the dry working season (Jan–June).**
   - The Godavari is then LOW: by May as little as 1,500 cu ft/s.
   - The bed is mostly bare dry/damp sandbanks (ref 54) with one or two shallow channels.
   - Work areas are DRY. They are enclosed by temporary sand dams faced with grass rollers, with drainage channels dug below the site, and the summer flow is turned into another branch.
   - NOBODY stands, digs or builds in flowing or deep water. Wells are sunk in damp sand, and masons lay stone on dry ground.
2. **Monsoon (July–October):** floods up to 25 ft deep, brown and violent. No work at all; people only watch from the bank. Flood frames show the river over/against unfinished or finished work, with no workers in the water.
3. **The one deep-water job is closing the Ralli gap (Feb–Apr 1850).** The water at the gap was 20–30 ft deep. Work there is done from boats and palmyra "horses" (frames) with mats and stone (ref 09). Nobody wades.
4. **The finished anicut must look like the 1890s photos (refs 03/04) and the 1852 section (ref 01):**
   - a LOW (~12 ft), very long, dead-straight wall;
   - a vertical upstream face, a flat 19 ft crest with cast-iron posts every 8 ft, a long concave slope down to the rough-stone apron and talus;
   - no arches across the river, no deck, no piers (the only arches are the under-sluices at the end).
   - At low water only a thin sheet spills over. Water over the crest appears only once the wall is complete (1850 onward) or in flood.
5. **Physics must be correct:**
   - Water flows from the higher upstream pool to the lower downstream side, and the flow direction stays consistent within a shot.
   - Seepage runs under the wall from upstream to downstream. Scour forms just downstream of the foot of a drop.
   - Stones sink and rest; they never float. Loaded wagons roll downhill and empties are pushed up.
   - Smoke and dust rise and drift with one wind. Shadows match the one sun.
   - Scale is real: a man is about 1.65 m, a well 6 ft wide, the crest 19 ft wide.
6. **Today** (for the "today" shot only): the Sir Arthur Cotton Barrage (1970–82), about 175 vents with gates between concrete piers and a road and gantry on top, stands just upstream of the old anicut. At low water the old anicut line is still visible below it as a long low line of stone with water spilling over (refs 31, 32, 34, 35, 36).
