# Earthquake classroom — current state (2026-10-28)

Stage: script + storyboard drafted, PROVISIONAL, awaiting user approval. No assets generated, no audio made or heard, nothing rendered or published.

## Done
- Sources checked as far as possible (see PRODUCTION-BRIEF.md).
- Script audited once; Telugu/Tinglish version revised to the latest language rules.

## Blockers
1. No browser control: no Claude extension in Brave or Chrome profiles; Claude in Chrome tools are not in this session. User must install/sign in to the extension and start a new session.
2. ElevenLabs: the Bunty voice is not verified in the account; the user must be signed in. Telugu-script vs Tinglish TTS pronunciation test not done.
3. NDMA page unread (certificate rejected; bypass declined). Conflict check vs NDMA incomplete.
4. Unsourced, brief-based claims: stairs, don't cross the room, follow teacher/school plan.
5. Telugu wording needs native-speaker review; timing is a word-count estimate until VO exists.

## Reusable existing infrastructure (listed, NOT yet inspected for fit)
- handdrawn/lift-film-v2.html (hand-drawn HTML film), handdrawn/audio-check.html
- scripts/render-canvas.mjs, scripts/render-lift-4k.mjs, scripts/lift-word-times.mjs (Chrome CDP + ffmpeg-static)
- audio/sfx, public/lift/vo; existing Bunty-named mp3s in audio/ and assets/ (unheard; do not assume they match the selected voice)
- Machine notes: Chrome at C:\Program Files\Google\Chrome\Application\chrome.exe; Brave installed; no Python/ffmpeg on PATH; Node 20.18.

## Next (after approval)
Stage 1: user approves/edits script. Stage 2: browser + voice verification and pronunciation test (short sample only). Stage 3: character/classroom design sheet. Then animation, SFX, review. Do not skip ahead.
