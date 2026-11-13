// Kaleshwaram frame sheet: one frame per shot of the film, at final quality, in the film's own layout (label, tags,
// caption). Each look names its scene, camera [pos xyz, target xyz, fov, blur] and what the scene should be doing.
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, getInputProps, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFonts } from "../../../src/utils";
import { Caption, Label, O, Ready, useAssets } from "../../polavaram/src/Test";
import { KOutput, KalA, KalLight, useKalAssets } from "./env";
import { Tags, Tg, useSteelAssets } from "../../steel/src/Frames";
import { SA, makeMats } from "../../steel/src/kit";
import { Model, Person } from "../../steel/src/models";
import { BAYS, Barrage, DECK, TAIL, pierX } from "./Barrage";
import { Cavern, PumpCut } from "./Pump";
import { Foundation, Haze, KCam, Mains, NoHaze, Outlet, Portal, Power, Tunnel, useKalSite } from "./Scenes";

loadFonts();
export type Base = { cam: number[]; t?: number; az?: number; sky?: "day" | "clear" | "cloud"; exposure?: number; label?: string; tags?: Tg[]; cap?: React.ReactNode; haze?: [number, number]; hazeColor?: string; glow?: number };
export type Look = Base & (
  | { kind: "barrage"; open?: number[]; lift?: number; pond?: number; sink?: number; span?: number; refLine?: boolean; gauge?: boolean; crew?: boolean; works?: boolean; cracks?: number; bang?: number }
  | { kind: "cavern" } | { kind: "pumpcut" } | { kind: "tunnel" } | { kind: "portal" }
  | { kind: "outlet" } | { kind: "power" } | { kind: "mains"; noMains?: boolean }
  | { kind: "foundation"; u?: number }
  | { kind: "model"; name: string; mh?: number });
export const ALL = Array.from({ length: BAYS }, (_, i) => i);
export const SX = (pierX(18) + pierX(19)) / 2;      // the middle of the sunk block

