// Q.200 (Telangana SI Prelims 2026): "The Gentlemen's Agreement was signed on February 20, 1956 ... In which city?"
// 10 shots timed to the voice-over (films/gentlemen-q200/audio). All times are seconds in the recording, from the
// DTW alignment in audio/caption-times.json (scripts/align.py): cuts and in-shot events land on the spoken words.
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { DocShot, DocSpec } from "../kit/DocShot";
import { MapShot, MapShotSpec } from "../kit/MapShot";
import { camAt, clamp01, drop, easeIn, easeOut, lerp, lerp3, move, sm } from "../kit/motion";
import { Block } from "../kit/props";
import { Caption, Grain, Label, O, PageMark, SANS, Scrim, Tag } from "../kit/ui";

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
const signDoc = (p: number, mark: number): DocSpec => ({
  sheets: [{ pos: [0, 0.03, 0], rot: 0.03, blocks: SIGN }],
  aim: { on: "sheet", u: 0.36, v: 0.72 }, off: move({ pos: [0.6, 16, 12.5], look: [0, 0, 0], fov: 32 }, p, { push: 0.12, orbit: 0.1 }).pos,
  lookShift: [0, 0, 1.4], fov: 32, blur: 1.2, marker: { sheet: 0, progress: mark },
});

const OPTS = ["HYDERABAD", "NEW DELHI", "RAJAHMUNDRY", "NIZAMABAD"];
const ANS = 1;
const grid = (k: number): [number, number, number] => [0, 0, -4.1 + k * 2.75];
const blocksCam = { off: [0.6, 25, 20] as [number, number, number], lookShift: [0.55, 0, 2.8] as [number, number, number], fov: 40, blur: 0.6, aim: { on: "world" as const, u: 0, world: [0, 0.6, 0] as [number, number, number] } };

type Big = { items: { value: string; label?: string; color?: string; op?: number }[] };
type Shot = { id: string; t: [number, number]; label?: string; labelAt?: number; tag?: string; tagAt?: number; scrim?: boolean; big?: (s: number) => Big | null; title?: string; titleAt?: [number, number];
  render: (p: number, s: number) => React.ReactNode };
const M = (f: (p: number, s: number) => MapShotSpec) => (p: number, s: number) => <MapShot spec={f(p, s)} fast />;
const D = (f: (p: number, s: number) => DocSpec) => (p: number, s: number) => <DocShot spec={f(p, s)} fast />;
/** 0 → 1 over d seconds from time t (seconds in the recording) */
const on = (s: number, t: number, d = 0.4) => easeOut((s - t) / d);

// spoken times of the four options (pause ends in the recording) and of each "… lo kaadu"
const OPT_T = [10.0, 10.95, 11.91, 12.91];
const FALL_T: Record<number, number> = { 0: 66.75, 2: 68.2, 3: 69.45 };

