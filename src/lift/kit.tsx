// The lift explainer's 3D kit (Telugu explainer page): a cutaway building with the lift shaft, the cabin, steel ropes,
// counterweight, machine room (traction sheave, motor brake, overspeed governor), guide rails, safety gear, pit buffers,
// and simple stylised people. Units are metres; floor i's top is at y = i * FLOOR.
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export const VW = 1080;
export const VH = 1920;
export const FLOOR = 3.2;
export const FLOORS = 4;
export const TOP = FLOORS * FLOOR; // the machine-room floor
export const PIT = -1.4;
export const ORANGE = "#FF7A1A";

type V3 = [number, number, number];
type Mat = { c: string; metal?: number; rough?: number; glow?: string; glowK?: number; opacity?: number };
const M: React.FC<Mat> = ({ c, metal = 0, rough = 0.8, glow, glowK = 1, opacity }) => (
  <meshStandardMaterial color={c} metalness={metal} roughness={rough} emissive={glow ?? "#000"} emissiveIntensity={glow ? glowK : 0} transparent={opacity !== undefined} opacity={opacity ?? 1} />
);
export const Box: React.FC<{ p: V3; s: V3; r?: V3 } & Mat> = ({ p, s, r, ...m }) => (
  <mesh position={p} rotation={r} castShadow receiveShadow>
    <boxGeometry args={s} />
    <M {...m} />
  </mesh>
);
const Cyl: React.FC<{ p: V3; rad: number; h: number; r?: V3; seg?: number } & Mat> = ({ p, rad, h, r, seg = 32, ...m }) => (
  <mesh position={p} rotation={r} castShadow receiveShadow>
    <cylinderGeometry args={[rad, rad, h, seg]} />
    <M {...m} />
  </mesh>
);

const SHAFT = "#8F8A83";
const SLAB = "#ECE5DA";
const WALL = "#E2D8CA";
const CUT = "#B9AD9C";
const STEEL = "#8E979F";
const DARK = "#3B3F45";

// ---------- environment + lights ----------
const Env: React.FC = () => {
  const { gl, scene } = useThree();
  useMemo(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.55;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.05;
    gl.shadowMap.type = THREE.VSMShadowMap;
  }, [gl, scene]);
  return null;
};
export const Cam: React.FC<{ pos: V3; target: V3; fov?: number }> = ({ pos, target, fov = 35 }) => {
  const { camera } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  cam.fov = fov;
  cam.near = 0.05;
  cam.far = 300;
  cam.position.set(...pos);
  cam.lookAt(...target);
  cam.updateProjectionMatrix();
  return null;
};
export const Scene: React.FC<{ children: React.ReactNode; dim?: number }> = ({ children, dim = 1 }) => (
  <ThreeCanvas width={VW} height={VH} shadows gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }} style={{ position: "absolute", inset: 0 }}>
    <Env />
    <hemisphereLight args={["#FFFFFF", "#C9B8A0", 0.5 * dim]} />
    <directionalLight
      castShadow
      position={[9, 22, 14]}
      intensity={2.2 * dim}
      color="#FFF2E2"
      shadow-mapSize={[2048, 2048]}
      shadow-radius={6}
      shadow-bias={-0.0005}
      shadow-camera-left={-12}
      shadow-camera-right={12}
      shadow-camera-top={18}
      shadow-camera-bottom={-6}
      shadow-camera-near={1}
      shadow-camera-far={60}
    />
    {children}
  </ThreeCanvas>
);

