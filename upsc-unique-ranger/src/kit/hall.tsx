// The Constitution Hall (today the Central Hall of the old Parliament House), as the Constituent Assembly used it,
// rebuilt from the reference photos in research/constitution-hall/REFS.md (1946 session, 1947 pledge, 1950 sitting):
//  - round hall under a dome; lower walls in dark wood panelling with light framed panels,
//    pale upper walls with arches, pairs of dark marble columns
//  - the President's raised dais under a carved wooden arched canopy, faced with white marble jaali screens
//  - a rostrum with microphones in front of the dais, the officials' table, and curved rows of dark wooden desks
//    (carved fronts, glass tops) with slat-backed chairs, books, papers and microphones
// People appear only as figures without faces (white khadi, caps), never as likenesses.
// Units: metres. The dais is to the north (-z); the members face it.
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { WoodSet } from "./three";

export const HALL_R = 15;
export const DAIS_Z = -HALL_R + 3.2;
export const DAIS_H = 1.3;
export const CENTRE: [number, number] = [0, -7.2]; // desks curve around this point

const tex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, srgb = true) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};

/** White marble jaali: hexagonal lattice cut-outs (alpha). */
const jaaliTex = () => tex(512, 512, (g) => {
  g.fillStyle = "#EDE8DE"; g.fillRect(0, 0, 512, 512);
  g.globalCompositeOperation = "destination-out";
  const r = 30, dx = r * Math.sqrt(3), dy = r * 1.5;
  for (let row = -1; row < 14; row++) for (let col = -1; col < 12; col++) {
    const cx = col * dx + (row % 2 ? dx / 2 : 0), cy = row * dy;
    g.beginPath();
    for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + (k * Math.PI) / 3; const x = cx + Math.cos(a) * (r - 7), y = cy + Math.sin(a) * (r - 7); if (k) g.lineTo(x, y); else g.moveTo(x, y); }
    g.closePath(); g.fill();
  }
});

/** Wall panelling: dark wood with a light inset frame, one panel per texture repeat. */
const panelTex = () => tex(512, 1024, (g) => {
  g.fillStyle = "#3B2A1E"; g.fillRect(0, 0, 512, 1024);
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(${random(`r${i}`) < 0.5 ? "20,12,6" : "90,64,40"},${0.08 + random(`a${i}`) * 0.1})`; g.fillRect(random(`x${i}`) * 512, 0, 1 + random(`w${i}`) * 3, 1024); }
  g.strokeStyle = "#1E140D"; g.lineWidth = 10; g.strokeRect(20, 20, 472, 984); // panel groove
  g.strokeStyle = "#E4DCCB"; g.lineWidth = 16; g.strokeRect(110, 170, 292, 520); // light framed panel
  g.fillStyle = "#2E2117"; g.fillRect(126, 186, 260, 488);
});

const plasterTex = () => tex(256, 256, (g) => {
  g.fillStyle = "#D9D0C1"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(120,105,85,${random(`p${i}`) * 0.05})`; g.fillRect(random(`px${i}`) * 256, random(`py${i}`) * 256, 2, 2); }
});

