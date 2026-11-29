// Q.200 (Telangana SI Prelims 2026): "The Gentlemen's Agreement was signed on February 20, 1956 ... In which city?"
// 10 shots, one per script line (films/gentlemen-q200/script-v1-tenglish.txt). Silent until the voice-over exists:
// retime by editing `t` (seconds) once it is recorded. No burned-in captions.
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { DocShot, DocSpec } from "../kit/DocShot";
import { MapShot, MapShotSpec } from "../kit/MapShot";
import { camAt, clamp01, drop, easeIn, easeOut, lerp, lerp3, move, sm } from "../kit/motion";
import { Block } from "../kit/props";
import { Grain, Label, PageMark, SANS, Scrim, Tag } from "../kit/ui";

export const FPS = 30;
const HI = "#5CC8FF";
const AP = "Andhra Pradesh", TS = "Telangana", DL = "Delhi";
const BORDERS = { color: "#FFFFFF", width: 1.1, opacity: 0.35 };
const INDIA = camAt(80, 22, [0, 54, 22], 30);
const TELUGU = camAt(80.2, 16.6, [4, 15, 14], 32);
const TS_CAM = camAt(79.0, 17.9, [4, 11, 10], 32);
const DELHI = camAt(77.2, 28.4, [3, 12, 11], 32);
const smooth = (k: number) => k * k * (3 - 2 * k);

const telugu = (p: number, o: Partial<MapShotSpec> = {}): MapShotSpec => ({
  cam: move(TELUGU, p, { orbit: 0.3, push: 0.15 }), look: { dimOthers: 0.85, tint: { [AP]: HI, [TS]: HI }, tintAmount: 0.1 },
  outline: { color: "#FFFFFF", width: 1.2 }, borders: BORDERS, hiBorders: { names: [AP, TS], color: HI, width: 2.4 }, fog: [22, 55], blur: 0.5, ...o,
});
const tsOnly = (p: number, o: Partial<MapShotSpec> = {}): MapShotSpec => telugu(p, {
  cam: move(TS_CAM, p, { push: 0.2, orbit: -0.2 }), look: { dimOthers: 0.85, tint: { [TS]: HI }, tintAmount: 0.12 }, hiBorders: { names: [TS], color: HI, width: 2.6 }, ...o,
});
const delhiLabel = (op: number, sub = "20 February 1956") => ({ lon: 77.21, lat: 28.61, text: "New Delhi", sub, size: 50, opacity: op });
const hydLabel = (op: number) => ({ lon: 78.47, lat: 17.39, text: "Hyderabad", size: 40, opacity: op });

// signatories card (a summary, not the agreement's own page)
const SIGN: Block[] = [
  { kind: "c", text: "GENTLEMEN'S AGREEMENT" }, { kind: "c", text: "New Delhi · 20 February 1956" }, { kind: "rule" },
  { kind: "b", text: "Andhra" },
  { kind: "p", text: "Bezawada Gopala Reddy" }, { kind: "p", text: "Neelam Sanjiva Reddy" },
  { kind: "p", text: "Alluri Satyanarayana Raju" }, { kind: "p", text: "Gouthu Latchanna" },
  { kind: "b", text: "Telangana" },
  { kind: "p", text: "Burgula Ramakrishna Rao", hi: true }, { kind: "p", text: "K. V. Ranga Reddy", hi: true },
  { kind: "p", text: "Marri Chenna Reddy", hi: true }, { kind: "p", text: "J. V. Narasinga Rao", hi: true },
];
const signDoc = (p: number): DocSpec => ({
  sheets: [{ pos: [0, 0.03, 0], rot: 0.03, blocks: SIGN }],
  aim: { on: "sheet", u: 0.36, v: 0.72 }, off: move({ pos: [0.6, 16, 12.5], look: [0, 0, 0], fov: 32 }, p, { push: 0.12, orbit: 0.1 }).pos,
  lookShift: [0, 0, 0.5], fov: 32, blur: 1.2, marker: { sheet: 0, progress: sm(p, 0.45, 0.95) },
});

const OPTS = ["HYDERABAD", "NEW DELHI", "RAJAHMUNDRY", "NIZAMABAD"];
const ANS = 1;
const grid = (k: number): [number, number, number] => [0, 0, -4.6 + k * 3.05];
const blocksCam = { off: [0.6, 21, 17] as [number, number, number], lookShift: [0, 0, 0.6] as [number, number, number], fov: 40, blur: 0.6, aim: { on: "world" as const, u: 0, world: [0, 0.6, 0] as [number, number, number] } };

