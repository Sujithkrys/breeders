// Polavaram diaphragm-wall proof shot: a close, physically lit construction cutaway.
// A trench cutter descends through sand, bentonite stabilises the excavation,
// a reinforcement cage follows, and concrete rises to form the hidden wall.
import {useFrame, useThree} from "@react-three/fiber";
import {ThreeCanvas} from "@remotion/three";
import React, {useEffect, useMemo, useState} from "react";
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import * as THREE from "three";
import {HDRLoader} from "three/examples/jsm/loaders/HDRLoader.js";
import {EffectComposer} from "three/examples/jsm/postprocessing/EffectComposer.js";
import {GTAOPass} from "three/examples/jsm/postprocessing/GTAOPass.js";
import {OutputPass} from "three/examples/jsm/postprocessing/OutputPass.js";
import {RenderPass} from "three/examples/jsm/postprocessing/RenderPass.js";
import {Character} from "../../../src/lift/people";
import {box, loadSet, TexSet} from "./kit";

export const POL_DIAPHRAGM_10 = {
  fps: 30,
  frames: 300,
  width: 1080,
  height: 1920,
};

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const sm = (v: number) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};
const ramp = (s: number, a: number, b: number) => sm((s - a) / (b - a));

type Assets = {
  sand: TexSet;
  rock: TexSet;
  concrete: TexSet;
  steel: TexSet;
  yellow: TexSet;
  sky: THREE.Texture;
};

const useAssets = () => {
  const [assets, setAssets] = useState<Assets | null>(null);
  const [handle] = useState(() =>
    delayRender("Polavaram diaphragm-wall assets", {
      timeoutInMilliseconds: 120000,
    }),
  );
  useEffect(() => {
    Promise.all([
      loadSet("gravelly_sand"),
      loadSet("rock_face_03"),
      loadSet("concrete_wall_008"),
      loadSet("metal_plate"),
      loadSet("blue_metal_plate"),
      new HDRLoader().loadAsync(staticFile("polavaram/tex/sky_2k.hdr")),
    ]).then(([sand, rock, concrete, steel, yellow, sky]) =>
      setAssets({sand, rock, concrete, steel, yellow, sky}),
    );
  }, []);
  return {assets, handle};
};

const useMaterials = (a: Assets) =>
  useMemo(() => {
    const textured = (
      set: TexSet,
      color: string,
      extra: THREE.MeshStandardMaterialParameters = {},
    ) =>
      new THREE.MeshStandardMaterial({
        ...set,
        color,
        aoMapIntensity: 0.75,
        ...extra,
      });
    return {
      topsoil: textured(a.sand, "#8b7351", {roughness: 1}),
      drySand: textured(a.sand, "#c7aa75", {roughness: 1}),
      wetSand: textured(a.sand, "#8d765a", {roughness: 1}),
      rock: textured(a.rock, "#665d55", {roughness: 1}),
      concrete: textured(a.concrete, "#d8d5cd", {roughness: 0.9}),
      darkConcrete: textured(a.concrete, "#aaa9a3", {roughness: 0.94}),
      steel: textured(a.steel, "#4d5660", {roughness: 0.42, metalness: 0.58}),
      darkSteel: textured(a.steel, "#22282f", {roughness: 0.5, metalness: 0.55}),
      yellow: textured(a.yellow, "#d99b24", {roughness: 0.38, metalness: 0.28}),
      hose: new THREE.MeshStandardMaterial({color: "#171a1d", roughness: 0.88}),
      rebar: new THREE.MeshStandardMaterial({color: "#3b302c", roughness: 0.72, metalness: 0.52}),
      chrome: new THREE.MeshStandardMaterial({color: "#dce3e7", roughness: 0.12, metalness: 0.95}),
      glass: new THREE.MeshPhysicalMaterial({
        color: "#7ca8b4",
        roughness: 0.08,
        transmission: 0.28,
        transparent: true,
        opacity: 0.62,
        metalness: 0.05,
      }),
      orange: new THREE.MeshStandardMaterial({color: "#ef762e", roughness: 0.55}),
    };
  }, [a]);

type Mats = ReturnType<typeof useMaterials>;