export const SHOTS: Shot[] = [
  { id: "hook", t: [0, 9.1], label: "Telangana SI Prelims 2026", tag: "Question 200", tagAt: 3.76, title: "GENTLEMEN'S\nAGREEMENT", titleAt: [5.81, 8.75],
    render: M((p, s) => { const k = easeOut(sm(s, 0.4, 5.6)); return telugu(p, { cam: { ...TELUGU, pos: lerp3(INDIA.pos, TELUGU.pos, k), look: lerp3(INDIA.look, TELUGU.look, k) }, fog: [lerp(55, 22, k), lerp(115, 55, k)], hiBorders: { names: [AP, TS], color: HI, width: 2.4, opacity: sm(s, 3, 5.5) } }); }) },
  { id: "options", t: [9.1, 14.0], label: "Options",
    render: D((p, s) => ({ ...blocksCam, off: move({ pos: blocksCam.off, look: [0, 0, 0], fov: 38 }, p, { orbit: 0.1 }).pos,
      blocks: { words: OPTS.map((w, k) => ({ text: w, pos: grid(k), rot: (k % 2 ? -1 : 1) * 0.04, lift: 30 * drop((s - (OPT_T[k] - 0.45)) / 0.6) })) } })) },
  { id: "src", t: [14.0, 24.85], label: "States Reorganisation, 1955", tag: "Fazl Ali Commission", tagAt: 15.97,
    render: M((p, s) => tsOnly(p, { labels: [{ lon: 79.0, lat: 18.0, text: "Telangana", sub: "keep separate for now", dot: false, size: 50, opacity: on(s, 20.97, 0.5) }] })) },
  { id: "delhi", t: [24.85, 33.69], label: "Andhra + Telangana leaders",
    big: (s) => ({ items: [{ value: "20 Feb 1956", label: "Gentlemen's Agreement signed", color: HI, op: on(s, 28.96) }] }),
    render: M((p, s) => {
      const k = smooth(sm(s, 25.0, 27.3)), hop = Math.sin(Math.PI * k) * 14;
      const pos = lerp3(TELUGU.pos, DELHI.pos, k);
      return telugu(p, { cam: { ...DELHI, pos: [pos[0], pos[1] + hop, pos[2]], look: lerp3(TELUGU.look, DELHI.look, k) }, fog: [22 + hop, 60 + hop * 2],
        hiBorders: { names: [AP, TS, DL], color: HI, width: 2.4 }, look: { dimOthers: 0.85, tint: { [AP]: HI, [TS]: HI, [DL]: HI }, tintAmount: 0.12 },
        labels: [hydLabel(1 - on(s, 25.0, 0.5)), { ...delhiLabel(on(s, 27.09)), sub: undefined }] });
    }) },
  { id: "leaders", t: [33.69, 42.74], label: "Signatories: 4 + 4", scrim: true,
    render: D((p, s) => signDoc(p, s < 38.81 ? 0.25 * sm(s, 36.6, 38.7) : 0.25 + 0.75 * sm(s, 38.81, 42.3))) },
  { id: "council", t: [42.74, 52.7], label: "Safeguards for Telangana",
    big: (s) => ({ items: [{ value: "20", label: "Regional Council", op: on(s, 45.89) }, { value: "12 yrs", label: "Mulki residence", color: HI, op: on(s, 48.68) }] }),
    render: M((p) => tsOnly(p)) },
  { id: "cabinet", t: [52.7, 59.54], label: "Safeguards for Telangana",
    big: () => ({ items: [{ value: "60 : 40", label: "Cabinet · Andhra : Telangana", color: HI }] }),
    render: M((p, s) => telugu(p, { labels: [
      { lon: 79.6, lat: 15.3, text: "CM", sub: "from Andhra", dot: false, size: 56, opacity: on(s, 54.95) },
      { lon: 79.0, lat: 18.0, text: "Deputy CM", sub: "from Telangana", dot: false, size: 56, opacity: on(s, 57.16) },
    ] })) },
  { id: "formed", t: [59.54, 64.97], big: (s) => ({ items: [{ value: "1 Nov 1956", label: "Andhra Pradesh formed", color: HI, op: on(s, 60.89) }] }),
    render: M((p, s) => telugu(p, { cam: move(TELUGU, p, { orbit: -0.3, push: -0.15 }), borders: { ...BORDERS, opacity: 0.35 * (1 - sm(s, 61, 63)) } })) },
  { id: "others", t: [64.97, 71.35], label: "Other options",
    render: D((p, s) => ({ ...blocksCam, off: move({ pos: blocksCam.off, look: [0, 0, 0], fov: 38 }, p, { orbit: -0.1, push: 0.1 }).pos,
      blocks: { words: OPTS.map((w, k) => {
        if (k === ANS) return { text: w, pos: grid(k), hi: s >= 69.95, rot: -0.04 };
        const t = easeIn((s - FALL_T[k]) / 0.6), g = grid(k);
        return { text: w, pos: [g[0] + (k % 2 ? 1 : -1) * 6 * t, 0, g[2]] as [number, number, number], rot: (k % 2 ? -1 : 1) * (0.04 + 0.5 * t), tilt: lerp(0, -Math.PI / 2, t) };
      }) } })) },
  { id: "answer", t: [71.35, 77.48], big: () => ({ items: [{ value: "(2)", label: "Correct answer", color: HI }] }),
    render: M((p) => ({ cam: move(camAt(77.4, 30.8, [2, 22, 14], 32), p, { orbit: 0.2, push: 0.1 }), look: { dimOthers: 0.85, tint: { [DL]: HI }, tintAmount: 0.2 },
      outline: { color: "#FFFFFF", width: 1.4, glow: true }, borders: BORDERS, hiBorders: { names: [DL, TS, AP], color: HI, width: 2.2 }, fog: [30, 80], blur: 0.4, clouds: 0.3,
      labels: [delhiLabel(1, "Gentlemen's Agreement")] })) },
];

// captions: start time (s) and text; *…* is the sky-blue phrase. From audio/caption-times.json.
export const CAPS: [number, string][] = [
  [0.0, "Hello friends!"], [1.02, "Telangana SI Prelims *2026* lo vachina"], [3.76, "Question number *200* chuddam"],
  [5.81, "*Gentlemen's Agreement* ye city lo sign chesaru?"], [9.1, "*Options:* Hyderabad, New Delhi, Rajahmundry, Nizamabad"],
  [14.0, "Mundu konchem *background* telusukundam"], [15.97, "*1955* lo Fazl Ali Commission,"], [18.47, "ante *States Reorganisation Commission,*"],
  [20.97, "*Telangana* ni konni samvatsaralu"], [22.74, "*separate* ga unchalani suggest chesindi"], [24.85, "Kaani Andhra, Telangana leaders"],
  [27.09, "*Delhi* lo kalisi maatladukunnaru"], [28.96, "*20 February 1956* na"], [31.31, "ee Gentlemen's Agreement meeda *sign* chesaru"],
  [33.69, "Rendu vaipula nunchi *naluguru* chopuna sign chesaru"], [36.54, "Telangana nunchi *Burgula Ramakrishna Rao,*"],
  [38.81, "*K.V. Ranga Reddy, Marri Chenna Reddy, J.V. Narasinga Rao*"], [42.74, "Ee agreement lo Telangana ki konni *safeguards* ichcharu"],
  [45.89, "*20* mandi members tho oka *Regional Council*"], [48.68, "*Mulki rule:* Telangana lo *12* samvatsaralu unte ne jobs"],
  [52.7, "Cabinet lo *60:40* ratio"], [54.95, "Inka, *CM* Andhra nunchi aithe,"], [57.16, "*Deputy CM* Telangana nunchi undali"],
  [59.54, "Ee agreement tarvata,"], [60.89, "*1 November 1956* na *Andhra Pradesh* state form ayyindi"], [64.97, "So, ee meeting Hyderabad lo *kaadu,*"],
  [67.4, "Rajahmundry lo *kaadu,*"], [68.71, "Nizamabad lo *kaadu*"], [69.95, "*Delhi* lo jarigindi!"], [71.35, "Correct answer: *Option 2, New Delhi!*"],
  [74.25, "Ilaanti important questions kosam"], [75.99, "mana page ni *follow* avvandi!"],
];
const rich = (t: string) => t.split("*").map((part, i) => (i % 2 ? <O key={i}>{part}</O> : <React.Fragment key={i}>{part}</React.Fragment>));

