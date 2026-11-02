// "Why your videos get skipped" (4:3, 1440×1080, 24 fps): Breeders Cat teaches three hook tricks, and the edit itself
// demonstrates each one. Editing style after the user's reference (igexport-DePG8Iquotn): every spoken word animated,
// big key words bent on curves and tilted in 3D, moody cinematic footage cut on the words. Our own look: Breeders blue
// (#0067FC) + white type in Inter Tight, a cool night grade with warm lamps (graded under the type, so the type stays clean).
// Footage: Flow clips (16:9, centre-cropped to 4:3, which also crops off Flow's corner watermark). Talking shots are
// re-timed to the voice-over word by word (scripts/skipreel/retime.py → public/skipreel/rt). Voice: ElevenLabs
// (public/skipreel/audio/vo.mp3); every time below is the second a word is spoken (public/skipreel/audio/words.json).
import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ease, loadFonts, ramp } from "../utils";
import { Emblem } from "../brand/Breeders";

loadFonts();

export const SKIP = { fps: 24, width: 1440, height: 1080, seconds: 31.5 };
const W = 1440, H = 1080, FPS = 24;
const BLUE = "#0067FC";
const TYPE = "'Inter Tight', Inter, sans-serif";

const eo = (t: number, a: number, b: number) => ramp(t, [a, b], [0, 1], ease.out);
const back = (t: number, a: number, b: number) => ramp(t, [a, b], [0, 1], ease.outBack);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
// time on the voice-over clock: each scene is placed at its start, so components read global seconds via this
const SceneStart = React.createContext(0);
const useT = () => useCurrentFrame() / useVideoConfig().fps + React.useContext(SceneStart);

// ---------- footage ----------
// a clip filling the 4:3 frame by its centre. `at` = the voice-over second the clip's own t=0 sits at (re-timed
// talking clips start at their line); `push` slowly scales it for camera life; `zoom` adds an extra punch-in
const Clip: React.FC<{ src: string; at: number; push?: [number, number]; span?: number; zoom?: number }> = ({ src, at, push = [1, 1.05], span = 4, zoom = 1 }) => {
  const t = useT();
  const s0 = React.useContext(SceneStart);
  const s = lerp(push[0], push[1], Math.min(1, (t - s0) / span)) * zoom;
  return (
    <OffthreadVideo src={staticFile(src)} trimBefore={Math.max(0, Math.round((s0 - at) * FPS))} muted
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", transform: `scale(${s})` }} />
  );
};
// the cat cut out of a re-timed clip (public/skipreel/cut/<name>/NNNN.webp, the 4:3 centre), drawn over words that pass
// behind it; same push/zoom as its Clip so it stays registered; only inside [from, to] (voice-over seconds)
const Cut: React.FC<{ name: string; at: number; from: number; to: number; push?: [number, number]; span?: number; zoom?: number }> = ({ name, at, from, to, push = [1, 1.05], span = 4, zoom = 1 }) => {
  const t = useT();
  const s0 = React.useContext(SceneStart);
  if (t < from || t > to) return null;
  const s = lerp(push[0], push[1], Math.min(1, (t - s0) / span)) * zoom;
  const n = Math.round((t - at) * FPS);
  return <Img src={staticFile(`skipreel/cut/${name}/${String(n).padStart(4, "0")}.webp`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", transform: `scale(${s})`, filter: "brightness(0.94)" }} />;
};
const Still: React.FC<{ src: string; scale?: number }> = ({ src, scale = 1 }) => (
  <Img src={staticFile(src)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", transform: `scale(${scale})` }} />
);
// the finish: cool night grade, vignette, grain (on the footage, under the type)
const Finish: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 70% at 50% 46%, transparent 52%, rgba(0,4,14,0.55))", pointerEvents: "none" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,40,120,0.10), rgba(0,0,0,0) 40%, rgba(0,0,0,0.25))", mixBlendMode: "multiply", pointerEvents: "none" }} />
      <AbsoluteFill style={{ backgroundImage: `url(${staticFile("catreel/grain.png")})`, backgroundPosition: `${(f * 137) % 512}px ${(f * 251) % 512}px`, mixBlendMode: "overlay", opacity: 0.12, pointerEvents: "none" }} />
    </>
  );
};
// a white flash on a hard cut
const Flash: React.FC<{ at: number; o?: number }> = ({ at, o = 0.5 }) => {
  const t = useT();
  const k = 1 - eo(t, at, at + 0.18);
  return t >= at && k > 0 ? <AbsoluteFill style={{ background: "#fff", opacity: k * o, pointerEvents: "none" }} /> : null;
};