const Beam: React.FC<{
  a: [number, number, number];
  b: [number, number, number];
  width: number;
  material: THREE.Material;
  round?: boolean;
}> = ({a, b, width, material, round}) => {
  const {position, quaternion, length} = useMemo(() => {
    const av = new THREE.Vector3(...a);
    const bv = new THREE.Vector3(...b);
    return {
      position: av.clone().lerp(bv, 0.5),
      quaternion: new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        bv.clone().sub(av).normalize(),
      ),
      length: av.distanceTo(bv),
    };
  }, [a, b]);
  return (
    <mesh position={position} quaternion={quaternion} material={material} castShadow>
      {round ? (
        <cylinderGeometry args={[width, width, length, 12]} />
      ) : (
        <boxGeometry args={[width, length, width]} />
      )}
    </mesh>
  );
};

const LayeredGround: React.FC<{m: Mats}> = ({m}) => {
  const layers = useMemo(
    () => [
      {y: -0.7, h: 1.4, material: m.topsoil},
      {y: -4.3, h: 5.8, material: m.drySand},
      {y: -10.2, h: 6, material: m.wetSand},
      {y: -17.2, h: 8, material: m.rock},
    ],
    [m],
  );
  const seams = [-1.4, -7.2, -13.2];
  return (
    <group>
      {layers.map((l, i) => (
        <mesh
          key={i}
          geometry={box(34, l.h, 14, 0, l.y, -3, i === 3 ? 4 : 3)}
          material={l.material}
          receiveShadow
        />
      ))}
      {seams.map((y) => (
        <mesh key={y} position={[0, y, 4.04]} material={m.darkSteel}>
          <boxGeometry args={[34.1, 0.06, 0.05]} />
        </mesh>
      ))}
      <mesh position={[0, 0.055, 1.2]} material={m.darkSteel} receiveShadow>
        <boxGeometry args={[4.5, 0.11, 3.3]} />
      </mesh>
      <mesh position={[0, 0.09, 1.2]} material={m.hose}>
        <boxGeometry args={[3.7, 0.08, 2.55]} />
      </mesh>
      {/* survey marks and temporary guide walls around the trench mouth */}
      {[-2.45, 2.45].map((x) => (
        <mesh key={x} position={[x, 0.42, 1.2]} material={m.concrete} castShadow>
          <boxGeometry args={[0.55, 0.75, 4.1]} />
        </mesh>
      ))}
      {[-1, 1].map((z) => (
        <mesh key={z} position={[0, 0.14, 1.2 + z * 1.8]} material={m.orange}>
          <boxGeometry args={[5.5, 0.06, 0.08]} />
        </mesh>
      ))}
    </group>
  );
};

const Track: React.FC<{x: number; m: Mats}> = ({x, m}) => (
  <group position={[x, 0, 0]}>
    <mesh position={[0, 0.75, -1.3]} material={m.darkSteel} castShadow>
      <boxGeometry args={[1.05, 1.3, 5.8]} />
    </mesh>
    {[-2.05, 0, 2.05].map((z) => (
      <mesh key={z} position={[0, 0.72, z - 1.3]} rotation={[0, 0, Math.PI / 2]} material={m.steel} castShadow>
        <cylinderGeometry args={[0.68, 0.68, 1.16, 22]} />
      </mesh>
    ))}
    {Array.from({length: 18}, (_, i) => {
      const z = -4 + i * 0.32;
      const top = i < 16;
      return (
        <mesh key={i} position={[0, top ? 1.46 : 0.08, z]} material={m.darkSteel} castShadow>
          <boxGeometry args={[1.28, 0.16, 0.27]} />
        </mesh>
      );
    })}
  </group>
);

const Pulley: React.FC<{p: [number, number, number]; m: Mats; r?: number}> = ({p, m, r = 0.55}) => (
  <group position={p} rotation={[Math.PI / 2, 0, 0]}>
    <mesh material={m.steel} castShadow>
      <cylinderGeometry args={[r, r, 0.34, 28]} />
    </mesh>
    <mesh position={[0, 0.19, 0]} material={m.darkSteel}>
      <torusGeometry args={[r * 0.72, r * 0.11, 10, 28]} />
    </mesh>
    <mesh material={m.chrome}>
      <cylinderGeometry args={[0.12, 0.12, 0.44, 18]} />
    </mesh>
  </group>
);

