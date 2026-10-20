// SfxReel: a "comment SOUND to get the pack" reel, 9:16, a 15 s loop — our take on the SFX-pack reels in
// new references/videos/igexport-*.mp4. Breeders-blue glass pills carry each sound's real waveform (waves.ts) in two
// depth rows past a glowing playhead; the moment a pill meets the playhead its sound plays, the waveform lights up as
// it is read, a ripple and a burst of pixel dust leave the hit, and the counter ticks. Call to action in the approved
// format (Figtree, two equal lines, keyword bold in quotes, Breeders blue).
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Emblem, Wordmark } from "../brand/Breeders";
import { ease, ramp } from "../utils";
import { WAVES } from "./waves";

export const SFX_REEL = { fps: 30, width: 1080, height: 1920, seconds: 15 };
const W = 1080, H = 1920;
const BLUE = "#0067FC", BLUE_L = "#5AA2FF", INK = "#0E1726";
const FIG = "Figtree, Inter, sans-serif", MONO = "'Geist Mono', monospace";
const PX = 540; // the playhead
const SPEED = 470; // px per second
const GAP = 0.58; // seconds between hits
const T0 = 0.5; // first hit
export const HITS = WAVES.map((w, i) => ({ ...w, at: T0 + i * GAP, row: i % 2 }));
const pillW = (dur: number) => Math.round(250 + 190 * Math.min(1, Math.log10(1 + dur * 3) / Math.log10(22)));
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const Bg: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "#EEF1F6", overflow: "hidden" }}>
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 90% 55% at 50% 48%, #FFFFFF 0%, #E9EDF4 60%, #DCE2EC 100%)" }} />
    <div style={{ position: "absolute", left: -200, top: 780 + Math.sin(t) * 20, width: 1480, height: 360, borderRadius: "50%", background: "rgba(0,103,252,0.10)", filter: "blur(90px)" }} />
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.06, mixBlendMode: "multiply" }}>
      <filter id="sg"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter>
      <rect width="100%" height="100%" filter="url(#sg)" />
    </svg>
  </AbsoluteFill>
);

// one glass pill with its waveform; `read` is how much has passed the playhead (0..1), `glow` the hit flash
const Pill: React.FC<{ x: number; y: number; w: number; h: number; name: string; peaks: number[]; read: number; glow: number; depth: number }> = ({ x, y, w, h, name, peaks, read, glow, depth }) => {
  const bars = 40;
  return (
    <div style={{ position: "absolute", left: x, top: y - h / 2, width: w, height: h, borderRadius: h * 0.28, transform: `scale(${1 + 0.06 * glow})`, transformOrigin: "0% 50%", filter: depth ? `blur(${depth * 2.2}px)` : undefined, opacity: 1 - depth * 0.25 }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: "inherit", background: `linear-gradient(180deg, ${BLUE_L} 0%, ${BLUE} 48%, #0047C2 100%)`, boxShadow: `0 ${18 - depth * 8}px ${40 - depth * 10}px rgba(0,60,170,${0.32 - depth * 0.1}), 0 0 ${70 * glow}px rgba(90,162,255,${0.9 * glow}), inset 0 2px 0 rgba(255,255,255,0.55), inset 0 -6px 14px rgba(0,20,90,0.35)` }} />
      <div style={{ position: "absolute", left: "4%", right: "4%", top: 5, height: h * 0.36, borderRadius: h * 0.2, background: "linear-gradient(180deg, rgba(255,255,255,0.45), rgba(255,255,255,0))" }} />
      <div style={{ position: "absolute", left: 22, top: 16, fontFamily: FIG, fontWeight: 600, fontSize: 28, color: "#fff", letterSpacing: "-0.01em", whiteSpace: "nowrap" }}>{name}</div>
      <div style={{ position: "absolute", left: 22, right: 22, bottom: 16, height: h * 0.42, display: "flex", alignItems: "center", gap: 3 }}>
        {Array.from({ length: bars }, (_, i) => {
          const v = peaks[Math.floor((i / bars) * peaks.length)];
          const on = i / bars < read;
          return <div key={i} style={{ flex: 1, height: `${12 + 88 * v}%`, borderRadius: 2, background: on ? "#FFFFFF" : "rgba(255,255,255,0.38)", boxShadow: on && glow > 0.2 ? "0 0 8px rgba(255,255,255,0.9)" : undefined }} />;
        })}
      </div>
    </div>
  );
};