// ---------- kinetic type ----------
const shadow = "0 10px 40px rgba(0,0,0,0.45)";
// small: a white connecting word or phrase
const Small: React.FC<{ text: string; x: number; y: number; at: number; size?: number; rot?: number; out?: number; strike?: number }> = ({ text, x, y, at, size = 64, rot = 0, out = 1e9, strike }) => {
  const t = useT();
  const p = back(t, at, at + 0.22);
  if (t < at || t > out) return null;
  const sk = strike !== undefined ? eo(t, strike, strike + 0.25) : 0;
  return (
    <div style={{ position: "absolute", left: x, top: y, fontFamily: TYPE, fontWeight: 500, fontSize: size, letterSpacing: "-0.03em", color: "#fff", whiteSpace: "nowrap", transform: `translateY(${(1 - p) * 40}px) rotate(${rot}deg) scale(${lerp(0.85, 1, p)})`, transformOrigin: "0 50%", opacity: Math.min(1, p * 1.6), textShadow: shadow }}>
      {text}
      {sk > 0 ? <div style={{ position: "absolute", left: 0, top: "55%", height: size * 0.09, width: `${sk * 100}%`, background: BLUE, borderRadius: 4 }} /> : null}
    </div>
  );
};
// punch: a huge key word slamming in with a 3D tilt and a motion-blur ghost
const Punch: React.FC<{ text: string; x: number; y: number; at: number; size?: number; tilt?: [number, number, number]; color?: string; out?: number; stretch?: number }> = ({ text, x, y, at, size = 260, tilt = [18, -14, -6], color = BLUE, out = 1e9, stretch = 0 }) => {
  const t = useT();
  const p = back(t, at, at + 0.3);
  if (t < at || t > out) return null;
  const sx = 1 + stretch * eo(t, at, at + 1.6);   // "SLOW": the word keeps widening, slowly
  const tf = `perspective(1400px) rotateX(${tilt[0] * (1 - p * 0.6)}deg) rotateY(${tilt[1] * (1 - p * 0.5)}deg) rotate(${tilt[2]}deg) scale(${lerp(1.5, 1, p)}) scaleX(${sx})`;
  const base: React.CSSProperties = { position: "absolute", left: x, top: y, fontFamily: TYPE, fontWeight: 800, fontSize: size, letterSpacing: "-0.06em", lineHeight: 0.86, color, whiteSpace: "nowrap", transformOrigin: "0 60%" };
  return (
    <>
      {p < 0.95 ? <div style={{ ...base, transform: tf, opacity: 0.3, filter: "blur(14px)", translate: "0 -40px" }}>{text}</div> : null}
      <div style={{ ...base, transform: tf, opacity: Math.min(1, p * 2), textShadow: shadow }}>{text}</div>
    </>
  );
};
// arc: a key word bent along the top of an ellipse, sweeping round as it lands
const Arc: React.FC<{ text: string; cx: number; cy: number; rx: number; ry: number; at: number; size?: number; color?: string; out?: number }> = ({ text, cx, cy, rx, ry, at, size = 170, color = BLUE, out = 1e9 }) => {
  const t = useT();
  const p = eo(t, at, at + 0.45);
  if (t < at || t > out) return null;
  const id = `arc-${text.replace(/\W/g, "")}-${Math.round(at * 100)}`;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs><path id={id} d={`M ${cx - rx} ${cy} A ${rx} ${ry} 0 1 1 ${cx + rx} ${cy}`} /></defs>
      <text fontFamily={TYPE} fontWeight={800} fontSize={size} letterSpacing="-5" fill={color} opacity={Math.min(1, p * 1.8)} style={{ filter: "drop-shadow(0 10px 30px rgba(0,0,0,0.4))" }}>
        <textPath href={`#${id}`} startOffset={`${lerp(28, 50, p)}%`} textAnchor="middle">{text}</textPath>
      </text>
    </svg>
  );
};
// glitch: a solid white word that snaps out with a colour split
const Glitch: React.FC<{ text: string; x: number; y: number; at: number; out: number; size?: number }> = ({ text, x, y, at, out, size = 300 }) => {
  const t = useT();
  const f = useCurrentFrame();
  if (t < at || t > out) return null;
  const j = t > out - 0.25 ? ((f * 37) % 9) - 4 : 0;
  const p = back(t, at, at + 0.25);
  const style = (c: string, dx: number): React.CSSProperties => ({ position: "absolute", left: x + dx, top: y, fontFamily: TYPE, fontWeight: 800, fontSize: size, letterSpacing: "-0.055em", color: c, whiteSpace: "nowrap", transform: `scale(${lerp(1.3, 1, p)})`, transformOrigin: "0 60%", textShadow: c === "#fff" ? shadow : undefined });
  return (
    <>
      {j ? <div style={{ ...style("#00E5FF", -j * 4), opacity: 0.8 }}>{text}</div> : null}
      {j ? <div style={{ ...style("#FF2D55", j * 4), opacity: 0.8 }}>{text}</div> : null}
      <div style={{ ...style("#fff", 0), clipPath: j ? `inset(${40 + j * 4}% 0 ${30 - j * 3}% 0)` : undefined }}>{text}</div>
    </>
  );
};
// numeral: a giant blue tip number that lands, then sits as a soft outline
const Numeral: React.FC<{ n: string; x: number; y: number; at: number; out?: number }> = ({ n, x, y, at, out = 1e9 }) => {
  const t = useT();
  const p = back(t, at, at + 0.35);
  const fade = eo(t, at + 1.4, at + 2.0);   // solid long enough to read, then a bold outline
  if (t < at || t > out) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, fontFamily: TYPE, fontWeight: 800, fontSize: 560, lineHeight: 0.8, letterSpacing: "-0.06em", color: fade < 1 ? BLUE : "transparent", WebkitTextStroke: `7px ${BLUE}`, opacity: lerp(1, 0.85, fade) * Math.min(1, p * 2), transform: `scale(${lerp(1.6, 1, p)}) rotate(${(1 - p) * -12}deg)`, transformOrigin: "30% 70%", textShadow: fade < 1 ? shadow : undefined }}>{n}</div>
  );
};
// check: "1 ✓" chips for the payoff
const Check: React.FC<{ n: string; x: number; y: number; at: number }> = ({ n, x, y, at }) => {
  const t = useT();
  const p = back(t, at, at + 0.25);
  if (t < at) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, display: "flex", alignItems: "center", gap: 18, transform: `scale(${lerp(0.6, 1, p)})`, opacity: Math.min(1, p * 2) }}>
      <span style={{ fontFamily: TYPE, fontWeight: 800, fontSize: 150, letterSpacing: "-0.05em", color: "#fff", textShadow: shadow }}>{n}</span>
      <svg width={110} height={110} viewBox="0 0 110 110"><circle cx={55} cy={55} r={50} fill={BLUE} /><path d="M32 57 l15 15 l32 -34" fill="none" stroke="#fff" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" /></svg>
    </div>
  );
};

