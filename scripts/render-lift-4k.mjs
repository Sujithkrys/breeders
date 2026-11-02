// Render handdrawn/lift-film-v2.html (window.__comp contract) to a 4K (2160x3840, 9:16) MP4 with the narration/SFX/music mix.
// Uses system Chrome over CDP and a ffmpeg-static binary (no node_modules in this repo).
//   node --experimental-websocket scripts/render-lift-4k.mjs <outDir> [pixelWidth=2160] [fps=30]
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const [outDirArg, pxW = "2160", fpsArg = "30"] = process.argv.slice(2);
const outDir = resolve(outDirArg), FPS = +fpsArg, WIDTH = +pxW, PORT = 9556;
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const FFMPEG = "D:/Animations/node_modules/ffmpeg-static/ffmpeg.exe";
const PAGE = pathToFileURL(resolve("handdrawn/lift-film-v2.html")).href;
const seq = join(outDir, "seq");
mkdirSync(seq, { recursive: true });

const chrome = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${join(outDir, "profile")}`,
  "--window-size=600,1000", "--hide-scrollbars", "--allow-file-access-from-files", "--autoplay-policy=no-user-gesture-required", "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let target;
for (let i = 0; i < 50 && !target; i++) {
  try { target = await (await fetch(`http://127.0.0.1:${PORT}/json/new?${PAGE}`, { method: "PUT" })).json(); } catch { await sleep(300); }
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
for (let i = 0; i < 240; i++) { if (await evaluate("!!window.__comp && document.readyState === 'complete'")) break; await sleep(500); }
await evaluate("document.fonts.ready.then(() => true)");
const dur = await evaluate("__comp.dur");
const N = Math.round(dur * FPS);
console.log(`dur ${dur.toFixed(2)}s -> ${N} frames at ${WIDTH}px`);

const wav = join(outDir, "audio.wav");
if (!existsSync(wav)) {
  const b64 = await evaluate("__comp.audio(48000)");
  writeFileSync(wav, Buffer.from(b64, "base64"));
  console.log("audio done");
}

const t0 = Date.now();
for (let f = 0; f < N; f++) {
  const file = join(seq, String(f).padStart(5, "0") + ".jpeg");
  if (existsSync(file)) continue;
  const data = await evaluate(`(() => { paused = true; held = ${f / FPS}; setPixelWidth(${WIDTH}); frame(${f / FPS}); return cv.toDataURL('image/jpeg', 0.95); })()`);
  writeFileSync(file, Buffer.from(data.split(",")[1], "base64"));
  if (f % 30 === 0) console.log(`frame ${f}/${N}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}
console.log("frames done");
ws.close(); chrome.kill();

const out = join(outDir, "lift-film-v2-4k.mp4");
const r = spawnSync(FFMPEG, ["-y", "-framerate", String(FPS), "-i", join(seq, "%05d.jpeg"), "-i", wav,
  "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "256k", "-shortest", "-movflags", "+faststart", out], { stdio: "inherit" });
console.log(r.status === 0 ? `wrote ${out}` : `ffmpeg failed (${r.status})`);
process.exit(r.status ?? 1);
