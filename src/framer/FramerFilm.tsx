// FramerFilm: "Tempo · Built in Framer" — 16:9, a body of 27 s plus the Breeders card. The approved shot sheet
// (out/Framer-board.png) as ~34 fast cuts: four sections of the Tempo site changed with real Framer features
// (Wireframer, fonts, colour styles, Shaders, Appear effects, Grid, variants, scroll effects, Localization,
// Breakpoints, Publish + Analytics). Cut times live in CUTS (the sound script mirrors them); they will be retimed to
// the voiceover once it is recorded. Unofficial; made by Breeders.
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BreedersOutro, OUTRO_LEN, Watermark } from "../brand/Breeders";
import { ease, kf, ramp } from "../utils";
import { Canvas, FPanel, HeroAt, Pointer, Row, Sel, Slide } from "./Board";
import { Shader } from "./shader";
import { AppLogo, Bento, FullPage, Hero, HeroMobile, Hub, MONO, S, SW, T, TempoMark, UI } from "./site";
import { FramerMark } from "./ui";

export const W = 1920, H = 1080;
const BLUE = "#0099FF";
export const CUTS = [0, 1.1, 1.7, 2.3, 2.9, 3.5, 3.9, 4.5, 4.9, 5.6, 6.2, 6.9, 7.4, 8.6, 9.2, 9.8, 10.4, 11.2, 12.2, 13.0, 13.6, 14.6, 15.4, 16.0, 16.5, 17.0, 17.6, 18.6, 19.2, 19.9, 20.4, 21.6, 23.6, 25.0];
export const BODY = 27;
export const FRAMER_FILM = { fps: 30, width: W, height: H, seconds: BODY + OUTRO_LEN };
export const HAS_MIX = true;

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lin = (t: number, a: number, b: number) => ramp(t, [a, b], [0, 1], ease.linear);
const eo = (t: number, a: number, b: number) => ramp(t, [a, b], [0, 1], ease.out);
const eio = (t: number, a: number, b: number) => ramp(t, [a, b], [0, 1], ease.inOut);
const press = (t: number, at: number) => Math.max(0, 1 - Math.abs(t - at) / 0.08);
const path = (t: number, pts: [number, number, number][]): [number, number] => [kf(t, pts.map((p) => p[0]), pts.map((p) => p[1])), kf(t, pts.map((p) => p[0]), pts.map((p) => p[2]))];
const Zoom: React.FC<{ z: number; ox?: string; children: React.ReactNode }> = ({ z, ox = "50% 50%", children }) => <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: ox }}>{children}</AbsoluteFill>;
const HX = 960 - 720 * 2.2, HY = 540 - 480 * 2.2; // hero CTA macro framing