// ---------- the building and the shaft ----------
// The shaft's inside spans x ±1.2, z ±1.1. Floors run out toward the camera (+z) as a cutaway section.
const LandingDoor: React.FC<{ y: number; open?: number }> = ({ y, open = 0 }) => {
  const shift = 0.45 * open;
  return (
    <group position={[0, y, 1.18]}>
      <Box p={[-0.62, 1.1, 0]} s={[0.1, 2.2, 0.12]} c={STEEL} metal={0.7} rough={0.35} />
      <Box p={[0.62, 1.1, 0]} s={[0.1, 2.2, 0.12]} c={STEEL} metal={0.7} rough={0.35} />
      <Box p={[0, 2.25, 0]} s={[1.34, 0.12, 0.12]} c={STEEL} metal={0.7} rough={0.35} />
      <Box p={[-0.29 - shift, 1.1, 0.04]} s={[0.56, 2.15, 0.04]} c="#A9B2BA" metal={0.75} rough={0.3} />
      <Box p={[0.29 + shift, 1.1, 0.04]} s={[0.56, 2.15, 0.04]} c="#A9B2BA" metal={0.75} rough={0.3} />
    </group>
  );
};
// Cutaway: the shaft is open on its right side and front so the camera can see in; landings are corridors in front.
export const Building: React.FC<{ doorOpen?: (floor: number) => number; showDoors?: boolean; showFloors?: boolean }> = ({ doorOpen = () => 0, showDoors = true, showFloors = true }) => {
  const H = TOP - PIT + 2.6;
  const mid = PIT + H / 2;
  return (
    <group>
      {/* shaft: back and left walls, darker so the steel reads against them */}
      <Box p={[0, mid, -1.3]} s={[2.8, H, 0.2]} c={SHAFT} rough={0.95} />
      <Box p={[-1.4, mid, 0]} s={[0.2, H, 2.8]} c={SHAFT} rough={0.95} />
      {/* the cut edge of the right wall, as a thin band so the section reads */}
      <Box p={[1.4, mid, -1.25]} s={[0.2, H, 0.3]} c={CUT} rough={1} />
      <Box p={[0, PIT - 0.15, 0]} s={[3, 0.3, 2.8]} c="#7E776E" rough={1} />
      {showFloors
        ? Array.from({ length: FLOORS + 1 }, (_, i) => (
            <group key={i}>
              <Box p={[-1.8, i * FLOOR - 0.14, 2.3]} s={[6.4, 0.28, 2.2]} c={SLAB} rough={0.9} />
              <Box p={[-1.8, i * FLOOR - 0.14, 3.42]} s={[6.4, 0.3, 0.04]} c={CUT} rough={1} />
              {i < FLOORS && showDoors ? <LandingDoor y={i * FLOOR} open={doorOpen(i)} /> : null}
              {i < FLOORS ? (
                <>
                  <Box p={[-1.0, i * FLOOR + 2.72, 1.2]} s={[0.6, 0.96, 0.2]} c={SHAFT} rough={0.95} />
                  <Box p={[0, i * FLOOR + 2.72, 1.2]} s={[1.4, 0.96, 0.2]} c={SHAFT} rough={0.95} />
                  <Box p={[-3.0, i * FLOOR + FLOOR / 2, 1.2]} s={[3.0, FLOOR, 0.2]} c={WALL} rough={0.95} />
                </>
              ) : null}
            </group>
          ))
        : null}
      <Box p={[0, TOP + 1.3, -1.3]} s={[2.8, 2.6, 0.2]} c="#A49C91" rough={0.95} />
    </group>
  );
};

// ---------- guide rails ----------
export const Rails: React.FC = () => {
  const H = TOP - PIT;
  const mid = PIT + H / 2;
  return (
    <>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Box p={[s * 1.06, mid, 0.05]} s={[0.05, H, 0.14]} c="#6E7780" metal={0.85} rough={0.3} />
          <Box p={[s * 1.25, mid, 0.05]} s={[0.04, H, 0.22]} c="#6E7780" metal={0.85} rough={0.3} />
          <Box p={[s * 1.16, mid, 0.05]} s={[0.18, H, 0.03]} c="#6E7780" metal={0.85} rough={0.3} />
        </group>
      ))}
    </>
  );
};

