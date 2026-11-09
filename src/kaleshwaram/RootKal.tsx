import { KalCover } from "./Cover";
// A separate Remotion root for the Kaleshwaram film (its own editor: npm run kal).
import React from "react";
import { Composition } from "remotion";
import { KAL_LOOKS, KalLook } from "./Look";
import { KalFilm } from "./Film";
import { FILM_SECONDS } from "./timing";

export const RootKal: React.FC = () => (
  <>
    <Composition id="KalLook" component={KalLook} durationInFrames={Math.max(60, KAL_LOOKS)} fps={30} width={1080} height={1920} />
    <Composition id="KalFilm" component={KalFilm} durationInFrames={FILM_SECONDS * 30} fps={30} width={1080} height={1920} />
    <Composition id="KalCover" component={KalCover} durationInFrames={2} fps={30} width={1080} height={1920} />
    <Composition id="KalFilm25" component={KalFilm} durationInFrames={FILM_SECONDS * 25} fps={25} width={1080} height={1920} />
    <Composition id="KalFilm15" component={KalFilm} durationInFrames={FILM_SECONDS * 15} fps={15} width={1080} height={1920} />
  </>
);
