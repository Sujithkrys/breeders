// A separate Remotion root for the Vizag Steel film only (its own editor: npm run steel). SteelReview plays the latest
// rendered preview (smooth); SteelFilm is the live 3D cut, for checking single frames; SteelFilm15 is the same film
// at 15 fps, which the preview render uses.
import React from "react";
import { AbsoluteFill, Composition, OffthreadVideo, staticFile } from "remotion";
import { STEEL_F, SteelFrames } from "./Frames";
import { STEEL_FILM, SteelFilm } from "./Film";
import { MODEL_LIST, SteelModels } from "./Viewer";
import { SteelCover } from "./Cover";

const Review: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <OffthreadVideo src={staticFile("steel-review/latest.mp4")} style={{ width: "100%", height: "100%" }} />
  </AbsoluteFill>
);
export const RootSteel: React.FC = () => (
  <>
    <Composition id="SteelCover" component={SteelCover} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="SteelReview" component={Review} durationInFrames={STEEL_FILM.seconds * 30} fps={30} width={1080} height={1920} />
    <Composition id="SteelFilm" component={SteelFilm} durationInFrames={STEEL_FILM.seconds * STEEL_FILM.fps} fps={STEEL_FILM.fps} width={1080} height={1920} />
    <Composition id="SteelFilm15" component={SteelFilm} durationInFrames={STEEL_FILM.seconds * 15} fps={15} width={1080} height={1920} />
    <Composition id="SteelModels" component={SteelModels} durationInFrames={Math.max(1, MODEL_LIST.length)} fps={30} width={1080} height={1920} />
    <Composition id="SteelFrames" component={SteelFrames} durationInFrames={STEEL_F} fps={30} width={1080} height={1920} />
  </>
);
