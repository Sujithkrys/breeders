// Article 1, look frame "tally" (L7): the printed proceedings of 18 September 1949 on a desk, open at the vote on
// Kamath's amendment. Every line on the page is quoted from the debate record
// (research/constituent-assembly/1949-09-18_vol9_article-1-name-adopted.txt, paras 9.144.172–9.144.174).
import { ThreeCanvas } from "@remotion/three";
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, cancelRender, delayRender, random, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Key, loadOak, Output, Ready, Rig, Studio, WoodSet } from "../kit/three";
import { Caption, Label, loadPageFonts, O, PageMark, Scrim } from "../kit/ui";

const BG = "#0E0F11";
const PAPER_W = 8.5, PAPER_H = 13.5; // foolscap proportions, in inches-as-units

// The page, top to bottom. kind: h = heading, c = centred small, p = paragraph, v = vote line, gap = space.
const PAGE: { kind: "h" | "c" | "p" | "v" | "gap" | "rule"; text?: string }[] = [
  { kind: "c", text: "CONSTITUENT ASSEMBLY OF INDIA            [18TH SEP. 1949" },
  { kind: "rule" },
  { kind: "p", text: "Mr. President : The question is :" },
  { kind: "p", text: "“That in amendment No. 130 of List IV (Eighth Week), for the proposed clauses (1) and (2) of article 1, the following be substituted :—" },
  { kind: "p", text: "‘India shall be a Union of Indian Socialistic republics to be called U. I. S. R. on the lines of U. S. S. R.’ ”" },
  { kind: "p", text: "The amendment was negatived." },
  { kind: "gap" },
  { kind: "p", text: "Mr. President : The question is :" },
  { kind: "p", text: "“That in amendment No. 130 of List IV (Eighth Week), for the proposed clauses (1) and (2) of article 1, the following be substituted :—" },
  { kind: "p", text: "‘India or Bharat shall be a Union of Sovereign States of India or Bharat to be called U. S. S. I. or U. S. S. B. on the lines of U. S. S. R.’ ”" },
  { kind: "p", text: "The amendment was negatived." },
  { kind: "gap" },
  { kind: "p", text: "Mr. President : The question is :" },
  { kind: "p", text: "“That in amendment No. 130 of List IV (Eighth Week), for the proposed clause (1) of article 1, the following be substituted :—" },
  { kind: "p", text: "‘(1) Bharat, or, in the English language, India, shall be a Union of States.’ ”" },
  { kind: "p", text: "The Assembly divided by show of hands." },
  { kind: "v", text: "Ayes : 38" },
  { kind: "v", text: "Noes : 51" },
  { kind: "p", text: "The amendment was negatived." },
];

const pageTexture = () => {
  const W = 1700, H = 2700, M = 150;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d")!;
  // paper: warm off-white, uneven tone, fibres, slight age at the edges
  g.fillStyle = "#EEE6D3"; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 9000; i++) {
    const x = random(`fx${i}`) * W, y = random(`fy${i}`) * H, l = 2 + random(`fl${i}`) * 9, a = random(`fa${i}`) * Math.PI;
    g.strokeStyle = `rgba(120,100,70,${0.025 + random(`fo${i}`) * 0.04})`; g.lineWidth = 1;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  const edge = g.createLinearGradient(0, 0, W, 0);
  edge.addColorStop(0, "rgba(150,120,70,0.16)"); edge.addColorStop(0.06, "rgba(150,120,70,0)");
  edge.addColorStop(0.94, "rgba(150,120,70,0)"); edge.addColorStop(1, "rgba(150,120,70,0.16)");
  g.fillStyle = edge; g.fillRect(0, 0, W, H);

  const ink = "#1F1C18";
  const wrap = (text: string, font: string, maxW: number) => {
    g.font = font;
    const words = text.split(" "); const lines: string[] = []; let cur = "";
    for (const w of words) { const t = cur ? `${cur} ${w}` : w; if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
    if (cur) lines.push(cur);
    return lines;
  };
  let y = 170;
  let voteY = 0;
  for (const b of PAGE) {
    if (b.kind === "gap") { y += 40; continue; }
    if (b.kind === "rule") { g.fillStyle = ink; g.fillRect(W / 2 - 160, y - 10, 320, 3); y += 60; continue; }
    const font = b.kind === "h" ? "500 62px 'Geist Mono'" : b.kind === "c" ? "400 40px 'Geist Mono'" : b.kind === "v" ? "500 62px 'Geist Mono'" : "400 47px 'Geist Mono'";
    const lh = b.kind === "h" ? 92 : b.kind === "c" ? 60 : b.kind === "v" ? 92 : 70;
    const lines = wrap(b.text!, font, W - M * 2 - (b.kind === "p" ? 0 : 100));
    for (const ln of lines) {
      g.font = font;
      // typewriter wobble: each line slightly darker or lighter, tiny vertical jitter
      g.fillStyle = ink; g.globalAlpha = 0.86 + random(`i${y}`) * 0.12;
      g.textBaseline = "alphabetic";
      if (b.kind === "p") { g.textAlign = "left"; g.fillText(ln, M, y + (random(`j${y}`) - 0.5) * 2); }
      else if (b.kind === "v") { g.textAlign = "left"; g.fillText(ln, M + 300, y); if (!voteY) voteY = y; }
      else { g.textAlign = "center"; g.fillText(ln, W / 2, y); }
      g.globalAlpha = 1;
      y += lh;
    }
    y += b.kind === "p" ? 22 : 8;
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return { tex: t, voteV: 1 - (voteY + 40) / H };
};

/** A sheet of paper with a gentle lift at one corner, so the light shows it is real paper. */
const paperGeometry = () => {
  const g = new THREE.PlaneGeometry(PAPER_W, PAPER_H, 60, 90);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i);
    const u = (x + PAPER_W / 2) / PAPER_W, v = (y + PAPER_H / 2) / PAPER_H;
    const curl = Math.pow(Math.max(0, u - 0.72) / 0.28, 2.2) * Math.pow(Math.max(0, 0.3 - v) / 0.3, 1.4) * 0.55; // bottom-right corner lifts
    const wave = Math.sin(v * Math.PI * 2.1) * 0.025 + Math.sin(u * Math.PI) * 0.02;
    p.setZ(i, curl + wave);
  }
  g.computeVertexNormals();
  return g;
};