// ---------- scenes (start, end in voice-over seconds) ----------
function OneScene() {
  const t = useT();
  const snap = t >= 9.32 ? 1.22 : 1;   // "Open on the moment": a hard punch-in
  return (
    <>
      <Clip src="skipreel/rt/lowangle_one.mp4" at={7.0} push={[1.0, 1.05]} span={2.3} zoom={snap} />
      <Finish />
      <Flash at={9.32} o={0.4} />
      <Numeral n="1" x={60} y={170} at={7.14} out={9.3} />
      <Punch text="SLOW." x={300} y={300} at={8.32} size={300} stretch={0.45} out={9.3} tilt={[6, -6, -2]} />
      <Punch text="THE MOMENT" x={70} y={300} at={9.9} size={210} tilt={[14, -12, -4]} />
      <Cut name="lowangle_one" at={7.0} from={8.3} to={8.66} push={[1.0, 1.05]} span={2.3} zoom={snap} />
      <Cut name="lowangle_one" at={7.0} from={9.88} to={10.24} push={[1.0, 1.05]} span={2.3} zoom={snap} />
      <Small text="you start" x={330} y={130} at={7.94} out={9.3} />
      <Small text="Open on" x={110} y={170} at={9.32} size={70} />
      <Small text="not the intro." x={120} y={860} at={10.66} size={70} strike={11.06} />
    </>
  );
}
// "Nothing moves": the picture stops dead from `at`
function FreezeFrom({ at }: { at: number }) {
  const t = useT();
  return t >= at ? <Still src="skipreel/frames/freeze_two.jpg" /> : null;
}
function ThreeScene() {
  const t = useT();
  const wall = eo(t, 19.1, 19.5);
  const stack: [string, number][] = [["PUT", 19.1], ["EVERY", 19.28], ["WORD", 19.78], ["ON", 20.08], ["SCREEN,", 20.24]];
  return (
    <>
      <Clip src="skipreel/rt/talk_three.mp4" at={11.75} push={[1.0, 1.06]} span={5.8} />
      <Finish />
      <AbsoluteFill style={{ background: "rgba(0,6,20,0.55)", opacity: wall }} />
      <Numeral n="3" x={70} y={170} at={16.68} out={17.58} />
      <Punch text="HEAR YOU." x={80} y={330} at={18.08} size={250} out={19.0} tilt={[10, -10, -3]} />
      {stack.map(([w, at], i) => <Punch key={w} text={w} x={[90, 560, 160, 900, 90][i]} y={[40, 170, 370, 520, 690][i]} at={at} size={[190, 190, 230, 190, 250][i]} color={i % 2 ? BLUE : "#fff"} tilt={[8, i % 2 ? 10 : -10, i % 2 ? 3 : -3]} out={20.9} />)}
      <Punch text="BIG" x={110} y={150} at={20.92} size={480} color="#fff" tilt={[16, -10, -4]} />
      <Punch text="AND BOLD." x={100} y={600} at={21.28} size={270} tilt={[12, 12, 3]} />
      <Cut name="talk_three" at={11.75} from={18.05} to={18.42} push={[1.0, 1.06]} span={5.8} />
      <Cut name="talk_three" at={11.75} from={20.9} to={21.62} push={[1.0, 1.06]} span={5.8} />
      <Small text="They can't" x={110} y={640} at={17.58} out={19.0} size={80} />
    </>
  );
}
function CtaScene() {
  const t = useT();
  const end = eo(t, 30.35, 30.75);
  return (
    <>
      <Clip src="skipreel/rt/phone_cta.mp4" at={25.1} push={[1.02, 1.1]} span={5.2} />
      <Finish />
      <Punch text="HOOK" x={130} y={170} at={25.66} size={420} out={27.8} tilt={[14, -14, -5]} />
      <Cut name="phone_cta" at={25.1} from={25.6} to={26.0} push={[1.02, 1.1]} span={5.2} />
      <Small text="Comment" x={110} y={140} at={25.34} size={80} out={27.8} />
      <Small text="and I'll send you" x={110} y={760} at={26.16} out={27.8} />
      <Punch text="THE FULL GUIDE" x={100} y={840} at={27.1} size={130} color="#fff" tilt={[8, 8, 2]} out={27.8} />
      <Small text="so your videos" x={110} y={170} at={27.84} size={70} out={30.3} />
      <Small text="never get" x={110} y={760} at={28.74} size={70} out={30.3} />
      <Glitch text="SKIPPED." x={100} y={840} at={29.42} out={30.3} size={170} />
      {/* the Breeders end card */}
      {t >= 30.3 ? (
        <AbsoluteFill style={{ background: BLUE, opacity: end, display: "flex", alignItems: "center", justifyContent: "center", gap: 34 }}>
          <div style={{ transform: `scale(${lerp(0.7, 1, back(t, 30.4, 30.9))})` }}><Emblem height={170} color="#fff" /></div>
          <div style={{ fontFamily: TYPE, fontWeight: 800, fontSize: 150, letterSpacing: "-0.05em", color: "#fff", opacity: eo(t, 30.55, 30.9) }}>Breeders</div>
        </AbsoluteFill>
      ) : null}
    </>
  );
}

