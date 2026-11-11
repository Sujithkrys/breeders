// Article 1, look frame "hook-map" (L1): the plaster relief model of India on a walnut plinth,
// two brass name plates on its front: INDIA and BHARAT. Caption: "Mana dheshaaniki rendu perlu".
import { ThreeCanvas } from "@remotion/three";
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, cancelRender, delayRender, random, useVideoConfig } from "remotion";
import * as THREE from "three";
import { IndiaData, IndiaModel, loadIndia } from "../kit/india";
import { Key, loadOak, Output, Ready, Rig, Studio, WoodSet } from "../kit/three";
import { Caption, Label, loadPageFonts, O, PageMark } from "../kit/ui";

const BG = "#0E0F11";
const DEPTH = 0.45; // plaster base thickness
const PLINTH_H = 3.4;
const PAD = 1.6; // plinth margin around the model

/** Brass plate face: engraved dark capitals on brushed brass. */
const plateTexture = (text: string) => {
  const c = document.createElement("canvas");
  c.width = 1600; c.height = 380;
  const g = c.getContext("2d")!;
  g.fillStyle = "#C7A26A"; g.fillRect(0, 0, c.width, c.height);
  // brushed grain: fine horizontal streaks
  for (let i = 0; i < 1400; i++) {
    const y = random(`p${i}${text}`) * c.height, a = 0.03 + random(`a${i}${text}`) * 0.05;
    g.fillStyle = random(`c${i}${text}`) < 0.5 ? `rgba(255,240,210,${a})` : `rgba(60,40,15,${a})`;
    g.fillRect(0, y, c.width, 1);
  }
  // bevel edge
  g.strokeStyle = "rgba(60,40,15,0.55)"; g.lineWidth = 10; g.strokeRect(5, 5, c.width - 10, c.height - 10);
  g.fillStyle = "#2B1F10";
  g.font = "600 190px Inter";
  g.textAlign = "center"; g.textBaseline = "middle";
  (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = "34px";
  g.fillText(text, c.width / 2 + 17, c.height / 2 + 8);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
};

type Assets = { india: IndiaData; oak: WoodSet; plates: THREE.Texture[] };

const Scene: React.FC<{ a: Assets }> = ({ a }) => {
  const ex = a.india.outline.extent.x, ey = a.india.outline.extent.y;
  const pw = ex + PAD * 2, pd = ey + PAD * 2;
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ ...a.oak, color: "#5E5853", roughness: 1, metalness: 0 }), [a]);
  const floor = useMemo(() => new THREE.MeshStandardMaterial({ color: "#151517", roughness: 0.95 }), []);
  const brass = a.plates.map((map) => new THREE.MeshStandardMaterial({ map, metalness: 0.7, roughness: 0.42, color: "#ffffff" }));
  const plateW = 10, plateH = 2.4, plateY = -DEPTH - PLINTH_H / 2, plateZ = pd / 2 + 0.06;
  return (
    <>
      <Studio bg={BG} env={0.32} exposure={1.0} />
      <Key pos={[-62, 44, -26]} intensity={3.4} size={26} color="#FFF1DE" />
      <hemisphereLight args={["#C9D4E0", "#2A2622", 0.35]} />
      {/* soft front fill so the plates read */}
      <directionalLight position={[10, 18, 60]} intensity={1.3} color="#E9EEF5" />
      <group position={[0, 0, 0]}>
        <IndiaModel data={a.india} exag={14} depth={DEPTH} />
        <mesh position={[0, -DEPTH - PLINTH_H / 2, 0]} material={wood} castShadow receiveShadow>
          <boxGeometry args={[pw, PLINTH_H, pd]} />
        </mesh>
        <mesh position={[0, -DEPTH - PLINTH_H - 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} material={floor} receiveShadow>
          <planeGeometry args={[400, 400]} />
        </mesh>
        {["INDIA", "BHARAT"].map((_, i) => (
          <mesh key={i} position={[(i === 0 ? -1 : 1) * (plateW / 2 + 0.7), plateY, plateZ]} material={brass[i]} castShadow>
            <boxGeometry args={[plateW, plateH, 0.1]} />
          </mesh>
        ))}
      </group>
    </>
  );
};

export const CAM = { pos: [0, 78, 142] as [number, number, number], look: [0, -2.5, 13] as [number, number, number], fov: 22 };

export const A1HookMap: React.FC<{ bare?: boolean }> = ({ bare }) => {
  const { width, height } = useVideoConfig();
  const [handle] = useState(() => delayRender("hook-map assets"));
  const [a, setA] = useState<Assets | null>(null);
  useEffect(() => {
    (async () => {
      await loadPageFonts();
      await document.fonts.load("600 190px Inter");
      const [india, oak] = await Promise.all([loadIndia(), loadOak(2.2)]);
      setA({ india, oak, plates: [plateTexture("INDIA"), plateTexture("BHARAT")] });
    })().catch((e) => cancelRender(e));
  }, []);
  const focus = Math.hypot(CAM.pos[0] - CAM.look[0], CAM.pos[1] - CAM.look[1], CAM.pos[2] - CAM.look[2]);
  return (
    <AbsoluteFill style={{ background: BG }}>
      {a ? (
        <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} style={{ position: "absolute", inset: 0 }}>
          <Rig {...CAM} />
          <Scene a={a} />
          <Output focus={focus} blur={0.35} aoRadius={0.8} />
          <Ready handle={handle} />
        </ThreeCanvas>
      ) : null}
      {bare ? null : (
        <>
          <Label text="Article 1" />
          <PageMark />
          <Caption>Mana dheshaaniki <O>rendu perlu</O></Caption>
        </>
      )}
    </AbsoluteFill>
  );
};