// the Wireframer prompt
const Prompt: React.FC<{ t: number; t0: number }> = ({ t, t0 }) => {
  const TXT = "Landing page for an AI calendar app";
  const n = Math.floor(ramp(t, [t0 + 0.05, t0 + 0.85], [0, TXT.length], ease.linear));
  return (
    <div style={{ width: 1180, borderRadius: 26, background: "rgba(24,24,26,0.95)", border: "1px solid rgba(255,255,255,0.12)", padding: "30px 36px", fontFamily: UI, color: "#EDEDED", boxShadow: "0 40px 100px rgba(0,0,0,0.6)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, color: BLUE, fontWeight: 600, fontSize: 20 }}><FramerMark size={18} color={BLUE} />Wireframer</div>
      <div style={{ fontSize: 46, letterSpacing: "-0.02em", marginTop: 18, minHeight: 56 }}>{TXT.slice(0, n)}<span style={{ display: "inline-block", width: 3, height: 48, background: BLUE, marginLeft: 4, verticalAlign: "middle", opacity: Math.floor(t * 4) % 2 ? 1 : 0.3 }} /></div>
      <div style={{ display: "flex", gap: 10, marginTop: 24, alignItems: "center" }}>
        {["Hero", "Features", "Integrations", "Pricing", "FAQ"].map((c, i) => { const k = ease.outBack(clamp((t - t0 - 0.6 - i * 0.06) / 0.25)); return <span key={c} style={{ padding: "8px 16px", borderRadius: 999, background: "rgba(255,255,255,0.08)", fontSize: 18, color: "#BBB", transform: `scale(${k})`, opacity: clamp(k * 2) }}>{c}</span>; })}
        <span style={{ marginLeft: "auto", width: 56, height: 56, borderRadius: 28, background: BLUE, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 - 0.12 * press(t, 1.4)})`, boxShadow: `0 0 ${40 * press(t, 1.4)}px ${BLUE}` }}>
          <svg width={22} height={22} viewBox="0 0 14 14"><path d="M7 12V2M3 6l4-4 4 4" stroke="#fff" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </span>
      </div>
    </div>
  );
};
const GlowBg: React.FC<{ t: number }> = ({ t }) => <div style={{ position: "absolute", left: 460, top: 240, width: 1000, height: 600, opacity: 0.5, filter: "blur(70px)" }}><Shader w={1000} h={600} t={t} palette="ember" seed={3} res={0.25} /></div>;
const RingCard: React.FC<{ t: number; t0: number }> = ({ t, t0 }) => {
  const lift = eo(t, t0 + 0.35, t0 + 0.6), ring = eo(t, t0 + 0.4, t0 + 0.95);
  return (
    <div style={{ width: 720, height: 560, borderRadius: 34, background: "#fff", border: "1px solid #E8E8EC", position: "relative", transform: `translateY(${-14 * lift}px)`, boxShadow: `0 ${20 + 30 * lift}px ${40 + 50 * lift}px rgba(255,90,31,${0.1 + 0.18 * lift})` }}>
      <svg width={360} height={360} style={{ position: "absolute", left: 50, top: 50 }}>
        <circle cx={180} cy={180} r={140} fill="none" stroke="#EEE" strokeWidth={40} />
        <circle cx={180} cy={180} r={140} fill="none" stroke={S.accent} strokeWidth={40} strokeDasharray={`${880 * 0.62 * ring} 880`} transform="rotate(-90 180 180)" strokeLinecap="round" />
        <text x={180} y={200} textAnchor="middle" fontFamily={T} fontSize={64} fontWeight={600} fill={S.ink}>{Math.round(62 * ring)}%</text>
      </svg>
      <div style={{ position: "absolute", left: 450, top: 150, fontFamily: UI }}><div style={{ fontSize: 22, color: S.sub }}>Focus</div><div style={{ fontFamily: T, fontSize: 56, fontWeight: 600 }}>24.5h</div></div>
      <div style={{ position: "absolute", left: 50, bottom: 44 }}><div style={{ fontFamily: T, fontSize: 40, fontWeight: 500, letterSpacing: "-0.02em" }}>Time insights</div><div style={{ fontFamily: UI, fontSize: 20, color: S.sub, marginTop: 6 }}>See exactly where the week went.</div></div>
    </div>
  );
};
const Lang: React.FC<{ l: "en" | "es" | "ja"; t: number; t0: number }> = ({ l, t, t0 }) => (
  <AbsoluteFill style={{ background: S.bg }}>
    <Zoom z={lerp(1.0, 1.06, lin(t, t0, t0 + 0.6))}><HeroAt o={{ lang: l }} s={1.9} x={960 - 720 * 1.9} y={-260} /></Zoom>
    <div style={{ position: "absolute", left: 80, top: 70, padding: "10px 20px", borderRadius: 10, background: BLUE, color: "#fff", fontFamily: UI, fontSize: 26, fontWeight: 600 }}>{{ en: "English", es: "Español", ja: "日本語" }[l]}</div>
  </AbsoluteFill>
);

type Shot = (t: number, t0: number) => React.ReactNode;
const shots: Shot[] = [
  // A · Wireframer
  (t, t0) => <AbsoluteFill style={{ background: "#000", alignItems: "center", justifyContent: "center" }}><GlowBg t={t} /><Zoom z={lerp(1.0, 1.04, lin(t, t0, 1.1))}><AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}><Prompt t={t} t0={t0} /></AbsoluteFill></Zoom></AbsoluteFill>,
  (t) => <AbsoluteFill style={{ background: "#000" }}><GlowBg t={t} /><Zoom z={2.1} ox="88% 62%"><AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}><Prompt t={t + 2} t0={0} /></AbsoluteFill></Zoom></AbsoluteFill>,
  // B · wireframe, then the match cut
  (t, t0) => <Canvas><div style={{ position: "absolute", inset: 0, clipPath: `inset(0 0 ${(1 - eo(t, t0, t0 + 0.5)) * 100}% 0)` }}><HeroAt o={{ wire: true }} s={1.2} x={96} y={-40} /></div><Sel x={96 + 330 * 1.2} y={-40 + 170 * 1.2} w={780 * 1.2} h={330 * 1.2} label="Wireframe · Hero" /></Canvas>,
  (t, t0) => {
    const x = lerp(-10, W + 10, eio(t, t0 + 0.05, t0 + 0.5));
    return (
      <Canvas>
        <div style={{ position: "absolute", left: x, top: 0, right: 0, bottom: 0, overflow: "hidden" }}><HeroAt o={{ wire: true }} s={1.2} x={96 - x} y={-40} /></div>
        <div style={{ position: "absolute", left: 0, top: 0, width: x, height: H, overflow: "hidden" }}><HeroAt s={1.2} x={96} y={-40} /></div>
        <div style={{ position: "absolute", left: x - 2, top: 0, width: 4, height: H, background: BLUE, boxShadow: `0 0 30px ${BLUE}` }} />
      </Canvas>
    );
  },
  // C · font
  (t, t0) => {
    const sw = t > t0 + 0.32;
    return (
      <Canvas>
        <HeroAt o={{ font: sw ? "Figtree, sans-serif" : undefined }} s={1.9} x={-500} y={-320} />
        <Sel x={-500 + 520 * 1.9} y={-320 + 165 * 1.9} w={400 * 1.9} h={190 * 1.9} label="Text · Headline" />
        <FPanel x={80} y={150} w={300} title="Font">
          {["Inter Tight", "Figtree", "Geist", "Satoshi", "General Sans"].map((f, j) => { const on = sw ? j === 1 : j === 0; return <div key={f} style={{ padding: "9px 10px", borderRadius: 8, background: on ? "#E5F4FF" : undefined, color: on ? BLUE : "#222", fontWeight: on ? 600 : 400, fontSize: 15 }}>{f}</div>; })}
        </FPanel>
        <Pointer x={kf(t, [t0, t0 + 0.3], [520, 330])} y={kf(t, [t0, t0 + 0.3], [520, 248])} size={60} />
      </Canvas>
    );
  },
  (t, t0) => <AbsoluteFill style={{ background: S.bg }}><Zoom z={lerp(1, 1.08, lin(t, t0, t0 + 0.4))}><HeroAt o={{ font: "Figtree, sans-serif" }} s={2.6} x={960 - 720 * 2.6} y={-420} /></Zoom></AbsoluteFill>,
  // D · colour
  (t, t0) => {
    const blue = t > t0 + 0.25;
    return (
      <Canvas>
        <HeroAt o={{ accent: blue ? "#2443FF" : undefined, font: "Figtree, sans-serif" }} s={2.2} x={HX} y={HY} />
        <FPanel x={1280} y={160} w={290} title="Color · Accent">
          <div style={{ display: "flex", gap: 8 }}>{["#FF5A1F", "#2443FF", "#14A34A", "#A23CFF", "#111111"].map((c, i) => <span key={c} style={{ width: 40, height: 40, borderRadius: 10, background: c, boxShadow: i === (blue ? 1 : 0) ? `0 0 0 3px #fff, 0 0 0 5px ${BLUE}` : undefined }} />)}</div>
          <Row l="Hex" v={blue ? "#2443FF" : "#FF5A1F"} on /><Row l="Used in" v="12 layers" />
        </FPanel>
        <Pointer x={kf(t, [t0, t0 + 0.22], [1700, 1370])} y={kf(t, [t0, t0 + 0.22], [600, 250])} size={60} />
      </Canvas>
    );
  },
  (t, t0) => <AbsoluteFill style={{ background: S.bg }}><Zoom z={lerp(1.1, 1.0, eo(t, t0, t0 + 0.4))} ox="38% 52%"><HeroAt o={{ accent: t > t0 + 0.15 ? undefined : "#2443FF", font: "Figtree, sans-serif" }} s={2.2} x={HX} y={HY} /></Zoom></AbsoluteFill>,
  // E · Shaders: a circle of liquid light opens from the cursor
  (t, t0) => {
    const r = eio(t, t0 + 0.05, t0 + 0.65) * 2300;
    return (
      <AbsoluteFill style={{ background: S.bg }}>
        <HeroAt o={{ font: "Figtree, sans-serif" }} />
        <div style={{ position: "absolute", inset: 0, clipPath: `circle(${r}px at 1500px 300px)` }}><HeroAt o={{ shader: t, font: "Figtree, sans-serif" }} /></div>
        <Pointer x={1500} y={300} size={64} />
      </AbsoluteFill>
    );
  },
  (t, t0) => (
    <AbsoluteFill>
      <HeroAt o={{ shader: t * 1.6, font: "Figtree, sans-serif" }} />
      <FPanel x={1340} y={150} w={300} title="Shader · Liquid" scale={1.45}>
        <div style={{ height: 90, borderRadius: 10, overflow: "hidden" }}><Shader w={268} h={90} t={t * 1.6} palette="ember" seed={2} /></div>
        <div style={{ fontSize: 12, color: "#888", marginTop: 10 }}>Speed</div><Slide v={lerp(0.3, 0.7, eio(t, t0, t0 + 0.5))} />
        <div style={{ fontSize: 12, color: "#888" }}>Distortion</div><Slide v={lerp(0.5, 0.85, eio(t, t0 + 0.1, t0 + 0.55))} />
        <div style={{ fontSize: 12, color: "#888" }}>Grain</div><Slide v={0.3} />
      </FPanel>
    </AbsoluteFill>
  ),
  // F · Appear effect
  (t, t0) => (
    <AbsoluteFill>
      <HeroAt o={{ shader: t * 1.6, font: "Figtree, sans-serif" }} k={lerp(0.25, 1, eo(t, t0 + 0.1, t0 + 0.7))} />
      <FPanel x={90} y={560} w={300} title="Effect · Appear" scale={1.45}><Row l="Type" v="Slide up" on /><Row l="Opacity" v="0 → 1" /><Row l="Duration" v="0.6s · Spring" on /><Row l="Trigger" v="On load" /></FPanel>
    </AbsoluteFill>
  ),
  (t, t0) => <AbsoluteFill><Zoom z={1.9} ox="50% 30%"><HeroAt o={{ shader: t * 1.6, font: "Figtree, sans-serif" }} k={lerp(0.3, 1, eo(t, t0, t0 + 0.45))} /></Zoom></AbsoluteFill>,
  // G · the finished hero
  (t, t0) => <AbsoluteFill><Zoom z={lerp(1.0, 1.05, lin(t, t0, t0 + 1.2))}><HeroAt o={{ shader: t * 1.6, font: "Figtree, sans-serif" }} /></Zoom></AbsoluteFill>,
  // H · features grid
  (t, t0) => (
    <Canvas>
      <div style={{ position: "absolute", left: 0, top: -280, transform: "scale(1.15)", transformOrigin: "0 0" }}><Bento k={lerp(0, 1, lin(t, t0, t0 + 0.55))} /></div>
      <Sel x={120 * 1.15} y={-280 + 330 * 1.15} w={1200 * 1.15} h={640 * 1.15} label="Grid · Features" />
    </Canvas>
  ),
  (t, t0) => (
    <Canvas>
      <Zoom z={1 + 0.04 * press(t, t0 + 0.25) * 4}><div style={{ position: "absolute", left: 0, top: -280, transform: "scale(1.15)", transformOrigin: "0 0" }}><Bento /></div></Zoom>
      <FPanel x={1430} y={130} w={260} title="Layout · Grid" scale={1.5}><Row l="Columns" v={t > t0 + 0.25 ? "3" : "2"} on /><Row l="Rows" v="Auto" /><Row l="Gap" v="20" /></FPanel>
    </Canvas>
  ),
  (t, t0) => (
    <Canvas>
      <div style={{ position: "absolute", left: -700, top: -1100, transform: `scale(${2.2 - 0.12 * eio(t, t0, t0 + 0.5)})`, transformOrigin: "0 0" }}><Bento /></div>
      <FPanel x={1250} y={620} w={300} title="Gap" scale={1.6}><Slide v={lerp(0.35, 0.62, eio(t, t0, t0 + 0.5))} /><Row l="Value" v={String(Math.round(lerp(20, 28, eio(t, t0, t0 + 0.5))))} on /></FPanel>
      <Pointer x={1250 + 16 * 1.6 + lerp(0.35, 0.62, eio(t, t0, t0 + 0.5)) * 268 * 1.6 - 10} y={620 + 60 * 1.6} size={64} />
    </Canvas>
  ),
  // variants
  (t, t0) => {
    const h = eo(t, t0 + 0.3, t0 + 0.6);
    return (
      <Canvas>
        <div style={{ position: "absolute", left: 160, top: 120, fontFamily: UI, fontSize: 20, color: "#7B39FF", fontWeight: 600 }}>◇ Feature Card · Variants</div>
        <div style={{ position: "absolute", left: 140, top: 160, width: 1640, height: 760, border: "2px dashed #A27BFF", borderRadius: 20 }} />
        {[0, 1].map((i) => {
          const k = i ? h : 0;
          return (
            <div key={i} style={{ position: "absolute", left: 230 + i * 780, top: 260, opacity: i ? clamp(eo(t, t0, t0 + 0.25) * 2) : 1 }}>
              <div style={{ fontFamily: UI, fontSize: 18, color: "#7B39FF", marginBottom: 12 }}>{i ? "Hover" : "Default"}</div>
              <div style={{ width: 680, height: 420, borderRadius: 26, background: "#fff", border: "1px solid #E8E8EC", boxShadow: `0 ${40 * k}px ${80 * k}px rgba(255,90,31,${0.25 * k})`, transform: `translateY(${-10 * k}px)`, position: "relative", overflow: "hidden" }}>
                <div style={{ position: "absolute", left: 40, top: 40, right: 40, display: "flex", gap: 8, alignItems: "flex-end", height: 180 }}>{[40, 70, 100, 85, 30, 55, 95, 60, 25, 75].map((v, j) => <div key={j} style={{ flex: 1, height: `${v * (i ? lerp(0.6, 1, k) : 0.6)}%`, borderRadius: 7, background: i && (j === 2 || j === 6) ? S.accent : i ? "#FFC7AE" : "#E9E9E6" }} />)}</div>
                <div style={{ position: "absolute", left: 40, bottom: 40, fontFamily: T, fontSize: 34, fontWeight: 500, color: S.ink }}>Focus, defended</div>
              </div>
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 880, top: 400, padding: "6px 12px", borderRadius: 8, background: "#7B39FF", color: "#fff", fontFamily: UI, fontSize: 15, fontWeight: 600, opacity: eo(t, t0 + 0.2, t0 + 0.4) }}>While hovering · Spring</div>
      </Canvas>
    );
  },
  // hover in preview
  (t, t0) => {
    const [x, y] = path(t, [[t0, 1500, 950], [t0 + 0.35, 1120, 560]]);
    return <AbsoluteFill style={{ background: S.bg, alignItems: "center", justifyContent: "center" }}><RingCard t={t} t0={t0} /><Pointer x={x} y={y} size={72} hand /></AbsoluteFill>;
  },
  // I · integrations
  (t, t0) => <AbsoluteFill style={{ background: "#141416" }}><div style={{ position: "absolute", left: 0, top: -40, transform: `scale(${W / SW})`, transformOrigin: "0 0" }}><Hub k={lerp(0.1, 0.55, lin(t, t0, t0 + 0.8))} /></div></AbsoluteFill>,
  (t, t0) => (
    <AbsoluteFill style={{ background: "#141416", alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 60 }}>
      {["Gmail", "Slack", "Zoom", "Notion", "Linear", "Figma"].map((n, i) => { const k = ease.outBack(clamp((t - t0 - i * 0.07) / 0.25)); return <div key={n} style={{ width: 200, height: 200, borderRadius: 48, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${k}) translateY(${(1 - k) * 60}px)`, opacity: clamp(k * 2), boxShadow: "0 30px 60px rgba(0,0,0,0.5)" }}><AppLogo name={n} size={110} /></div>; })}
    </AbsoluteFill>
  ),
  (t, t0) => (
    <AbsoluteFill style={{ background: "#141416" }}>
      <div style={{ position: "absolute", left: -560, top: -560, transform: "scale(2.1)", transformOrigin: "0 0" }}><Hub k={lerp(0.55, 1, eio(t, t0, t0 + 0.9))} /></div>
      <FPanel x={90} y={620} w={290} title="Effect · Scroll" scale={1.45}><Row l="Draw" v={`0% → ${Math.round(100 * eio(t, t0, t0 + 0.9))}%`} on /><Row l="Start" v="Section enters" /><Row l="End" v="Section center" /></FPanel>
    </AbsoluteFill>
  ),
  (t, t0) => <AbsoluteFill style={{ background: "#141416" }}><Zoom z={lerp(1.08, 1, eo(t, t0, t0 + 0.8))}><div style={{ position: "absolute", left: 0, top: -40, transform: `scale(${W / SW})`, transformOrigin: "0 0" }}><Hub /></div></Zoom></AbsoluteFill>,
  // J · localization
  (t, t0) => <Lang l="en" t={t} t0={t0} />,
  (t, t0) => <Lang l="es" t={t} t0={t0} />,
  (t, t0) => <Lang l="ja" t={t} t0={t0} />,
  (t, t0) => (
    <AbsoluteFill style={{ background: S.bg }}>
      {(["en", "es", "ja"] as const).map((l, i) => {
        const k = eo(t, t0 + i * 0.08, t0 + 0.35 + i * 0.08);
        return (
          <div key={l} style={{ position: "absolute", left: 40 + i * 627, top: 160, width: 600, height: 700, overflow: "hidden", borderRadius: 14, boxShadow: "0 20px 50px rgba(0,0,0,0.1)", background: S.bg, opacity: k, transform: `translateY(${(1 - k) * 60}px)` }}>
            <div style={{ position: "absolute", left: -362, top: -60, transform: "scale(0.92)", transformOrigin: "0 0" }}><Hero o={{ lang: l, font: "Figtree, sans-serif" }} /></div>
            <div style={{ position: "absolute", left: 16, top: 14, padding: "6px 12px", borderRadius: 8, background: "#fff", color: "#222", fontFamily: UI, fontSize: 16, fontWeight: 600, boxShadow: "0 2px 6px rgba(0,0,0,0.1)" }}>{["English", "Español", "日本語"][i]}</div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 40, top: 900, fontFamily: MONO, fontSize: 24, color: S.sub }}>Localization · 3 locales · auto-translated</div>
    </AbsoluteFill>
  ),
  // K · breakpoints, arriving one by one
  (t, t0) => {
    const a = eo(t, t0, t0 + 0.3), b = eo(t, t0 + 0.3, t0 + 0.6), c = eo(t, t0 + 0.55, t0 + 0.85);
    return (
      <Canvas>
        <div style={{ position: "absolute", left: 80, top: 120, opacity: a, transform: `translateX(${(1 - a) * -60}px)` }}><div style={{ fontFamily: MONO, fontSize: 18, color: "#888", marginBottom: 12 }}>Desktop · 1440</div><div style={{ width: 1000, height: 736, overflow: "hidden", borderRadius: 8, boxShadow: "0 20px 50px rgba(0,0,0,0.12)" }}><div style={{ transform: `scale(${1000 / SW})`, transformOrigin: "0 0" }}><Hero o={{ font: "Figtree, sans-serif" }} /></div></div></div>
        <div style={{ position: "absolute", left: 1140, top: 120, opacity: b, transform: `translateY(${(1 - b) * 60}px)` }}><div style={{ fontFamily: MONO, fontSize: 18, color: "#888", marginBottom: 12 }}>Tablet · 810</div><div style={{ width: 400, height: 736, overflow: "hidden", borderRadius: 8, boxShadow: "0 20px 50px rgba(0,0,0,0.12)", background: S.bg }}><HeroMobile w={400} /></div></div>
        <div style={{ position: "absolute", left: 1600, top: 160, opacity: c, transform: `translateY(${(1 - c) * 60}px)` }}><div style={{ fontFamily: MONO, fontSize: 18, color: "#888", marginBottom: 12 }}>Phone · 390</div><div style={{ width: 250, borderRadius: 30, overflow: "hidden", border: "7px solid #111", boxShadow: "0 20px 50px rgba(0,0,0,0.2)" }}><HeroMobile w={250} /></div></div>
      </Canvas>
    );
  },
  (t, t0) => (
    <AbsoluteFill style={{ background: "#EDEDEA", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 420, borderRadius: 52, overflow: "hidden", border: "12px solid #111", boxShadow: "0 50px 100px rgba(0,0,0,0.25)", transform: `rotate(${lerp(-4, 0, eo(t, t0, t0 + 0.5))}deg) scale(${lerp(0.94, 1, eo(t, t0, t0 + 0.5))})` }}><HeroMobile w={420} /></div>
    </AbsoluteFill>
  ),
  // L · publish
  (t, t0) => {
    const at = t0 + 0.4, [x, y] = path(t, [[t0, 1500, 900], [at - 0.05, 1180, 470]]);
    return (
      <AbsoluteFill style={{ background: "#fff" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 380, display: "flex", justifyContent: "center", gap: 24, fontFamily: UI }}>
          <span style={{ padding: "26px 44px", borderRadius: 22, background: "#F0F0F0", fontSize: 54, color: "#222" }}>Preview</span>
          <span style={{ padding: "26px 60px", borderRadius: 22, background: BLUE, fontSize: 54, color: "#fff", fontWeight: 600, boxShadow: `0 0 ${20 + 80 * clamp((t - at) * 3)}px ${BLUE}88`, transform: `scale(${1 - 0.06 * press(t, at)})` }}>Publish</span>
        </div>
        <Pointer x={x} y={y} size={110} />
        <AbsoluteFill style={{ background: "#fff", opacity: clamp((t - at - 0.15) * 5) }} />
      </AbsoluteFill>
    );
  },
  (t, t0) => {
    const url = "tempo.app", n = Math.floor(ramp(t, [t0 + 0.05, t0 + 0.35], [0, url.length], ease.linear));
    return (
      <AbsoluteFill style={{ background: "#fff", alignItems: "center", justifyContent: "center" }}>
        <div style={{ padding: "26px 40px", borderRadius: 24, background: "#F2F2F0", fontFamily: UI, fontSize: 64, color: "#111", display: "flex", alignItems: "center", gap: 22, transform: `scale(${lerp(1.15, 1, eo(t, t0, t0 + 0.4))})` }}>
          <span style={{ width: 22, height: 22, borderRadius: 11, background: "#28C840", boxShadow: `0 0 ${20 * clamp((t - t0 - 0.35) * 4)}px #28C840` }} />{url.slice(0, n)}
        </div>
      </AbsoluteFill>
    );
  },
  (t, t0) => {
    const k = eio(t, t0, t0 + 1.1);
    return (
      <AbsoluteFill style={{ background: "#F1F1EF" }}>
        <div style={{ position: "absolute", left: 80, top: 100, width: 1100, borderRadius: 16, overflow: "hidden", boxShadow: "0 40px 90px rgba(0,0,0,0.18)" }}>
          <div style={{ height: 52, background: "#E9E9E7", display: "flex", alignItems: "center", gap: 9, padding: "0 16px" }}>{["#FF5F57", "#FEBC2E", "#28C840"].map((c) => <span key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c }} />)}<span style={{ marginLeft: 220, padding: "7px 16px", borderRadius: 9, background: "#fff", fontFamily: UI, fontSize: 16, display: "flex", alignItems: "center", gap: 8 }}><span style={{ width: 8, height: 8, borderRadius: 4, background: "#28C840" }} />tempo.app</span></div>
          <div style={{ height: 700, overflow: "hidden" }}><div style={{ transform: `scale(${1100 / SW}) translateY(${-200 * k}px)`, transformOrigin: "0 0" }}><Hero o={{ shader: t * 1.6, font: "Figtree, sans-serif" }} /></div></div>
        </div>
        <div style={{ position: "absolute", left: 1240, top: 180, width: 600, height: 560, borderRadius: 20, background: "#fff", boxShadow: "0 30px 70px rgba(0,0,0,0.12)", padding: 30, boxSizing: "border-box", fontFamily: UI, transform: `translateY(${(1 - eo(t, t0, t0 + 0.4)) * 40}px)` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 600, fontSize: 20 }}><FramerMark size={16} color="#111" />Analytics</div>
          <div style={{ fontFamily: T, fontSize: 72, fontWeight: 500, letterSpacing: "-0.04em", marginTop: 20, fontVariantNumeric: "tabular-nums" }}>{Math.round(12480 * k).toLocaleString("en-US")}</div>
          <div style={{ color: "#14A34A", fontSize: 18, fontWeight: 600 }}>▲ {Math.round(312 * k)}% visitors today</div>
          <svg width={540} height={220} style={{ marginTop: 24 }}><path d="M0 210 C80 205 120 200 170 180 S260 150 300 120 S400 60 540 18" pathLength={1} strokeDasharray={`${k} 1`} fill="none" stroke={BLUE} strokeWidth={5} /></svg>
        </div>
        <div style={{ position: "absolute", left: 1240, top: 110, padding: "10px 20px", borderRadius: 999, background: "#28C840", color: "#003B10", fontFamily: UI, fontWeight: 700, fontSize: 22, transform: `scale(${ease.outBack(eo(t, t0 + 0.1, t0 + 0.4))})` }}>● Live</div>
      </AbsoluteFill>
    );
  },
  // M · the whole site in columns
  (t, t0) => (
    <AbsoluteFill style={{ background: "#EFEFEC", overflow: "hidden" }}>
      {[0, 1, 2, 3].map((c) => (
        <div key={c} style={{ position: "absolute", left: 60 + c * 460, top: [-900, -2400, -400, -3300][c] + (c % 2 ? 1 : -1) * 420 * (t - t0) }}>
          <div style={{ width: SW, transform: `scale(${420 / SW})`, transformOrigin: "0 0", boxShadow: "0 20px 50px rgba(0,0,0,0.12)" }}><FullPage /><FullPage /></div>
        </div>
      ))}
    </AbsoluteFill>
  ),
  // N · end
  (t, t0) => {
    const a = eo(t, t0, t0 + 0.4), b = eo(t, t0 + 0.35, t0 + 0.8);
    return (
      <AbsoluteFill style={{ background: S.bg, alignItems: "center", justifyContent: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: T, fontWeight: 600, fontSize: 64, letterSpacing: "-0.03em", color: S.ink, opacity: a, transform: `translateY(${(1 - a) * 20}px)` }}><TempoMark size={64} />Tempo</div>
        <div style={{ fontFamily: T, fontWeight: 500, fontSize: 120, letterSpacing: "-0.05em", color: S.ink, marginTop: 40, display: "flex", alignItems: "center", gap: 30, opacity: b, transform: `translateY(${(1 - b) * 30}px)`, filter: b < 0.98 ? `blur(${(1 - b) * 10}px)` : undefined }}>Built in <FramerMark size={110} color="#111" /> Framer.</div>
      </AbsoluteFill>
    );
  },
  (t, t0) => {
    const out = ramp(t, [BODY - 0.35, BODY], [0, 1], ease.in);
    return (
      <AbsoluteFill style={{ background: "#000", alignItems: "center", justifyContent: "center", opacity: 1 - out }}>
        <div style={{ position: "absolute", left: 560, top: 140, width: 800, height: 800, borderRadius: 400, overflow: "hidden", filter: "blur(50px)", opacity: 0.55 }}><Shader w={800} h={800} t={t} palette="ember" seed={9} res={0.25} /></div>
        <div style={{ display: "flex", alignItems: "center", gap: 36, fontFamily: T, fontWeight: 500, fontSize: 180, letterSpacing: "-0.05em", color: "#fff", transform: `scale(${lerp(0.96, 1.02, lin(t, t0, BODY))})` }}><FramerMark size={160} />Framer</div>
        <div style={{ position: "absolute", bottom: 90, fontFamily: UI, fontSize: 17, color: "rgba(255,255,255,0.45)" }}>Concept by Breeders · not affiliated with Framer</div>
      </AbsoluteFill>
    );
  },
];

export const FramerFilm: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t >= BODY) return <AbsoluteFill>{HAS_MIX ? <Audio src={staticFile("framer/mix.wav")} /> : null}<BreedersOutro t={t - BODY} /></AbsoluteFill>;
  let n = CUTS.length - 1;
  while (n > 0 && t < CUTS[n]) n--;
  const t0 = CUTS[n];
  const settle = n === 0 ? 1 : 1 + 0.035 * (1 - ease.out(ramp(t - t0, [0, 0.25])));
  const blur = n === 0 ? 0 : (1 - ease.out(ramp(t - t0, [0, 0.12]))) * 8;
  const dark = [0, 1, 18, 19, 20, 21, 33].includes(n);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {HAS_MIX ? <Audio src={staticFile("framer/mix.wav")} /> : null}
      <AbsoluteFill style={{ transform: `scale(${settle})`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>{shots[n](t, t0)}</AbsoluteFill>
      <Watermark opacity={0.7 * (1 - ramp(t, [BODY - 0.35, BODY]))} dark={dark ? 1 : 0} />
    </AbsoluteFill>
  );
};
