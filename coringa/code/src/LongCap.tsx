// Coringa LONG video (16:9 YouTube) captions (user, 2026-11-25): Telugu subtitles, white with key words in RED
// (orange was too light to read), one line, 90 px clear of the edges; chapter labels in red bold.
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, getInputProps, staticFile, useCurrentFrame } from "remotion";

export const RED = "#E8262E";
const W = 1920, PAD = 90, TEL = "'Noto Sans Telugu', Inter, sans-serif";
let fontP: Promise<unknown> | null = null;
// Telugu = nst-1 (variable, full Telugu shaping), Telugu range only; Latin/digits fall back to Inter. Loading all four
// Google subset files under one name with no unicode-range let the browser mix faces.
const loadTel = () => (fontP ??= new FontFace("Noto Sans Telugu", `url(${staticFile("fonts/telugu/nst-1.woff2")})`, { weight: "100 900", unicodeRange: "U+0C00-0C7F, U+200C-200D, U+25CC" })
  .load().then((f) => { document.fonts.add(f); return document.fonts.load("700 58px 'Noto Sans Telugu'", "కోరంగి"); }).catch(() => null));
const useTel = () => { const [h] = useState(() => delayRender("telugu font")); useState(() => loadTel().then(() => continueRender(h))); };

const shadow = "0 3px 16px rgba(0,0,0,0.8), 0 1px 3px rgba(0,0,0,0.9)";

// one subtitle line. Size: measured in the DOM AFTER the Telugu font has loaded (the canvas measure ran before the
// font was ready in some render tabs, so the same line came out bigger on some frames = the flash). The line is set at 58 px
// and scaled down to fit 90 px inside each edge. With input prop `nosub` (final renders) it draws nothing: the subtitles
// are rendered once as PNGs (LongCapSheet) and burned in by ffmpeg on the voice timings.
export const LSub: React.FC<{ text: string; force?: boolean }> = ({ text, force }) => {
  const nosub = !force && !!(getInputProps() as { nosub?: boolean }).nosub;
  const ref = useRef<HTMLSpanElement>(null);
  const [k, setK] = useState<number | null>(null);
  const [h] = useState(() => (nosub ? null : delayRender("sub fit")));
  useLayoutEffect(() => {
    if (nosub) return; let off = false;
    loadTel().then(() => document.fonts.ready).then(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))).then(() => {
      if (off || !ref.current) return;
      const w = ref.current.getBoundingClientRect().width;
      setK(Math.min(1, (W - 2 * PAD) / Math.max(1, w)));
    });
    return () => { off = true; };
  }, [text, nosub]);
  useEffect(() => { if (h !== null && k !== null) continueRender(h); }, [k, h]);
  if (nosub) return null;
  return <div style={{ position: "absolute", left: 0, right: 0, bottom: 96, display: "flex", justifyContent: "center", opacity: k === null ? 0 : 1 }}>
    <span ref={ref} style={{ display: "inline-block", whiteSpace: "nowrap", fontFamily: TEL, fontWeight: 700, fontSize: 58, lineHeight: 1.35, color: "#fff", textShadow: shadow, transform: `scale(${k ?? 1})`, transformOrigin: "50% 100%" }}>
      {text.split("*").map((t, i) => (i % 2 ? <span key={i} style={{ color: RED }}>{t}</span> : <React.Fragment key={i}>{t}</React.Fragment>))}
    </span>
  </div>;
};
// the subtitle sheet: frame i = subtitle i on a transparent frame (input prop `subs`)
export const LongCapSheet: React.FC = () => {
  const f = useCurrentFrame(), subs = (getInputProps() as { subs?: string[] }).subs ?? ["…"];
  return <AbsoluteFill><LSub key={f} text={subs[Math.min(f, subs.length - 1)]} force /></AbsoluteFill>;
};
export const LTop: React.FC<{ text: string }> = ({ text }) => {
  useTel();
  const en = !/[ఀ-౿]/.test(text);
  return <div style={{ position: "absolute", left: PAD, top: 72, fontFamily: en ? "'Inter Tight', Inter, sans-serif" : TEL, fontWeight: 800, fontSize: 40, letterSpacing: en ? 4 : 1, color: RED, textShadow: "0 2px 12px rgba(0,0,0,0.6)" }}>{text}</div>;
};
// cinematic place title (user, 2026-11-25): the place name very big, the time under it at half size
export const LTitle: React.FC<{ big: string; small: string }> = ({ big, small }) => {
  useTel();
  const sh = "0 6px 40px rgba(0,0,0,0.55), 0 2px 6px rgba(0,0,0,0.5)";
  const en = !/[ఀ-౿]/.test(big);   // English title: Inter Tight caps, tracked out
  if (en) return <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", fontFamily: "'Inter Tight', Inter, sans-serif", lineHeight: 1 }}>
    <div style={{ fontWeight: 800, fontSize: 210, color: RED, letterSpacing: 18, paddingLeft: 18, textShadow: sh }}>{big}</div>
    <div style={{ fontWeight: 700, fontSize: 92, color: "#fff", letterSpacing: 30, paddingLeft: 30, marginTop: 18, textShadow: sh }}>{small}</div>
  </div>;
  return <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", fontFamily: TEL, lineHeight: 1.05 }}>
    <div style={{ fontWeight: 800, fontSize: 230, color: RED, letterSpacing: 4, textShadow: sh }}>{big}</div>
    <div style={{ fontWeight: 700, fontSize: 115, color: "#fff", letterSpacing: 6, marginTop: -44, textShadow: sh }}>{small}</div>
  </div>;
};
export const LCaps: React.FC<{ top?: string; sub?: string; title?: [string, string] }> = ({ top, sub, title }) => <>
  {title ? <LTitle big={title[0]} small={title[1]} /> : null}
  {top ? <LTop text={top} /> : null}
  {sub ? <LSub text={sub} /> : null}
  <div style={{ position: "absolute", right: PAD, top: 78, fontFamily: "Inter, sans-serif", fontWeight: 600, fontSize: 24, color: "rgba(255,255,255,0.7)", textShadow: "0 1px 6px rgba(0,0,0,0.6)" }}>kathavitu</div>
</>;
