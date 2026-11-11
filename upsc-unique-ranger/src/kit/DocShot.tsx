// The document world: printed sheets, the printed Constitution (closed or open), and wooden letter blocks on a desk,
// in low window light with shallow depth of field. Every text is passed in by the frame, verbatim from its source.
// Units: inches-ish (a sheet is 8.5 × 13.5). The desk top is y = 0; x right, z towards the camera.
import { ThreeCanvas } from "@remotion/three";
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, cancelRender, delayRender, random, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Block, pageTex } from "./props";
import { Key, loadOak, Output, Ready, Rig, Studio, WoodSet } from "./three";
import { loadPageFonts } from "./ui";

export const SHEET = { w: 8.5, h: 13.5 };

export type Sheet = { blocks: Block[]; pos: [number, number, number]; rot?: number; curl?: number; top?: number };
export type Book = { open: boolean; pos: [number, number, number]; rot?: number; left?: Block[]; right?: Block[]; cover?: string[] };
export type Blocks = { words: { text: string; pos: [number, number, number]; rot?: number; hi?: boolean; lift?: number; tilt?: number }[] };
export type DocSpec = {
  sheets?: Sheet[]; book?: Book; blocks?: Blocks;
  /** aim the camera at a point on a sheet (u, v in 0..1 from the sheet's bottom-left) or the book's right page */
  aim: { on: "sheet" | "right" | "left" | "world"; index?: number; u: number; v?: number; hiV?: boolean; world?: [number, number, number] };
  off: [number, number, number]; // camera offset from the aim point
  lookShift?: [number, number, number]; // shift the look-at point (to place the subject in the frame)
  fov?: number; blur?: number; deskTint?: string;
  /** sky-blue highlighter sweeping along the highlighted lines of a sheet; progress 0..1 */
  marker?: { sheet: number; progress: number };
};

const paperGeometry = (curl = 0.55) => {
  const g = new THREE.PlaneGeometry(SHEET.w, SHEET.h, 60, 90);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), u = (x + SHEET.w / 2) / SHEET.w, v = (y + SHEET.h / 2) / SHEET.h;
    const c = Math.pow(Math.max(0, u - 0.72) / 0.28, 2.2) * Math.pow(Math.max(0, 0.3 - v) / 0.3, 1.4) * curl;
    p.setZ(i, c + Math.sin(v * Math.PI * 2.1) * 0.025 + Math.sin(u * Math.PI) * 0.02);
  }
  g.computeVertexNormals();
  return g;
};

/** Book page: gently curved towards the spine. side = -1 left page, +1 right page. */
const bookPageGeometry = (side: number) => {
  const g = new THREE.PlaneGeometry(SHEET.w, SHEET.h, 40, 4);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), u = (x + SHEET.w / 2) / SHEET.w, t = side > 0 ? u : 1 - u; // 0 at the spine
    p.setZ(i, Math.sin(Math.min(1, t * 3) * Math.PI / 2) * 0.55 - 0.05);
  }
  g.computeVertexNormals();
  return g;
};

