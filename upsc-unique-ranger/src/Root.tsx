// UPSC Unique Ranger: its own Remotion root, separate from the Breeders films.
// Studio:  npx remotion studio upsc-unique-ranger/src/index.ts --public-dir upsc-unique-ranger/public
// Still:   see upsc-unique-ranger/README.md (Rendering)
import React from "react";
import { Still } from "remotion";
import { A1HookMap } from "./article-1/HookMap";
import { A1Tally } from "./article-1/Tally";

export const Root: React.FC = () => (
  <>
    <Still id="A1-hook-map" component={A1HookMap} width={1080} height={1920} />
    <Still id="A1-tally" component={A1Tally} width={1080} height={1920} />
  </>
);