export const SfxReel: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const ROWS = [{ y: 960, h: 150, depth: 0 }, { y: 770, h: 120, depth: 1 }];
  const played = HITS.filter((h) => t >= h.at).length;
  const last = [...HITS].reverse().find((h) => t >= h.at);
  const since = last ? t - last.at : 9;
  const pulse = Math.exp(-since * 7);
  return (
    <AbsoluteFill>
      <Audio src={staticFile("sfxreel/mix.wav")} />
      <Bg t={t} />
      {/* call to action */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", fontFamily: FIG, fontWeight: 500, fontSize: 72, lineHeight: 1.12, letterSpacing: "-0.015em", color: "#1C2B33" }}>
        Comment <span style={{ fontWeight: 800, color: BLUE }}>"SOUND"</span> to get
        <br />
        50 viral sound effects
      </div>
      {/* the back row first (behind), then the playhead glow, then the front row */}
      {[1, 0].map((r) => (
        <React.Fragment key={r}>
          {HITS.filter((h) => h.row === r).map((h) => {
            const w = pillW(h.dur) * (r ? 0.86 : 1);
            const x = PX + (h.at - t) * SPEED;
            if (x > W + 40 || x + w < -40) return null;
            const read = clamp((PX - x) / w);
            const glow = t >= h.at ? Math.exp(-(t - h.at) * 4) : 0;
            return <Pill key={h.name} x={x} y={ROWS[r].y} w={w} h={ROWS[r].h} name={h.name} peaks={h.peaks} read={read} glow={glow} depth={ROWS[r].depth} />;
          })}
          {r === 1 ? (
            <>
              <div style={{ position: "absolute", left: PX - 70, top: 640, width: 140, height: 480, background: `radial-gradient(ellipse 50% 50% at 50% 50%, rgba(90,162,255,${0.25 + 0.5 * pulse}), transparent 70%)`, filter: "blur(10px)" }} />
              {/* ripple */}
              {last && since < 0.7 ? <div style={{ position: "absolute", left: PX - 40 - since * 260, top: ROWS[last.row].y - 40 - since * 260, width: 80 + since * 520, height: 80 + since * 520, borderRadius: "50%", border: `3px solid rgba(0,103,252,${0.5 * (1 - since / 0.7)})` }} /> : null}
            </>
          ) : null}
        </React.Fragment>
      ))}
      {/* the playhead */}
      <div style={{ position: "absolute", left: PX - 2, top: 660, width: 4, height: 420, borderRadius: 2, background: `linear-gradient(180deg, transparent, ${BLUE} 12%, ${BLUE} 88%, transparent)`, boxShadow: `0 0 ${16 + 30 * pulse}px rgba(0,103,252,0.8)` }} />
      <div style={{ position: "absolute", left: PX - 32, top: 626, width: 64, height: 64, borderRadius: 18, background: "#fff", boxShadow: "0 10px 24px rgba(0,40,120,0.18)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 + 0.12 * pulse})` }}>
        <Emblem height={34} />
      </div>
      {/* pixel dust from the hit */}
      {last && since < 0.9
        ? Array.from({ length: 26 }, (_, i) => {
            const id = HITS.indexOf(last) * 100 + i;
            const a = hash(id) * Math.PI * 2, sp = 140 + hash(id + 1) * 320, s = 6 + hash(id + 2) * 10;
            const k = ease.out(clamp(since / 0.9));
            return <div key={i} style={{ position: "absolute", left: PX + Math.cos(a) * sp * k, top: ROWS[last.row].y + Math.sin(a) * sp * k * 0.7, width: s, height: s, background: i % 3 ? BLUE : BLUE_L, opacity: 1 - k, borderRadius: 2 }} />;
          })
        : null}
      {/* now playing: the sound's name and a live waveform */}
      <div style={{ position: "absolute", left: 110, top: 1200, width: 860, height: 330, borderRadius: 40, background: "rgba(255,255,255,0.72)", backdropFilter: "blur(20px)", border: "1px solid rgba(255,255,255,0.95)", boxShadow: "inset 0 1px 0 #fff, 0 30px 70px rgba(20,40,90,0.14)", padding: "36px 44px", boxSizing: "border-box" }}>
        <div style={{ display: "flex", alignItems: "center", fontFamily: MONO, fontSize: 26, color: "rgba(14,23,38,0.55)" }}>
          <span style={{ width: 14, height: 14, borderRadius: 7, background: BLUE, marginRight: 12, opacity: 0.4 + 0.6 * pulse, boxShadow: `0 0 ${12 * pulse}px ${BLUE}` }} />
          now playing
          <span style={{ marginLeft: "auto" }}><span style={{ color: INK, fontWeight: 500 }}>{String(Math.max(1, played)).padStart(2, "0")}</span> / 50</span>
        </div>
        <div style={{ fontFamily: FIG, fontWeight: 600, fontSize: 66, letterSpacing: "-0.03em", color: INK, marginTop: 14 }}>{last ? last.name : "Ready"}</div>
        <div style={{ position: "absolute", left: 44, right: 44, bottom: 40, height: 90, display: "flex", alignItems: "center", gap: 5 }}>
          {Array.from({ length: 56 }, (_, i) => {
            const v = last ? last.peaks[Math.floor((i / 56) * last.peaks.length)] : 0;
            const live = last ? Math.max(0.06, v * Math.exp(-since * 1.6) * (0.75 + 0.25 * Math.sin(i * 1.7 + t * 18))) : 0.06;
            const head = last ? clamp(since / Math.max(0.25, Math.min(1.2, last.dur))) : 0;
            return <div key={i} style={{ flex: 1, height: `${10 + 90 * live}%`, borderRadius: 3, background: i / 56 < head ? BLUE : "rgba(0,103,252,0.22)" }} />;
          })}
        </div>
      </div>
      {/* brand */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1720, display: "flex", justifyContent: "center", alignItems: "center", gap: 12, opacity: ramp(t, [0, 0.4]) }}>
        <Emblem height={40} />
        <Wordmark height={18} color={INK} />
      </div>
    </AbsoluteFill>
  );
};
