# Coringa (kathavitu)

Everything for the Coringa films in one place: how the sea destroyed Coringa, the old port near Kakinada, in 1787 and 1839.

## Final versions (`final/`)
- **Short:** `Coringa-short-1080p-FINAL-v8-2026-11-25.mp4`. About 102 s, 1080p, Tenglish captions, SFX only.
- **Long video:** `Coringa-long-1080p30-FINAL-v6-2026-11-27.mp4`. 8:40, 1080p30, Telugu subtitles, voice at 1.15x.
- Short covers (`Coringa-short-cover-v1…v5`) and long-video thumbnails (`Coringa-long-thumb-*`).
- The two MP4s are stored with Git LFS (run `git lfs pull` after cloning).

## Folders
| Folder | What |
|---|---|
| `script/` | Voice scripts with timings: `short-script.md` (Tenglish) and `long-script.md` (Telugu, 4 batches) |
| `research/` | `facts.md`, the deep-research report (*Coringa sea disasters 1787 1839*), the script fact-check, research notes, period reference images (`refimg/`, see `refimg/INDEX.md`) and the reference-reel transcripts |
| `prompts/` | ChatGPT thumbnail prompts (`p*`, `q*` = generate, `e*` = edit) and the generated images in `prompts/thumbnails/` |
| `models/` | All `cor_*.glb` models (Meshy public library, CC0). `SOURCES.md` has the library link and prompt for each one. Rejected and not used in the finals: `cor_w_blue` (doll face) and `cor_w_white` (woman in white) |
| `code/src/` | Remotion + Three.js scenes (`Real.tsx`, `Film.tsx`, `LongCap.tsx`, `LongOpen.tsx`, `LowPoly.tsx`, `Sub.tsx`, `Cover.tsx`). The live copy is `kathavitu/coringa/src`, and the models load from `kathavitu/steel/public/models` |
| `code/scripts/` | Render helpers (`cor-final.py`, `cor-sheet-fast.sh`, `dow-look.sh`) |
| `code/pipeline/` | Final-render pipelines: long video (`batch.py`, `run30.py`, `encode.py`, `fixblank.py`, `subs.py`), voice and subtitle fixes (`build_audio.py`, `patch_subs.py`, …) and the short's preview scripts |
| `code/data/` | Shot schedules, subtitle timings and voice segments for each long batch, plus the short's line timings |
| `audio/` | Original voice takes (short and long pickups) and the Mixkit SFX used |
| `frames/` | Every look-frame and test-frame sheet, from low-poly v1 to batch 4 |

The map shots (`cor-map-*`, `lv-map-*`) live in the districts film code (`kathavitu/districts`).