// ---------- the cabin ----------
// `y` is the cabin floor. Front wall left off so we can see in. `brake` 0..1 pulls the safety wedges onto the rails.
export const Cabin: React.FC<{ y: number; brake?: number; light?: number; children?: React.ReactNode; front?: boolean; cut?: boolean; noGear?: boolean }> = ({ y, brake = 0, light = 1, children, front, cut, noGear }) => (
  <group position={[0, y, 0]}>
    <Box p={[0, -0.06, 0.05]} s={[1.8, 0.12, 1.5]} c={DARK} rough={0.6} />
    <Box p={[0, 1.2, -0.7]} s={[1.8, 2.4, 0.06]} c="#B9C0C6" metal={0.7} rough={0.28} />
    <Box p={[-0.9, 1.2, 0.05]} s={[0.06, 2.4, 1.5]} c="#B9C0C6" metal={0.7} rough={0.28} />
    {cut ? <Box p={[0.9, 1.2, -0.65]} s={[0.06, 2.4, 0.1]} c="#B9C0C6" metal={0.7} rough={0.28} /> : <Box p={[0.9, 1.2, 0.05]} s={[0.06, 2.4, 1.5]} c="#B9C0C6" metal={0.7} rough={0.28} />}
    <Box p={[0, 2.43, 0.05]} s={[1.86, 0.06, 1.56]} c="#9AA2A9" metal={0.6} rough={0.35} />
    {front ? <Box p={[0, 1.2, 0.8]} s={[1.8, 2.4, 0.04]} c="#A9B2BA" metal={0.75} rough={0.3} /> : null}
    {/* inside: ceiling light, handrail, buttons */}
    <Box p={[0, 2.38, 0.05]} s={[1.2, 0.03, 0.9]} c="#FFF6E5" glow="#FFE9C2" glowK={1.6 * light} />
    <pointLight position={[0, 2.1, 0.2]} intensity={6 * light} distance={4} color="#FFE7C0" />
    <Box p={[0, 0.95, -0.64]} s={[1.5, 0.04, 0.04]} c="#D9DDE0" metal={0.9} rough={0.2} />
    {/* the button panel on the back wall, right of centre */}
    <Box p={[0.6, 1.25, -0.655]} s={[0.2, 0.5, 0.03]} c="#2A2D31" metal={0.5} rough={0.4} />
    {[0, 1, 2, 3].map((k) => (
      <Box key={k} p={[0.6, 1.08 + k * 0.1, -0.635]} s={[0.05, 0.05, 0.02]} c="#FFB35A" glow="#FF9A2E" glowK={0.8 * light} />
    ))}
    {/* crosshead and rope hitch */}
    <Box p={[0, 2.62, 0.05]} s={[2.0, 0.18, 0.22]} c="#4E555C" metal={0.6} rough={0.4} />
    <Box p={[0, 2.8, 0.05]} s={[0.5, 0.16, 0.3]} c="#4E555C" metal={0.6} rough={0.4} />
    {/* guide shoes on the rails, top and bottom */}
    {[-1, 1].map((s) =>
      [2.6, -0.05].map((yy) => <Box key={`${s}${yy}`} p={[s * 1.0, yy, 0.05]} s={[0.12, 0.16, 0.24]} c="#4E555C" metal={0.5} rough={0.4} />),
    )}
    {/* safety gear: red wedge housings under the floor, the wedges rise into the rails as `brake` goes to 1 */}
    {noGear ? null : [-1, 1].map((s) => (
      <group key={s}>
        <Box p={[s * 0.98, -0.32, 0.05]} s={[0.16, 0.36, 0.3]} c="#D9452B" metal={0.3} rough={0.45} />
        <Box p={[s * (1.03 + 0.0 * brake), -0.3 + 0.12 * brake, 0.05]} s={[0.05, 0.22, 0.18]} c="#FFC24A" metal={0.6} rough={0.3} glow={brake > 0.6 ? ORANGE : undefined} glowK={1.5 * brake} />
      </group>
    ))}
    {/* the safety lever across the bottom, linked to the governor rope on the right */}
    {noGear ? null : (
      <>
        <Box p={[0, -0.22, 0.05]} s={[1.9, 0.05, 0.05]} c="#D9452B" rough={0.5} />
        {/* the governor link on the cabin's side: hidden in open (cut) views, where it would stand in front of people */}
        {cut ? null : <Box p={[0.93, 1.2, 0.6]} s={[0.04, 2.9, 0.04]} c="#D9452B" rough={0.5} />}
      </>
    )}
    {children}
  </group>
);

