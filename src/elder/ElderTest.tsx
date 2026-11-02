// Test bench for the rigged temple elder (ChatGPT build, public/elder/temple_elder_rigged.glb): a turnaround in rest
// pose, then every baked clip in turn, then the face close-up for the mouth/blink morphs. The mixer is set to the exact
// clip time each frame, so any frame renders on its own.
import { ThreeCanvas } from "@remotion/three";
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { GLTF, GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { SANS } from "../cyclone2/overlay";
import { Cam, CamCfg, Post, VH, VW } from "../cyclone2/stage";
import { loadFonts } from "../utils";

loadFonts();
const SEGS: { name: string; clip?: string; dur: number; close?: boolean }[] = [
  { name: "Rest pose", dur: 4 }, { name: "Idle", clip: "Idle", dur: 4 }, { name: "Walk", clip: "Walk", dur: 3.3 },
  { name: "Talk", clip: "Talk", dur: 4 }, { name: "Namaste", clip: "Namaste", dur: 4 }, { name: "Wave", clip: "Wave", dur: 3 },
  { name: "Nod", clip: "Nod", dur: 2 }, { name: "Laugh", clip: "Laugh", dur: 3 }, { name: "Point", clip: "Point", dur: 3 },
  { name: "Bless", clip: "Bless", dur: 3 }, { name: "Face: Talk", clip: "Talk", dur: 4, close: true },
];
const STARTS = SEGS.reduce<number[]>((a, s, i) => [...a, i ? a[i - 1] + SEGS[i - 1].dur : 0], []);
export const ELDER_TEST = { fps: 30, seconds: Math.ceil(STARTS[STARTS.length - 1] + SEGS[SEGS.length - 1].dur) };
const FULL: CamCfg = { pos: [1.9, 1.15, 4.6], target: [0, 0.88, 0], fov: 32 };
const FACE: CamCfg = { pos: [0.25, 1.58, 1.05], target: [0, 1.56, 0], fov: 30 };

// the canvas is only built once the model has loaded; Ready (inside it) releases the frame after it has mounted
const Ready: React.FC<{ h: number }> = ({ h }) => { useEffect(() => { requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h))); }, [h]); return null; };
function useElder() {
  const [g, setG] = useState<GLTF | null>(null);
  const [h] = useState(() => delayRender("elder glb"));
  useEffect(() => {
    new GLTFLoader().loadAsync(staticFile("elder/temple_elder_rigged.glb")).then((gl) => {
      // flat toon paint, same colours as the file's materials
      gl.scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        const src = m.material as THREE.MeshStandardMaterial;
        m.material = new THREE.MeshToonMaterial({ color: src.color, side: THREE.DoubleSide });
        m.castShadow = true; m.frustumCulled = false;
      });
      setG(gl);
    });
  }, []);
  return { g, h };
}

const Elder: React.FC<{ g: GLTF; clip?: string; t: number; spin: number }> = ({ g, clip, t, spin }) => {
  const mixer = useMemo(() => new THREE.AnimationMixer(g.scene), [g]);
  mixer.stopAllAction();
  const c = clip ? g.animations.find((a) => a.name === clip) : undefined;
  if (c) { const a = mixer.clipAction(c); a.play(); a.time = t % c.duration; }
  mixer.update(0);
  g.scene.rotation.y = spin;
  return <primitive object={g.scene} />;
};

export const ElderTest: React.FC = () => {
  const frame = useCurrentFrame(), { fps } = useVideoConfig(), s = frame / fps, { g, h } = useElder();
  let i = 0;
  for (let k = 0; k < SEGS.length; k++) if (s >= STARTS[k]) i = k;
  const seg = SEGS[i], u = s - STARTS[i];
  return (
    <AbsoluteFill style={{ background: "#EDE6DA" }}>
      {g ? <ThreeCanvas width={VW} height={VH} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} style={{ position: "absolute", inset: 0 }}>
        <color attach="background" args={["#EDE6DA"]} />
        <Cam {...(seg.close ? FACE : FULL)} />
        <hemisphereLight args={["#FFF6E8", "#B8A890", 1.6]} />
        <directionalLight position={[2.5, 4, 3]} intensity={2.2} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-2} shadow-camera-right={2} shadow-camera-top={3} shadow-camera-bottom={-1} />
        <mesh rotation-x={-Math.PI / 2} receiveShadow><circleGeometry args={[1.6, 64]} /><meshToonMaterial color="#D9CDB8" /></mesh>
        <Elder g={g} clip={seg.clip} t={u} spin={seg.clip ? 0 : (u / seg.dur) * Math.PI * 2} />
        <Ready h={h} />
        <Post strength={1} ink={0.6} />
      </ThreeCanvas> : null}
      <div style={{ position: "absolute", top: 90, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 64, color: "#1E1A14" }}>{seg.name}</div>
    </AbsoluteFill>
  );
};