const TrenchRig: React.FC<{m: Mats; headY: number}> = ({m, headY}) => {
  const hoseCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-5.5, 2.4, -1),
        new THREE.Vector3(-4.2, 10, -0.5),
        new THREE.Vector3(-0.2, 17.7, 1.5),
        new THREE.Vector3(0.45, headY + 1.4, 3.55),
      ]),
    [headY],
  );
  const cableCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-4.5, 3.2, 0.5),
        new THREE.Vector3(-3.6, 17.9, 0.7),
        new THREE.Vector3(0, 18.7, 2.4),
        new THREE.Vector3(0, headY + 2.1, 3.45),
      ]),
    [headY],
  );
  return (
    <group>
      <group position={[-6.1, 0, -1.15]}>
        <Track x={-1.85} m={m} />
        <Track x={1.85} m={m} />
        <mesh position={[0, 1.75, -1.3]} material={m.yellow} castShadow>
          <boxGeometry args={[5.4, 1.4, 4.5]} />
        </mesh>
        <mesh position={[-1.05, 3.25, -1.55]} material={m.yellow} castShadow>
          <boxGeometry args={[3.1, 1.7, 3.3]} />
        </mesh>
        <mesh position={[-0.9, 3.35, 0.13]} material={m.glass} castShadow>
          <boxGeometry args={[2.45, 1.25, 0.12]} />
        </mesh>
        <mesh position={[1.9, 2.95, -1.25]} material={m.darkSteel} castShadow>
          <boxGeometry args={[1.3, 2.1, 3.7]} />
        </mesh>
        {Array.from({length: 6}, (_, i) => (
          <mesh key={i} position={[2.58, 2.45 + i * 0.28, -1.2]} material={m.steel}>
            <boxGeometry args={[0.07, 0.09, 2.7]} />
          </mesh>
        ))}
        <mesh position={[0, 2.62, 0.45]} material={m.darkSteel} castShadow>
          <cylinderGeometry args={[1.1, 1.1, 0.7, 30]} />
        </mesh>
      </group>

      {/* lattice mast and luffing boom */}
      {[-0.42, 0.42].flatMap((z) =>
        [-0.42, 0.42].map((x) => (
          <Beam
            key={`${x}-${z}`}
            a={[-4.9 + x, 3, z - 0.4]}
            b={[-3.5 + x * 0.55, 18.1, z + 0.55]}
            width={0.16}
            material={m.darkSteel}
          />
        )),
      )}
      {Array.from({length: 7}, (_, i) => {
        const y0 = 3.5 + i * 2;
        const y1 = y0 + 2;
        const k0 = (y0 - 3) / 15.1;
        const k1 = (y1 - 3) / 15.1;
        const x0 = -4.9 + 1.4 * k0;
        const x1 = -4.9 + 1.4 * k1;
        return (
          <group key={i}>
            <Beam a={[x0 - 0.42, y0, -0.82]} b={[x1 + 0.42, y1, -0.82]} width={0.09} material={m.steel} />
            <Beam a={[x0 + 0.42, y0, -0.82]} b={[x1 - 0.42, y1, -0.82]} width={0.09} material={m.steel} />
            <Beam a={[x0 - 0.42, y0, 0.05]} b={[x1 + 0.42, y1, 0.05]} width={0.09} material={m.steel} />
            <Beam a={[x0 + 0.42, y0, 0.05]} b={[x1 - 0.42, y1, 0.05]} width={0.09} material={m.steel} />
          </group>
        );
      })}
      <Beam a={[-3.8, 17.8, -0.4]} b={[0, 18.5, 2.65]} width={0.28} material={m.yellow} />
      <Beam a={[-3.55, 18.1, 0.2]} b={[0.25, 18.5, 2.65]} width={0.13} material={m.darkSteel} />
      <Pulley p={[-3.65, 18.2, 0.3]} m={m} />
      <Pulley p={[0, 18.45, 2.65]} m={m} r={0.46} />
      <mesh material={m.hose}>
        <tubeGeometry args={[hoseCurve, 84, 0.095, 10, false]} />
      </mesh>
      <mesh material={m.darkSteel}>
        <tubeGeometry args={[cableCurve, 70, 0.045, 8, false]} />
      </mesh>
      <CutterHead m={m} y={headY} />
    </group>
  );
};