// ---------- ropes, counterweight, machine room ----------
const SHEAVE: V3 = [0, TOP + 0.75, -0.42];
const SHEAVE_R = 0.46;
const ropeX = (i: number, n: number) => (i - (n - 1) / 2) * 0.07;
const Rope: React.FC<{ a: V3; b: V3; glow?: number; rust?: boolean }> = ({ a, b, glow = 0, rust }) => {
  const mid: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  return <Cyl p={mid} rad={0.018} h={len} seg={8} c={glow > 0 ? "#FFB070" : rust ? "#8A4B2A" : "#52575E"} metal={0.7} rough={0.35} glow={glow > 0 ? ORANGE : undefined} glowK={2 * glow} />;
};
// `cabinY` is the cabin floor; the counterweight balances on the other side of the sheave. `cut` snaps ropes.
export const Hoist: React.FC<{ cabinY: number; ropes?: number; glow?: number; cut?: boolean; rust?: boolean }> = ({ cabinY, ropes = 6, glow = 0, cut, rust }) => {
  const top = cabinY + 2.88;
  const cwY = TOP - 1.0 - (cabinY - PIT) * 0.85;
  return (
    <group>
      {Array.from({ length: ropes }, (_, i) => {
        const x = ropeX(i, ropes);
        return (
          <group key={i}>
            <Rope a={[x, cut ? top + 1.2 : top, 0.05]} b={[x, SHEAVE[1], 0.04]} glow={glow} rust={rust} />
            <Rope a={[x, SHEAVE[1], -0.88]} b={[x, cwY + 2.0, -0.88]} glow={glow} rust={rust} />
          </group>
        );
      })}
      {/* counterweight: a stack of plates in a frame, running on its own rails at the back */}
      <Box p={[0, cwY + 1.0, -0.9]} s={[0.9, 2.0, 0.22]} c="#4A4F55" metal={0.5} rough={0.5} />
      {Array.from({ length: 8 }, (_, k) => (
        <Box key={k} p={[0, cwY + 0.15 + k * 0.23, -0.78]} s={[0.84, 0.02, 0.02]} c="#2E3236" />
      ))}
    </group>
  );
};
// the traction machine, motor brake and overspeed governor. `spin` turns the wheels; `trip` flings the flyweights out.
export const MachineRoom: React.FC<{ spin?: number; trip?: number; brakeClosed?: number; govGlow?: number }> = ({ spin = 0, trip = 0, brakeClosed = 1, govGlow = 0 }) => (
  <group>
    <Box p={[0, TOP + 0.1, -0.6]} s={[2.8, 0.2, 1.4]} c="#B8AE9F" rough={0.95} />
    {/* sheave + motor */}
    <group position={SHEAVE} rotation={[spin, 0, 0]}>
      <Cyl p={[0, 0, 0]} rad={SHEAVE_R} h={0.36} r={[0, 0, Math.PI / 2]} c="#5E656C" metal={0.85} rough={0.3} />
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <Box key={k} p={[0.19, 0, 0]} s={[0.02, SHEAVE_R * 1.9, 0.05]} r={[(k * Math.PI) / 6, 0, 0]} c="#3E444A" metal={0.8} rough={0.3} />
      ))}
    </group>
    <Cyl p={[-0.65, SHEAVE[1], SHEAVE[2]]} rad={0.36} h={0.75} r={[0, 0, Math.PI / 2]} c="#2F6FB7" metal={0.4} rough={0.45} />
    <Box p={[-0.65, TOP + 0.35, SHEAVE[2]]} s={[0.8, 0.3, 0.7]} c="#2B3036" rough={0.6} />
    {/* motor brake: two shoes clamping a drum */}
    <Cyl p={[0.42, SHEAVE[1], SHEAVE[2]]} rad={0.24} h={0.16} r={[0, 0, Math.PI / 2]} c="#9EA6AD" metal={0.8} rough={0.3} />
    {[-1, 1].map((s) => (
      <Box key={s} p={[0.42, SHEAVE[1] + s * (0.29 + 0.06 * (1 - brakeClosed)), SHEAVE[2]]} s={[0.2, 0.08, 0.34]} c="#D9452B" rough={0.5} />
    ))}
    {/* the governor: a yellow wheel on a stand, flyweights on the spokes, its own thin rope down the shaft */}
    <Box p={[0.92, TOP + 0.55, 0.4]} s={[0.12, 0.7, 0.3]} c="#3B3F45" rough={0.5} />
    <group position={[0.92, TOP + 1.0, 0.4]} rotation={[spin * 1.6, 0, 0]}>
      <Cyl p={[0, 0, 0]} rad={0.21} h={0.08} r={[0, 0, Math.PI / 2]} c="#F2B705" metal={0.3} rough={0.4} glow={govGlow > 0 ? ORANGE : undefined} glowK={govGlow} />
      {[0, 1].map((k) => (
        <group key={k} rotation={[k * Math.PI, 0, 0]}>
          <Box p={[0.07, 0.08 + 0.07 * trip, 0]} s={[0.05, 0.1, 0.07]} r={[0, 0, 0]} c="#C42F1F" metal={0.4} rough={0.4} />
        </group>
      ))}
    </group>
    <Rope a={[0.92, TOP + 1.0, 0.61]} b={[0.92, PIT + 0.4, 0.61]} glow={govGlow} />
    <Rope a={[0.92, TOP + 1.0, 0.19]} b={[0.92, PIT + 0.4, 0.19]} glow={govGlow} />
  </group>
);

