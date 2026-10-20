// "Tempo": an original landing page (an AI calendar that plans your week) for the Framer build film — the
// reference template (new references/videos/threadsdownloader.com_*.mp4) with our own brand, product and content.
// Every section is 1440 wide; `k` (0..1) builds it on (used when we show it being made in Framer).
import React from "react";
import { Shader } from "./shader";

export const S = { ink: "#0E0F12", ink2: "#3B3D44", sub: "#7B7E87", line: "#E8E8EC", bg: "#FAFAF8", card: "#FFFFFF", accent: "#FF5A1F", blue: "#2443FF", soft: "#F2F2EF" };
export const T = "'Inter Tight', Inter, sans-serif";
export const UI = "Inter, sans-serif";
export const MONO = "'Geist Mono', monospace";
export const SW = 1440;
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const st = (k: number, i: number, n = 6) => clamp(k * (n + 2) / 2 - i * 0.5); // stagger child i
const rise = (k: number, d = 30): React.CSSProperties => ({ opacity: clamp(k * 1.5), transform: `translateY(${(1 - k) * d}px)` });

export const TempoMark: React.FC<{ size: number; color?: string }> = ({ size, color = S.accent }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <circle cx={12} cy={12} r={10} fill={color} />
    <path d="M12 6.5V12l3.6 2.2" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" fill="none" />
  </svg>
);
const H2: React.FC<{ children: React.ReactNode; sub?: string; k: number; align?: "center" | "left"; color?: string; subColor?: string }> = ({ children, sub, k, align = "center", color = S.ink, subColor = S.sub }) => (
  <div style={{ textAlign: align, ...rise(k) }}>
    <div style={{ fontFamily: T, fontWeight: 500, fontSize: 56, letterSpacing: "-0.035em", lineHeight: 1.08, color }}>{children}</div>
    {sub ? <div style={{ fontFamily: UI, fontSize: 18, color: subColor, marginTop: 14 }}>{sub}</div> : null}
  </div>
);
const Btn: React.FC<{ children: React.ReactNode; dark?: boolean; ghost?: boolean }> = ({ children, dark, ghost }) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "13px 22px", borderRadius: 10, fontFamily: UI, fontSize: 16, fontWeight: 600, background: ghost ? "transparent" : dark ? S.ink : S.accent, color: ghost ? S.ink : "#fff", border: ghost ? `1px solid ${S.line}` : "none" }}>{children}</span>
);
const Sec: React.FC<{ h: number; bg?: string; children: React.ReactNode }> = ({ h, bg = S.bg, children }) => (
  <div style={{ position: "relative", width: SW, height: h, background: bg, overflow: "hidden", fontFamily: UI, color: S.ink }}>{children}</div>
);

