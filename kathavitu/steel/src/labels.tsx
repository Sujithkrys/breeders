// On-scene graphics in the reference reels' style: big red numbers ("1,500 °C"), red tag labels with a thin leader
// to the part, chunky red arrows, translucent cones for zones, ✕ marks. Sprites face the camera; world units.
import React, { useMemo } from "react";
import * as THREE from "three";

export type P3 = [number, number, number];
const FONT = "Inter, Geist, sans-serif";
function canvasLabel(draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, w: number, h: number) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d")!; draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
export const RED = "#FF2A1F", BLUE = "#2F7BFF", WHITE = "#FFFFFF", ORANGE = "#FF7A1A";
// big bold text with a dark offset (the reels' "Rs. 70000/-" look)
export const Big: React.FC<{ text: string; p: P3; h: number; color?: string; weight?: number }> = ({ text, p, h, color = RED, weight = 900 }) => {
  const { tex, aspect } = useMemo(() => {
    const size = 160, pad = 44;
    const m = document.createElement("canvas").getContext("2d")!; m.font = `${weight} ${size}px ${FONT}`;
    const w = Math.ceil(m.measureText(text).width) + pad * 2, hh = size + pad * 2;
    const tex = canvasLabel((g) => {
      g.font = `${weight} ${size}px ${FONT}`; g.textBaseline = "middle";
      for (let k = 9; k > 0; k--) { g.fillStyle = "rgba(25,2,0,0.9)"; g.fillText(text, pad + k * 0.9, hh / 2 + k * 1.2); }
      g.shadowColor = "rgba(0,0,0,0.5)"; g.shadowBlur = 18; g.fillStyle = color; g.fillText(text, pad, hh / 2);
    }, w, hh);
    return { tex, aspect: w / hh };
  }, [text, color, weight]);
  return <sprite position={p} scale={[h * aspect, h, 1]}><spriteMaterial map={tex} depthTest={false} depthWrite={false} transparent toneMapped={false} /></sprite>;
};
// a red tag with white text and a thin white leader down to the part
export const Tag: React.FC<{ text: string; at: P3; up?: number; side?: number; h?: number; color?: string }> = ({ text, at, up = 3, side = 0, h = 0.9, color = RED }) => {
  const { tex, aspect } = useMemo(() => {
    const size = 84, px = 34, py = 22;
    const m = document.createElement("canvas").getContext("2d")!; m.font = `700 ${size}px ${FONT}`;
    const w = Math.ceil(m.measureText(text).width) + px * 2, hh = size + py * 2;
    const tex = canvasLabel((g) => {
      g.fillStyle = color; g.beginPath(); g.roundRect(0, 0, w, hh, 14); g.fill();
      g.font = `700 ${size}px ${FONT}`; g.textBaseline = "middle"; g.fillStyle = "#fff"; g.fillText(text, px, hh / 2 + 2);
    }, w, hh);
    return { tex, aspect: w / hh };
  }, [text, color]);
  const top: P3 = [at[0] + side, at[1] + up, at[2]];
  const line = useMemo(() => new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...at), new THREE.Vector3(top[0], top[1] - h * 0.5, top[2])]), [at[0], at[1], at[2], top[0], top[1], top[2], h]);
  return (
    <>
      <lineSegments geometry={line}><lineBasicMaterial color="#ffffff" transparent opacity={0.9} toneMapped={false} depthTest={false} /></lineSegments>
      <mesh position={at}><sphereGeometry args={[h * 0.09, 12, 12]} /><meshBasicMaterial color="#ffffff" toneMapped={false} depthTest={false} /></mesh>
      <sprite position={top} scale={[h * aspect, h, 1]}><spriteMaterial map={tex} depthTest={false} depthWrite={false} transparent toneMapped={false} /></sprite>
    </>
  );
};
// a chunky red arrow from `from` to `to`
export const Arrow: React.FC<{ from: P3; to: P3; r?: number; color?: string }> = ({ from, to, r = 0.35, color = RED }) => {
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), d = b.clone().sub(a), len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  const head = Math.min(len * 0.45, r * 3.2), shaft = len - head;
  return (
    <group position={from} quaternion={q}>
      <mesh position={[0, shaft / 2, 0]}><cylinderGeometry args={[r, r, shaft, 18]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.35} roughness={0.5} /></mesh>
      <mesh position={[0, shaft + head / 2, 0]}><coneGeometry args={[r * 2.1, head, 24]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.35} roughness={0.5} /></mesh>
    </group>
  );
};
// a translucent cone (hot-blast zone...): apex at `p`, opening along `dir`
export const Cone: React.FC<{ p: P3; dir: P3; len: number; r: number; color?: string; opacity?: number }> = ({ p, dir, len, r, color = "#FF4A2A", opacity = 0.28 }) => {
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), new THREE.Vector3(...dir).normalize());
  return (
    <group position={p} quaternion={q}>
      <mesh position={[0, -len / 2, 0]}><coneGeometry args={[r, len, 32, 1, true]} /><meshBasicMaterial color={color} transparent opacity={opacity} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} /></mesh>
    </group>
  );
};
export const Cross: React.FC<{ p: P3; h: number }> = ({ p, h }) => (
  <group position={p}>
    {[0.785, -0.785].map((rz) => <mesh key={rz} rotation={[0, 0, rz]}><boxGeometry args={[h * 0.16, h, h * 0.16]} /><meshBasicMaterial color={RED} toneMapped={false} depthTest={false} /></mesh>)}
  </group>
);
export const Small: React.FC<{ text: string; p: P3; h: number; color?: string }> = ({ text, p, h, color = WHITE }) => <Big text={text} p={p} h={h} color={color} weight={700} />;

// words on a real surface (gate arch, banner): a plane with canvas text, lit like the rest of the scene
export const Sign: React.FC<{ text: string; p: P3; h: number; ry?: number; color?: string; bg?: string; weight?: number }> = ({ text, p, h, ry = 0, color = "#FFFFFF", bg, weight = 800 }) => {
  const { tex, aspect } = useMemo(() => {
    const size = 150, px = 50, py = 34;
    const m = document.createElement("canvas").getContext("2d")!; m.font = `${weight} ${size}px ${FONT}`;
    const w = Math.ceil(m.measureText(text).width) + px * 2, hh = size + py * 2;
    const tex = canvasLabel((g) => { if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, hh); } g.font = `${weight} ${size}px ${FONT}`; g.textBaseline = "middle"; g.fillStyle = color; g.fillText(text, px, hh / 2 + 4); }, w, hh);
    return { tex, aspect: w / hh };
  }, [text, color, bg, weight]);
  return <mesh position={p} rotation={[0, ry, 0]}><planeGeometry args={[h * aspect, h]} /><meshStandardMaterial map={tex} transparent={!bg} roughness={0.8} /></mesh>;
};