export type HallMats = ReturnType<typeof useHallMats>;
export const useHallMats = (oak: WoodSet) => useMemo(() => {
  const wood = new THREE.MeshStandardMaterial({ ...oak, color: "#5A4334", roughness: 0.55 });
  const darkWood = new THREE.MeshStandardMaterial({ ...oak, color: "#3A2A20", roughness: 0.45 });
  const panel = panelTex();
  const panelMat = new THREE.MeshStandardMaterial({ map: panel, roughness: 0.5 });
  const plaster = new THREE.MeshStandardMaterial({ map: plasterTex(), roughness: 0.95 });
  const marble = new THREE.MeshStandardMaterial({ color: "#2B2622", roughness: 0.18, metalness: 0.05 });
  const jaali = new THREE.MeshStandardMaterial({ map: jaaliTex(), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.6 });
  const carpet = new THREE.MeshStandardMaterial({ color: "#3C3A33", roughness: 1 });
  const glass = new THREE.MeshStandardMaterial({ color: "#1C2422", roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.55 });
  const paper = new THREE.MeshStandardMaterial({ color: "#EFE9DB", roughness: 0.9 });
  const book = new THREE.MeshStandardMaterial({ color: "#6E5A44", roughness: 0.7 });
  const metal = new THREE.MeshStandardMaterial({ color: "#B9B4AA", roughness: 0.25, metalness: 1 });
  const black = new THREE.MeshStandardMaterial({ color: "#121212", roughness: 0.4 });
  const khadi = new THREE.MeshStandardMaterial({ color: "#EEEBE3", roughness: 0.95 });
  const skin = new THREE.MeshStandardMaterial({ color: "#7A5038", roughness: 0.7 });
  // members' clothes: khadi in slightly different whites, a few Nehru jackets, hair
  const khadis = ["#EEEBE3", "#E6DCC6", "#F3F1EA", "#E9E3D4"].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95 }));
  const jackets = ["#4A453C", "#6B5B45", "#2F3133"].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 }));
  const hair = new THREE.MeshStandardMaterial({ color: "#1B1714", roughness: 0.8 });
  return { wood, darkWood, panelMat, plaster, marble, jaali, carpet, glass, paper, book, metal, black, khadi, skin, panel, khadis, jackets, hair };
}, [oak]);

/** Desk positions on the curved rows: [x, z, rotationY] facing the dais. */
export const deskLayout = () => {
  const out: { x: number; z: number; ry: number; row: number; i: number }[] = [];
  const radii = [5.0, 6.7, 8.4, 10.1];
  radii.forEach((r, row) => {
    const n = 6 + row * 2, span = (100 * Math.PI) / 180;
    for (let i = 0; i < n; i++) {
      const a = Math.PI / 2 - span / 2 + (span * (i + 0.5)) / n; // around +z (south of the centre)
      const x = CENTRE[0] + Math.cos(a) * r, z = CENTRE[1] + Math.sin(a) * r;
      out.push({ x, z, ry: Math.atan2(x - CENTRE[0], z - CENTRE[1]), row, i }); // local -z (the desk front) faces the dais
    }
  });
  return out;
};

export const Chair: React.FC<{ m: HallMats; position: [number, number, number]; ry: number }> = ({ m, position, ry }) => (
  <group position={position} rotation={[0, ry, 0]}>
    <mesh material={m.wood} position={[0, 0.46, 0]} castShadow><boxGeometry args={[0.5, 0.05, 0.48]} /></mesh>
    {[[-0.22, -0.2], [0.22, -0.2], [-0.22, 0.2], [0.22, 0.2]].map(([x, z], k) => (
      <mesh key={k} material={m.wood} position={[x, 0.23, z]} castShadow><boxGeometry args={[0.04, 0.46, 0.04]} /></mesh>
    ))}
    {/* slatted back */}
    <mesh material={m.wood} position={[0, 0.98, 0.22]} castShadow><boxGeometry args={[0.5, 0.06, 0.04]} /></mesh>
    {[-0.16, -0.05, 0.05, 0.16].map((x, k) => (
      <mesh key={k} material={m.wood} position={[x, 0.73, 0.22]} castShadow><boxGeometry args={[0.035, 0.5, 0.03]} /></mesh>
    ))}
  </group>
);

