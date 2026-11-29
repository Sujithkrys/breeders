// UPSC Unique Ranger: on-screen type for every film (9:16, 1080×1920).
// Layout (from the earthquake brief's safe zones): label and page name in the top 0–10%,
// subject 12–58%, caption band about 62–76%, bottom 24% and right 12% kept clear of platform controls.
import { loadFont } from "@remotion/fonts";
import React from "react";
import { staticFile } from "remotion";

export const ACCENT = "#5CC8FF"; // sky blue: the one highlighted phrase in each caption
export const PAGE_NAME = "UPSC Unique Ranger";

const FONTS: [string, string, string][] = [
  ["Inter", "400", "inter-latin-400-normal.woff2"],
  ["Inter", "500", "inter-latin-500-normal.woff2"],
  ["Inter", "600", "inter-latin-600-normal.woff2"],
  ["Geist Mono", "400", "geist-mono-latin-400-normal.woff2"],
  ["Geist Mono", "500", "geist-mono-latin-500-normal.woff2"],
  ["Noto Sans Telugu", "400", "noto-sans-telugu-telugu-400-normal.woff2"],
];
let fontsPromise: Promise<unknown> | null = null;
export const loadPageFonts = () =>
  (fontsPromise ??= Promise.all(FONTS.map(([family, weight, file]) => loadFont({ family, weight, url: staticFile(`fonts/${file}`) }))));

export const SANS = "Inter, sans-serif";
export const MONO = "'Geist Mono', monospace";

const shadow = "0 2px 18px rgba(0,0,0,0.45), 0 1px 3px rgba(0,0,0,0.55)";

/** Highlighted word inside a caption. */
export const O: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: ACCENT }}>{children}</span>;

/** Bottom caption (Tenglish), max two lines, clear of the subject. opacity lets films fade it. */
export const Caption: React.FC<{ children: React.ReactNode; opacity?: number }> = ({ children, opacity = 1 }) => (
  <div
    style={{
      position: "absolute", left: 70, right: 70, top: 1200, textAlign: "center", opacity,
      fontFamily: SANS, fontWeight: 600, fontSize: 62, lineHeight: 1.18, letterSpacing: "-0.01em", color: "#fff", textShadow: shadow,
    }}
  >
    {children}
  </div>
);

/** Short place/date label, top-left. */
export const Label: React.FC<{ text: string; opacity?: number }> = ({ text, opacity = 1 }) => (
  <div style={{ position: "absolute", left: 64, top: 118, opacity, fontFamily: SANS, fontWeight: 600, fontSize: 40, letterSpacing: "0.01em", color: "#fff", textShadow: shadow }}>
    {text}
  </div>
);

/** Small extra tag under the label (a source, an amendment number). */
export const Tag: React.FC<{ text: string; opacity?: number }> = ({ text, opacity = 1 }) => (
  <div style={{ position: "absolute", left: 66, top: 172, opacity, fontFamily: MONO, fontWeight: 500, fontSize: 24, letterSpacing: "0.08em", textTransform: "uppercase", color: "rgba(255,255,255,0.78)", textShadow: shadow }}>
    {text}
  </div>
);

/** The page name, top-right, quiet. Replaces the Breeders end card and watermark on this page. */
export const PageMark: React.FC = () => (
  <div style={{ position: "absolute", right: 64, top: 126, fontFamily: SANS, fontWeight: 500, fontSize: 26, letterSpacing: "0.02em", color: "rgba(255,255,255,0.72)", textShadow: shadow }}>
    {PAGE_NAME}
  </div>
);

/** Soft dark shade behind the top labels and the caption band, for bright shots (paper, sky). */
export const Scrim: React.FC<{ top?: number; bottom?: number }> = ({ top = 0.5, bottom = 0.45 }) => (
  <>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 330, background: `linear-gradient(rgba(0,0,0,${top}), rgba(0,0,0,0))` }} />
    {bottom > 0 ? <div style={{ position: "absolute", left: 0, right: 0, top: 1080, height: 480, background: `linear-gradient(rgba(0,0,0,0), rgba(0,0,0,${bottom}) 40%, rgba(0,0,0,${bottom}) 60%, rgba(0,0,0,0))` }} /> : null}
  </>
);

/** Light film grain: fresh noise each frame, very low opacity, for a filmed rather than computer-clean finish. */
export const Grain: React.FC<{ frame: number; opacity?: number }> = ({ frame, opacity = 0.07 }) => (
  <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity, pointerEvents: "none" }}>
    <filter id={`g${frame}`}><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 97} stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter>
    <rect width="100%" height="100%" filter={`url(#g${frame})`} />
  </svg>
);
