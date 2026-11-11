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
- **Type.** Inter for captions and labels, Geist Mono for documents and small tags. Sans only. Caption: 62 px, weight 600, white, one orange (`#FF7A1A`) key phrase. Label: top-left, short ("Article 1", "18 Sep 1949").
- **Safe zones (9:16).** Label and page name in the top 10%. Subject 12–58%. Caption band 62–76%. Keep the bottom 24% and the right 12% clear of anything important (platform buttons). Use `Scrim` on bright shots so the type stays readable.

## Folder map

```
README.md            this file
LESSONS.md           what each film taught us, newest first
films/<topic>/       script, shot list, sources.md, frames/ (look frames and approved stills)
research/            primary sources kept as text, reusable across films
  constituent-assembly/   CAD transcripts (paragraph-numbered)
scripts/             data builders (python3 -I scripts/<name>.py) and render helpers
src/                 Remotion code for this page only (own entry: src/index.ts)
  kit/               shared: ui.tsx (captions, labels, page mark, scrim), three.tsx (studio, lights, post, rig),
                     india.tsx (the India relief model)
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

To rebuild the map data (rarely needed): `python3 -I upsc-unique-ranger/scripts/india-relief.py`.