/** A member's desk: carved front panel, glass top, books/papers, a microphone; chair behind. */
export const Desk: React.FC<{ m: HallMats; x: number; z: number; ry: number; seed: string; mic?: boolean; children?: React.ReactNode }> = ({ m, x, z, ry, seed, mic = true, children }) => {
  const papers = Math.floor(random(`${seed}p`) * 3) + 1;
  return (
    <group position={[x, 0, z]} rotation={[0, ry, 0]}>
      {/* desk body: front faces the dais (-z local) */}
      <mesh material={m.darkWood} position={[0, 0.38, 0]} castShadow receiveShadow><boxGeometry args={[1.25, 0.76, 0.6]} /></mesh>
      <mesh material={m.wood} position={[0, 0.4, -0.305]}><boxGeometry args={[0.9, 0.42, 0.02]} /></mesh>
      <mesh material={m.darkWood} position={[0, 0.79, 0]} castShadow receiveShadow><boxGeometry args={[1.35, 0.05, 0.7]} /></mesh>
      <mesh material={m.glass} position={[0, 0.818, 0]}><boxGeometry args={[1.2, 0.006, 0.58]} /></mesh>
      {Array.from({ length: papers }, (_, k) => (
        <mesh key={k} material={m.paper} position={[-0.25 + random(`${seed}x${k}`) * 0.45, 0.825 + k * 0.004, -0.05 + random(`${seed}z${k}`) * 0.15]} rotation={[0, (random(`${seed}r${k}`) - 0.5) * 0.6, 0]} castShadow>
          <boxGeometry args={[0.21, 0.004, 0.3]} />
        </mesh>
      ))}
      {random(`${seed}b`) < 0.6 ? (
        <mesh material={m.book} position={[0.4, 0.86, 0.05]} rotation={[0, 0.2, 0]} castShadow><boxGeometry args={[0.18, 0.08, 0.26]} /></mesh>
      ) : null}
      {mic ? (
        <group position={[0.45, 0.82, -0.18]}>
          <mesh material={m.metal} position={[0, 0.17, 0]}><cylinderGeometry args={[0.008, 0.008, 0.34, 8]} /></mesh>
          <mesh material={m.black} position={[0, 0.36, -0.03]} rotation={[0.5, 0, 0]}><cylinderGeometry args={[0.025, 0.02, 0.07, 12]} /></mesh>
          <mesh material={m.metal} position={[0, 0.01, 0]}><cylinderGeometry args={[0.05, 0.06, 0.02, 16]} /></mesh>
        </group>
      ) : null}
      {children}
      <Chair m={m} position={[0, 0, 0.62]} ry={0} />
    </group>
  );
};

// Kurta silhouette (lathe profile: radius, height), shoulders to hips; a Nehru jacket is a shorter, slightly larger shell.
const KURTA = new THREE.LatheGeometry([[0.0, 0], [0.2, 0.0], [0.215, 0.18], [0.2, 0.36], [0.215, 0.5], [0.235, 0.6], [0.2, 0.68], [0.07, 0.72], [0, 0.72]].map(([r, y]) => new THREE.Vector2(r, y)), 20);
const JACKET = new THREE.LatheGeometry([[0.0, 0.2], [0.225, 0.2], [0.225, 0.5], [0.245, 0.6], [0.21, 0.67], [0.09, 0.71], [0, 0.71]].map(([r, y]) => new THREE.Vector2(r, y)), 20);
const ARM = new THREE.CapsuleGeometry(0.055, 0.26, 4, 10);

/** A member without a face: khadi kurta (some with a Nehru jacket), Gandhi cap or hair, two-part arms.
 * armUp 0 → 1 raises the right hand (shoulder lifts, elbow bends so the forearm ends upright). */
