// Coringa short - the assembled film body (everything after the map): the keyframe looks f08..f46 played in order.
// Within a run of shots that share a Scene the camera GLIDES from one keyframe camera to the next (one continuous move);
// where the Scene changes, the shot pushes in gently. Scene time t runs on, so water, rain and people keep moving.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { DowScene, LOOKS } from "../../dowleswaram/src/Look";
import { Sub } from "./Sub";

export const FPS = 30;
// [look id, seconds] - timed to the voice (vo_raw.mp3, 2026-11-24; schedule in D:/render/coringa/vo/sched.json)
export const BODY: [string, number][] = [
  ["f08", 1.159], ["f09", 1.054], ["f10", 1.054], ["f11", 1.357], ["f12", 1.357], ["f13", 1.357], ["f14", 1.357], ["f15", 2.434], ["f16", 1.739], ["f17", 1.739], ["f18", 1.739], ["f19", 2.221], ["f20", 2.019], ["f21", 2.221], ["f22", 2.427], ["f23", 2.913], ["f24", 1.183], ["f25", 1.657], ["f26", 1.517], ["f27", 2.427], ["f28", 1.517], ["f29", 1.812], ["f30", 1.812], ["f31", 1.648], ["f32", 1.648], ["f33", 4.068], ["f34", 2.542], ["f35", 2.955], ["f36", 3.545], ["f37", 1.875], ["f38", 1.705], ["f39", 2.677], ["f40", 2.677], ["f41", 2.677], ["f42", 5.18], ["f43a", 2.5], ["f43", 1.64], ["f44", 3.3], ["f45", 3.3], ["f46", 4.97],
];
export const BODY_FRAMES = Math.round(BODY.reduce((a, [, d]) => a + d, 0) * FPS);
const START = BODY.reduce<number[]>((a, [, d], i) => [...a, i ? a[i - 1] + BODY[i - 1][1] : 0], []);
const ss = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const look = (id: string) => LOOKS.find((l) => l.id === id)!;
const camOf = (id: string, t: number) => { const L = look(id); return L.camFn ? L.camFn(t) : L.cam; };

export const CorBody: React.FC = () => {
  const s = useCurrentFrame() / useVideoConfig().fps;
  let i = 0; while (i < BODY.length - 1 && s >= START[i + 1]) i++;
  const [id, d] = BODY[i], L = look(id), k = (s - START[i]) / d, t = (L.t ?? 2) + (s - START[i]);
  const next = BODY[i + 1] ? look(BODY[i + 1][0]) : null;
  let cam = camOf(id, t);
  if (next && next.Scene === L.Scene && !L.camFn && !next.camFn) {
    const c2 = next.cam, e = ss(0, 1, k);           // glide to the next keyframe camera
    cam = cam.map((v, j) => v + (c2[j] - v) * e);
  } else if (!L.camFn) {
    // never static: push 20% toward the target and arc ~10 degrees around it over the shot
    // capped so a long shot never swings into a building: at most a 4 m push and ~1.5 m sideways
    const e = ss(0, 1, k), D = Math.hypot(cam[0] - cam[3], cam[1] - cam[4], cam[2] - cam[5]);
    const push = Math.min(0.2, 4 / D) * e, ang = (i % 2 ? 1 : -1) * Math.min(0.18, 1.5 / D) * (e - 0.5) * 2;
    const dx = cam[0] - cam[3], dz = cam[2] - cam[5], ca = Math.cos(ang), sa = Math.sin(ang);
    const rx = dx * ca - dz * sa, rz = dx * sa + dz * ca;
    cam = [cam[3] + rx * (1 - push), cam[4] + (cam[1] - cam[4]) * (1 - push), cam[5] + rz * (1 - push), cam[3], cam[4], cam[5], cam[6], cam[7] ?? 0];
  }
  const o = Math.min(ss(0, 0.12, k), 1 - ss(0.9, 1, k));
  return (
    <AbsoluteFill style={{ background: "#9AA0A4" }}>
      <DowScene L={L} cam={cam} t={t} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 58%, rgba(8,10,14,0.3) 100%)" }} />
      <div style={{ position: "absolute", inset: 0, opacity: o }}>{L.overlay ?? null}</div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 70, textAlign: "center", fontFamily: "Inter, Geist, sans-serif", fontWeight: 600, fontSize: 26, color: "rgba(255,255,255,0.75)" }}>kathavitu</div>
    </AbsoluteFill>
  );
};

