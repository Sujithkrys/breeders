# Lessons

Newest first. Add a few lines after every film: what worked, what didn't, what to do differently.

## Article 1, film v1 (2026-11-11)

- **Build the film from the frame sheet.** Each shot takes its still's framing as its midpoint and moves around it (`move()` in Film.tsx: push, orbit, rise). The approved framing is always seen.
- **Scene motion carries the story, not only the camera:** tiles dropping onto the base, layers lifting, hands rising in a ripple, plates sliding in, blocks dropping and toppling, the highlighter sweeping the quoted line, borders and outline fading in, a counter.
- **Animate opacity without rebuilding geometry** (DrapedLines sets material opacity each frame). Rebuilding draped lines per frame is slow.
- **Render time:** full quality (GTAO, 4096 shadows) is about 6.4 s a frame in software WebGL, too slow for 2,745 frames. Film mode (`fast`) is about 2.5 s a frame and looks nearly the same in motion.

## Article 1, frame sheet v2 (2026-11-11)

- **The user wants beautiful maps.** A plain plaster relief was rejected. What works: satellite colour on real terrain, a depth-tinted seafloor under thin matte water, neighbours desaturated, a thin white outline with a soft sky-blue glow, and blue-haze fog so the world never ends in a hard edge.
- **Never use glossy water.** A shiny sea plane blows out to white at grazing angles. Use a Lambert (matte) water plane.
- **The hall is built from photos.** The 1946 photo of the Assembly in session gives the anatomy: panelling with light frames, marble column pairs, a canopied dais, white jaali, curved desk rows. Collect references into `research/` first, then build.
- **Show people as figures, not faces.** White khadi, caps, raised hands. Readable and honest. Check that the figures nearest the camera actually do the action: random seeds once left every front-row member with a hand down.
- **Documents must be verbatim and framed on the start of the line.** A 9:16 frame can't show a whole page width at a readable size. Aim at the left margin of the key line and let the right side crop.
- **Don't invent props that carry meaning.** No "ADOPTED" stamp and no fake scripture page. Use the record's own words.
- **States/UTs data:** DataMeet `States/Admin2` matches the 2026 First Schedule (36 units).
- **Subtitles:** white with a sky-blue (`#5CC8FF`) key phrase, the user's choice.

## Article 1, look frames v1 (2026-11-11)

- **A 9:16 frame and a country map fight each other.** India is wider than the frame allows when it's seen at an angle, so the map can only fill about a third of the height. Put the map in the upper half, the brass plates and caption below it, and accept the dark lower band. Close-ups (one state, one coast) will fill the frame better.
- **A document shot needs real surrounding text.** A page with only the quoted lines looked fake and pushed the caption onto bright paper. Filling the page with the record's own previous lines (the amendments voted on just before) made it honest and let the camera put the page bottom above the caption band.
- **The caption must sit on something dark.** Frame the shot so the caption band falls on wood or floor, or use `Scrim`.
- **Software WebGL is fast enough for stills.** A 1080×1920 frame with shadows, GTAO and depth of field renders in about 10–20 s in the cloud container (`--gl=swangle`).
- **The map data is open and in the repo.** Natural Earth's India-view boundary plus AWS Terrain Tiles elevation (see `public/geo/CREDITS.md`). Don't redraw India by hand.
- **Oak under warm light turns red.** Tint the wood towards grey-brown (`#5E5853` for the plinth, `#7C6E62` for the desk).