type Assets = { oak: WoodSet; page: ReturnType<typeof pageTexture> };

const Scene: React.FC<{ a: Assets }> = ({ a }) => {
  const desk = useMemo(() => new THREE.MeshStandardMaterial({ ...a.oak, color: "#7C6E62", roughness: 1 }), [a]);
  const paper = useMemo(() => new THREE.MeshStandardMaterial({ map: a.page.tex, roughness: 0.95, side: THREE.DoubleSide }), [a]);
  const under = useMemo(() => new THREE.MeshStandardMaterial({ color: "#E6DCC6", roughness: 0.95 }), []);
  const geo = useMemo(paperGeometry, []);
  const penBody = useMemo(() => new THREE.MeshStandardMaterial({ color: "#0D0D0F", roughness: 0.22, metalness: 0.1 }), []);
  const penMetal = useMemo(() => new THREE.MeshStandardMaterial({ color: "#C9A867", roughness: 0.3, metalness: 1 }), []);
  return (
    <>
      <Studio bg={BG} env={0.45} exposure={1.0} />
      {/* window light from the left, low and warm */}
      <Key pos={[-30, 26, -8]} intensity={3.2} size={14} color="#FFEBD2" />
      <hemisphereLight args={["#CFD8E2", "#3A2E22", 0.3]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={desk} receiveShadow>
        <planeGeometry args={[80, 80]} />
      </mesh>
      {/* a second sheet underneath, offset, so the page sits on a small stack */}
      <mesh rotation={[-Math.PI / 2, 0, 0.09]} position={[0.35, 0.012, 0.25]} material={under} receiveShadow castShadow>
        <planeGeometry args={[PAPER_W, PAPER_H]} />
      </mesh>
      <mesh geometry={geo} rotation={[-Math.PI / 2, 0, 0.035]} position={[0, 0.03, 0]} material={paper} receiveShadow castShadow />
      {/* fountain pen resting across the top-right of the page */}
      <group position={[3.2, 0.24, -3.4]} rotation={[0, -0.62, Math.PI / 2]}>
        <mesh material={penBody} castShadow><cylinderGeometry args={[0.22, 0.2, 5.2, 40]} /></mesh>
        <mesh material={penMetal} position={[0, 2.66, 0]} castShadow><cylinderGeometry args={[0.2, 0.22, 0.12, 40]} /></mesh>
        <mesh material={penBody} position={[0, -3.2, 0]} castShadow><coneGeometry args={[0.2, 1.0, 40]} /></mesh>
        <mesh material={penMetal} position={[0.21, 1.4, 0]} castShadow><boxGeometry args={[0.05, 2.2, 0.12]} /></mesh>
      </group>
    </>
  );
};

/** Close on the vote lines: the camera looks at the "Ayes / Noes" block, the rest of the page falls out of focus. */
export const camFor = (voteV: number) => {
  const zv = (0.5 - voteV) * PAPER_H; // page-space v → world z (top of the page is -z)
  const vote: [number, number, number] = [-0.6, 0.05, zv];
  const look: [number, number, number] = [-0.2, 0, zv + 1.2];
  const pos: [number, number, number] = [look[0] + 1.4, 11.5, look[2] + 10.5];
  return { pos, look, fov: 30, vote };
};

export const A1Tally: React.FC<{ bare?: boolean }> = ({ bare }) => {
  const { width, height } = useVideoConfig();
  const [handle] = useState(() => delayRender("tally assets"));
  const [a, setA] = useState<Assets | null>(null);
  useEffect(() => {
    (async () => {
      await loadPageFonts();
      await Promise.all([document.fonts.load("400 50px 'Geist Mono'"), document.fonts.load("500 64px 'Geist Mono'")]);
      const oak = await loadOak(1.4);
      setA({ oak, page: pageTexture() });
    })().catch((e) => cancelRender(e));
  }, []);
  const cam = a ? camFor(a.page.voteV) : null;
  const focus = cam ? Math.hypot(cam.pos[0] - cam.vote[0], cam.pos[1] - cam.vote[1], cam.pos[2] - cam.vote[2]) : 10;
  return (
    <AbsoluteFill style={{ background: BG }}>
      {a && cam ? (
        <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} style={{ position: "absolute", inset: 0 }}>
          <Rig pos={cam.pos} look={cam.look} fov={cam.fov} />
          <Scene a={a} />
          <Output focus={focus} blur={2.2} aoRadius={0.25} />
          <Ready handle={handle} />
        </ThreeCanvas>
      ) : null}
      {bare ? null : (
        <>
          <Scrim />
          <Label text="18 Sep 1949" />
          <PageMark />
          <Caption><O>38 vs 51</O> - odipoyindhi</Caption>
        </>
      )}
    </AbsoluteFill>
  );
};