// ---------- the caption track: one line per spoken phrase, timed to the voice (rendered once per phrase, burned in by ffmpeg) ----------
export const CAPS: [number, number, string][] = [[0.25, 1.65, "Naalugu vela mandilo…"], [1.75, 3.27, "*iravai mandhe* migilaaru."], [3.37, 4.89, "Idhi ekkado katha kaadhu…"], [4.99, 6.49, "mana *Kakinada pakkane*…"], [6.59, 8.0, "*Korangi* lo jarigindhi."], [8.1, 10.85, "Okappudu Korangi *pedda revu*."], [10.96, 13.14, "Calcutta nunchi *Trincomalee* varaku…"], [13.24, 16.41, "*pedda odalu* baagu chese chotu *idhokkate*."], [16.51, 18.37, "Injaram lo nesina *battalu*…"], [18.47, 19.67, "*vadla basthaalu*…"], [19.77, 21.84, "ee revu nunche *odallo* vellevi."], [21.94, 23.26, "*1787*, May nela."], [23.36, 27.1, "Eeshaanyam nunchi *thufaanu gaali*…"], [27.2, 29.49, "*aaru rojulu* aagakunda veechindhi."], [29.59, 30.67, "May 20 poddhunna…"], [30.77, 33.38, "samudhram *paiki levadam* modhalaindhi."], [33.48, 35.95, "Janam *illa paikappula* meedhaki ekkaaru."], [36.05, 37.22, "Padakondu gantalaki…"], [37.32, 39.38, "samudhram *padhihenu adugulu* lechi…"], [39.48, 41.29, "*oori meedhaki* dhoosukochindhi."], [41.39, 42.18, "Anni illu…"], [42.28, 44.13, "*okesaari* koolipoyaayi."], [44.23, 46.39, "Akkade unna oka *aanglEyudu* raasaadu…"], [46.48, 49.59, "naalugu vela mandilo *iravai mandhe* bathikaarani."], [49.69, 51.69, "Korangi *malli lechindhi*."], [51.79, 54.76, "*1802* lo kottha dock kattaaru…"], [54.86, 56.51, "*odalu malli* vachaayi."], [56.61, 60.16, "Kaani *1839*, November 16 raathri…"], [60.26, 63.12, "*samudhram malli* vachindhi."], [63.22, 66.0, "Hope Island lighthouse *thalupu baddhalaindhi*."], [66.1, 67.36, "Thellaaresariki…"], [67.46, 69.62, "aa dheevi meedha *aidhu shavaalu*."], [69.72, 71.29, "Odalni *maila dhooram*…"], [71.39, 73.2, "*adavilloki* visiresindhi."], [73.3, 76.03, "Eesaari Korangi *malli levaledhu*."], [76.13, 78.12, "*Isuka* revuni moosesindhi…"], [78.22, 81.23, "vyaapaaram mottham *Kakinada ki* maaripoyindhi."], [81.33, 84.13, "Eeroju manam choosthunna *Kakinada port*…"], [84.23, 86.41, "Korangi *koolipoyaake* edhigindhi."], [86.51, 88.89, "Naalugu vela mandhi unna aa ooru…"], [88.99, 90.55, "ippudu *mada adavulu*."], [90.65, 91.44, "Asalu…"], [91.54, 92.92, "mana dheshamlone *athipedda*…"], [93.02, 95.43, "revu pattana *vinaashanam idhenaa*?"], [95.53, 97.15, "*Entha mandhi* chanipoyaaru?"], [97.25, 98.37, "*Poortthi katha*…"], [98.47, 100.82, "repu saayantram mana *YouTube* channel lo."]];
export const CorCapSheet: React.FC = () => {
  const f = useCurrentFrame(), c = CAPS[Math.min(f, CAPS.length - 1)];
  return <AbsoluteFill><Sub text={c[2]} /></AbsoluteFill>;
};