// ---------- the product: a week view ----------
const EV: [number, number, number, string, string][] = [
  [0, 1, 1.5, "Deep work", "#FFE3D6"], [0, 3, 1, "Design sync", "#DDE3FF"], [1, 0.5, 1, "Standup", "#E3F6E8"], [1, 2, 2, "Focus · launch", "#FFE3D6"],
  [2, 1, 1, "1:1 Maya", "#DDE3FF"], [2, 3, 1.5, "Deep work", "#FFE3D6"], [3, 0.5, 2, "Focus · copy", "#FFE3D6"], [3, 3, 1, "Review", "#F3E3FF"],
  [4, 1, 1, "Gym", "#E3F6E8"], [4, 2.5, 1.5, "Planning", "#DDE3FF"],
];
export const WeekApp: React.FC<{ w: number; k?: number }> = ({ w, k = 1 }) => {
  const s = w / 1100;
  return (
    <div style={{ width: w, height: 640 * s, borderRadius: 16 * s, background: "#fff", boxShadow: "0 30px 80px rgba(20,25,60,0.16), 0 0 0 1px rgba(0,0,0,0.05)", overflow: "hidden", fontFamily: UI, display: "flex" }}>
      <div style={{ width: 200 * s, borderRight: `1px solid ${S.line}`, padding: 18 * s, fontSize: 13 * s, color: S.ink2 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 * s, fontWeight: 700, fontSize: 15 * s, color: S.ink }}><TempoMark size={18 * s} />Tempo</div>
        {["Today", "This week", "Focus time", "Meetings", "Insights"].map((l, i) => (
          <div key={l} style={{ marginTop: (i ? 6 : 22) * s, padding: `${8 * s}px ${10 * s}px`, borderRadius: 8 * s, background: i === 1 ? "#FFF0E9" : undefined, color: i === 1 ? S.accent : S.ink2, fontWeight: i === 1 ? 600 : 400 }}>{l}</div>
        ))}
        <div style={{ marginTop: 26 * s, padding: 12 * s, borderRadius: 10 * s, background: S.soft, fontSize: 12 * s, lineHeight: 1.5 }}>
          <div style={{ fontWeight: 600, color: S.ink }}>✦ Tempo AI</div>Moved 3 meetings to protect 6h of focus.
        </div>
      </div>
      <div style={{ flex: 1, padding: 18 * s }}>
        <div style={{ display: "flex", alignItems: "center", fontSize: 13 * s, color: S.sub }}>
          <span style={{ fontFamily: T, fontSize: 20 * s, fontWeight: 600, color: S.ink }}>June 8 – 12</span>
          <span style={{ marginLeft: "auto", padding: `${6 * s}px ${12 * s}px`, borderRadius: 8 * s, background: S.ink, color: "#fff", fontWeight: 600 }}>✦ Plan my week</span>
        </div>
        <div style={{ display: "flex", marginTop: 14 * s, fontSize: 12 * s, color: S.sub }}>
          {["Mon", "Tue", "Wed", "Thu", "Fri"].map((d) => <div key={d} style={{ flex: 1, paddingLeft: 6 * s }}>{d}</div>)}
        </div>
        <div style={{ position: "relative", height: 500 * s, marginTop: 8 * s, backgroundImage: `linear-gradient(${S.line} 1px, transparent 1px)`, backgroundSize: `100% ${100 * s}px` }}>
          {EV.map(([d, y, h, l, c], i) => {
            const kk = clamp(k * 12 - i);
            return (
              <div key={i} style={{ position: "absolute", left: `calc(${d * 20}% + ${4 * s}px)`, width: `calc(20% - ${8 * s}px)`, top: y * 100 * s + 4 * s, height: h * 100 * s - 8 * s, borderRadius: 8 * s, background: c, padding: 8 * s, boxSizing: "border-box", fontSize: 12 * s, fontWeight: 600, color: S.ink, opacity: kk, transform: `scale(${0.9 + 0.1 * kk})` }}>{l}</div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ---------- sections ----------
export type HeroOpt = { wire?: boolean; shader?: number; lang?: "en" | "es" | "ja"; accent?: string; font?: string };
const COPY = {
  en: ["Plan less.", "Do more.", "Tempo is the AI calendar that plans your week around what matters —", "focus time first, meetings where they fit.", "Start free →"],
  es: ["Planifica menos.", "Haz más.", "Tempo es el calendario con IA que organiza tu semana según lo que importa —", "primero el foco, las reuniones donde encajen.", "Empieza gratis →"],
  ja: ["計画は少なく。", "成果は多く。", "Tempo は、大切なことを軸に一週間を組み立てる AI カレンダー。", "集中時間を先に、会議は空いた場所へ。", "無料で始める →"],
};
const Wire: React.FC<{ w: number; h: number; r?: number; style?: React.CSSProperties }> = ({ w, h, r = 8, style }) => <div style={{ width: w, height: h, borderRadius: r, background: "#E4E4E0", ...style }} />;
export const Hero: React.FC<{ k?: number; o?: HeroOpt }> = ({ k = 1, o = {} }) => {
  const c = COPY[o.lang ?? "en"], acc = o.accent ?? S.accent, font = o.font ?? T, dark = o.shader !== undefined;
  if (o.wire)
    return (
      <Sec h={1060}>
        <div style={{ display: "flex", alignItems: "center", padding: "62px 56px 0", gap: 34 }}><Wire w={140} h={28} /><span style={{ marginLeft: "auto", display: "flex", gap: 24 }}>{[0, 1, 2, 3, 4].map((i) => <Wire key={i} w={70} h={14} />)}</span><Wire w={120} h={44} r={10} /></div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18, marginTop: 90 }}><Wire w={520} h={80} r={12} /><Wire w={420} h={80} r={12} /><Wire w={640} h={18} style={{ marginTop: 14 }} /><Wire w={520} h={18} /><span style={{ display: "flex", gap: 12, marginTop: 14 }}><Wire w={150} h={48} r={10} /><Wire w={150} h={48} r={10} /></span></div>
        <div style={{ position: "absolute", left: 120, right: 120, top: 640, height: 520, borderRadius: 28, background: "#EDEDEA", border: "2px dashed #CFCFCA" }} />
      </Sec>
    );
  return (
  <Sec h={1060}>
    {dark ? <div style={{ position: "absolute", inset: 0 }}><Shader w={SW} h={1060} t={o.shader ?? 0} palette="ember" seed={2} scale={1.3} /><div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(12,5,3,0.15), rgba(12,5,3,0.55))" }} /></div> : null}
    <div style={{ position: "relative", height: 40, background: S.ink, color: "#fff", fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>✦ New: Tempo AI now plans your whole team's week <span style={{ color: S.accent }}>→</span></div>
    <div style={{ position: "relative", display: "flex", alignItems: "center", padding: "22px 56px", color: dark ? "#fff" : S.ink, ...rise(st(k, 0)) }}>
      <span style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: T, fontWeight: 600, fontSize: 24 }}><TempoMark size={28} />Tempo</span>
      <span style={{ marginLeft: "auto", display: "flex", gap: 34, fontSize: 15, opacity: 0.8 }}>{["Product", "Teams", "Integrations", "Pricing", "Changelog"].map((l) => <span key={l}>{l}</span>)}</span>
      <span style={{ marginLeft: 34 }}><Btn dark>Get Tempo</Btn></span>
    </div>
    <div style={{ position: "relative", textAlign: "center", marginTop: 70, ...rise(st(k, 1), 50) }}>
      <div style={{ fontFamily: font, fontWeight: 500, fontSize: o.lang === "ja" ? 76 : 84, letterSpacing: o.lang === "ja" ? "0" : "-0.045em", lineHeight: 1.05, color: dark ? "#fff" : S.ink }}>{c[0]}<br />{c[1]}</div>
      <div style={{ fontSize: 20, color: dark ? "rgba(255,255,255,0.8)" : S.sub, marginTop: 22, lineHeight: 1.5 }}>{c[2]}<br />{c[3]}</div>
      <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 30 }}><span style={{ display: "inline-flex", padding: "13px 22px", borderRadius: 10, fontFamily: UI, fontSize: 16, fontWeight: 600, background: acc, color: "#fff" }}>{c[4]}</span><span style={{ display: "inline-flex", padding: "13px 22px", borderRadius: 10, fontFamily: UI, fontSize: 16, fontWeight: 600, color: dark ? "#fff" : S.ink, border: `1px solid ${dark ? "rgba(255,255,255,0.4)" : S.line}` }}>{o.lang === "ja" ? "デモを見る" : o.lang === "es" ? "Ver demo" : "Watch demo"}</span></div>
    </div>
    <div style={{ position: "absolute", left: 120, right: 120, top: 640, height: 520, borderRadius: 28, background: "linear-gradient(120deg, #FFD9C7 0%, #FFF3EC 40%, #DDE3FF 100%)", ...rise(st(k, 2), 80) }}>
      <div style={{ position: "absolute", left: 50, top: 50 }}><WeekApp w={1100} k={clamp(k * 2 - 1)} /></div>
    </div>
  </Sec>
  );
};
const LOGOS = ["Lumen", "Northwind", "Kite", "Vesta", "Orbital", "Halo", "Fable", "Arcadia"];
export const Logos: React.FC<{ k?: number }> = ({ k = 1 }) => (
  <Sec h={360}>
    <div style={{ textAlign: "center", fontSize: 15, color: S.sub, paddingTop: 70, ...rise(st(k, 0)) }}>Trusted by 40,000+ teams who protect their time</div>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, padding: "36px 200px 0" }}>
      {LOGOS.map((l, i) => (
        <div key={l} style={{ height: 76, borderRadius: 12, background: S.card, border: `1px solid ${S.line}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontFamily: T, fontWeight: 600, fontSize: 24, letterSpacing: "-0.02em", color: S.ink2, ...rise(st(k, i * 0.5 + 1, 6), 20) }}>
          <span style={{ width: 20, height: 20, borderRadius: i % 2 ? 4 : 10, background: S.ink2, transform: i % 3 === 2 ? "rotate(45deg)" : undefined }} />{l}
        </div>
      ))}
    </div>
  </Sec>
);
export const Compare: React.FC<{ k?: number }> = ({ k = 1 }) => (
  <Sec h={760}>
    <div style={{ paddingTop: 80 }}><H2 k={st(k, 0)} sub="Your calendar fills itself. Your best hours disappear. Here's the difference.">Calendars without a plan</H2></div>
    <div style={{ display: "flex", gap: 0, margin: "56px auto 0", width: 960, borderRadius: 20, overflow: "hidden", border: `1px solid ${S.line}`, background: S.card, ...rise(st(k, 1), 50) }}>
      {[["Old way", "Booked by everyone else.", "Your week is decided by whoever books first.", ["Back-to-back meetings", "Focus time at 9pm", "Constant rescheduling", "No idea where time went"], false],
        ["With Tempo", "Planned around you.", "Tempo protects your focus and fits the rest around it.", ["Focus blocks, defended", "Meetings batched smartly", "Auto-reschedule in a click", "Weekly time insights"], true]].map(([tag, h, p, items, on]) => (
        <div key={tag as string} style={{ flex: 1, padding: 40, background: on ? "#fff" : S.soft }}>
          <span style={{ fontSize: 13, padding: "5px 12px", borderRadius: 999, background: on ? "#FFF0E9" : "#E4E4E0", color: on ? S.accent : S.sub, fontWeight: 600 }}>{tag as string}</span>
          <div style={{ fontFamily: T, fontSize: 30, fontWeight: 500, letterSpacing: "-0.02em", marginTop: 22, color: on ? S.ink : S.sub }}>{h as string}</div>
          <div style={{ fontSize: 16, color: S.sub, marginTop: 10, lineHeight: 1.5 }}>{p as string}</div>
          {(items as string[]).map((it) => (
            <div key={it} style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 18, fontSize: 17, color: on ? S.ink : S.sub }}>
              <span style={{ width: 22, height: 22, borderRadius: 11, background: on ? S.accent : "#C9C9C4", color: "#fff", fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center" }}>{on ? "✓" : "×"}</span>{it}
            </div>
          ))}
        </div>
      ))}
    </div>
  </Sec>
);
export const Steps: React.FC<{ k?: number }> = ({ k = 1 }) => (
  <Sec h={720} bg={S.soft}>
    <div style={{ paddingTop: 80 }}><H2 k={st(k, 0)} sub="Connect once. Tempo does the planning from then on.">Your week, planned in<br />3 simple steps</H2></div>
    <div style={{ display: "flex", gap: 20, padding: "56px 120px 0" }}>
      {[["01", "Connect your calendars", "Google, Outlook and iCloud in one view."], ["02", "Set your priorities", "Tell Tempo what matters this week."], ["03", "Let Tempo plan", "Focus, meetings and breaks — placed for you."]].map(([n, h, p], i) => (
        <div key={n} style={{ flex: 1, height: 330, borderRadius: 20, background: S.card, border: `1px solid ${S.line}`, padding: 32, boxSizing: "border-box", position: "relative", ...rise(st(k, i + 1, 4), 40) }}>
          <div style={{ fontFamily: T, fontSize: 64, fontWeight: 500, letterSpacing: "-0.04em", color: i === 0 ? S.ink : "#D0D0CC" }}>{n}</div>
          <div style={{ position: "absolute", left: 32, right: 32, bottom: 32 }}>
            <div style={{ fontSize: 13, color: S.sub, fontFamily: MONO }}>STEP {n}</div>
            <div style={{ fontFamily: T, fontSize: 26, fontWeight: 500, marginTop: 8, letterSpacing: "-0.02em" }}>{h}</div>
            <div style={{ fontSize: 16, color: S.sub, marginTop: 8 }}>{p}</div>
            <div style={{ height: 4, borderRadius: 2, background: S.line, marginTop: 20 }}><div style={{ width: `${[100, 60, 25][i]}%`, height: "100%", borderRadius: 2, background: S.accent }} /></div>
          </div>
        </div>
      ))}
    </div>
  </Sec>
);
export const Bento: React.FC<{ k?: number }> = ({ k = 1 }) => {
  const Card: React.FC<{ i: number; title: string; sub: string; style: React.CSSProperties; children?: React.ReactNode }> = ({ i, title, sub, style, children }) => (
    <div style={{ position: "absolute", borderRadius: 22, background: S.card, border: `1px solid ${S.line}`, overflow: "hidden", ...style, ...rise(st(k, i + 1, 5), 40) }}>
      <div style={{ position: "absolute", left: 28, bottom: 26 }}><div style={{ fontFamily: T, fontSize: 24, fontWeight: 500, letterSpacing: "-0.02em" }}>{title}</div><div style={{ fontSize: 15, color: S.sub, marginTop: 6 }}>{sub}</div></div>
      {children}
    </div>
  );
  return (
    <Sec h={1020}>
      <div style={{ padding: "80px 120px 0" }}><H2 k={st(k, 0)} align="left" sub="Everything a planner does — without the planner.">Designed for deep work.<br />Built for busy teams.</H2></div>
      <div style={{ position: "absolute", left: 120, right: 120, top: 330, height: 640 }}>
        <Card i={0} title="Focus, defended" sub="Tempo guards your best hours." style={{ left: 0, top: 0, width: 580, height: 310 }}>
          <div style={{ position: "absolute", left: 28, top: 30, right: 28, display: "flex", gap: 6, alignItems: "flex-end", height: 140 }}>
            {[40, 70, 100, 85, 30, 55, 95, 60, 25, 75].map((v, j) => <div key={j} style={{ flex: 1, height: `${v * clamp(k * 2 - 0.5)}%`, borderRadius: 6, background: j === 2 || j === 6 ? S.accent : "#FFD9C7" }} />)}
          </div>
        </Card>
        <Card i={1} title="Smart rescheduling" sub="Conflicts solved in one click." style={{ left: 600, top: 0, width: 600, height: 310 }}>
          <div style={{ position: "absolute", left: 28, top: 30, right: 28, display: "grid", gap: 10 }}>
            {[["Design sync", "Tue 2:00 → Thu 11:00"], ["1:1 Maya", "Wed 4:30 → Wed 3:00"], ["Review", "Fri 9:00 → Thu 4:00"]].map(([a, b]) => (
              <div key={a} style={{ display: "flex", alignItems: "center", padding: "12px 16px", borderRadius: 12, background: S.soft, fontSize: 15 }}><b style={{ fontWeight: 600 }}>{a}</b><span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 13, color: S.sub }}>{b}</span></div>
            ))}
          </div>
        </Card>
        <Card i={2} title="Time insights" sub="See exactly where the week went." style={{ left: 0, top: 330, width: 390, height: 310 }}>
          <svg width={334} height={150} style={{ position: "absolute", left: 28, top: 30 }}>
            <circle cx={75} cy={75} r={58} fill="none" stroke="#EEE" strokeWidth={18} />
            <circle cx={75} cy={75} r={58} fill="none" stroke={S.accent} strokeWidth={18} strokeDasharray={`${364 * 0.62 * clamp(k * 2 - 0.6)} 364`} transform="rotate(-90 75 75)" strokeLinecap="round" />
            <text x={75} y={83} textAnchor="middle" fontFamily={T} fontSize={28} fontWeight={600} fill={S.ink}>62%</text>
            <text x={170} y={60} fontFamily={UI} fontSize={14} fill={S.sub}>Focus</text><text x={170} y={84} fontFamily={T} fontSize={24} fontWeight={600} fill={S.ink}>24.5h</text>
          </svg>
        </Card>
        <Card i={3} title="Team availability" sub="Find a slot everyone loves." style={{ left: 410, top: 330, width: 390, height: 310 }}>
          <div style={{ position: "absolute", left: 28, top: 34, display: "flex" }}>
            {["#FFB38A", "#8FA3FF", "#7FD6A0", "#F0A3E3", "#FFD36B"].map((c, j) => <span key={c} style={{ width: 54, height: 54, borderRadius: 27, background: c, border: "3px solid #fff", marginLeft: j ? -14 : 0 }} />)}
          </div>
          <div style={{ position: "absolute", left: 28, top: 110, padding: "10px 16px", borderRadius: 12, background: "#FFF0E9", color: S.accent, fontWeight: 600, fontSize: 15 }}>✦ Best slot: Thu 11:00</div>
        </Card>
        <Card i={4} title="Works everywhere" sub="Web, desktop and mobile." style={{ left: 820, top: 330, width: 380, height: 310 }}>
          <div style={{ position: "absolute", right: 30, top: 26, width: 120, height: 170, borderRadius: 18, background: S.ink, padding: 10, boxSizing: "border-box" }}>
            {[0, 1, 2].map((j) => <div key={j} style={{ height: 34, borderRadius: 8, marginTop: j ? 8 : 6, background: ["#FFE3D6", "#DDE3FF", "#E3F6E8"][j] }} />)}
          </div>
        </Card>
      </div>
    </Sec>
  );
};
const APPS: [string, string][] = [["Gmail", "#EA4335"], ["Slack", "#4A154B"], ["Zoom", "#2D8CFF"], ["Notion", "#111"], ["Linear", "#5E6AD2"], ["Figma", "#F24E1E"]];
export const Hub: React.FC<{ k?: number }> = ({ k = 1 }) => (
  <Sec h={760} bg="#141416">
    <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)", backgroundSize: "48px 48px" }} />
    <div style={{ position: "relative", paddingTop: 80 }}><H2 k={st(k, 0)} color="#fff" subColor="rgba(255,255,255,0.55)" sub="Tempo connects to the tools you already live in.">Every tool, one timeline</H2></div>
    <svg width={SW} height={760} style={{ position: "absolute", inset: 0 }}>
      {APPS.map((_, i) => {
        const left = i < 3, j = i % 3, x = left ? 300 : 1140, y = 380 + j * 120;
        const d = left ? `M${x + 34} ${y} H520 Q560 ${y} 560 ${y - (y - 470) * 0.5} V470 H600` : `M${x - 34} ${y} H920 Q880 ${y} 880 ${y - (y - 470) * 0.5} V470 H840`;
        return <path key={i} d={d} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={2} pathLength={1} strokeDasharray={`${clamp(k * 2 - 0.4 - j * 0.1)} 1`} />;
      })}
    </svg>
    {APPS.map(([n, c], i) => {
      const left = i < 3, j = i % 3;
      return <div key={n} style={{ position: "absolute", left: (left ? 300 : 1140) - 34, top: 380 + j * 120 - 34, width: 68, height: 68, borderRadius: 18, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 10px 24px rgba(0,0,0,0.4)", ...rise(st(k, j + 1, 4), 20) }} data-c={c}><AppLogo name={n} size={40} /></div>;
    })}
    <div style={{ position: "absolute", left: 600, top: 330, width: 240, height: 290, borderRadius: 18, background: "#fff", padding: 18, boxSizing: "border-box", boxShadow: "0 30px 70px rgba(0,0,0,0.5)", ...rise(st(k, 1, 3), 30) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 700, fontSize: 15 }}><TempoMark size={18} />Today</div>
      {[["9:00", "Deep work", "#FFE3D6"], ["11:00", "Design sync", "#DDE3FF"], ["13:00", "Lunch", "#E3F6E8"], ["14:00", "Focus · launch", "#FFE3D6"]].map(([a, b, c]) => (
        <div key={a} style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 12, fontSize: 13 }}><span style={{ fontFamily: MONO, color: S.sub, width: 40 }}>{a}</span><span style={{ flex: 1, padding: "8px 10px", borderRadius: 8, background: c, fontWeight: 600 }}>{b}</span></div>
      ))}
    </div>
  </Sec>
);
export const Stats: React.FC<{ k?: number }> = ({ k = 1 }) => {
  const D: [string, string, string, string][] = [["Hours saved / week", "6.4h", "PER PERSON", "#FF5A1F"], ["Focus time", "+38%", "AVERAGE GAIN", "#2443FF"], ["Meetings moved", "1.2M", "THIS MONTH", "#14A34A"], ["Teams", "40,000+", "WORLDWIDE", "#A23CFF"],
    ["Calendars synced", "2.8M", "GOOGLE · OUTLOOK", "#FF5A1F"], ["Planning accuracy", "94%", "ON-TIME WEEKS", "#2443FF"], ["Setup", "2 min", "TO FIRST PLAN", "#14A34A"], ["Rating", "4.9★", "12K REVIEWS", "#A23CFF"]];
  return (
    <Sec h={700}>
      <div style={{ padding: "80px 120px 0" }}><H2 k={st(k, 0)} align="left" sub="Real numbers from teams planning with Tempo.">Time, measured</H2></div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 0, margin: "44px 120px 0", border: `1px solid ${S.line}`, borderRadius: 18, overflow: "hidden", background: S.card }}>
        {D.map(([a, b, c, col], i) => (
          <div key={a} style={{ padding: 26, height: 150, borderRight: i % 4 < 3 ? `1px solid ${S.line}` : undefined, borderTop: i >= 4 ? `1px solid ${S.line}` : undefined, ...rise(st(k, i * 0.5 + 1, 6), 16) }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, fontWeight: 500 }}><span style={{ width: 18, height: 18, borderRadius: 5, background: col }} />{a}</div>
            <div style={{ fontFamily: T, fontSize: 40, fontWeight: 500, letterSpacing: "-0.03em", marginTop: 26 }}>{b}</div>
            <div style={{ fontFamily: MONO, fontSize: 11, color: S.sub, marginTop: 6 }}>{c}</div>
          </div>
        ))}
      </div>
    </Sec>
  );
};
export const Quote: React.FC<{ k?: number }> = ({ k = 1 }) => (
  <Sec h={620}>
    <div style={{ paddingTop: 80 }}><H2 k={st(k, 0)}>Loved by people who make things</H2></div>
    <div style={{ display: "flex", gap: 20, padding: "50px 120px 0", ...rise(st(k, 1, 3), 40) }}>
      <div style={{ flex: 3, borderRadius: 20, background: S.soft, padding: 40, fontFamily: T, fontSize: 30, lineHeight: 1.4, letterSpacing: "-0.015em" }}>
        <div style={{ fontFamily: UI, fontSize: 15, fontWeight: 700, marginBottom: 20 }}>◆ Northwind</div>
        "I used to spend Monday mornings shuffling my calendar. Now Tempo plans the week before I open my laptop — and I finally get four real hours of focus a day."
        <div style={{ fontFamily: UI, fontSize: 15, color: S.sub, marginTop: 24 }}><b style={{ color: S.ink }}>Leah Okafor</b> · Head of Product</div>
      </div>
      {[0, 1].map((j) => <div key={j} style={{ width: 24, borderRadius: 12, background: S.soft, opacity: 0.6 - j * 0.25 }} />)}
    </div>
  </Sec>
);
export const Band: React.FC<{ k?: number }> = ({ k = 1 }) => (
  <Sec h={760} bg={S.blue}>
    <div style={{ padding: "80px 120px 0" }}><H2 k={st(k, 0)} align="left" color="#fff" subColor="rgba(255,255,255,0.7)">Most calendars just store events.<br />Tempo plans them.</H2></div>
    <div style={{ display: "flex", margin: "50px 120px 0", height: 400, borderRadius: 18, overflow: "hidden", background: "#fff" }}>
      {[["01", "Endless meetings", "Calls stack up until the day is gone."], ["02", "Lost focus", "Deep work gets pushed to the evening."], ["03", "Manual juggling", "Rescheduling eats an hour a day."], ["04", "No visibility", "Nobody knows where the week went."]].map(([n, h, p], i) => (
        <div key={n} style={{ flex: 1, position: "relative", padding: 26, borderRight: i < 3 ? `1px solid ${S.line}` : undefined, background: i === 0 ? S.soft : "#fff", ...rise(st(k, i + 1, 5), 30) }}>
          <div style={{ fontFamily: T, fontSize: 40, fontWeight: 500, color: i === 0 ? S.ink : "#C9C9C4" }}>{n}</div>
          <div style={{ position: "absolute", left: 26, right: 26, bottom: 26 }}><div style={{ fontFamily: T, fontSize: 22, fontWeight: 500 }}>{h}</div><div style={{ fontSize: 15, color: S.sub, marginTop: 8, lineHeight: 1.45 }}>{p}</div></div>
        </div>
      ))}
    </div>
  </Sec>
);
const FAQS = ["Does Tempo work with Google and Outlook?", "How does Tempo decide what to schedule?", "Can my team share one plan?", "Will Tempo move meetings without asking?", "Is my calendar data private?", "Is there a free plan?"];
export const Faq: React.FC<{ k?: number }> = ({ k = 1 }) => (
  <Sec h={860}>
    <div style={{ paddingTop: 80 }}><H2 k={st(k, 0)} sub="Everything you need to know before your first planned week.">Frequently asked questions</H2></div>
    <div style={{ width: 840, margin: "44px auto 0" }}>
      {FAQS.map((q, i) => (
        <div key={q} style={{ padding: "22px 26px", borderTop: `1px solid ${S.line}`, background: i === 1 ? S.soft : undefined, borderRadius: i === 1 ? 12 : 0, ...rise(st(k, i * 0.5 + 1, 5), 16) }}>
          <div style={{ display: "flex", fontSize: 18, fontWeight: 500 }}>{q}<span style={{ marginLeft: "auto", color: S.sub }}>{i === 1 ? "−" : "+"}</span></div>
          {i === 1 ? <div style={{ fontSize: 16, color: S.sub, marginTop: 12, lineHeight: 1.55 }}>Tempo learns your priorities, energy and working hours, then places focus first and fits meetings where they hurt least.</div> : null}
        </div>
      ))}
    </div>
  </Sec>
);
export const Footer: React.FC<{ k?: number }> = ({ k = 1 }) => (
  <Sec h={760}>
    <div style={{ margin: "60px 120px 0", height: 300, borderRadius: 26, background: "linear-gradient(120deg, #FF5A1F, #FF8A5B 50%, #FFB38A)", position: "relative", overflow: "hidden", ...rise(st(k, 0, 3), 40) }}>
      <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.12) 1px, transparent 1px)", backgroundSize: "60px 60px" }} />
      <div style={{ position: "absolute", left: 56, top: 90, color: "#fff" }}>
        <div style={{ fontFamily: T, fontSize: 52, fontWeight: 500, letterSpacing: "-0.035em" }}>Get your week back.</div>
        <div style={{ fontSize: 18, opacity: 0.85, marginTop: 10 }}>Free for individuals. Two minutes to your first planned week.</div>
      </div>
      <div style={{ position: "absolute", right: 56, top: 120, display: "flex", gap: 12 }}><Btn dark>Start free</Btn><span style={{ padding: "13px 22px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.6)", color: "#fff", fontWeight: 600 }}>Book a demo</span></div>
    </div>
    <div style={{ display: "flex", gap: 0, margin: "60px 120px 0", ...rise(st(k, 1, 3), 30) }}>
      <div style={{ width: 300, display: "flex", alignItems: "center", gap: 10, fontFamily: T, fontWeight: 600, fontSize: 22, alignSelf: "flex-start" }}><TempoMark size={26} />Tempo</div>
      {[["Product", "Features", "Integrations", "Pricing", "Changelog"], ["Company", "About", "Careers", "Blog", "Press"], ["Resources", "Help center", "Guides", "Templates", "API"], ["Legal", "Privacy", "Terms", "Security", "DPA"]].map(([h, ...ls]) => (
        <div key={h} style={{ flex: 1, fontSize: 15 }}><div style={{ color: S.sub, marginBottom: 14 }}>{h}</div>{ls.map((l) => <div key={l} style={{ marginBottom: 10 }}>{l}</div>)}</div>
      ))}
    </div>
  </Sec>
);
export const SECTIONS = [Hero, Logos, Compare, Steps, Bento, Hub, Stats, Quote, Band, Faq, Footer];
export const SECTION_H = [1060, 360, 760, 720, 1020, 760, 700, 620, 760, 860, 760];
export const SECTION_NAMES = ["Hero", "Logos", "Comparison", "Steps", "Features", "Integrations", "Stats", "Testimonial", "Problem", "FAQ", "CTA + Footer"];
export const FullPage: React.FC<{ k?: number }> = ({ k = 1 }) => <div>{SECTIONS.map((C, i) => <C key={i} k={k} />)}</div>;

// real app marks (simplified, drawn in SVG) for the integrations section
export const AppLogo: React.FC<{ name: string; size: number }> = ({ name, size }) => {
  if (name === "Slack")
    return (
      <svg width={size} height={size} viewBox="0 0 24 24">
        <rect x={9.2} y={1.5} width={3.4} height={9} rx={1.7} fill="#36C5F0" /><rect x={1.5} y={11.4} width={9} height={3.4} rx={1.7} fill="#E01E5A" transform="translate(0 -2.2)" />
        <rect x={11.4} y={13.5} width={3.4} height={9} rx={1.7} fill="#ECB22E" /><rect x={13.5} y={9.2} width={9} height={3.4} rx={1.7} fill="#2EB67D" transform="translate(0 2.2)" />
        <circle cx={6.2} cy={5.8} r={1.7} fill="#36C5F0" transform="translate(1.3 -0.6)" /><circle cx={18.2} cy={7.2} r={1.7} fill="#2EB67D" transform="translate(0 0.6)" />
        <circle cx={17.8} cy={18.2} r={1.7} fill="#ECB22E" transform="translate(-1.3 0.6)" /><circle cx={5.8} cy={16.8} r={1.7} fill="#E01E5A" transform="translate(0 -0.6)" />
      </svg>
    );
  if (name === "Gmail")
    return (
      <svg width={size} height={size} viewBox="0 0 48 48">
        <path d="M6 38h7V22L4 15v20a3 3 0 0 0 2 3z" fill="#4285F4" /><path d="M35 38h7a3 3 0 0 0 2-3V15l-9 7z" fill="#34A853" />
        <path d="M35 12v10l9-7v-3c0-3.7-4.2-5.8-7.2-3.6z" fill="#FBBC04" /><path d="M13 22V12l11 8.2L35 12v10l-11 8.2z" fill="#EA4335" />
        <path d="M4 12v3l9 7V12l-1.8-1.4C8.2 8.4 4 10.5 4 12z" fill="#C5221F" />
      </svg>
    );
  if (name === "Zoom")
    return (
      <svg width={size} height={size} viewBox="0 0 48 48">
        <rect width={48} height={48} rx={12} fill="#0B5CFF" />
        <path d="M10 17a2 2 0 0 1 2-2h15a5 5 0 0 1 5 5v11a2 2 0 0 1-2 2H15a5 5 0 0 1-5-5z" fill="#fff" /><path d="M33 22l6-4.5c.7-.5 1.6 0 1.6.8v11.4c0 .8-.9 1.3-1.6.8L33 26z" fill="#fff" />
      </svg>
    );
  if (name === "Notion")
    return (
      <svg width={size} height={size} viewBox="0 0 48 48">
        <path d="M9 6.5l23-1.7c2.8-.2 3.5 0 5.3 1.3l7.3 5.1c1.2.9 1.6 1.1 1.6 2.1v28c0 1.8-.6 2.8-2.9 3L12.4 46c-1.7.1-2.6-.2-3.5-1.3l-5.5-7.1c-1-1.3-1.4-2.3-1.4-3.4V9.4c0-1.4.6-2.6 2.4-2.8z" fill="#fff" stroke="#111" strokeWidth={2.4} />
        <path d="M17 14v22M17 14l14 22M31 14v22" stroke="#111" strokeWidth={3.4} fill="none" />
      </svg>
    );
  if (name === "Linear")
    return (
      <svg width={size} height={size} viewBox="0 0 48 48">
        <circle cx={24} cy={24} r={20} fill="#5E6AD2" />
        <path d="M6.5 28.5L19.5 41.5M5 22.5L25.5 43M7 16.5L31.5 41M11 11L37 37" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" />
      </svg>
    );
  return (
    <svg width={size * 0.67} height={size} viewBox="0 0 80 120">
      <path d="M40 0h20a20 20 0 0 1 0 40H40z" fill="#FF7262" /><path d="M0 20A20 20 0 0 1 20 0h20v40H20A20 20 0 0 1 0 20z" fill="#F24E1E" />
      <path d="M0 60A20 20 0 0 1 20 40h20v40H20A20 20 0 0 1 0 60z" fill="#A259FF" /><path d="M40 60a20 20 0 1 1 40 0 20 20 0 0 1-40 0z" fill="#1ABCFE" />
      <path d="M0 100a20 20 0 0 1 20-20h20v20a20 20 0 1 1-40 0z" fill="#0ACF83" />
    </svg>
  );
};

// the hero on a phone (a real mobile layout, not a scaled desktop)
export const HeroMobile: React.FC<{ w: number; o?: HeroOpt }> = ({ w, o = {} }) => {
  const sc = w / 390, c = COPY[o.lang ?? "en"];
  return (
    <div style={{ width: w, height: 844 * sc, background: S.bg, overflow: "hidden", fontFamily: UI, color: S.ink, position: "relative" }}>
      <div style={{ display: "flex", alignItems: "center", padding: `${54 * sc}px ${20 * sc}px 0` }}>
        <span style={{ display: "flex", alignItems: "center", gap: 8 * sc, fontFamily: T, fontWeight: 600, fontSize: 20 * sc }}><TempoMark size={22 * sc} />Tempo</span>
        <span style={{ marginLeft: "auto", display: "grid", gap: 4 * sc }}>{[0, 1, 2].map((i) => <span key={i} style={{ width: 20 * sc, height: 2 * sc, background: S.ink }} />)}</span>
      </div>
      <div style={{ padding: `${50 * sc}px ${20 * sc}px 0`, textAlign: "center" }}>
        <div style={{ fontFamily: T, fontWeight: 500, fontSize: 46 * sc, letterSpacing: "-0.045em", lineHeight: 1.0 }}>{c[0]}<br />{c[1]}</div>
        <div style={{ fontSize: 15 * sc, color: S.sub, marginTop: 16 * sc, lineHeight: 1.5 }}>{c[2]} {c[3]}</div>
        <div style={{ marginTop: 22 * sc, padding: `${14 * sc}px`, borderRadius: 12 * sc, background: o.accent ?? S.accent, color: "#fff", fontWeight: 600, fontSize: 16 * sc }}>{c[4]}</div>
      </div>
      <div style={{ position: "absolute", left: 16 * sc, right: 16 * sc, top: 470 * sc, height: 340 * sc, borderRadius: 20 * sc, background: "linear-gradient(120deg, #FFD9C7, #DDE3FF)", padding: 12 * sc, boxSizing: "border-box" }}>
        <div style={{ background: "#fff", borderRadius: 12 * sc, height: "100%", padding: 12 * sc, boxSizing: "border-box" }}>
          <div style={{ fontFamily: T, fontWeight: 600, fontSize: 15 * sc }}>Today</div>
          {[["9:00", "Deep work", "#FFE3D6"], ["11:00", "Design sync", "#DDE3FF"], ["13:00", "Lunch", "#E3F6E8"], ["14:00", "Focus · launch", "#FFE3D6"]].map(([a, b, cc]) => (
            <div key={a} style={{ display: "flex", gap: 8 * sc, alignItems: "center", marginTop: 10 * sc, fontSize: 12 * sc }}><span style={{ fontFamily: MONO, color: S.sub, width: 40 * sc }}>{a}</span><span style={{ flex: 1, padding: `${10 * sc}px`, borderRadius: 8 * sc, background: cc, fontWeight: 600 }}>{b}</span></div>
          ))}
        </div>
      </div>
    </div>
  );
};