const fr = (s: number) => Math.round(s * FPS);
export const SHOT_FRAMES = SHOTS.map((s) => ({ id: s.id, from: fr(s.t[0]), dur: fr(s.t[1]) - fr(s.t[0]) }));
export const FILM_FRAMES = fr(SHOTS[SHOTS.length - 1].t[1]);

const BigNums: React.FC<{ big: Big }> = ({ big }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center", gap: 70, fontFamily: SANS, color: "#fff", textShadow: "0 2px 18px rgba(0,0,0,0.6)" }}>
    {big.items.map((it, i) => (
      <div key={i} style={{ textAlign: "center", opacity: it.op ?? 1 }}>
        <div style={{ fontSize: big.items.length > 1 ? 120 : 150, fontWeight: 600, lineHeight: 1, letterSpacing: "-0.03em", color: it.color ?? "#fff", whiteSpace: "nowrap" }}>{it.value}</div>
        {it.label ? <div style={{ fontSize: 38, fontWeight: 500, opacity: 0.9, marginTop: 10 }}>{it.label}</div> : null}
      </div>
    ))}
  </div>
);

const ShotView: React.FC<{ shot: Shot; dur: number }> = ({ shot, dur }) => {
  const f = useCurrentFrame();
  const p = clamp01(f / Math.max(1, dur - 1));
  const s = shot.t[0] + f / FPS; // seconds in the recording
  const outK = 1 - clamp01((f - (dur - 6)) / 5);
  const big = shot.big?.(s);
  const [ta, tb] = shot.titleAt ?? [shot.t[0], shot.t[1]];
  return (
    <AbsoluteFill>
      {shot.render(p, s)}
      <Grain frame={f} />
      {shot.scrim ? <Scrim bottom={0} /> : null}
      {shot.label ? <div style={{ opacity: on(s, shot.labelAt ?? shot.t[0] + 0.07, 0.3) * outK }}><Label text={shot.label} /></div> : null}
      {shot.tag ? <div style={{ opacity: on(s, shot.tagAt ?? shot.t[0] + 0.07, 0.3) * outK }}><Tag text={shot.tag} /></div> : null}
      <PageMark />
      {shot.title ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 520, textAlign: "center", whiteSpace: "pre-line", fontFamily: SANS, fontWeight: 600, fontSize: 96, lineHeight: 1.1, letterSpacing: `${lerp(0.3, 0.04, easeOut((s - ta) / 1.5))}em`, color: "#fff", opacity: on(s, ta, 0.5) * (1 - sm(s, tb - 0.3, tb)), textShadow: "0 4px 30px rgba(0,0,0,0.6)" }}>
          {shot.title}
        </div>
      ) : null}
      {big ? <div style={{ opacity: on(s, shot.t[0] + 0.1, 0.4) * outK }}><BigNums big={big} /></div> : null}
    </AbsoluteFill>
  );
};

/** Burned-in caption: switches exactly at each phrase start, with a soft band behind it for bright shots. */
const Captions: React.FC = () => {
  const s = useCurrentFrame() / FPS;
  let i = -1;
  for (let k = 0; k < CAPS.length; k++) if (CAPS[k][0] <= s + 1e-6) i = k;
  if (i < 0) return null;
  const k = clamp01((s - CAPS[i][0]) / 0.1);
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1110, height: 380, background: "linear-gradient(rgba(0,0,0,0), rgba(0,0,0,0.38) 35%, rgba(0,0,0,0.38) 65%, rgba(0,0,0,0))" }} />
      <Caption opacity={k}>{rich(CAPS[i][1])}</Caption>
    </>
  );
};

export const GentlemenFilm: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {SHOTS.map((s, i) => (
      <Sequence key={s.id} from={SHOT_FRAMES[i].from} durationInFrames={SHOT_FRAMES[i].dur} name={s.id}>
        <ShotView shot={s} dur={SHOT_FRAMES[i].dur} />
      </Sequence>
    ))}
    <Captions />
  </AbsoluteFill>
);
