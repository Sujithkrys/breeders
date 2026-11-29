// Q.150 (Telangana SI Prelims 2026): "Which Ashokan inscription gives information about the Kalinga War?"
// 10 shots, one per script line (films/kalinga-q150/script-v1-tenglish.txt). Silent until the voice-over exists:
// retime by editing `t` (seconds) once it is recorded. No burned-in captions (same as the Delimitation film).
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { DocShot, DocSpec } from "../kit/DocShot";
import { MapShot, MapShotSpec } from "../kit/MapShot";
import { camAt, clamp01, drop, easeIn, easeOut, lerp, lerp3, move, sm } from "../kit/motion";
import { Block } from "../kit/props";
import { Grain, Label, PageMark, SANS, Scrim, Tag } from "../kit/ui";

export const FPS = 30;
const HI = "#5CC8FF";
const OD = "Odisha";
const INDIA = camAt(80, 22, [0, 54, 22], 30);
const KALINGA = camAt(84.6, 20.2, [3, 13, 12], 32);
const mapBase = (o: Partial<MapShotSpec>): MapShotSpec => ({ cam: INDIA, look: { dimOthers: 0.85 }, outline: { color: "#FFFFFF", width: 1.5, glow: true }, fog: [55, 115], ...o });
const kalinga = (p: number, o: Partial<MapShotSpec> = {}): MapShotSpec => ({
  cam: move(KALINGA, p, { orbit: 0.3, push: 0.2 }), look: { dimOthers: 0.85, tint: { [OD]: HI }, tintAmount: 0.12 },
  outline: { color: "#FFFFFF", width: 1.2 }, hiBorders: { names: [OD], color: HI, width: 2.4 }, fog: [22, 55], blur: 0.5, ...o,
});

// Rock Edict XIII, English translation by S. Dhammika (two short lines, verbatim)
const EDICT: Block[] = [
  { kind: "c", text: "ASHOKA · MAJOR ROCK EDICT XIII" }, { kind: "c", text: "English translation: S. Dhammika" }, { kind: "rule" },
  { kind: "p", text: "Beloved-of-the-Gods, King Piyadasi, conquered the Kalingas eight years after his coronation." },
  { kind: "p", text: "One hundred and fifty thousand were deported, one hundred thousand were killed and many more died." },
  { kind: "gap" },
  { kind: "p", text: "Beloved-of-the-Gods feels deep remorse for having conquered the Kalingas." },
];
const edict = (hiIndex: number): DocSpec => ({
  sheets: [{ pos: [0, 0.03, 0], rot: 0.03, blocks: EDICT.map((b, i) => ({ ...b, hi: i === hiIndex })) }],
  aim: { on: "sheet", u: 0.36, hiV: true }, off: [0.8, 12, 10.5], lookShift: [0, 0, 1.1], fov: 30, blur: 2,
});
const OPTS = ["PILLAR VII", "MINOR ROCK II", "BHABRU", "ROCK XIII"];
// the four options stacked front to back (a column suits the tall 9:16 frame)
const grid = (k: number): [number, number, number] => [0, 0, -4.6 + k * 3.05];
const blocksCam = { off: [0.6, 21, 17] as [number, number, number], lookShift: [0, 0, 0.6] as [number, number, number], fov: 40, blur: 0.6, aim: { on: "world" as const, u: 0, world: [0, 0.6, 0] as [number, number, number] } };

type Big = { items: { value: string; label?: string; color?: string }[] };
type Shot = { id: string; t: [number, number]; label?: string; tag?: string; scrim?: boolean; big?: (p: number) => Big | null; title?: string; render: (p: number) => React.ReactNode };
const M = (f: (p: number) => MapShotSpec) => (p: number) => <MapShot spec={f(p)} fast />;
const D = (f: (p: number) => DocSpec) => (p: number) => <DocShot spec={f(p)} fast />;
const fmt = (n: number) => Math.round(n).toLocaleString("en-IN");