type S = { a: number; b: number; body: React.ReactNode };
const CUTS = [
  { a: 14.25, b: 14.62, src: "skipreel/clips/typing.mp4", at: 14.25 - 2, word: "CHANGE", x: 130, y: 380 },
  { a: 14.62, b: 14.9, src: "skipreel/clips/overshoulder.mp4", at: 14.62 - 4, word: "THE SHOT", x: 180, y: 420 },
  { a: 14.9, b: 15.38, src: "skipreel/clips/wide.mp4", at: 14.9 - 7, word: "EVERY", x: 300, y: 380 },
  { a: 15.38, b: 15.72, src: "skipreel/rt/lowangle_one.mp4", at: 15.38 - 2, word: "SECOND", x: 160, y: 420 },
  { a: 15.72, b: 16.6, src: "skipreel/clips/overshoulder.mp4", at: 15.72 - 7, word: "OR TWO.", x: 200, y: 390 },
];
const SCENES: S[] = [
  // hook: the cat says it; "three seconds." arcs over the head, "they're gone." snaps away
  { a: 0, b: 4.65, body: (
    <>
      <Clip src="skipreel/rt/talk_hook.mp4" at={0} push={[1.04, 1.1]} span={4.6} />
      <Finish />
      <Arc text="three seconds." cx={800} cy={560} rx={520} ry={455} at={0.78} size={124} out={2.0} />
      <Cut name="talk_hook" at={0} from={0.78} to={1.12} push={[1.04, 1.1]} span={4.6} />
      <Small text="Your video gets" x={64} y={560} at={0.0} rot={-5} out={2.0} />
      <Small text="After that," x={80} y={880} at={2.04} size={58} rot={-3} out={3.9} />
      <Glitch text="they're gone." x={470} y={845} at={2.88} out={3.9} size={130} />
      <Small text="Here's why people" x={110} y={150} at={4.02} size={70} />
    </>
  ) },
  // SKIP: paws on the keyboard, the word slams in
  { a: 4.65, b: 5.55, body: (
    <>
      <Clip src="skipreel/clips/typing.mp4" at={4.65 - 0.5} push={[1.08, 1.16]} span={0.9} />
      <Finish />
      <Small text="Here's why people" x={110} y={150} at={4.65} size={70} />
      <Punch text="SKIP" x={520} y={380} at={4.70} size={340} />
      <Flash at={4.65} o={0.35} />
    </>
  ) },
  // and how to stop it: the wide room, slow dolly
  { a: 5.55, b: 7.05, body: (
    <>
      <Clip src="skipreel/clips/wide.mp4" at={5.55 - 3.0} push={[1.0, 1.06]} span={1.5} />
      <Finish />
      <Small text="and how to" x={120} y={300} at={5.62} />
      <Punch text="STOP IT." x={110} y={400} at={5.96} size={250} color="#fff" tilt={[10, 16, 4]} />
    </>
  ) },
  // 1 — you start slow (SLOW keeps stretching), then a snap zoom on "the moment"
  { a: 7.05, b: 11.75, body: <OneScene /> },
  // 2 — nothing moves (the picture freezes)
  { a: 11.75, b: 14.25, body: (
    <>
      <Clip src="skipreel/rt/talk_three.mp4" at={11.75} push={[1.0, 1.0]} />
      <FreezeFrom at={12.84} />
      <Finish />
      <Numeral n="2" x={70} y={170} at={11.94} out={12.84} />
      <Small text="Nothing" x={110} y={700} at={12.84} size={80} />
      <Punch text="MOVES." x={100} y={790} at={13.02} size={210} color="#fff" tilt={[0, 0, 0]} />
    </>
  ) },
  // change the shot every second or two: a cut on every word
  ...CUTS.map((c) => ({ a: c.a, b: c.b, body: (
    <>
      <Clip src={c.src} at={c.at} push={[1.12, 1.18]} span={0.5} />
      <Finish />
      <Punch text={c.word} x={c.x} y={c.y} at={c.a + 0.02} size={250} tilt={[12, -10, -4]} />
      <Flash at={c.a} o={0.25} />
    </>
  ) })),
  // 3 — they can't hear you; then every word on screen, big and bold
  { a: 16.6, b: 22.4, body: <ThreeScene /> },
  // and this video? it just did all three: quick replays of the three moments, ticked off
  { a: 22.4, b: 23.55, body: (
    <>
      <Clip src="skipreel/rt/talk_three.mp4" at={11.75} push={[1.05, 1.1]} span={1.2} />
      <Finish />
      <Small text="And this video?" x={110} y={160} at={22.52} size={84} />
    </>
  ) },
  { a: 23.55, b: 24.0, body: <><Clip src="skipreel/clips/typing.mp4" at={23.55 - 0.5} push={[1.2, 1.2]} /><Finish /><Check n="1" x={120} y={760} at={23.6} /><Flash at={23.55} o={0.3} /></> },
  { a: 24.0, b: 24.45, body: <><Still src="skipreel/frames/freeze_two.jpg" scale={1.08} /><Finish /><Check n="2" x={120} y={760} at={24.02} /><Flash at={24.0} o={0.3} /></> },
  { a: 24.45, b: 25.1, body: <><Clip src="skipreel/clips/wide.mp4" at={24.45 - 6} push={[1.15, 1.2]} /><Finish /><Check n="3" x={120} y={760} at={24.46} /><Flash at={24.45} o={0.3} /></> },
  // comment HOOK: the cat on the sofa with the phone, then the Breeders end card
  { a: 25.1, b: 31.5, body: <CtaScene /> },
];

export const SkipReel: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Audio src={staticFile("skipreel/audio/mix.wav")} />
    {SCENES.map((s, i) => {
      const from = Math.round(s.a * FPS);
      return (
        <Sequence key={i} from={from} durationInFrames={Math.round(s.b * FPS) - from}>
          <SceneStart.Provider value={from / FPS}>
            <AbsoluteFill>{s.body}</AbsoluteFill>
          </SceneStart.Provider>
        </Sequence>
      );
    })}
  </AbsoluteFill>
);