// ---------- the pit ----------
export const Buffers: React.FC<{ squash?: number }> = ({ squash = 0 }) => (
  <group>
    {[-0.45, 0.45].map((x) => (
      <group key={x} position={[x, PIT, 0.05]}>
        <Cyl p={[0, 0.3, 0]} rad={0.13} h={0.6} c="#F2B705" metal={0.3} rough={0.5} />
        {[0, 1, 2].map((k) => (
          <Cyl key={k} p={[0, 0.12 + k * 0.18, 0]} rad={0.135} h={0.05} c="#1E2125" rough={0.6} />
        ))}
        <Cyl p={[0, 0.75 - 0.2 * squash, 0]} rad={0.07} h={0.35} c="#C7CDD2" metal={0.9} rough={0.2} />
        <Cyl p={[0, 0.95 - 0.2 * squash, 0]} rad={0.15} h={0.06} c="#2B2F33" rough={0.7} />
      </group>
    ))}
    <Cyl p={[0.92, PIT + 0.4, 0.4]} rad={0.21} h={0.06} r={[0, 0, Math.PI / 2]} c="#F2B705" metal={0.3} rough={0.4} />
  </group>
);

// sparks where the wedges bite the rails
export const Sparks: React.FC<{ at: V3; t: number; n?: number }> = ({ at, t, n = 28 }) => (
  <group position={at}>
    <pointLight intensity={4} distance={2.5} color="#FF9A3C" />
    {Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2 + i * 1.7;
      const v = 0.4 + ((i * 37) % 10) / 10;
      const u = ((t * 2.2 + i * 0.13) % 1);
      return (
        <mesh key={i} position={[Math.cos(a) * u * v * 0.6, -u * u * 0.9 + Math.sin(a) * 0.15 * u, Math.sin(a) * u * v * 0.6]}>
          <sphereGeometry args={[0.012 * (1 - u) + 0.004, 6, 6]} />
          <meshBasicMaterial color="#FFD27A" toneMapped={false} />
        </mesh>
      );
    })}
  </group>
);

