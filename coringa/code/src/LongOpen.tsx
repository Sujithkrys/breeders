// Coringa LONG video - opening test (16:9). Each shot renders on its own (input prop `shot`), ffmpeg dissolves them.
// Big English place title for ~1 s, then it shrinks into the top-left corner as the normal small red label (user, 2026-11-25).
import React from "react";
import { AbsoluteFill, getInputProps, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { DowScene, LOOKS } from "../../dowleswaram/src/Look";
import { LSub, RED } from "./LongCap";
import { wideCam } from "./Real";

const ss = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
type Shot = { id: string; dur: number; title?: [string, string]; label: string; sub: string; push: number; lift: number; side: number; t0?: number; fovK?: number };
export const LONG_OPEN: Shot[] = [
  { id: "lv-port", dur: 4.8, title: ["CORINGA", "1787"], label: "CORINGA · 1787", sub: "కోరంగి… ఒకప్పుడు తూర్పు తీరంలోనే పెద్ద ఓడరేవు.", push: 0.22, lift: -6, side: 10 },
  { id: "lv-today", dur: 3.6, title: ["CORINGA", "TODAY"], label: "CORINGA · TODAY", sub: "ఇప్పుడు? కోరంగి ఒక చిన్న పల్లెటూరు… పక్కనే దట్టమైన మడ అడవి.", push: 0.16, lift: -4, side: -8 },
  { id: "lv-surge", dur: 2.8, label: "20 MAY 1787", sub: "అసలు ఇంత పెద్ద రేవు… *ఎలా మాయమైంది?*", push: 0, lift: 0, side: 0, t0: 1.0, fovK: 0.62 },
];
export const LONG_OPEN_MAX = Math.round(Math.max(...LONG_OPEN.map((s) => s.dur)) * 30);

const EN = "'Inter Tight', Inter, sans-serif", SH = "0 6px 40px rgba(0,0,0,0.55), 0 2px 6px rgba(0,0,0,0.5)";
// the title block: in at 0.15-0.45 s, held, then 1.35-1.85 s it flies + shrinks into the corner and hands over to the label
const Title: React.FC<{ big: string; small: string; label: string; s: number }> = ({ big, small, label, s }) => {
  const inn = ss(0.1, 0.45, s), fly = ss(1.35, 1.85, s), out = 1 - ss(1.7, 1.9, s);
  const cx = 960, cy = 465, tx = 285, ty = 96, sc = 1 - 0.8 * fly;
  return <>
    {out > 0 ? <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", fontFamily: EN, lineHeight: 1, opacity: inn * out,
      transformOrigin: `${cx}px ${cy - 300}px`, transform: `translate(${(tx - cx) * fly}px, ${(ty - cy) * fly}px) scale(${sc * (0.94 + 0.06 * inn)})` }}>
      <div style={{ fontWeight: 800, fontSize: 210, color: RED, letterSpacing: 18, paddingLeft: 18, textShadow: SH }}>{big}</div>
      <div style={{ fontWeight: 700, fontSize: 92, color: "#fff", letterSpacing: 30, paddingLeft: 30, marginTop: 18, textShadow: SH }}>{small}</div>
    </div> : null}
    <Label text={label} o={ss(1.7, 1.95, s)} />
  </>;
};
const Label: React.FC<{ text: string; o: number }> = ({ text, o }) =>
  <div style={{ position: "absolute", left: 90, top: 72, opacity: o, fontFamily: EN, fontWeight: 800, fontSize: 40, letterSpacing: 4, color: RED, textShadow: "0 2px 12px rgba(0,0,0,0.6)" }}>{text}</div>;

export const LongOpen: React.FC = () => {
  const s = useCurrentFrame() / useVideoConfig().fps;
  const S = LONG_OPEN[(getInputProps() as { shot?: number }).shot ?? 0], L = LOOKS.find((l) => l.id === S.id)!;
  const t = (S.t0 ?? L.t ?? 2) + s, k = ss(0, 1, s / S.dur);
  let cam = S.id === "lv-surge" ? wideCam(t) : L.camFn ? L.camFn(t) : L.cam;
  if (S.id !== "lv-surge" && !L.camFn) {   // slow drone glide: push toward the target, drift sideways, settle a little lower
    const c = cam, e = 0.25 * (s / S.dur) + 0.75 * k;
    cam = [c[0] + (c[3] - c[0]) * S.push * e + S.side * e, c[1] + (c[4] - c[1]) * S.push * e + S.lift * e, c[2] + (c[5] - c[2]) * S.push * e, c[3] + S.side * e, c[4], c[5], c[6], c[7] ?? 0];
  }
  if (S.fovK) cam = cam.map((v, i) => (i === 6 ? v * S.fovK! : v));
  return (
    <AbsoluteFill style={{ background: "#9AA0A4" }}>
      <DowScene L={L} cam={cam} t={t} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 58%, rgba(8,10,14,0.3) 100%)" }} />
      {S.title ? <Title big={S.title[0]} small={S.title[1]} label={S.label} s={s} /> : <Label text={S.label} o={ss(0.1, 0.4, s)} />}
      <div style={{ opacity: ss(0.25, 0.55, s) }}><LSub text={S.sub} /></div>
      <div style={{ position: "absolute", right: 90, top: 78, fontFamily: "Inter, sans-serif", fontWeight: 600, fontSize: 24, color: "rgba(255,255,255,0.7)", textShadow: "0 1px 6px rgba(0,0,0,0.6)" }}>kathavitu</div>
    </AbsoluteFill>
  );
};