export const SHOTS: Shot[] = [
  { id: "hook", t: [0, 5], label: "Telangana SI Prelims 2026", tag: "Question 150", title: "KALINGA WAR",
    render: M((p) => ({ ...mapBase({ cam: { ...KALINGA, pos: lerp3(INDIA.pos, KALINGA.pos, easeOut(sm(p, 0.2, 1))), look: lerp3(INDIA.look, KALINGA.look, easeOut(sm(p, 0.2, 1))) }, clouds: 0.3 }), hiBorders: { names: [OD], color: HI, width: 2.2, opacity: sm(p, 0.4, 0.9) } })) },
  { id: "options", t: [5, 10], label: "Options",
    render: D((p) => ({ ...blocksCam, off: move({ pos: blocksCam.off, look: [0, 0, 0], fov: 38 }, p, { orbit: 0.25 }).pos,
      blocks: { words: OPTS.map((w, k) => ({ text: w, pos: grid(k), rot: (k % 2 ? -1 : 1) * 0.04, lift: 7 * drop((p - 0.05 - k * 0.14) / 0.35) })) } })) },
  { id: "kalinga", t: [10, 15],
    render: M((p) => kalinga(p, { labels: [{ lon: 84.4, lat: 20.4, text: "Kalinga", sub: "today Odisha · c. 261 BCE", dot: false, size: 50, opacity: sm(p, 0.15, 0.4) }], hiBorders: { names: [OD], color: HI, width: 2.4, opacity: sm(p, 0.05, 0.35) } })) },
  { id: "edict", t: [15, 19.5], label: "Major Rock Edict XIII", scrim: true,
    render: D((p) => ({ ...edict(3), marker: { sheet: 0, progress: sm(p, 0.15, 0.9) } })) },
  { id: "toll", t: [19.5, 26], big: (p) => ({ items: [{ value: fmt(150000 * sm(p, 0.1, 0.55)), label: "deported" }, { value: fmt(100000 * sm(p, 0.25, 0.7)), label: "killed", color: HI }] }),
    render: M((p) => kalinga(p)) },
  { id: "remorse", t: [26, 30], label: "Major Rock Edict XIII", scrim: true,
    render: D((p) => ({ ...edict(6), marker: { sheet: 0, progress: sm(p, 0.15, 0.85) } })) },
  { id: "dhamma", t: [30, 35.5], label: "Dhamma Vijaya",
    render: D((p) => {
      const t = easeIn((p - 0.15) / 0.45);
      return { ...blocksCam, off: move({ pos: blocksCam.off, look: [0, 0, 0], fov: 38 }, p, { push: 0.2 }).pos, blocks: { words: [
        { text: "WAR", pos: lerp3([0, 0, -2.4], [-3.4, 0, -4.6], t), rot: lerp(0.03, 0.6, t), tilt: lerp(0, -Math.PI / 2, t) },
        { text: "DHAMMA", pos: [0, 0, 1.8], rot: -0.04, hi: true, lift: 6 * drop((p - 0.35) / 0.4) },
      ] } };
    }) },
  { id: "others", t: [35.5, 44], label: "Other options",
    render: D((p) => ({ ...blocksCam, off: move({ pos: blocksCam.off, look: [0, 0, 0], fov: 38 }, p, { orbit: -0.2, push: 0.15 }).pos,
      blocks: { words: OPTS.map((w, k) => {
        if (k === 3) return { text: w, pos: grid(k), hi: true, rot: -0.04 };
        const t = easeIn((p - 0.1 - k * 0.22) / 0.25), g = grid(k);
        return { text: w, pos: [g[0] + (k % 2 ? 1 : -1) * 6 * t, 0, g[2]] as [number, number, number], rot: (k % 2 ? -1 : 1) * (0.04 + 0.5 * t), tilt: lerp(0, -Math.PI / 2, t) };
      }) } })) },
  { id: "tip", t: [44, 51], label: "Exam tip", tag: "Dhauli, Jaugada: no Rock Edict XIII",
    render: M((p) => kalinga(p, { cam: move(camAt(85.0, 19.9, [3, 10, 9], 32), p, { orbit: 0.25, push: 0.15 }), labels: [
      { lon: 85.84, lat: 20.19, text: "Dhauli", sub: "near Bhubaneswar", size: 44, opacity: sm(p, 0.1, 0.35) },
      { lon: 84.83, lat: 19.52, text: "Jaugada", sub: "Ganjam", size: 44, opacity: sm(p, 0.25, 0.5) },
    ] })) },
  { id: "answer", t: [51, 56], big: (p) => ({ items: [{ value: "(4)", label: "13th Major Rock Edict (XIII)", color: HI }] }),
    render: M((p) => ({ ...mapBase({ cam: move(INDIA, p, { orbit: 0.2, push: -0.1 }), clouds: 0.3 }), hiBorders: { names: [OD], color: HI, width: 2.2 } })) },
];

const fr = (s: number) => Math.round(s * FPS);
export const SHOT_FRAMES = SHOTS.map((s) => ({ id: s.id, from: fr(s.t[0]), dur: fr(s.t[1]) - fr(s.t[0]) }));
export const FILM_FRAMES = fr(SHOTS[SHOTS.length - 1].t[1]);

const BigNums: React.FC<{ big: Big }> = ({ big }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center", gap: 70, fontFamily: SANS, color: "#fff", textShadow: "0 2px 18px rgba(0,0,0,0.6)" }}>
    {big.items.map((it, i) => (
      <div key={i} style={{ textAlign: "center" }}>
        <div style={{ fontSize: big.items.length > 1 ? 120 : 190, fontWeight: 600, lineHeight: 1, letterSpacing: "-0.03em", color: it.color ?? "#fff" }}>{it.value}</div>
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
        <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 112, letterSpacing: `${lerp(0.4, 0.06, easeOut(p * 1.6))}em`, color: "#fff", opacity: sm(p, 0.05, 0.3) * (1 - sm(p, 0.75, 0.95)), textShadow: "0 4px 30px rgba(0,0,0,0.6)" }}>
          {shot.title}
        </div>
      ) : null}
      {big ? <div style={{ opacity: sm(p, 0.05, 0.25) * outK }}><BigNums big={big} /></div> : null}
    </AbsoluteFill>
  );
};

export const KalingaFilm: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {SHOTS.map((s, i) => (
      <Sequence key={s.id} from={SHOT_FRAMES[i].from} durationInFrames={SHOT_FRAMES[i].dur} name={s.id}>
        <ShotView shot={s} dur={SHOT_FRAMES[i].dur} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
