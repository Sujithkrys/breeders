// Stills of the film at chosen moments (one frame each), for checking shots without rendering the whole film: each
// frame shifts the film's timeline so that frame lands on the moment wanted.
import React from "react";
import { Sequence, useCurrentFrame } from "remotion";
import { HumansFilm } from "./Film";

export const CHECK_T = [2, 6.5, 10, 14, 22, 29.5, 34, 39.6, 43.5, 48, 52, 58, 62, 66, 73, 80, 85, 86.5, 90.5, 93.6, 99, 106, 110, 115, 120, 125, 131, 138, 145, 152];
export const HumansFilmCheck: React.FC = () => {
  const f = useCurrentFrame(), target = Math.round(CHECK_T[Math.min(f, CHECK_T.length - 1)] * 30);
  return <Sequence from={f - target} layout="none"><HumansFilm /></Sequence>;
};
