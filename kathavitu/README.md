# kathavitu

All kathavitu explainer films live here: code, assets (GLBs, textures, voice), scripts, research and references. The rest of the Breeders repo is untouched.

**How we make them (pipeline, 3D assets, code):** [HOW-WE-MAKE-THE-FILMS.md](HOW-WE-MAKE-THE-FILMS.md)

| folder | film | inside |
|---|---|---|
| `bridge/` | Samudram lo bridge ela kadataaru? (sea bridge) | `src` (BridgeFilm, BridgeLooks, timeline.gen.ts), `public` (GLBs, voice) |
| `fracture/` | Fracture (Zack D. Films style) | `src` (Character, Hospital, Surgery, Recovery, RealBones), `public` (Rocketbox, Meshy bones) |
| `dowleswaram/` | Dowleswaram anicut, 1847–52 | `src` (entry.ts and the DowLook/DowScene system), `public`, `docs`, `research` (fact check) |
| `kaleshwaram/` | Kaleshwaram lift scheme | `src`, `public` (Meshy parts), `research` (fact check) |
| `polavaram/` | Polavaram | `src`, `public` |
| `steel/` | Vizag Steel | `src`, `public` |
| `motor/` | Water motor (parked) | `src` |
| `humans/` | Manushulu okkasaariga maayam aithe? | `src`, `public` |
| `power/` | Who runs India | `src`, `public` |
| `scripts/` | render, look, timeline, VO and audio scripts (`bridge-*`, `dow-*`, `kal-*`, `pol-*`, `steel-*`, `motor-*`, `plate-*`) | |
| `references/viral-explainers/` | viral explainer reference reels | |
| `tools/meshy/` | GLB optimiser (conv.sh) and the code rig for the Dowleswaram labourer | |

## Setup after a clone (Windows)

Remotion serves static files from `public/`, so each film's `public` folder is linked back into it:

```
kathavitu\link-public.cmd
```

This creates directory junctions `public/<film>` → `kathavitu/<film>/public`. They are gitignored.

## Running

Scripts run from the repo root, for example:

```
bash kathavitu/scripts/dow-look.sh <name> <look ids> <scale>
bash kathavitu/scripts/dow-film.sh ...
```

The compositions are still registered from `src/Root.tsx` and `kathavitu/dowleswaram/src/entry.ts`.
