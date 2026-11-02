# Skip reel: reference study (igexport-DePG8Iquotn.mp4)

Reference: 35.2 s, 960×720 (4:3), 24 fps. Frames: D:/render/ref-study (sheet0–3 = 2 fps contact sheets, big0–2 = full frames, compare.jpg = our v1 next to the reference).

## Why v1 doesn't feel premium

| | Reference | Our v1 |
|---|---|---|
| Subject size | Head 12–20% of frame width in medium shots, about 5% in wides. Subject sits low or in a third, with big empty room around it for the type. | Cat head 45–55% of the frame and centred. No room for type, so the type fights the face. |
| Light | Low-key and motivated by practical lights: cool teal ceiling panels, orange mushroom lamps, a desk lamp. Soft key from one side, with half the face falling into shadow. Deep blacks, and a colour wash per shot (teal, red, orange). | Even, flattering front light, bokeh fairy lights everywhere, a bright fluffy subject. It reads as an AI render. |
| Realism | Real camera: lens softness, slight handheld drift, grain, motion blur on hands, shallow depth of field, slight chromatic edges. | Pixar proportions (huge round eyes, round face), beanie and T-shirt, human pose with arms on the desk, polished CG skin and fur. |
| Shot variety | About 18 shots in 35 s: wide establishing (subject tiny), over-the-shoulder, macro hands on keyboard, macro of UI on the monitor, medium talking, wide from behind, phone close-up for the CTA, plus pure type or texture cards. | 7 shots, mostly the same medium close-up of the cat. |

## Type, measured (converted to our 1080-tall frame)

| Role | Reference size | Look | Ours |
|---|---|---|---|
| Narration words | 70–110 px | White, Inter-like, medium/semibold, tight tracking | 58–84 (OK) |
| Accent word (one per line) | 130–200 px | Colour, black weight, warped on a curve or smeared with motion blur | 210–340 (too big) |
| Hero hit (about 1 per 8 s: "AI", "5", "MCP") | 250–330 px | Colour, black weight | 420–480 (far too big) |
| Micro text | 18–24 px | Footnote line bottom-left, corner labels, small logo bottom-right: a constant frame around the film | none |

## How the reference uses type
- The sentence builds word by word in a loose, stacked layout. Each word is placed on its own and sizes are mixed.
- Type sits in the negative space beside the subject and almost never covers the face.
- Only the accent word goes partly behind the subject (for example "switching" behind the head). The narration words stay in front.
- Words enter and leave with a blur smear, an RGB split or a pixel mosaic. The occasional full type card has no footage.

## Rhythm
- Talking shots hold 2–3 s.
- B-roll macros last 1–1.5 s.
- There's a cut or a big type change about every 1.5–2 s.

## v2 direction
1. **Our cat, photographed for real.** The Breeders cat in its black beanie, T-shirt and black shorts (both with the blue logo), with real proportions and real fur. It's cute (a young, soft face) but not a cartoon. It behaves like a person: sits up at the desk, stands, holds the phone. It lies down only when a scene needs it.
2. **The reference's camera and light.** Same kind of dark wood-panel editing den, with teal ceiling panels and orange lamps. Low-key, one-sided light, shadows, a colour wash per shot. Cat small in the frame, with the shot composed for the 4:3 centre crop.
3. **14–18 shots**, using the reference's grammar: wide, over-the-shoulder, macro paw and keys, macro of the monitor UI, medium to camera, from behind, phone.
4. **Prompt as photography.** "Shot on ARRI Alexa Mini, 35 mm, f/2, natural real domestic cat, film grain, low-key practical lighting", never "cute" or "character". Look frames for approval first, and no Flow credits until they're approved.
5. **Type rescaled** to the measured sizes, the footnote line, corner labels and small logo added, and blur-smear / RGB / pixel transitions.

## Lighting rules (measured shot by shot, 2026-10-24)

Script: D:/render/ref-study/light.py (L* percentiles, saturation, Lab colour of the top 3% and bottom 20%).

| | Reference (25 frames) | Our first look frames |
|---|---|---|
| Colour of the brightest 3% | Neutral white or pale teal (a/b ≈ 0/+3; teal shots a ≈ −12 to −34) | Strong orange (b +33 to +63): the orange lamp was the brightest thing |
| Mean saturation | 34–53 | 56–80 |
| Highlights | Clip to white (p99 ≈ 99; about 1% of pixels clipped), like a real camera | Never reach white (p99 75–91): a compressed, glowing "HDR" look |
| Blacks (p5) | ≈ 2, slightly lifted | 0, crushed |
| Median brightness | 3–18: very dark rooms with bright, clean practicals | Similar |

The rules:
1. **One soft key on the subject**, neutral to slightly cool (monitor or ceiling), from one side, with the other half of the face in shadow.
2. **Warm lamps are small background accents.** They never light the subject or tint the frame.
3. **The brightest things are neutral or teal and may clip.**
4. **Muted colour, lifted blacks, no glow, haze or HDR look.**
5. **Each shot has one dominant colour wash** (teal ceiling, red, warm), consistent within a location.

Prompt block: D:/render/skipreel2/LIGHT.txt. A re-lit test frame came in on target: saturation 49, highlights neutral (a/b −1/+9).