export const Figure: React.FC<{ m: HallMats; position: [number, number, number]; ry: number; seated?: boolean; armUp?: number; cap?: boolean; seed?: string }> = ({
  m, position, ry, seated = true, armUp = 0, cap = true, seed = "f",
}) => {
  const hip = seated ? 0.47 : 0.95;
  const cloth = m.khadis[Math.floor(random(`${seed}k`) * m.khadis.length)];
  const jacket = random(`${seed}j`) < 0.28 ? m.jackets[Math.floor(random(`${seed}jc`) * m.jackets.length)] : null;
  const sh = hip + 0.62; // shoulder height
  return (
    <group position={position} rotation={[0, ry, 0]}>
      <mesh geometry={KURTA} material={cloth} position={[0, hip, 0]} scale={[1.15, 1, 0.82]} castShadow />
      {jacket ? <mesh geometry={JACKET} material={jacket} position={[0, hip, 0]} scale={[1.17, 1, 0.84]} castShadow /> : null}
      <mesh material={m.skin} position={[0, hip + 0.76, 0]} castShadow><cylinderGeometry args={[0.05, 0.055, 0.09, 10]} /></mesh>
      <mesh material={m.skin} position={[0, hip + 0.88, 0]} scale={[0.92, 1.08, 1]} castShadow><sphereGeometry args={[0.105, 20, 16]} /></mesh>
      {cap ? (
        // Gandhi cap: a low boat shape, a little longer front to back
        <mesh material={m.khadis[2]} position={[0, hip + 0.975, 0]} rotation={[0, Math.PI / 2, 0]} castShadow><boxGeometry args={[0.22, 0.075, 0.13]} /></mesh>
      ) : (
        <mesh material={m.hair} position={[0, hip + 0.9, 0.005]} scale={[0.96, 0.9, 1.02]} castShadow><sphereGeometry args={[0.108, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      )}
      {/* left arm resting forward */}
      <group position={[-0.25, sh, 0]} rotation={[-0.35, 0, 0.08]}>
        <mesh geometry={ARM} material={cloth} position={[0, -0.17, 0]} castShadow />
        <group position={[0, -0.34, 0]} rotation={[-0.9, 0, 0]}>
          <mesh geometry={ARM} material={cloth} position={[0, -0.15, 0]} castShadow />
          <mesh material={m.skin} position={[0, -0.32, 0]} castShadow><sphereGeometry args={[0.048, 10, 8]} /></mesh>
        </group>
      </group>
      {/* right arm: rests like the left, rises with armUp */}
      <group position={[0.25, sh, 0]} rotation={[-0.35 * (1 - armUp), 0, -0.08 + armUp * 2.9]}>
        <mesh geometry={ARM} material={cloth} position={[0, -0.17, 0]} castShadow />
        <group position={[0, -0.34, 0]} rotation={[-0.9 * (1 - armUp), 0, -armUp * 0.25]}>
          <mesh geometry={ARM} material={cloth} position={[0, -0.15, 0]} castShadow />
          <mesh material={m.skin} position={[0, -0.32, 0]} castShadow><sphereGeometry args={[0.05, 10, 8]} /></mesh>
        </group>
      </group>
      {seated ? null : (
        <>
          <mesh material={cloth} position={[-0.09, 0.47, 0]} castShadow><capsuleGeometry args={[0.08, 0.75, 4, 8]} /></mesh>
          <mesh material={cloth} position={[0.09, 0.47, 0]} castShadow><capsuleGeometry args={[0.08, 0.75, 4, 8]} /></mesh>
        </>
      )}
    </group>
  );
};

/** The room: floor, panelled wall, upper wall with arches, column pairs, dome. */
const Room: React.FC<{ m: HallMats }> = ({ m }) => {
  const seg = 48;
  const lowerWall = useMemo(() => {
    const g = new THREE.CylinderGeometry(HALL_R, HALL_R, 6, seg, 1, true);
    const t = m.panel.clone(); t.needsUpdate = true; t.repeat.set(seg / 2, 1);
    return { g, mat: new THREE.MeshStandardMaterial({ map: t, roughness: 0.5, side: THREE.BackSide }) };
  }, [m]);
  const upper = useMemo(() => new THREE.CylinderGeometry(HALL_R, HALL_R, 7, seg, 1, true), []);
  const upperMat = useMemo(() => { const x = m.plaster.clone(); x.side = THREE.BackSide; return x; }, [m]);
  const dome = useMemo(() => new THREE.SphereGeometry(HALL_R, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), []);
  const domeMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#E6DED0", roughness: 0.9, side: THREE.BackSide }), []);
  const cols = 12;
  const recess = useMemo(() => new THREE.MeshStandardMaterial({ color: "#9C8D77", roughness: 0.95 }), []);
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={m.carpet} receiveShadow><circleGeometry args={[HALL_R, 64]} /></mesh>
      <mesh geometry={lowerWall.g} material={lowerWall.mat} position={[0, 3, 0]} receiveShadow />
      <mesh geometry={upper} material={upperMat} position={[0, 9.5, 0]} receiveShadow />
      {/* cornice between the panelling and the plaster */}
      <mesh position={[0, 6.05, 0]} material={m.darkWood}><torusGeometry args={[HALL_R - 0.15, 0.15, 6, 64]} /></mesh>
      {/* arched openings in the upper wall: dark recesses with a pointed head */}
      {Array.from({ length: cols }, (_, k) => {
        const a = ((k + 0.5) / cols) * Math.PI * 2, x = Math.sin(a) * (HALL_R - 0.05), z = Math.cos(a) * (HALL_R - 0.05);
        return (
          <group key={`ar${k}`} position={[x, 9.2, z]} rotation={[0, a + Math.PI, 0]}>
            {/* a shallow round-headed recess in the plaster, in shadow */}
            <mesh material={recess} position={[0, -0.4, 0.02]}><planeGeometry args={[2.6, 3.8]} /></mesh>
            <mesh material={recess} position={[0, 1.5, 0.021]}><circleGeometry args={[1.3, 32, 0, Math.PI]} /></mesh>
            <mesh material={m.plaster} position={[0, -2.35, 0.08]}><boxGeometry args={[3.0, 0.16, 0.16]} /></mesh>
          </group>
        );
      })}
      {/* column pairs (dark marble) between the arches */}
      {Array.from({ length: cols }, (_, k) => {
        const a = (k / cols) * Math.PI * 2;
        return [-0.55, 0.55].map((o, j) => {
          const aa = a + o / HALL_R, x = Math.sin(aa) * (HALL_R - 0.7), z = Math.cos(aa) * (HALL_R - 0.7);
          return (
            <group key={`c${k}${j}`} position={[x, 0, z]}>
              <mesh material={m.marble} position={[0, 5.5, 0]} castShadow receiveShadow><cylinderGeometry args={[0.32, 0.36, 11, 24]} /></mesh>
              <mesh material={m.plaster} position={[0, 11.15, 0]}><boxGeometry args={[0.9, 0.3, 0.9]} /></mesh>
              <mesh material={m.plaster} position={[0, 0.15, 0]}><boxGeometry args={[0.9, 0.3, 0.9]} /></mesh>
            </group>
          );
        });
      })}
      <mesh geometry={dome} material={domeMat} position={[0, 13, 0]} />
    </>
  );
};

/** The President's dais: raised platform, jaali front, carved wooden canopy over the chair, the President's desk. */
export const Dais: React.FC<{ m: HallMats; children?: React.ReactNode }> = ({ m, children }) => (
  <group position={[0, 0, DAIS_Z]}>
    <mesh material={m.darkWood} position={[0, DAIS_H / 2, -0.6]} castShadow receiveShadow><boxGeometry args={[9, DAIS_H, 4.2]} /></mesh>
    {/* jaali screens along the front of the dais */}
    {[-3.4, -1.15, 1.15, 3.4].map((x, k) => (
      <mesh key={k} material={m.jaali} position={[x, DAIS_H / 2 + 0.05, 1.52]} castShadow><planeGeometry args={[2.1, DAIS_H - 0.1]} /></mesh>
    ))}
    <mesh material={m.marble} position={[0, DAIS_H + 0.04, 1.5]}><boxGeometry args={[9, 0.08, 0.12]} /></mesh>
    {/* canopy over the President's chair: carved posts and a pointed arch */}
    <group position={[0, DAIS_H, -1.9]}>
      {[-1.1, 1.1].map((x, k) => (
        <mesh key={k} material={m.darkWood} position={[x, 1.7, 0]} castShadow><boxGeometry args={[0.22, 3.4, 0.4]} /></mesh>
      ))}
      <mesh material={m.darkWood} position={[0, 3.55, 0]} castShadow><boxGeometry args={[2.6, 0.3, 0.5]} /></mesh>
      <mesh material={m.darkWood} position={[0, 4.25, 0]} rotation={[0, 0, Math.PI / 4]} castShadow><boxGeometry args={[1.3, 1.3, 0.4]} /></mesh>
      <mesh material={m.wood} position={[0, 4.95, 0]} castShadow><sphereGeometry args={[0.18, 12, 10]} /></mesh>
      {/* high-backed chair */}
      <mesh material={m.darkWood} position={[0, 0.5, 0.1]} castShadow><boxGeometry args={[0.8, 0.12, 0.7]} /></mesh>
      <mesh material={m.darkWood} position={[0, 1.25, -0.2]} castShadow><boxGeometry args={[0.8, 1.6, 0.1]} /></mesh>
    </group>
    {/* the President's desk */}
    <mesh material={m.darkWood} position={[0, DAIS_H + 0.42, -0.4]} castShadow receiveShadow><boxGeometry args={[2.6, 0.84, 0.9]} /></mesh>
    {children}
  </group>
);

/** Rostrum with microphones, in front of the dais (speakers address the House from here). */
export const Rostrum: React.FC<{ m: HallMats }> = ({ m }) => (
  <group position={[-2.2, 0, DAIS_Z + 2.6]}>
    <mesh material={m.darkWood} position={[0, 0.55, 0]} castShadow><boxGeometry args={[0.8, 1.1, 0.6]} /></mesh>
    <mesh material={m.darkWood} position={[0, 1.13, -0.05]} rotation={[-0.25, 0, 0]} castShadow><boxGeometry args={[0.9, 0.05, 0.6]} /></mesh>
    {[-0.25, 0.25].map((x, k) => (
      <group key={k} position={[x, 1.15, 0.15]}>
        <mesh material={m.metal} position={[0, 0.25, 0]}><cylinderGeometry args={[0.01, 0.01, 0.5, 8]} /></mesh>
        <mesh material={m.black} position={[0, 0.52, 0.02]}><sphereGeometry args={[0.05, 12, 10]} /></mesh>
      </group>
    ))}
  </group>
);

/** The officials' table between the dais and the members. */
export const OfficialsTable: React.FC<{ m: HallMats; children?: React.ReactNode }> = ({ m, children }) => (
  <group position={[0, 0, DAIS_Z + 3.4]}>
    <mesh material={m.darkWood} position={[0, 0.39, 0]} castShadow receiveShadow><boxGeometry args={[4.2, 0.78, 1.2]} /></mesh>
    <mesh material={m.darkWood} position={[0, 0.8, 0]} castShadow receiveShadow><boxGeometry args={[4.4, 0.05, 1.35]} /></mesh>
    {[-1.4, -0.5, 0.6, 1.5].map((x, k) => (
      <mesh key={k} material={m.paper} position={[x, 0.83, (k % 2) * 0.15 - 0.1]} rotation={[0, 0.2 * (k % 2 ? 1 : -1), 0]} castShadow><boxGeometry args={[0.24, 0.006, 0.33]} /></mesh>
    ))}
    {children}
  </group>
);

/** Most members raise a hand in a show of hands; a few do not. */
// armsUp animates 0 → 1: each member starts at their own moment (a ripple of hands), all are up by 1.
const handUp = (armsUp: number, seed: string) => {
  if (armsUp <= 0) return 0;
  const start = random(`${seed}d`) * 0.55;
  const k = Math.min(1, Math.max(0, (armsUp - start) / 0.45));
  return k * k * (3 - 2 * k);
};

/** The whole hall: room, dais, rostrum, officials' table, desks; figures where `people` > 0. */
export const Hall: React.FC<{ m: HallMats; people?: number; armsUp?: number; deskChild?: (i: number) => React.ReactNode; daisChild?: React.ReactNode; tableChild?: React.ReactNode }> = ({
  m, people = 0.7, armsUp = 0, deskChild, daisChild, tableChild,
}) => {
  const desks = useMemo(deskLayout, []);
  return (
    <>
      <Room m={m} />
      <Dais m={m}>{daisChild}</Dais>
      <Rostrum m={m} />
      <OfficialsTable m={m}>{tableChild}</OfficialsTable>
      {desks.map((d, i) => {
        const seed = `d${i}`;
        const sat = random(`${seed}s`) < people;
        // a seated member sits on the chair behind the desk (local +z 0.62)
        const fx = d.x + Math.sin(d.ry) * 0.62, fz = d.z + Math.cos(d.ry) * 0.62;
        return (
          <React.Fragment key={i}>
            <Desk m={m} x={d.x} z={d.z} ry={d.ry} seed={seed}>{deskChild?.(i)}</Desk>
            {sat ? <Figure m={m} position={[fx, 0, fz]} ry={d.ry + Math.PI} armUp={handUp(armsUp, seed)} cap={random(`${seed}c`) < 0.7} seed={seed} /> : null}
          </React.Fragment>
        );
      })}
    </>
  );
};