export const LOOKS: Look[] = [
  // 1 - hook: a lakh-and-a-half crore project, and its first barrage's pillars went down
  { kind: "barrage", cam: [pierX(11), 7, 78, SX, 17, 12, 36, 0.02], az: 0.8, sky: "clear", exposure: 0.62, open: ALL, lift: 1, pond: TAIL + 0.3, sink: 2.4, label: "Medigadda Barrage",
    tags: [{ t: "₹1.5 lakh crore", at: [SX, 44, 16], k: "big", size: 108 }, { t: "project · CAG estimate", at: [SX, 44, 16], k: "note", dy: 94 }, { t: "Pillars sank", at: [SX, 10, 31], dy: 170, dx: 0 }],
    cap: <>Naalugunnara ella lopale, <O>pillars dhigipoyaayi</O></> },
  // 2 - this is Kaleshwaram
  { kind: "barrage", cam: [946, 66, 176, 834, 6, -14, 40, 0.02], az: 0.9, sky: "clear", exposure: 0.62, open: [2, 3, 4, 5], label: "Kaleshwaram Project",
    tags: [{ t: "85 gates", at: [780, 80, -60], k: "big", size: 110 }, { t: "1.6 km across the Godavari", at: [780, 80, -60], k: "note", dy: 96 }],
    cap: <>Idhe <O>Kaleshwaram</O></> },
  // 3 - the problem: held at 100 m here, the highest reservoir at 618 m
  { kind: "barrage", cam: [pierX(28), 4.2, 150, pierX(36), 13, 0, 40, 0.03], az: 0.7, sky: "clear", exposure: 0.62, open: [], label: "The Problem",
    tags: [{ t: "Godavari held at 100 m", at: [pierX(33), TAIL + 0.5, 60], dy: 170, dx: 0 }, { t: "Highest reservoir: 618 m", at: [pierX(36), 60, -40], k: "big", size: 88 }],
    cap: <>Athi ettaina reservoir — <O>618 metres</O></> },
  // 4a - so: more than 500 m up
  { kind: "mains", cam: [170, 70, 40, -20, 45, -280, 40, 0.02], az: 1.0, sky: "clear", label: "Uphill All the Way",
    tags: [{ t: "500+ m up", at: [0, 120, -420], k: "big", size: 110 }, { t: "over 200+ km", at: [0, 120, -420], k: "note", dy: 96 }],
    cap: <>Neellani <O>500 metres ki paiga</O> ekkinchaali</> },
  // 4b - step one: close the gates, hold the river
  { kind: "barrage", cam: [905, 44, -150, 800, 6, 6, 42, 0.02], az: 5.4, sky: "clear", exposure: 0.62, open: [], label: "Step 1 · Medigadda",
    tags: [{ t: "Gates closed", at: [836, 10, -2], dy: -170, dx: 120 }, { t: "The river is held back", at: [760, 14, -200], k: "note" }],
    cap: <>Gates moosi, nadhini aapi, <O>nilava</O> chesaaru</> },
  // 5 - pumps lift it barrage to barrage
  { kind: "mains", cam: [120, 22, 128, 0, 10, -20, 40, 0.03], az: 1.0, sky: "clear", label: "Pump House",
    tags: [{ t: "Medigadda → Annaram → Sundilla", at: [0, 40, -10], k: "note", dy: -60 }, { t: "Pumps lift it to the next barrage", at: [0, 14, -20], dy: 190, dx: -80 }],
    cap: <>Medigadda nunchi Annaram, <O>Annaram nunchi Sundilla</O></> },
  // 6 - past Yellampalli, through twin tunnels
  { kind: "tunnel", cam: [-1.2, 0.2, 15, 0.4, 0.2, -90, 62, 0.02], label: "Twin Tunnels",
    tags: [{ t: "Under the ground", at: [0, 2.2, -70], k: "note", dy: 0 }],
    cap: <>Cheekati lo <O>nadhi prayaanam</O></> },
  // 7a - at the end of the tunnels, the cavern
  { kind: "cavern", cam: [-10.5, 4.2, 17, 2.5, 7.5, -60, 52, 0.02], label: "Underground Pump House",
    tags: [{ t: "7 pumps", at: [0, 17, -40], k: "big", size: 110 }, { t: "nicknamed 'Bahubali'", at: [0, 17, -40], k: "note", dy: 96 }],
    cap: <>Bhoomi lopala <O>oka bhaari guha</O></> },
  // 7b - one pump
  { kind: "cavern", cam: [10.5, 2.4, 3.5, -0.5, 5.6, -12, 44, 0.05], label: "One Pump",
    tags: [{ t: "139 MW", at: [0, 12, -12], k: "big", size: 120 }, { t: "as much power as lakhs of homes", at: [0, 12, -12], k: "note", dy: 100 }],
    cap: <>Okka pump ki, <O>lakshala illaku</O> saripoye current</> },
  // 8 - May 2020: Kondapochamma Sagar
  { kind: "outlet", cam: [-42, 6, 94, 2, 9.5, -12, 44, 0.02], az: 1.0, sky: "clear", label: "Kondapochamma Sagar",
    tags: [{ t: "618 m", at: [0, 34, -22], k: "big", size: 120 }, { t: "reached in May 2020", at: [0, 34, -22], k: "note", dy: 100 }],
    cap: <>Kondapochamma Sagar ki <O>Godavari neellu cheraayi!</O></> },
  // 9 - the power
  { kind: "power", cam: [34, 4.5, 96, -12, 16, 40, 44, 0.03], az: 1.3, sky: "clear", label: "The Power Bill",
    tags: [{ t: "₹10,000+ crore", at: [-30, 64, 40], k: "big", size: 104 }, { t: "a year at full capacity · CAG estimate", at: [-30, 64, 40], k: "note", dy: 94 }],
    cap: <>Current bill <O>10 vela kotla paine</O></> },
  // 10 - 21 October 2023, evening
  { kind: "barrage", cam: [pierX(10), 58, 130, pierX(20), 16, 16, 30, 0.02], az: 0.8, sky: "clear", exposure: 0.62, open: ALL, lift: 1, pond: TAIL + 0.3, sink: 2.4, refLine: true, label: "21 October 2023",
    tags: [{ t: "1.25 m", at: [SX, 50, 16], k: "big", size: 130 }, { t: "Old deck level", at: [pierX(14), 23.8, 20.9], dy: -150, dx: 110 }, { t: "Block 7", at: [SX, 6, 31], dy: 170, dx: -60 }],
    cap: <>Oka pillar <O>1.25 metres</O> bhoomi loki</> },
  // 11 - why
  { kind: "foundation", cam: [70, 30, 158, 2, -5, 0, 36, 0], u: 0.75, az: 1.2, sky: "clear", label: "Why It Sank",
    tags: [{ t: "Raft", at: [-30, -2, 16], dy: -110, dx: -60 }, { t: "River sand", at: [-90, -30, 16], dy: 0, dx: 0 }, { t: "Water seeps under", at: [-56, -18.5, 16.5], dy: 120, dx: 60 }, { t: "Sand washes out", at: [14, -6, 16.2], dy: 150, dx: 60 }],
    cap: <>Neellu <O>isukani</O> thosukupoyaayi</> },
  // 12 - the verdict
  { kind: "barrage", cam: [pierX(18) + 7, DECK + 1.2, 46, pierX(18) + 4, DECK - 2.6, 15, 30, 0.03], az: 0.8, sky: "clear", exposure: 0.62, open: ALL, lift: 1, pond: TAIL + 0.3, sink: 2.4, crew: true, label: "Dam Safety Authority",
    tags: [{ t: "Lapses found", at: [pierX(18), 30, 15], k: "big", size: 100, dy: -190 }, { t: "planning · design · quality · upkeep", at: [pierX(18), 30, 15], k: "note", dy: -90 }],
    cap: <>Block ni theeseyyaali, <O>leda sthiraparachaali</O></> },
  // 13 - today: gates open, nothing pumped, repairs cleared
  { kind: "barrage", cam: [902, 34, -140, 780, 5, 4, 42, 0.02], az: 5.4, sky: "clear", exposure: 0.62, open: ALL, lift: 1, pond: TAIL + 0.3, label: "Today",
    tags: [{ t: "All gates open", at: [836, 16, -2], dy: -170, dx: 120 }, { t: "₹4,193 crore", at: [760, 60, -200], k: "big", size: 100 }, { t: "repairs approved · Nov 2026", at: [760, 60, -200], k: "note", dy: 92 }],
    cap: <>Medigadda nunchi <O>pumping aagipoyindhi</O></> },
  // 14 - recap and the question
  { kind: "barrage", cam: [SX + 34, 48, 118, SX, 0, 8, 38, 0.02], az: 0.8, sky: "clear", exposure: 0.62, open: ALL, lift: 1, pond: TAIL + 0.3, sink: 2.4, works: true, label: "What Next",
    tags: [{ t: "Block 7", at: [SX, 26, 16], dy: -170, dx: 0 }],
    cap: <>Lakshannara kotla project <O>malli nilabaduthundha?</O></> },
  // 17, 18 - working views of the outfall (side, front) for placing the water
  { kind: "outlet", cam: [150, 14, -20, 0, 12, -20, 30, 0], az: 1.0, sky: "clear", label: "debug side" },
  { kind: "outlet", cam: [-6.6, 14, 30, -6.6, 13, -30, 50, 0], az: 1.0, sky: "clear", label: "debug front" },
  { kind: "mains", cam: [0.1, 260, 40, 0, 0, 0, 40, 0], az: 1.0, sky: "clear", label: "debug pump top" },
];
export const KAL_LOOKS = LOOKS.length;
const FONT = "Inter, Geist, sans-serif";

