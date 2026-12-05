// UPSC Unique Ranger: its own Remotion root, separate from the Breeders films.
// Studio:  npx remotion studio upsc-unique-ranger/src/index.ts --public-dir upsc-unique-ranger/public
// Still:   bash upsc-unique-ranger/scripts/still.sh <id> <out.jpg> [scale]
// Sheet:   bash upsc-unique-ranger/scripts/sheet.sh article-1 [scale]
import React from "react";
import { AbsoluteFill, Composition, Still } from "remotion";
import { A1Film, FILM_FRAMES, FPS } from "./article-1/Film";
import { DelimitationFilm, FILM_FRAMES as DL_FRAMES } from "./delimitation/Film";
import { KalingaFilm, FILM_FRAMES as KQ_FRAMES } from "./kalinga/Film";
import { Article1V2Film, FILM_FRAMES as A1V2_FRAMES } from "./article-1-v2/Film";
import { Article2Film, FILM_FRAMES as A2_FRAMES } from "./article-2/Film";
import { GerrymanderingFilm, FILM_FRAMES as GM_FRAMES } from "./gerrymandering/Film";
import { IasFilm, IasShotStill, FILM_FRAMES as IAS_FRAMES } from "./ias/Film";
import { FcraFilm, FcraShotStill, FILM_FRAMES as FCRA_FRAMES } from "./fcra/Film";
import { GentlemenFilm, FILM_FRAMES as GA_FRAMES } from "./gentlemen/Film";
import { A1HookMap } from "./article-1/HookMap";
import { LookFrame, LOOKS } from "./article-1/looks";
import { A1Tally } from "./article-1/Tally";

export const Root: React.FC = () => (
  <>
    {/* Article 1: the whole film, silent (voice-over added later) */}
    <Composition id="A1-Film" component={A1Film} durationInFrames={FILM_FRAMES} fps={FPS} width={1080} height={1920} />
    {/* Delimitation 2026: timed to its voice-over */}
    <Composition id="DL-Film" component={DelimitationFilm} durationInFrames={DL_FRAMES} fps={FPS} width={1080} height={1920} />
    {/* Q.150 Kalinga war (Telangana SI Prelims 2026) */}
    <Composition id="KQ-Film" component={KalingaFilm} durationInFrames={KQ_FRAMES} fps={FPS} width={1080} height={1920} />
    {/* Q.200 Gentlemen's Agreement 1956 (Telangana SI Prelims 2026) */}
    <Composition id="A1v2-Film" component={Article1V2Film} durationInFrames={A1V2_FRAMES} fps={FPS} width={1080} height={1920} />
      <Composition id="A2-Film" component={Article2Film} durationInFrames={A2_FRAMES} fps={FPS} width={1080} height={1920} />
      <Composition id="GM-Film" component={GerrymanderingFilm} durationInFrames={GM_FRAMES} fps={FPS} width={1080} height={1920} />
      <Composition id="IAS-Film" component={IasFilm} durationInFrames={IAS_FRAMES} fps={FPS} width={1080} height={1920} />
      <Still id="IAS-Shot" component={IasShotStill} width={1080} height={1920} defaultProps={{ shot: 0 }} />
      <Composition id="FCRA-Film" component={FcraFilm} durationInFrames={FCRA_FRAMES} fps={FPS} width={1080} height={1920} />
      <Still id="FCRA-Shot" component={FcraShotStill} width={1080} height={1920} defaultProps={{ shot: 0 }} />
    <Composition id="GA-Film" component={GentlemenFilm} durationInFrames={GA_FRAMES} fps={FPS} width={1080} height={1920} />
    {LOOKS.map((l) => (
      <Still key={l.id} id={`A1-${l.id}`} component={() => <AbsoluteFill><LookFrame look={l} /></AbsoluteFill>} width={1080} height={1920} />
    ))}
    {/* v1 look frames, kept for comparison */}
    <Still id="A1v1-hook-map" component={A1HookMap} width={1080} height={1920} />
    <Still id="A1v1-tally" component={A1Tally} width={1080} height={1920} />
  </>
);
