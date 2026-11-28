// Atmosphere for the map world: a sky dome (deep blue overhead, bright haze at the horizon) and soft drifting clouds.
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";

export const HORIZON = "#2A4664";
const ZENITH = "#081322";

/** Sky dome: vertical gradient, ignores fog, always behind everything. */
export const Sky: React.FC = () => {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(ZENITH) }, hor: { value: new THREE.Color(HORIZON) } },
    vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: "uniform vec3 top; uniform vec3 hor; varying vec3 vP; void main(){ float h = clamp(vP.y, -0.05, 1.0); float k = pow(1.0 - max(h,0.0), 5.0); gl_FragColor = vec4(mix(top, hor, k), 1.0); }",
  }), []);
  return <mesh material={mat} renderOrder={-10}><sphereGeometry args={[400, 32, 16]} /></mesh>;
};

/** Soft cloud texture: many overlapping radial puffs, transparent. */
const cloudTex = (seed: string) => {
  const S = 1024, c = document.createElement("canvas"); c.width = S; c.height = S;
  const g = c.getContext("2d")!;
  for (let i = 0; i < 150; i++) {
    const cx = random(`${seed}x${i}`), cy = random(`${seed}y${i}`);
    // clouds gather in a few bands
    if (Math.sin(cy * 9 + random(`${seed}b`) * 6) < -0.2) continue;
    const r = (0.03 + random(`${seed}r${i}`) * 0.08) * S, x = cx * S, y = cy * S;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    const a = 0.08 + random(`${seed}a${i}`) * 0.14;
    gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

/** Two thin cloud layers above the terrain, drifting east with time (t in seconds). */
export const Clouds: React.FC<{ t: number; opacity: number; size?: number }> = ({ t, opacity, size = 70 }) => {
  const layers = useMemo(() => [cloudTex("c1"), cloudTex("c2")].map((map, i) =>
    new THREE.MeshBasicMaterial({ map, transparent: true, opacity: 0, depthWrite: false, fog: true, side: THREE.DoubleSide })), []);
  return (
    <>
      {layers.map((m, i) => {
        m.opacity = opacity * (i ? 0.7 : 1);
        return (
          <mesh key={i} material={m} rotation={[-Math.PI / 2, 0, 0]} position={[-8 + t * (0.35 + i * 0.15), 2.2 + i * 0.6, -14 - i * 6]} renderOrder={6}>
            <planeGeometry args={[size, size]} />
          </mesh>
        );
      })}
    </>
  );
};