type Big = { items: { value: string; label?: string; color?: string }[] };
type Shot = { id: string; t: [number, number]; label?: string; tag?: string; scrim?: boolean; big?: (p: number) => Big | null; title?: string; render: (p: number) => React.ReactNode };
const M = (f: (p: number) => MapShotSpec) => (p: number) => <MapShot spec={f(p)} fast />;
const D = (f: (p: number) => DocSpec) => (p: number) => <DocShot spec={f(p)} fast />;

export const SHOTS: Shot[] = [
  { id: "hook", t: [0, 5], label: "Telangana SI Prelims 2026", tag: "Question 200", title: "GENTLEMEN'S\nAGREEMENT",
    render: M((p) => { const k = easeOut(sm(p, 0.2, 1)); return telugu(p, { cam: { ...TELUGU, pos: lerp3(INDIA.pos, TELUGU.pos, k), look: lerp3(INDIA.look, TELUGU.look, k) }, fog: [lerp(55, 22, k), lerp(115, 55, k)], hiBorders: { names: [AP, TS], color: HI, width: 2.4, opacity: sm(p, 0.4, 0.9) } }); }) },
  { id: "options", t: [5, 10], label: "Options",
    render: D((p) => ({ ...blocksCam, off: move({ pos: blocksCam.off, look: [0, 0, 0], fov: 38 }, p, { orbit: 0.25 }).pos,
      blocks: { words: OPTS.map((w, k) => ({ text: w, pos: grid(k), rot: (k % 2 ? -1 : 1) * 0.04, lift: 7 * drop((p - 0.05 - k * 0.14) / 0.35) })) } })) },
  { id: "src", t: [10, 17], label: "States Reorganisation, 1955", tag: "Fazl Ali Commission",
    render: M((p) => tsOnly(p, { labels: [{ lon: 79.0, lat: 18.0, text: "Telangana", sub: "keep separate for now", dot: false, size: 50, opacity: sm(p, 0.15, 0.4) }] })) },
  { id: "delhi", t: [17, 23], label: "20 February 1956",
    render: M((p) => {
      const k = smooth(sm(p, 0.05, 0.75)), hop = Math.sin(Math.PI * k) * 14;
      const pos = lerp3(TELUGU.pos, DELHI.pos, k);
      return telugu(p, { cam: { ...DELHI, pos: [pos[0], pos[1] + hop, pos[2]], look: lerp3(TELUGU.look, DELHI.look, k) }, fog: [lerp(22, 22, k) + hop, 60 + hop * 2],
        hiBorders: { names: [AP, TS, DL], color: HI, width: 2.4 }, look: { dimOthers: 0.85, tint: { [AP]: HI, [TS]: HI, [DL]: HI }, tintAmount: 0.12 },
        labels: [hydLabel(1 - sm(p, 0.1, 0.3)), delhiLabel(sm(p, 0.7, 0.9))] });
    }) },
  { id: "leaders", t: [23, 30], label: "Signatories", scrim: true,
    render: D(signDoc) },
  { id: "council", t: [30, 37], label: "Safeguards for Telangana",
    big: () => ({ items: [{ value: "20", label: "Regional Council" }, { value: "12 yrs", label: "Mulki residence", color: HI }] }),
    render: M((p) => tsOnly(p)) },
  { id: "cabinet", t: [37, 44], label: "Safeguards for Telangana", tag: "CM from one region, Dy CM other",
    big: () => ({ items: [{ value: "60 : 40", label: "Cabinet · Andhra : Telangana", color: HI }] }),
    render: M((p) => telugu(p)) },
  { id: "formed", t: [44, 49], big: () => ({ items: [{ value: "1 Nov 1956", label: "Andhra Pradesh formed", color: HI }] }),
    render: M((p) => telugu(p, { cam: move(TELUGU, p, { orbit: -0.3, push: -0.15 }), borders: { ...BORDERS, opacity: 0.35 * (1 - sm(p, 0.2, 0.6)) } })) },
  { id: "others", t: [49, 55], label: "Other options",
    render: D((p) => ({ ...blocksCam, off: move({ pos: blocksCam.off, look: [0, 0, 0], fov: 38 }, p, { orbit: -0.2, push: 0.15 }).pos,
      blocks: { words: OPTS.map((w, k) => {
        if (k === ANS) return { text: w, pos: grid(k), hi: true, rot: -0.04 };
        const j = k < ANS ? k : k - 1, t = easeIn((p - 0.1 - j * 0.22) / 0.25), g = grid(k);
        return { text: w, pos: [g[0] + (k % 2 ? 1 : -1) * 6 * t, 0, g[2]] as [number, number, number], rot: (k % 2 ? -1 : 1) * (0.04 + 0.5 * t), tilt: lerp(0, -Math.PI / 2, t) };
      }) } })) },
  { id: "answer", t: [55, 60], big: () => ({ items: [{ value: "(2)", label: "Correct answer", color: HI }] }),
    render: M((p) => ({ cam: move(camAt(77.4, 30.8, [2, 22, 14], 32), p, { orbit: 0.2, push: 0.1 }), look: { dimOthers: 0.85, tint: { [DL]: HI }, tintAmount: 0.2 },
      outline: { color: "#FFFFFF", width: 1.4, glow: true }, borders: BORDERS, hiBorders: { names: [DL, TS, AP], color: HI, width: 2.2 }, fog: [30, 80], blur: 0.4, clouds: 0.3,
      labels: [delhiLabel(1, "Gentlemen's Agreement")] })) },
];