// ---------- people ----------
export type Look = { skin?: string; hair?: string; shirt?: string; pants?: string; shoes?: string; hairLong?: boolean };
export type Pose = "stand" | "lookUp" | "phone" | "step" | "reach";
const Limb: React.FC<{ from: V3; len: number; rad: number; rot: V3; c: string }> = ({ from, len, rad, rot, c }) => (
  <group position={from} rotation={rot}>
    <mesh position={[0, -len / 2, 0]} castShadow>
      <capsuleGeometry args={[rad, len - rad * 2, 6, 12]} />
      <meshStandardMaterial color={c} roughness={0.75} />
    </mesh>
  </group>
);
// a stylised person about 1.72 m tall, standing at `p` facing `ry` (radians; 0 faces +z, the camera)
export const Person: React.FC<{ p: V3; ry?: number; look?: Look; pose?: Pose; scale?: number }> = ({ p, ry = 0, look = {}, pose = "stand", scale = 1 }) => {
  const { skin = "#B9805A", hair = "#1C1612", shirt = "#3E6FA8", pants = "#2B2F3A", shoes = "#1A1A1A", hairLong } = look;
  const step = pose === "step" ? 0.45 : 0;
  const headTilt = pose === "lookUp" ? -0.45 : 0;
  const rArm: V3 = pose === "phone" ? [0, 0, 2.5] : pose === "reach" ? [-1.3, 0, 0.1] : [0, 0, 0.08];
  const rFore: V3 = pose === "phone" ? [0, 0, 0.9] : [0, 0, 0];
  const lArm: V3 = pose === "reach" ? [-0.9, 0, -0.1] : [0, 0, -0.08];
  return (
    <group position={p} rotation={[0, ry, 0]} scale={scale}>
      {/* legs */}
      <Limb from={[-0.1, 0.92, 0]} len={0.86} rad={0.075} rot={[step, 0, 0.02]} c={pants} />
      <Limb from={[0.1, 0.92, 0]} len={0.86} rad={0.075} rot={[-step * 0.6, 0, -0.02]} c={pants} />
      <mesh position={[-0.1, 0.05, 0.05 - step * 0.35]} castShadow>
        <boxGeometry args={[0.12, 0.09, 0.27]} />
        <meshStandardMaterial color={shoes} roughness={0.5} />
      </mesh>
      <mesh position={[0.1, 0.05, 0.05 + step * 0.25]} castShadow>
        <boxGeometry args={[0.12, 0.09, 0.27]} />
        <meshStandardMaterial color={shoes} roughness={0.5} />
      </mesh>
      {/* hips and torso */}
      <mesh position={[0, 0.95, 0]} castShadow>
        <boxGeometry args={[0.36, 0.16, 0.22]} />
        <meshStandardMaterial color={pants} roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.22, 0]} scale={[1.12, 1, 0.72]} castShadow>
        <capsuleGeometry args={[0.17, 0.32, 8, 16]} />
        <meshStandardMaterial color={shirt} roughness={0.85} />
      </mesh>
      {/* arms: sleeve upper arm, skin forearm */}
      <group position={[0.25, 1.44, 0]} rotation={rArm}>
        <Limb from={[0, 0, 0]} len={0.3} rad={0.058} rot={[0, 0, 0]} c={shirt} />
        <group position={[0, -0.28, 0]} rotation={rFore}>
          <Limb from={[0, 0, 0]} len={0.3} rad={0.048} rot={[0, 0, 0]} c={skin} />
        </group>
      </group>
      <group position={[-0.25, 1.44, 0]} rotation={lArm}>
        <Limb from={[0, 0, 0]} len={0.3} rad={0.058} rot={[0, 0, 0]} c={shirt} />
        <Limb from={[0, -0.28, 0]} len={0.3} rad={0.048} rot={[0, 0, 0]} c={skin} />
      </group>
      {/* neck and head */}
      <mesh position={[0, 1.5, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.055, 0.1, 12]} />
        <meshStandardMaterial color={skin} roughness={0.7} />
      </mesh>
      <group position={[0, 1.62, 0]} rotation={[headTilt, 0, 0]}>
        <mesh scale={[0.9, 1.08, 0.95]} castShadow>
          <sphereGeometry args={[0.115, 24, 24]} />
          <meshStandardMaterial color={skin} roughness={0.65} />
        </mesh>
        <mesh position={[0, 0.03, -0.01]} scale={[0.95, hairLong ? 1.15 : 0.85, 1]}>
          <sphereGeometry args={[0.122, 24, 24, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          <meshStandardMaterial color={hair} roughness={0.9} />
        </mesh>
        {/* eyes and nose hint, so they read as facing the camera */}
        {[-0.04, 0.04].map((x) => (
          <mesh key={x} position={[x, 0.01, 0.1]}>
            <sphereGeometry args={[0.012, 8, 8]} />
            <meshStandardMaterial color="#1A1210" />
          </mesh>
        ))}
        <mesh position={[0, -0.02, 0.11]}>
          <sphereGeometry args={[0.016, 8, 8]} />
          <meshStandardMaterial color={skin} roughness={0.6} />
        </mesh>
      </group>
    </group>
  );
};