// a model on a plain floor in the film's light, with a man for scale
const ModelView: React.FC<{ sa: SA; ka: KalA; cam: number[]; name: string; mh: number }> = ({ sa, ka, cam, name, mh }) => {
  const m = React.useMemo(() => makeMats(sa), [sa]);
  return (
    <>
      <KalLight a={ka} at={cam} az={1.0} span={40} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={m.concrete} receiveShadow><planeGeometry args={[400, 400]} /></mesh>
      <Model key={name} name={`kaleshwaram/models/${name}`} force h={mh} />
      <Person who="worker2" p={[mh * 0.75, 0, mh * 0.4]} ry={0.6} />
    </>
  );
};

// the 3D picture of one look, seen from `cam`, with the scene clock `t` (used by the frame sheet and by the film)
export const KalScene: React.FC<{ L: Look; cam: number[]; t: number; grade?: string }> = ({ L, cam, t, grade }) => {
  const { width, height } = useVideoConfig();
  const { a: pa, h: ph } = useAssets(), { a: sa, h: sh } = useSteelAssets(), { a: ka, h: kh } = useKalAssets();
  const site = useKalSite();
  const kk = ka ? ((L.sky && ka[L.sky]) || ka) : null;
  const focus = Math.hypot(cam[0] - cam[3], cam[1] - cam[4], cam[2] - cam[5]);
  const ready = pa && sa && ka && site;
  return ready ? (
    <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} style={{ position: "absolute", inset: 0, filter: grade ?? "contrast(1.06) saturate(1.08)" }}>
      {L.kind === "barrage" ? <Barrage pa={pa!} sa={sa!} ka={kk!} cam={cam} t={t} az={L.az} open={L.open} lift={L.lift} pond={L.pond} sink={L.sink} span={L.span} refLine={L.refLine} site={site} exposure={L.exposure} gauge={L.gauge} crew={L.crew} works={L.works} cracks={L.cracks} bang={L.bang} />
        : L.kind === "cavern" ? <Cavern sa={sa!} ka={kk!} t={t} />
        : L.kind === "pumpcut" ? <PumpCut sa={sa!} ka={kk!} t={t} />
        : L.kind === "tunnel" ? <Tunnel sa={sa!} ka={kk!} t={t} />
        : L.kind === "portal" ? <Portal sa={sa!} ka={kk!} cam={cam} t={t} az={L.az} />
        : L.kind === "mains" ? <Mains sa={sa!} ka={kk!} cam={cam} t={t} az={L.az} noMains={L.noMains} />
        : L.kind === "outlet" ? <Outlet sa={sa!} ka={kk!} cam={cam} t={t} az={L.az} />
        : L.kind === "power" ? <Power sa={sa!} ka={kk!} cam={cam} t={t} az={L.az} />
        : L.kind === "foundation" ? <Foundation sa={sa!} ka={kk!} cam={cam} t={t} u={L.u} az={L.az} />
        : L.kind === "model" ? <ModelView sa={sa!} ka={kk!} cam={cam} name={L.name} mh={L.mh ?? 8} />
        : null}
      {L.haze ? <Haze near={L.haze[0]} far={L.haze[1]} color={L.hazeColor} /> : <NoHaze />}
      <KCam cam={cam} near={0.4} far={14000} />
      <KOutput focus={focus} blur={cam[7]} ao glow={L.glow} />
      <Ready h={ph} /><Ready h={sh} /><Ready h={kh} />
    </ThreeCanvas>
  ) : null;
};

