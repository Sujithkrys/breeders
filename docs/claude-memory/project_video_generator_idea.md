---
name: video-generator-idea
description: "Paused idea (2026-10-16): open-source local 'AI motion director' launch-video generator, under 1 GB, one type only"
metadata:
  type: project
---

On 2026-10-16 the user floated an open-source, local, free "video AI model". The goal: someone uploads screenshots and a prompt and gets a 30s feature-launch video with voice and subtitles. The user wants one type only, made strong; the repo should be under 1 GB; the aim is GitHub stars and credibility.

**Agreed direction (option B):** a trained *motion director*, not a pixel generator.
- A scene language plus an MIT renderer (Revideo or Motion Canvas, not Remotion, because of its licence).
- Qwen2.5-0.5B fine-tuned with LoRA to write scenes.
- SmolVLM-256M or Florence-2 to find UI regions in the screenshots.
- Kokoro-82M for voice; subtitles from the TTS timing.
- Models are downloaded from Hugging Face, not stored in git.
- Training data: ~100 hand-written scenes from our references and films, plus synthetic variations.

**Why not pixels:** small video diffusion models (e.g. Wan 2.1 1.3B) garble UI text, need an ~8 GB GPU and exceed 1 GB.

**First step when resumed:** design the scene language and hand-write 3 existing films in it (Pine Pro, Stems, Yaad).

**Not decided yet:** the repo name; the user's GitHub account or the Breeders account.

**Status:** paused by the user ("keep this aside for now, i will come back").