// ---------- LONG VIDEO · BATCH 1 film: shots timed to the voice (input prop `sched`: [id, start, dur][]) ----------
// opening 3 shots behave like the opening test; map shots are stills with a slow push; every other shot pushes in gently
// (capped like the short: at most ~4 m forward and ~1.5 m sideways, so a long shot never swings into a wall).
export const LongB1: React.FC = () => {
  const { fps } = useVideoConfig(), s = useCurrentFrame() / fps + ((getInputProps() as { half?: number }).half ? 1 / 30 : 0);   // half: the odd 30-fps frames of a 15-fps pass
  const sched = (getInputProps() as { sched?: [string, number, number][] }).sched ?? [["lv-port", 0, 5]];
  let i = 0; while (i < sched.length - 1 && s >= sched[i + 1][1]) i++;
  const [id, a, d] = sched[i], ls = s - a, k = ss(0, 1, ls / d);
  const wm = <div style={{ position: "absolute", right: 90, top: 78, fontFamily: "Inter, sans-serif", fontWeight: 600, fontSize: 24, color: "rgba(255,255,255,0.7)", textShadow: "0 1px 6px rgba(0,0,0,0.6)" }}>kathavitu</div>;
  if (id.startsWith("map-")) return <AbsoluteFill style={{ background: "#0A1220", overflow: "hidden" }}>
    <Img src={staticFile(`long/${id}.jpg`)} style={{ width: "100%", height: "100%", transform: `scale(${1 + 0.04 * k})`, transformOrigin: "50% 50%" }} />
  </AbsoluteFill>;
  const open = LONG_OPEN.find((o) => o.id === id);
  if (open) {
    const L = LOOKS.find((l) => l.id === id)!, t = (open.t0 ?? L.t ?? 2) + ls, kk = ss(0, 1, ls / d);
    let cam = id === "lv-surge" ? wideCam(t) : L.cam;
    if (id !== "lv-surge") { const c = cam, e = 0.25 * (ls / d) + 0.75 * kk;
      cam = [c[0] + (c[3] - c[0]) * open.push * e + open.side * e, c[1] + (c[4] - c[1]) * open.push * e + open.lift * e, c[2] + (c[5] - c[2]) * open.push * e, c[3] + open.side * e, c[4], c[5], c[6], c[7] ?? 0]; }
    if (open.fovK) cam = cam.map((v, j) => (j === 6 ? v * open.fovK! : v));
    return <AbsoluteFill style={{ background: "#9AA0A4" }}>
      <DowScene L={L} cam={cam} t={t} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 58%, rgba(8,10,14,0.3) 100%)" }} />
      {open.title ? <Title big={open.title[0]} small={open.title[1]} label={open.label} s={ls} /> : <Label text={open.label} o={ss(0.1, 0.4, ls)} />}
      <div style={{ opacity: ss(0.25, 0.55, ls) }}><LSub text={open.sub} /></div>{wm}
    </AbsoluteFill>;
  }
  const L = LOOKS.find((l) => l.id === id)!, t = (L.t ?? 2) + ls;
  let cam = L.camFn ? L.camFn(t) : L.cam;
  if (!L.camFn) {
    const e = k, D = Math.hypot(cam[0] - cam[3], cam[1] - cam[4], cam[2] - cam[5]);
    const push = Math.min(0.14, 3 / D) * e, ang = (i % 2 ? 1 : -1) * Math.min(0.1, 1.2 / D) * (e - 0.5) * 2;
    const dx = cam[0] - cam[3], dz = cam[2] - cam[5], ca = Math.cos(ang), sa = Math.sin(ang);
    cam = [cam[3] + (dx * ca - dz * sa) * (1 - push), cam[4] + (cam[1] - cam[4]) * (1 - push), cam[5] + (dx * sa + dz * ca) * (1 - push), cam[3], cam[4], cam[5], cam[6], cam[7] ?? 0];
  }
  return <AbsoluteFill style={{ background: "#9AA0A4" }}>
    <DowScene L={L} cam={cam} t={t} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 58%, rgba(8,10,14,0.3) 100%)" }} />
    <div style={{ position: "absolute", inset: 0 }}>{L.overlay ?? null}</div>
  </AbsoluteFill>;
};