export const KalLook: React.FC<{ play?: number }> = (props) => {
  const f = useCurrentFrame(), { width, height } = useVideoConfig();
  const p = getInputProps() as { only?: number[]; models?: string[]; ts?: number[] };
  const play = (props as { play?: number }).play;
  const idx = play !== undefined ? play : p.only ? p.only[Math.min(f, p.only.length - 1)] : f;
  const L: Look = p.models ? { kind: "model", name: p.models[Math.min(f, p.models.length - 1)], mh: 8, cam: [11, 6, 15, 0, 3.6, 0, 40, 0], label: p.models[Math.min(f, p.models.length - 1)] } : LOOKS[Math.min(idx, LOOKS.length - 1)];
  const t = play !== undefined ? f / 30 : p.ts ? p.ts[Math.min(f, p.ts.length - 1)] : L.t ?? 3;
  const cam = L.cam, tags = L.tags;
  return (
    <AbsoluteFill style={{ background: "#B9B3AC" }}>
      <KalScene L={L} cam={cam} t={t} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 58%, rgba(8,10,14,0.3) 100%)", pointerEvents: "none" }} />
      {tags ? <Tags cam={cam} tags={tags} site={null} w={width} h={height} label={!!L.label} /> : null}
      {L.label ? <Label s={1} a={0} b={9} text={L.label} /> : null}
      {L.cap ? <Caption s={1} a={0} b={9}>{L.cap}</Caption> : null}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 70, textAlign: "center", fontFamily: FONT, fontWeight: 600, fontSize: 26, color: "rgba(255,255,255,0.75)" }}>kathavitu</div>
    </AbsoluteFill>
  );
};