const coverTex = (lines: string[]) => {
  const c = document.createElement("canvas"); c.width = 1000; c.height = 1580;
  const g = c.getContext("2d")!;
  g.fillStyle = "#1E2A22"; g.fillRect(0, 0, 1000, 1580);
  for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(255,255,255,${random(`cv${i}`) * 0.03})`; g.fillRect(random(`cx${i}`) * 1000, random(`cy${i}`) * 1580, 2, 2); }
  g.strokeStyle = "#B99B5E"; g.lineWidth = 6; g.strokeRect(60, 60, 880, 1460); g.lineWidth = 2; g.strokeRect(80, 80, 840, 1420);
  g.fillStyle = "#D2B477"; g.textAlign = "center";
  (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = "10px";
  lines.forEach((l, k) => { g.font = k === 1 ? "600 110px Inter" : "500 54px Inter"; g.fillText(l, 500, 600 + k * 150); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
};

const blockTex = (text: string, hi: boolean) => {
  const c = document.createElement("canvas"); c.width = 1400; c.height = 380;
  const g = c.getContext("2d")!;
  g.fillStyle = hi ? "#E9E2D2" : "#D8CDB6"; g.fillRect(0, 0, 1400, 380);
  for (let i = 0; i < 600; i++) { g.fillStyle = `rgba(110,85,55,${random(`bw${i}${text}`) * 0.08})`; g.fillRect(0, random(`by${i}${text}`) * 380, 1400, 1 + random(`bh${i}`) * 2); }
  g.fillStyle = hi ? "#1B5E86" : "#2A2118"; g.textAlign = "center"; g.textBaseline = "middle";
  (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = "18px";
  g.font = `600 ${Math.min(190, 1250 / (text.length * 0.72))}px Inter`; g.fillText(text, 709, 200);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
};

type Page = ReturnType<typeof pageTex>;
type Built = { sheets: Page[]; left?: Page; right?: Page; cover?: THREE.Texture };

/** Highlighter bars on a sheet (local plane coordinates), filled in reading order up to `progress`. */
const Marker: React.FC<{ rows: Page["hiRows"]; progress: number }> = ({ rows, progress }) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#5CC8FF", transparent: true, opacity: 0.38, depthWrite: false }), []);
  const total = rows.reduce((a, r) => a + (r.u1 - r.u0), 0);
  let left = progress * total;
  return (
    <>
      {rows.map((r, k) => {
        const len = Math.max(0, Math.min(r.u1 - r.u0, left)); left -= r.u1 - r.u0;
        if (len <= 0.001) return null;
        const w = len * SHEET.w, x = (r.u0 - 0.5) * SHEET.w + w / 2, y = (r.v - 0.5) * SHEET.h;
        return <mesh key={k} material={mat} position={[x, y, 0.05]} renderOrder={4}><planeGeometry args={[w, 0.36]} /></mesh>;
      })}
    </>
  );
};

const Scene: React.FC<{ spec: DocSpec; oak: WoodSet; b: Built; fast?: boolean }> = ({ spec, oak, b, fast }) => {
  const desk = useMemo(() => new THREE.MeshStandardMaterial({ ...oak, color: spec.deskTint ?? "#7C6E62", roughness: 1 }), [oak, spec.deskTint]);
  const geos = useMemo(() => (spec.sheets ?? []).map((s) => paperGeometry(s.curl ?? 0.55)), [spec]);
  const pageL = useMemo(() => bookPageGeometry(-1), []), pageR = useMemo(() => bookPageGeometry(1), []);
  const bk = spec.book;
  const clothMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#1E2A22", roughness: 0.8 }), []);
  const edgeMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#E8E0CC", roughness: 0.9 }), []);
  return (
    <>
      <Studio bg="#0E0F11" env={0.45} exposure={1.0} />
      <Key pos={[-30, 26, -8]} intensity={3.2} size={16} color="#FFEBD2" map={fast ? 2048 : 4096} />
      <hemisphereLight args={["#CFD8E2", "#3A2E22", 0.3]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={desk} receiveShadow><planeGeometry args={[90, 90]} /></mesh>
      {(spec.sheets ?? []).map((s, i) => (
        <mesh key={i} geometry={geos[i]} rotation={[-Math.PI / 2, 0, s.rot ?? 0]} position={s.pos} castShadow receiveShadow>
          <meshStandardMaterial map={b.sheets[i].tex} roughness={0.95} side={THREE.DoubleSide} />
          {spec.marker && spec.marker.sheet === i ? <Marker rows={b.sheets[i].hiRows} progress={spec.marker.progress} /> : null}
        </mesh>
      ))}
      {bk ? (
        <group position={bk.pos} rotation={[0, bk.rot ?? 0, 0]}>
          {bk.open ? (
            <>
              <mesh material={clothMat} position={[0, 0.15, 0]} castShadow receiveShadow><boxGeometry args={[SHEET.w * 2 + 0.6, 0.3, SHEET.h + 0.5]} /></mesh>
              <mesh material={edgeMat} position={[0, 0.45, 0]} castShadow receiveShadow><boxGeometry args={[SHEET.w * 2 - 0.2, 0.3, SHEET.h - 0.1]} /></mesh>
              <mesh geometry={pageL} rotation={[-Math.PI / 2, 0, 0]} position={[-SHEET.w / 2, 0.62, 0]} receiveShadow castShadow>
                <meshStandardMaterial map={b.left!.tex} roughness={0.95} />
              </mesh>
              <mesh geometry={pageR} rotation={[-Math.PI / 2, 0, 0]} position={[SHEET.w / 2, 0.62, 0]} receiveShadow castShadow>
                <meshStandardMaterial map={b.right!.tex} roughness={0.95} />
              </mesh>
            </>
          ) : (
            <>
              <mesh material={edgeMat} position={[0, 0.7, 0]} castShadow receiveShadow><boxGeometry args={[SHEET.w, 1.2, SHEET.h]} /></mesh>
              <mesh position={[0, 1.33, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
                <boxGeometry args={[SHEET.w + 0.3, SHEET.h + 0.3, 0.1]} />
                <meshStandardMaterial attach="material-0" color="#1E2A22" roughness={0.8} />
                <meshStandardMaterial attach="material-1" color="#1E2A22" roughness={0.8} />
                <meshStandardMaterial attach="material-2" color="#1E2A22" roughness={0.8} />
                <meshStandardMaterial attach="material-3" color="#1E2A22" roughness={0.8} />
                <meshStandardMaterial attach="material-4" map={b.cover} roughness={0.75} metalness={0.05} />
                <meshStandardMaterial attach="material-5" color="#1E2A22" roughness={0.8} />
              </mesh>
              <mesh material={clothMat} position={[0, 0.06, 0]} castShadow><boxGeometry args={[SHEET.w + 0.3, 0.1, SHEET.h + 0.3]} /></mesh>
              <mesh material={clothMat} position={[-SHEET.w / 2 - 0.15, 0.7, 0]} castShadow><boxGeometry args={[0.12, 1.36, SHEET.h + 0.3]} /></mesh>
            </>
          )}
        </group>
      ) : null}
      {spec.blocks?.words.map((w, k) => (
        <BlockWord key={k} {...w} />
      ))}
    </>
  );
};

const BlockWord: React.FC<{ text: string; pos: [number, number, number]; rot?: number; hi?: boolean; lift?: number; tilt?: number }> = ({ text, pos, rot = 0, hi = false, lift = 0, tilt = 0 }) => {
  const mats = useMemo(() => {
    const face = new THREE.MeshStandardMaterial({ map: blockTex(text, hi), roughness: 0.7 });
    const side = new THREE.MeshStandardMaterial({ color: hi ? "#D9CDB4" : "#BDA987", roughness: 0.8 });
    return [side, side, face, side, side, side];
  }, [text, hi]);
  const w = 0.9 + text.length * 0.52, h = 1.25, d = 1.1;
  // standing: centre at h/2; lying on its back (tilt -90°): centre at d/2
  const y = Math.abs(tilt) > 1 ? d / 2 : h / 2;
  return <mesh position={[pos[0], pos[1] + y + lift, pos[2]]} rotation={[tilt, rot, 0]} material={mats} castShadow receiveShadow><boxGeometry args={[w, h, d]} /></mesh>;
};

let oakP: Promise<WoodSet> | null = null;

export const DocShot: React.FC<{ spec: DocSpec; fast?: boolean }> = ({ spec, fast }) => {
  const { width, height } = useVideoConfig();
  const [handle] = useState(() => delayRender("doc"));
  const [st, setSt] = useState<{ oak: WoodSet; b: Built } | null>(null);
  useEffect(() => {
    (async () => {
      const [oak] = await Promise.all([(oakP ??= loadOak(1.4)), loadPageFonts()]);
      await Promise.all([document.fonts.load("400 48px 'Geist Mono'"), document.fonts.load("500 64px 'Geist Mono'"), document.fonts.load("600 110px Inter")]);
      const b: Built = {
        sheets: (spec.sheets ?? []).map((s) => pageTex(s.blocks, { top: s.top })),
        left: spec.book?.left ? pageTex(spec.book.left, { top: 260 }) : undefined,
        right: spec.book?.right ? pageTex(spec.book.right, { top: 260 }) : undefined,
        cover: spec.book?.cover ? coverTex(spec.book.cover) : undefined,
      };
      setSt({ oak, b });
    })().catch((e) => cancelRender(e));
  }, []);
  // aim point in world space
  let aim: [number, number, number] = [0, 0, 0];
  if (st) {
    const a = spec.aim;
    if (a.on === "world") aim = a.world!;
    else if (a.on === "sheet") {
      const s = spec.sheets![a.index ?? 0], v = a.hiV ? st.b.sheets[a.index ?? 0].hiV : a.v ?? 0.5;
      const lx = (a.u - 0.5) * SHEET.w, lz = -(v - 0.5) * SHEET.h, r = s.rot ?? 0;
      aim = [s.pos[0] + lx * Math.cos(r) + lz * Math.sin(r), s.pos[1] + 0.05, s.pos[2] - lx * Math.sin(r) + lz * Math.cos(r)];
    } else {
      const bk = spec.book!, side = a.on === "right" ? 1 : -1;
      const pg = side > 0 ? st.b.right! : st.b.left!, v = a.hiV ? pg.hiV : a.v ?? 0.5;
      aim = [bk.pos[0] + side * SHEET.w / 2 + (a.u - 0.5) * SHEET.w, 1.1, bk.pos[2] - (v - 0.5) * SHEET.h];
    }
  }
  const sh = spec.lookShift ?? [0, 0, 0];
  const cam = { pos: [aim[0] + spec.off[0], aim[1] + spec.off[1], aim[2] + spec.off[2]] as [number, number, number], look: [aim[0] + sh[0], aim[1] + sh[1], aim[2] + sh[2]] as [number, number, number], fov: spec.fov ?? 30 };
  const focus = Math.hypot(spec.off[0], spec.off[1], spec.off[2]);
  return (
    <AbsoluteFill style={{ background: "#0E0F11" }}>
      {st ? (
        <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} style={{ position: "absolute", inset: 0 }}>
          <Rig {...cam} />
          <Scene spec={spec} oak={st.oak} b={st.b} fast={fast} />
          <Output focus={focus} blur={spec.blur ?? 2} aoRadius={0.25} ao={!fast} />
          <Ready handle={handle} />
        </ThreeCanvas>
      ) : null}
    </AbsoluteFill>
  );
};
