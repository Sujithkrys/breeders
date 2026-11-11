// Small real objects with text: brass name plates and printed sheets, drawn on canvas. Shared by every world.
import * as THREE from "three";
import { random } from "remotion";

const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
};

/** Brushed brass plate with engraved capitals. Load Inter 600 before calling. */
export const brassTex = (text: string, sub?: string) => canvasTex(1600, 380, (g) => {
  g.fillStyle = "#C7A26A"; g.fillRect(0, 0, 1600, 380);
  for (let i = 0; i < 1400; i++) {
    const a = 0.03 + random(`a${i}${text}`) * 0.05;
    g.fillStyle = random(`c${i}${text}`) < 0.5 ? `rgba(255,240,210,${a})` : `rgba(60,40,15,${a})`;
    g.fillRect(0, random(`p${i}${text}`) * 380, 1600, 1);
  }
  g.strokeStyle = "rgba(60,40,15,0.55)"; g.lineWidth = 10; g.strokeRect(5, 5, 1590, 370);
  g.fillStyle = "#2B1F10"; g.textAlign = "center"; g.textBaseline = "middle";
  (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = sub ? "10px" : "26px";
  g.font = sub ? "600 120px Inter" : "600 170px Inter";
  g.fillText(text, 800, sub ? 150 : 198);
  if (sub) { (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = "6px"; g.font = "500 70px Inter"; g.fillText(sub, 800, 280); }
});

export type Block = { kind: "h" | "c" | "p" | "v" | "gap" | "rule" | "b"; text?: string; hi?: boolean };

/** A printed page (paper, fibres, monospace print). Returns the texture and the v-coordinate of the first `hi` block. */
export const pageTex = (blocks: Block[], opts: { w?: number; h?: number; font?: string; top?: number } = {}) => {
  const W = opts.w ?? 1700, H = opts.h ?? 2700, M = 150, mono = opts.font ?? "'Geist Mono'";
  let hiV = 0.5;
  const hiRows: { v: number; u0: number; u1: number }[] = []; // each highlighted line: centre v, start/end u
  const t = canvasTex(W, H, (g) => {
    g.fillStyle = "#EEE6D3"; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 9000; i++) {
      const x = random(`fx${i}`) * W, y = random(`fy${i}`) * H, l = 2 + random(`fl${i}`) * 9, a = random(`fa${i}`) * Math.PI;
      g.strokeStyle = `rgba(120,100,70,${0.025 + random(`fo${i}`) * 0.04})`; g.lineWidth = 1;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    }
    const ink = "#1F1C18";
    const wrap = (text: string, font: string, maxW: number) => {
      g.font = font; const words = text.split(" "); const lines: string[] = []; let cur = "";
      for (const w of words) { const s = cur ? `${cur} ${w}` : w; if (g.measureText(s).width > maxW && cur) { lines.push(cur); cur = w; } else cur = s; }
      if (cur) lines.push(cur); return lines;
    };
    let y = opts.top ?? 200;
    for (const b of blocks) {
      if (b.kind === "gap") { y += 44; continue; }
      if (b.kind === "rule") { g.fillStyle = ink; g.fillRect(W / 2 - 160, y - 10, 320, 3); y += 60; continue; }
      const font = b.kind === "h" ? `500 64px ${mono}` : b.kind === "c" ? `400 42px ${mono}` : b.kind === "v" ? `500 64px ${mono}` : b.kind === "b" ? `500 54px ${mono}` : `400 48px ${mono}`;
      const lh = b.kind === "h" ? 94 : b.kind === "c" ? 62 : b.kind === "v" ? 94 : b.kind === "b" ? 80 : 72;
      const lines = wrap(b.text!, font, W - M * 2);
      if (b.hi) hiV = 1 - (y + (lines.length * lh) / 2 - lh / 2) / H;
      for (const ln of lines) {
        if (b.hi) {
          g.font = font;
          const x0 = b.kind === "h" || b.kind === "c" ? W / 2 - g.measureText(ln).width / 2 : b.kind === "v" ? M + 300 : M;
          const fs = parseInt(font.split(" ")[1]);
          hiRows.push({ v: 1 - (y - fs * 0.32) / H, u0: (x0 - 10) / W, u1: (x0 + g.measureText(ln).width + 10) / W });
        }
        g.font = font; g.fillStyle = ink; g.globalAlpha = 0.86 + random(`i${y}`) * 0.12; g.textBaseline = "alphabetic";
        if (b.kind === "h" || b.kind === "c") { g.textAlign = "center"; g.fillText(ln, W / 2, y); }
        else { g.textAlign = "left"; g.fillText(ln, b.kind === "v" ? M + 300 : M, y); }
        g.globalAlpha = 1; y += lh;
      }
      y += b.kind === "p" || b.kind === "b" ? 22 : 8;
    }
  });
  return { tex: t, hiV, hiRows };
};