const CutterWheel: React.FC<{x: number; spin: number; m: Mats}> = ({x, spin, m}) => (
  <group position={[x, -1.08, 0]} rotation={[0, 0, spin]}>
    <mesh rotation={[Math.PI / 2, 0, 0]} material={m.darkSteel} castShadow>
      <cylinderGeometry args={[0.92, 0.92, 0.52, 30]} />
    </mesh>
    <mesh position={[0, 0, 0.29]} material={m.steel}>
      <torusGeometry args={[0.61, 0.12, 10, 30]} />
    </mesh>
    {Array.from({length: 12}, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return (
        <mesh key={i} position={[Math.cos(a) * 1.02, Math.sin(a) * 1.02, 0.24]} rotation={[0, 0, a]} material={m.chrome} castShadow>
          <boxGeometry args={[0.24, 0.18, 0.42]} />
        </mesh>
      );
    })}
  </group>
);

const CutterHead: React.FC<{m: Mats; y: number}> = ({m, y}) => {
  const time = useCurrentFrame() / POL_DIAPHRAGM_10.fps;
  return (
    <group position={[0, y, 3.48]}>
      <mesh position={[0, 0.5, 0]} material={m.yellow} castShadow>
        <boxGeometry args={[3.35, 2.8, 1.35]} />
      </mesh>
      <mesh position={[0, 1.55, 0]} material={m.darkSteel} castShadow>
        <boxGeometry args={[2.25, 1.25, 1.05]} />
      </mesh>
      {[-0.95, 0.95].map((x, i) => (
        <CutterWheel key={x} x={x} spin={(i ? -1 : 1) * time * 8.5} m={m} />
      ))}
      {[-1.42, 1.42].map((x) => (
        <mesh key={x} position={[x, 0.6, 0.72]} material={m.orange}>
          <boxGeometry args={[0.15, 2.2, 0.12]} />
        </mesh>
      ))}
      <mesh position={[0, 2.55, 0]} material={m.chrome}>
        <cylinderGeometry args={[0.16, 0.16, 2.2, 16]} />
      </mesh>
    </group>
  );
};

const SlurryAndCut: React.FC<{m: Mats; depth: number; time: number}> = ({m, depth, time}) => {
  const h = Math.max(0.02, depth);
  const slurry = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#498d87",
        roughness: 0.18,
        transmission: 0.24,
        transparent: true,
        opacity: 0.46,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    [],
  );
  const seed = useMemo(
    () =>
      Array.from({length: 90}, (_, i) => ({
        x: -1.7 + ((i * 37) % 89) / 89 * 3.4,
        y: ((i * 61) % 97) / 97,
        z: 3.9 + ((i * 17) % 11) / 55,
        r: 0.025 + (i % 5) * 0.012,
      })),
    [],
  );
  return (
    <group>
      <mesh position={[0, -h / 2, 3.67]} material={slurry} renderOrder={3}>
        <boxGeometry args={[3.72, h, 1.72]} />
      </mesh>
      {seed.map((p, i) => {
        const yy = -(((p.y * h + time * (0.22 + (i % 4) * 0.06)) % Math.max(0.1, h)));
        return (
          <mesh key={i} position={[p.x, yy, p.z]} renderOrder={4}>
            <sphereGeometry args={[p.r, 7, 6]} />
            <meshBasicMaterial color="#bce2da" transparent opacity={0.48} depthWrite={false} />
          </mesh>
        );
      })}
      {/* exposed trench edges, orange so the excavation remains legible through slurry */}
      {[-1.9, 1.9].map((x) => (
        <mesh key={x} position={[x, -h / 2, 4.12]} material={m.orange}>
          <boxGeometry args={[0.11, h, 0.09]} />
        </mesh>
      ))}
    </group>
  );
};

