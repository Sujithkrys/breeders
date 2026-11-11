# Lessons

Newest first. Add a few lines after every film: what worked, what didn't, what to do differently.

## Article 1, look frames v1 (2026-11-11)

- **A 9:16 frame and a country map fight each other.** India is wider than the frame allows when it's seen at an angle, so the map can only fill about a third of the height. Put the map in the upper half, the brass plates and caption below it, and accept the dark lower band. Close-ups (one state, one coast) will fill the frame better.
- **A document shot needs real surrounding text.** A page with only the quoted lines looked fake and pushed the caption onto bright paper. Filling the page with the record's own previous lines (the amendments voted on just before) made it honest and let the camera put the page bottom above the caption band.
- **The caption must sit on something dark.** Frame the shot so the caption band falls on wood or floor, or use `Scrim`.
- **Software WebGL is fast enough for stills.** A 1080×1920 frame with shadows, GTAO and depth of field renders in about 10–20 s in the cloud container (`--gl=swangle`).
- **The map data is open and in the repo.** Natural Earth's India-view boundary plus AWS Terrain Tiles elevation (see `public/geo/CREDITS.md`). Don't redraw India by hand.
- **Oak under warm light turns red.** Tint the wood towards grey-brown (`#5E5853` for the plinth, `#7C6E62` for the desk).
