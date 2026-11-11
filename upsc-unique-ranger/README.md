# UPSC Unique Ranger

Everything for the **UPSC Unique Ranger** page lives in this folder: the page rules, the research, each film's script, shot list, sources and frames, the shared code and the data. The Breeders films and the kathavitu reels live elsewhere in the repo and are not touched.

Each film should leave the folder richer than it found it: new research in `research/`, reusable pieces in `src/kit/`, lessons in `LESSONS.md`. That is how the next video gets better.

## The page

- **Audience:** UPSC aspirants and curious Telugu viewers.
- **Format:** Instagram/YouTube reel, 9:16 (1080×1920), under 2 minutes, about 2.2–3 s per shot.
- **Language:** Telugu voice-over (the user records or chooses the voice), Tenglish captions.
- **Branding:** the page name, small, top-right on every frame. No Breeders end card and no Breeders watermark.
- **Look:** one coherent world of real objects, rendered in 3D: relief maps, documents, rooms and things people used. No floating symbols, no stock footage, no AI-generated images or video.

## How a film is made (in this order, no skipping)

1. **Research.** Primary sources first: the Constitution text, the Constituent Assembly Debates, Acts, official data. Save what you read to `research/`. Each fact gets a ✅ (primary) or ⚠️ (secondary, check before publishing) in the film's `sources.md`.
2. **Script.** Telugu, conversational, with English terms kept the way people say them (Article, Union of States, Federation). Every number must be in `sources.md`. A native speaker reads it before voice-over.
3. **Shot list.** One row per voice line, with frames and the Tenglish caption on each. Use the same format as `films/article-1/v1-shotlist.md`.
4. **Look frames.** 2–3 stills at final quality. The user approves them before any animation.
5. **Animation, then sound,** only after the go-ahead.

## House rules

- **Neutral.** Constitutional and political topics are live debates. Report what the text says and what happened, with dates and sources. Take no side.
- **Maps.** Use only the official India outline (`public/geo/`, India's point of view, including all of J&K and Ladakh). Never draw India from another source. Before publishing, compare against the Survey of India political map.
- **People.** Never draw a real person's face or figure in code. Show nameplates, their written or spoken words, seats and desks.
- **Quotes.** Anything shown as a document or quote must be verbatim from the source, with its paragraph or page number noted in the code comment.
- **Type.** Inter for captions and labels, Geist Mono for documents and small tags. Sans only. Caption: 62 px, weight 600, white, one sky-blue (`#5CC8FF`) key phrase (user decision, 2026-11-11). Label: top-left, short ("Article 1", "18 Sep 1949").
- **Safe zones (9:16).** Label and page name in the top 10%. Subject 12–58%. Caption band 62–76%. Keep the bottom 24% and the right 12% clear of anything important (platform buttons). Use `Scrim` on bright shots so the type stays readable.

## Folder map

```
README.md            this file
LESSONS.md           what each film taught us, newest first
films/<topic>/       script, shot list, sources.md, frames/ (look frames and approved stills)
research/            primary sources kept as text, reusable across films
  constituent-assembly/   CAD transcripts (paragraph-numbered)
  constitution-hall/      Commons photos of the Assembly in session (reference only) + REFS.md
scripts/             data builders (python3 -I scripts/<name>.py) and render helpers
src/                 Remotion code for this page only (own entry: src/index.ts)
  kit/               shared, reuse these first:
                       ui.tsx        captions (white + sky blue), labels, page mark, scrim
                       three.tsx     studio, key light, post (GTAO + depth of field), camera rig, textures
                       map.tsx, MapShot.tsx   the coloured map world (terrain, seafloor, satellite, borders, state tiles)
                       USShot.tsx    US states as tiles (Civil War frame)
                       hall.tsx, HallShot.tsx the Constitution Hall (dais, jaali, desks, members without faces)
                       DocShot.tsx, props.tsx printed pages, the Constitution book, word blocks, brass plates
                       india.tsx     the v1 plaster relief (kept)
  <topic>/           one folder per film
public/              this page's assets only: fonts/, tex/ (CC0 textures), geo/ (map data + CREDITS.md)
```

## Rendering

From the repo root (`npm ci` first). In the cloud container, use software WebGL and the pre-installed browser:

```bash
bash upsc-unique-ranger/scripts/still.sh A1-hook-map upsc-unique-ranger/films/article-1/frames/v1-hook-map.jpg
```

Studio, to preview on your laptop:

```bash
npx remotion studio upsc-unique-ranger/src/index.ts --public-dir upsc-unique-ranger/public
```

Whole frame sheet for a film: `bash upsc-unique-ranger/scripts/sheet.sh 0.5`.

The film (all shots in motion, silent): `bash upsc-unique-ranger/scripts/film.sh`. It renders 300-frame chunks into `/tmp/upsc-film` (resumable: rerun after a crash) and joins them into `films/<topic>/video/`. In the cloud container it takes about 2.5 s a frame (software WebGL, film mode: no AO, 2048 shadows).
Retime a film by editing `dur` in `src/<topic>/Film.tsx` once the voice-over exists.

To rebuild the map data (rarely needed): `PYTHONPATH=/tmp/upsc-pylib python3 upsc-unique-ranger/scripts/india-map-data.py` (needs `pip install --target /tmp/upsc-pylib pyshp`). The v1 plaster relief data comes from `scripts/india-relief.py`.

Network hosts the research and data need (cloud environment "breeders"): www.constitutionofindia.net, eparlib.nic.in, eparlib.sansad.in, legislative.gov.in, upload.wikimedia.org, commons.wikimedia.org, gibs.earthdata.nasa.gov, tiles.maps.eox.at. Wikimedia needs a User-Agent and rate-limits, so batch the requests.