const RebarCage: React.FC<{m: Mats; centerY: number; reveal: number}> = ({m, centerY, reveal}) => (
  <group position={[0, centerY, 3.72]} scale={[reveal, reveal, reveal]}>
    {[-0.56, 0.56].flatMap((z) =>
      Array.from({length: 9}, (_, i) => {
        const x = -1.6 + i * 0.4;
        return (
          <mesh key={`${z}-${i}`} position={[x, 0, z]} material={m.rebar} castShadow>
            <cylinderGeometry args={[0.045, 0.045, 17, 8]} />
          </mesh>
        );
      }),
    )}
    {Array.from({length: 15}, (_, i) => {
      const y = -8 + i * 1.15;
      return (
        <group key={i} position={[0, y, 0]}>
          {[-0.56, 0.56].map((z) => (
            <mesh key={z} position={[0, 0, z]} rotation={[0, 0, Math.PI / 2]} material={m.rebar}>
              <cylinderGeometry args={[0.035, 0.035, 3.35, 8]} />
            </mesh>
          ))}
          {[-1.6, 1.6].map((x) => (
            <mesh key={x} position={[x, 0, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.rebar}>
              <cylinderGeometry args={[0.035, 0.035, 1.15, 8]} />
            </mesh>
          ))}
        </group>
      );
    })}
    <mesh position={[0, 8.7, 0]} material={m.orange}>
      <boxGeometry args={[3.9, 0.18, 1.45]} />
    </mesh>
  </group>
);

const ConcreteWall: React.FC<{m: Mats; fill: number}> = ({m, fill}) => {
  const h = 18 * fill;
  return (
    <group>
      {h > 0.01 ? (
        <mesh position={[0, -18 + h / 2, 4.15]} material={m.concrete} castShadow receiveShadow>
          <boxGeometry args={[3.7, h, 1.6]} />
        </mesh>
      ) : null}
      {fill > 0.95 ? (
        <>
          {[-1.72, 1.72].map((x) => (
            <mesh key={x} position={[x, -9, 4.98]} material={m.orange}>
              <boxGeometry args={[0.07, 18, 0.04]} />
            </mesh>
          ))}
          <mesh position={[0, -0.08, 4.98]} material={m.orange}>
            <boxGeometry args={[3.5, 0.09, 0.04]} />
          </mesh>
        </>
      ) : null}
    </group>
  );
};

const Seepage: React.FC<{time: number; wall: number}> = ({time, wall}) => {
  const particles = useMemo(
    () =>
      Array.from({length: 72}, (_, i) => ({
        side: i % 2 ? 1 : -1,
        y: -2 - ((i * 47) % 130) / 10,
        z: 4.45 + ((i * 13) % 9) / 20,
        phase: ((i * 29) % 71) / 71,
        r: 0.045 + (i % 4) * 0.018,
      })),
    [],
  );
  const opacity = (1 - wall) * ramp(time, 1.7, 3.1);
  return (
    <group>
      {particles.map((p, i) => {
        const travel = (time * 0.42 + p.phase) % 1;
        let x = p.side * (15 - travel * 14.5);
        if (wall > 0.18) x = p.side * Math.max(2.25, Math.abs(x));
        return (
          <mesh key={i} position={[x, p.y, p.z]} renderOrder={5}>
            <sphereGeometry args={[p.r, 8, 6]} />
            <meshBasicMaterial color="#67d8f1" transparent opacity={opacity * 0.75} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

const SafetyDetails: React.FC<{m: Mats; time: number}> = ({m, time}) => (
  <group>
    {[-12, -9.5, 7.5, 10].map((x, i) => (
      <group key={x} position={[x, 0.12, 3.2]}>
        <mesh position={[0, 0.65, 0]} material={m.orange} castShadow>
          <boxGeometry args={[0.12, 1.3, 0.12]} />
        </mesh>
        <mesh position={[0, 1.1, 0]} material={m.orange}>
          <boxGeometry args={[2.2, 0.12, 0.12]} />
        </mesh>
        <mesh position={[0, 0.35, 0]} material={i % 2 ? m.concrete : m.darkSteel} castShadow>
          <boxGeometry args={[0.85, 0.7, 0.85]} />
        </mesh>
      </group>
    ))}
    <Character who="pete" anim="inspect" t={time} p={[-3.5, 0.2, 2.7]} ry={0.7} />
    <Character who="pete" anim="walk" t={time} p={[6.2, 0.2, 1.8]} ry={-1.4} />
  </group>
);

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const CAMERA = new THREE.CatmullRomCurve3([
  V(13, 8, 27),
  V(9, 1, 22),
  V(-10, -3, 22),
  V(12, -1, 25),
  V(17, 3, 32),
]);
const TARGET = new THREE.CatmullRomCurve3([
  V(-2.5, 5, 0),
  V(0, -4, 3.4),
  V(0, -9, 3.7),
  V(0, -8, 3.9),
  V(0, -7, 3.9),
]);

const CameraRig: React.FC<{time: number}> = ({time}) => {
  const {camera, gl, scene} = useThree();
  const u = sm(time / 10);
  const c = camera as THREE.PerspectiveCamera;
  c.position.copy(CAMERA.getPoint(u));
  c.lookAt(TARGET.getPoint(u));
  c.fov = 34 - 3 * Math.sin(u * Math.PI);
  c.near = 0.2;
  c.far = 1000;
  c.updateProjectionMatrix();
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFShadowMap;
  gl.toneMapping = THREE.ACESFilmicToneMapping;
  gl.toneMappingExposure = 0.98;
  gl.localClippingEnabled = true;
  scene.fog = new THREE.Fog("#c2cbd0", 70, 300);
  return null;
};

const Environment: React.FC<{a: Assets}> = ({a}) => {
  const {scene} = useThree();
  useMemo(() => {
    a.sky.mapping = THREE.EquirectangularReflectionMapping;
    scene.background = a.sky;
    scene.environment = a.sky;
    scene.environmentIntensity = 1.05;
    scene.backgroundIntensity = 0.78;
  }, [a.sky, scene]);
  return null;
};

const Sun: React.FC = () => {
  const light = useMemo(() => {
    const l = new THREE.DirectionalLight("#fff1dc", 3.4);
    l.position.set(-28, 55, 32);
    l.target.position.set(0, -5, 2);
    l.castShadow = true;
    l.shadow.mapSize.set(2048, 2048);
    const c = l.shadow.camera;
    c.left = -32;
    c.right = 32;
    c.top = 34;
    c.bottom = -34;
    c.near = 10;
    c.far = 120;
    l.shadow.bias = -0.00035;
    l.shadow.normalBias = 0.035;
    return l;
  }, []);
  return <><primitive object={light} /><primitive object={light.target} /></>;
};

const Post: React.FC = () => {
  const {gl, scene, camera, size} = useThree();
  const composer = useMemo(() => {
    const comp = new EffectComposer(
      gl,
      new THREE.WebGLRenderTarget(size.width, size.height, {
        samples: 4,
        type: THREE.HalfFloatType,
      }),
    );
    comp.addPass(new RenderPass(scene, camera));
    const ao = new GTAOPass(scene, camera, size.width, size.height);
    ao.updateGtaoMaterial({radius: 1.2, distanceExponent: 1.6, thickness: 1.4, scale: 1});
    ao.blendIntensity = 0.72;
    comp.addPass(ao);
    comp.addPass(new OutputPass());
    return comp;
  }, [gl, scene, camera, size.width, size.height]);
  useFrame(() => {
    if (composer.renderTarget1.width !== size.width || composer.renderTarget1.height !== size.height) {
      composer.setPixelRatio(1);
      composer.setSize(size.width, size.height);
    }
    composer.render();
  }, 1);
  return null;
};

const Scene: React.FC<{a: Assets; time: number}> = ({a, time}) => {
  const m = useMaterials(a);
  const down = ramp(time, 0.45, 4.25);
  const retract = ramp(time, 4.45, 5.45);
  const headY = 2 - down * 16.4 + retract * 21;
  const depth = 16.4 * down;
  const cageReveal = ramp(time, 5.05, 5.45);
  const cageLower = ramp(time, 5.25, 7.25);
  const cageY = 9.4 - cageLower * 17.2;
  const fill = ramp(time, 7.15, 9.45);
  return (
    <>
      <Environment a={a} />
      <Sun />
      <hemisphereLight args={["#dce8ee", "#625748", 0.82]} />
      <LayeredGround m={m} />
      <TrenchRig m={m} headY={headY} />
      <SlurryAndCut m={m} depth={depth} time={time} />
      <RebarCage m={m} centerY={cageY} reveal={cageReveal} />
      <ConcreteWall m={m} fill={fill} />
      <Seepage time={time} wall={fill} />
      <SafetyDetails m={m} time={time} />
      <CameraRig time={time} />
      <Post />
    </>
  );
};

const Ready: React.FC<{handle: number}> = ({handle}) => {
  useEffect(() => {
    requestAnimationFrame(() => requestAnimationFrame(() => continueRender(handle)));
  }, [handle]);
  return null;
};

const Phase: React.FC<{
  time: number;
  from: number;
  to: number;
  step: string;
  title: string;
}> = ({time, from, to, step, title}) => {
  const opacity = ramp(time, from, from + 0.35) * (1 - ramp(time, to - 0.35, to));
  return (
    <div style={{position: "absolute", top: 174, left: 64, right: 64, textAlign: "center", opacity, transform: `translateY(${(1 - opacity) * 16}px)`, fontFamily: "Inter, Arial, sans-serif", textShadow: "0 3px 20px rgba(0,0,0,.55)"}}>
      <div style={{color: "#ff8b35", fontSize: 24, fontWeight: 850, letterSpacing: 4.5, marginBottom: 14}}>{step}</div>
      <div style={{color: "white", fontSize: 67, fontWeight: 850, lineHeight: 1.02}}>{title}</div>
    </div>
  );
};

const Caption: React.FC<{time: number}> = ({time}) => {
  const entries = [
    {a: 0, b: 3.75, before: "Cutter wheels ", orange: "isukani cut", after: " chesthayi"},
    {a: 3.75, b: 6.65, before: "Trench koolakunda ", orange: "bentonite", after: " pattukuntundhi"},
    {a: 6.65, b: 10.4, before: "Rebar + concrete = ", orange: "hidden wall", after: " ready"},
  ];
  return (
    <div style={{position: "absolute", top: 1320, left: 58, right: 58, textAlign: "center", fontFamily: "Inter, Arial, sans-serif", fontSize: 55, lineHeight: 1.16, fontWeight: 780, color: "white", textShadow: "0 3px 18px rgba(0,0,0,.68)"}}>
      {entries.map((e) => {
        const opacity = ramp(time, e.a, e.a + 0.28) * (1 - ramp(time, e.b - 0.28, e.b));
        return (
          <div key={e.a} style={{position: "absolute", inset: 0, opacity, transform: `translateY(${(1 - opacity) * 14}px)`}}>
            {e.before}<span style={{color: "#ff8531"}}>{e.orange}</span>{e.after}
          </div>
        );
      })}
    </div>
  );
};

export const PolavaramDiaphragm10: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const time = frame / fps;
  const {assets, handle} = useAssets();
  return (
    <AbsoluteFill style={{backgroundColor: "#bbc6cc"}}>
      {assets ? (
        <ThreeCanvas width={width} height={height} shadows gl={{antialias: true, preserveDrawingBuffer: true}} camera={{fov: 34, near: 0.2, far: 1000}} style={{position: "absolute", inset: 0}}>
          <Scene a={assets} time={time} />
          <Ready handle={handle} />
        </ThreeCanvas>
      ) : null}
      <AbsoluteFill style={{background: "linear-gradient(180deg, rgba(5,12,16,.42) 0%, rgba(5,12,16,0) 26%, rgba(5,12,16,0) 60%, rgba(5,12,16,.42) 100%)"}} />
      <Phase time={time} from={0.15} to={3.75} step="01 · EXCAVATE" title="TRENCH CUTTER" />
      <Phase time={time} from={3.75} to={6.65} step="02 · STABILISE" title="BENTONITE SLURRY" />
      <Phase time={time} from={6.65} to={10.4} step="03 · LOCK IT" title="STEEL + CONCRETE" />
      <Caption time={time} />
      <div style={{position: "absolute", left: 0, right: 0, bottom: 60, textAlign: "center", fontFamily: "Inter, Arial, sans-serif", color: "rgba(255,255,255,.78)", fontSize: 25, fontWeight: 700, letterSpacing: 1.4}}>kathavitu</div>
    </AbsoluteFill>
  );
};
