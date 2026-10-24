// Render a canvas "motion-design" page (handdrawn/*.html, window.__comp contract) to a JPEG sequence through headless
// Chrome over CDP, one frame at a time, resumable. Encoding happens afterwards in 300-frame segments (low-RAM laptop).
//   node scripts/render-canvas.mjs <url> <outDir> <pixelWidth> [fps]
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [url, outDir, pxW = "2160", fpsArg = "30"] = process.argv.slice(2);
const FPS = +fpsArg, WIDTH = +pxW, PORT = 9555;
const CHROME = "D:/Breeders/node_modules/.remotion/chrome-headless-shell/win64/chrome-headless-shell-win64/chrome-headless-shell.exe";
const seq = join(outDir, "seq");
mkdirSync(seq, { recursive: true });

const chrome = spawn(CHROME, ["--headless", `--remote-debugging-port=${PORT}`, `--user-data-dir=${join(outDir, "profile")}`, "--window-size=600,1000", "--hide-scrollbars", "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let target;
for (let i = 0; i < 50 && !target; i++) {
  try { target = await (await fetch(`http://127.0.0.1:${PORT}/json/new?${url}`, { method: "PUT" })).json(); } catch { await sleep(300); }
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0;
const pending = new Map();
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const evaluate = async (expression) => {
  const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 400));
  return r.result?.result?.value;
};
for (let i = 0; i < 120; i++) { if (await evaluate("!!window.__comp && document.readyState === 'complete'")) break; await sleep(500); }
await evaluate("document.fonts.ready.then(() => true)");
const dur = await evaluate("__comp.dur");
const N = Math.round(dur * FPS);
console.log(`dur ${dur.toFixed(2)}s → ${N} frames at ${WIDTH}px`);
const t0 = Date.now();
for (let f = 0; f < N; f++) {
  const file = join(seq, String(f).padStart(4, "0") + ".jpeg");
  if (existsSync(file)) continue;
  const data = await evaluate(`(() => { paused = true; held = ${f / FPS}; setPixelWidth(${WIDTH}); frame(${f / FPS}); return cv.toDataURL('image/jpeg', 0.95); })()`);
  writeFileSync(file, Buffer.from(data.split(",")[1], "base64"));
  if (f % 50 === 0) console.log(`frame ${f}/${N}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}
console.log("frames done");
ws.close(); chrome.kill();
process.exit(0);