const fr = (s: number) => Math.round(s * FPS);
export const SHOT_FRAMES = SHOTS.map((s) => ({ id: s.id, from: fr(s.t[0]), dur: fr(s.t[1]) - fr(s.t[0]) }));
export const FILM_FRAMES = fr(SHOTS[SHOTS.length - 1].t[1]);

const BigNums: React.FC<{ big: Big }> = ({ big }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center", gap: 70, fontFamily: SANS, color: "#fff", textShadow: "0 2px 18px rgba(0,0,0,0.6)" }}>
    {big.items.map((it, i) => (
      <div key={i} style={{ textAlign: "center" }}>
        <div style={{ fontSize: big.items.length > 1 ? 120 : 150, fontWeight: 600, lineHeight: 1, letterSpacing: "-0.03em", color: it.color ?? "#fff", whiteSpace: "nowrap" }}>{it.value}</div>
        {it.label ? <div style={{ fontSize: 38, fontWeight: 500, opacity: 0.9, marginTop: 10 }}>{it.label}</div> : null}
      </div>
    ))}
  </div>
);

const ShotView: React.FC<{ shot: Shot; dur: number }> = ({ shot, dur }) => {
  const f = useCurrentFrame();
  const p = clamp01(f / Math.max(1, dur - 1));
  const outK = 1 - clamp01((f - (dur - 6)) / 5);
  const big = shot.big?.(p);
  return (
    <AbsoluteFill>
      {shot.render(p)}
      <Grain frame={f} />
      {shot.scrim ? <Scrim bottom={0} /> : null}
      {shot.label ? <div style={{ opacity: easeOut((f - 2) / 9) * outK }}><Label text={shot.label} /></div> : null}
      {shot.tag ? <div style={{ opacity: easeOut((f - 2) / 9) * outK }}><Tag text={shot.tag} /></div> : null}
      <PageMark />
      {shot.title ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 520, textAlign: "center", whiteSpace: "pre-line", fontFamily: SANS, fontWeight: 600, fontSize: 96, lineHeight: 1.1, letterSpacing: `${lerp(0.3, 0.04, easeOut(p * 1.6))}em`, color: "#fff", opacity: sm(p, 0.05, 0.3) * (1 - sm(p, 0.75, 0.95)), textShadow: "0 4px 30px rgba(0,0,0,0.6)" }}>
          {shot.title}
        </div>
      ) : null}
      {big ? <div style={{ opacity: sm(p, 0.05, 0.25) * outK }}><BigNums big={big} /></div> : null}
    </AbsoluteFill>
  );
};

export const GentlemenFilm: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {SHOTS.map((s, i) => (
      <Sequence key={s.id} from={SHOT_FRAMES[i].from} durationInFrames={SHOT_FRAMES[i].dur} name={s.id}>
        <ShotView shot={s} dur={SHOT_FRAMES[i].dur} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
