// Ten-second Polavaram proof shot: the two cofferdams rise, the protected
// riverbed dries, and the Godavari is visibly redirected through the spillway.
import {useThree} from "@react-three/fiber";
import {ThreeCanvas} from "@remotion/three";
import React, {useEffect, useMemo, useState} from "react";
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import * as THREE from "three";
import {HDRLoader} from "three/examples/jsm/loaders/HDRLoader.js";
import {loadSet, loadTex, TexSet} from "./kit";

export const POL_DIVERSION_10 = {
  fps: 30,
  frames: 300,
  width: 1080,
  height: 1920,
};

const clamp = (n: number) => Math.max(0, Math.min(1, n));
const smooth = (n: number) => {
  const x = clamp(n);
  return x * x * (3 - 2 * x);
};

const path = (points: [number, number][]) =>
  new THREE.CatmullRomCurve3(
    points.map(([x, z]) => new THREE.Vector3(x, 0, z)),
    false,
    "catmullrom",
    0.35,
  );

const upstream = path([
  [-27, -170],
  [-17, -132],
  [-26, -96],
  [-8, -58],
  [0, -36],
]);
const middle = path([
  [0, -40],
  [4, -12],
  [-5, 20],
  [3, 53],
  [0, 78],
]);
const downstream = path([
  [0, 74],
  [-8, 103],
  [7, 135],
  [4, 174],
]);
const diversion = path([
  [0, -40],
  [27, -30],
  [52, -5],
  [57, 29],
  [44, 59],
  [0, 78],
]);

type Assets = {
  sand: TexSet;
  rock: TexSet;
  concrete: TexSet;
  water: THREE.Texture;
  sky: THREE.Texture;
};

const useAssets = () => {
  const [assets, setAssets] = useState<Assets | null>(null);
  const [handle] = useState(() =>
    delayRender("Polavaram diversion assets", {timeoutInMilliseconds: 120000}),
  );

  useEffect(() => {
    Promise.all([
      loadSet("gravelly_sand"),
      loadSet("rock_face_03"),
      loadSet("concrete_wall_008"),
      loadTex("waternormals.jpg", false),
      new HDRLoader().loadAsync(staticFile("polavaram/tex/sky_2k.hdr")),
    ]).then(([sand, rock, concrete, water, sky]) => {
      setAssets({sand, rock, concrete, water, sky});
    });
  }, []);

  return {assets, handle};
};

const ribbonGeometry = (
  curve: THREE.CatmullRomCurve3,
  width: number,
  y: number,
  segments = 100,
) => {
  const vertices: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    const p = curve.getPoint(u);
    const tangent = curve.getTangent(u).normalize();
    const side = new THREE.Vector3(-tangent.z, 0, tangent.x);
    for (const sign of [-1, 1]) {
      const v = p.clone().addScaledVector(side, (width / 2) * sign);
      vertices.push(v.x, y, v.z);
      uvs.push(sign < 0 ? 0 : 1, u * 7);
    }
    if (i < segments) {
      const a = i * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
};

const RiverPart: React.FC<{
  curve: THREE.CatmullRomCurve3;
  width: number;
  assets: Assets;
  opacity?: number;
  time: number;
}> = ({curve, width, assets, opacity = 1, time}) => {
  const {bank, water, normal} = useMemo(() => {
    const normal = assets.water.clone();
    normal.wrapS = normal.wrapT = THREE.RepeatWrapping;
    normal.repeat.set(2.5, 8);
    normal.needsUpdate = true;
    return {
      normal,
      bank: ribbonGeometry(curve, width + 8, 0.16),
      water: ribbonGeometry(curve, width, 0.42),
    };
  }, [curve, width, assets.water]);
  normal.offset.set(time * 0.08, -time * 0.22);

  const bankMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        ...assets.rock,
        color: "#756b55",
        roughness: 1,
      }),
    [assets.rock],
  );
  const waterMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#23677a",
        roughness: 0.34,
        metalness: 0.02,
        clearcoat: 0.18,
        clearcoatRoughness: 0.42,
        normalMap: normal,
        normalScale: new THREE.Vector2(0.75, 0.75),
        transparent: true,
      }),
    [normal],
  );
  waterMaterial.opacity = opacity;
  waterMaterial.depthWrite = opacity > 0.98;

  return (
    <>
      <mesh geometry={bank} material={bankMaterial} receiveShadow />
      <mesh geometry={water} material={waterMaterial} receiveShadow renderOrder={2} />
    </>
  );
};

const Terrain: React.FC<{assets: Assets}> = ({assets}) => {
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(270, 390, 70, 90);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const z = p.getZ(i);
      const edge = smooth((Math.abs(x) - 72) / 45);
      const noise =
        Math.sin(x * 0.08) * Math.cos(z * 0.055) * 1.8 +
        Math.sin(x * 0.025 + z * 0.04) * 2.2;
      p.setY(i, -0.1 + noise * (0.18 + edge) + edge * 13);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  const material = useMemo(
    () => {
      const tiled = Object.fromEntries(
        Object.entries(assets.sand).map(([key, texture]) => {
          const copy = texture.clone();
          copy.repeat.set(18, 28);
          copy.needsUpdate = true;
          return [key, copy];
        }),
      ) as TexSet;
      return new THREE.MeshStandardMaterial({
        ...tiled,
        color: "#89936c",
        roughness: 1,
      });
    },
    [assets.sand],
  );
  return <mesh geometry={geometry} material={material} receiveShadow />;
};

const RockDam: React.FC<{
  z: number;
  progress: number;
  assets: Assets;
}> = ({z, progress, assets}) => {
  const rocks = useMemo(
    () =>
      Array.from({length: 29}, (_, i) => {
        const row = i % 3;
        const col = Math.floor(i / 3);
        const seed = Math.sin((i + 2) * 91.77) * 43758.5453;
        const r = seed - Math.floor(seed);
        return {
          x: -15.5 + col * 3.35 + row * 0.9,
          y: 0.8 + row * 1.15,
          z: z + (row - 1) * 2.2 + (r - 0.5) * 0.7,
          sx: 3.8 + r * 1.2,
          sy: 2.2 + r,
          sz: 3.2 + (1 - r) * 1.1,
          ry: r * Math.PI,
        };
      }),
    [z],
  );
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        ...assets.rock,
        color: "#a67847",
        roughness: 1,
      }),
    [assets.rock],
  );
  return (
    <group
      position={[0, -5.2 + progress * 5.2, 0]}
      scale={[1, Math.max(0.01, progress), 1]}
    >
      {rocks.map((r, i) => (
        <mesh
          key={i}
          position={[r.x, r.y, r.z]}
          rotation={[0, r.ry, 0]}
          scale={[r.sx, r.sy, r.sz]}
          material={material}
          castShadow
          receiveShadow
        >
          <dodecahedronGeometry args={[0.72, 0]} />
        </mesh>
      ))}
    </group>
  );
};

const Spillway: React.FC<{assets: Assets; reveal: number}> = ({assets, reveal}) => {
  const concrete = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        ...assets.concrete,
        color: "#ddd7ca",
        roughness: 0.88,
      }),
    [assets.concrete],
  );
  const gate = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#274656",
        roughness: 0.42,
        metalness: 0.45,
      }),
    [],
  );
  return (
    <group
      position={[54, -4 + reveal * 4.4, 18]}
      rotation={[0, -0.08, 0]}
      scale={[1, Math.max(0.01, reveal), 1]}
    >
      <mesh position={[0, 1.2, 0]} material={concrete} castShadow receiveShadow>
        <boxGeometry args={[35, 2.4, 10]} />
      </mesh>
      {[-17.5, -8.75, 0, 8.75, 17.5].map((x) => (
        <mesh key={x} position={[x, 4, 0]} material={concrete} castShadow>
          <boxGeometry args={[1.8, 8, 12]} />
        </mesh>
      ))}
      {[-13.1, -4.35, 4.35, 13.1].map((x) => (
        <mesh key={x} position={[x, 3.7, -0.4]} material={gate} castShadow>
          <boxGeometry args={[7.1, 4.4, 0.8]} />
        </mesh>
      ))}
      <mesh position={[0, 8.1, 0]} material={concrete} castShadow>
        <boxGeometry args={[38, 1.3, 12]} />
      </mesh>
    </group>
  );
};

const arrowGeometry = () => {
  const shape = new THREE.Shape();
  shape.moveTo(-1.1, -2.1);
  shape.lineTo(1.1, -2.1);
  shape.lineTo(1.1, 0.2);
  shape.lineTo(2.35, 0.2);
  shape.lineTo(0, 2.8);
  shape.lineTo(-2.35, 0.2);
  shape.lineTo(-1.1, 0.2);
  shape.closePath();
  const g = new THREE.ShapeGeometry(shape);
  g.rotateX(-Math.PI / 2);
  return g;
};

const FlowArrows: React.FC<{time: number; opacity: number}> = ({time, opacity}) => {
  const geometry = useMemo(arrowGeometry, []);
  const material = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: "#d8f8ff",
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    [],
  );
  material.opacity = opacity * 0.82;
  return (
    <group>
      {Array.from({length: 10}, (_, i) => {
        const u = (time * 0.105 + i / 10) % 1;
        const p = diversion.getPoint(u);
        const t = diversion.getTangent(u);
        return (
          <mesh
            key={i}
            geometry={geometry}
            material={material}
            position={[p.x, 1.1, p.z]}
            rotation={[0, Math.atan2(t.x, t.z), 0]}
            scale={[0.8, 0.8, 0.8]}
            renderOrder={4}
          />
        );
      })}
    </group>
  );
};

const DryWorkZone: React.FC<{progress: number}> = ({progress}) => {
  const earth = useMemo(
    () => new THREE.MeshStandardMaterial({color: "#bba77d", roughness: 1}),
    [],
  );
  const accent = useMemo(
    () => new THREE.MeshStandardMaterial({color: "#f28b32", roughness: 0.7}),
    [],
  );
  return (
    <group position={[0, 0.62, 20]} scale={[smooth(progress), 1, smooth(progress)]}>
      <mesh material={earth} receiveShadow>
        <boxGeometry args={[22, 0.35, 61]} />
      </mesh>
      {[-9, 9].map((x) => (
        <mesh key={x} position={[x, 0.25, 0]} material={accent}>
          <boxGeometry args={[0.55, 0.35, 58]} />
        </mesh>
      ))}
      {[-28, 28].map((z) => (
        <mesh key={z} position={[0, 0.25, z]} material={accent}>
          <boxGeometry args={[18.5, 0.35, 0.55]} />
        </mesh>
      ))}
      <Truck x={-4.5} z={-11} color="#e3a11a" />
      <Truck x={4} z={13} color="#dc6845" />
    </group>
  );
};

const Truck: React.FC<{x: number; z: number; color: string}> = ({x, z, color}) => (
  <group position={[x, 1, z]} rotation={[0, x > 0 ? Math.PI : 0, 0]}>
    <mesh position={[0, 0.7, 0]} castShadow>
      <boxGeometry args={[2.6, 1.2, 4.2]} />
      <meshStandardMaterial color={color} roughness={0.65} />
    </mesh>
    <mesh position={[0, 1.35, -1.2]} castShadow>
      <boxGeometry args={[2.4, 1.3, 1.5]} />
      <meshStandardMaterial color="#e9d6a7" roughness={0.75} />
    </mesh>
    {[-1.15, 1.15].flatMap((zz) =>
      [-1, 1].map((xx) => (
        <mesh key={`${xx}-${zz}`} position={[xx * 1.25, 0.35, zz]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.45, 0.45, 0.35, 14]} />
          <meshStandardMaterial color="#202326" roughness={0.95} />
        </mesh>
      )),
    )}
  </group>
);

const CameraRig: React.FC<{time: number}> = ({time}) => {
  const {camera, gl, scene} = useThree();
  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-3, 178, -158),
        new THREE.Vector3(-48, 112, -76),
        new THREE.Vector3(-72, 78, 5),
        new THREE.Vector3(83, 64, 80),
      ]),
    [],
  );
  const targetCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-10, 0, -63),
        new THREE.Vector3(8, 0, -16),
        new THREE.Vector3(24, 0, 28),
        new THREE.Vector3(16, 1, 32),
      ]),
    [],
  );
  const u = smooth(time / 10);
  const c = camera as THREE.PerspectiveCamera;
  c.position.copy(curve.getPoint(u));
  c.lookAt(targetCurve.getPoint(u));
  c.fov = 34 - u * 3;
  c.near = 0.2;
  c.far = 1400;
  c.updateProjectionMatrix();
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFSoftShadowMap;
  gl.toneMapping = THREE.ACESFilmicToneMapping;
  gl.toneMappingExposure = 1.02;
  scene.fog = new THREE.Fog("#bfcbd0", 210, 720);
  return null;
};

const Environment: React.FC<{assets: Assets}> = ({assets}) => {
  const {scene} = useThree();
  useMemo(() => {
    assets.sky.mapping = THREE.EquirectangularReflectionMapping;
    scene.background = assets.sky;
    scene.environment = assets.sky;
    scene.environmentIntensity = 0.92;
    scene.backgroundIntensity = 0.82;
  }, [assets.sky, scene]);
  return null;
};

const Sun: React.FC = () => {
  const light = useMemo(() => {
    const l = new THREE.DirectionalLight("#fff2dd", 3.2);
    l.position.set(-80, 170, -90);
    l.castShadow = true;
    l.shadow.mapSize.set(2048, 2048);
    const cam = l.shadow.camera;
    cam.left = -145;
    cam.right = 145;
    cam.top = 190;
    cam.bottom = -190;
    cam.near = 10;
    cam.far = 430;
    l.shadow.bias = -0.00035;
    l.shadow.normalBias = 0.04;
    return l;
  }, []);
  return <primitive object={light} />;
};

const Scene: React.FC<{assets: Assets; time: number}> = ({assets, time}) => {
  const damProgress = smooth((time - 1.8) / 2.6);
  const divertProgress = smooth((time - 2.6) / 2.8);
  const dryProgress = smooth((time - 4.4) / 2.5);
  return (
    <>
      <Environment assets={assets} />
      <Sun />
      <hemisphereLight args={["#dbe9ee", "#6b604e", 1.05]} />
      <Terrain assets={assets} />
      <RiverPart curve={upstream} width={31} assets={assets} time={time} />
      <RiverPart
        curve={middle}
        width={30}
        assets={assets}
        time={time}
        opacity={1 - dryProgress * 0.94}
      />
      <RiverPart curve={downstream} width={31} assets={assets} time={time} />
      <RiverPart
        curve={diversion}
        width={21}
        assets={assets}
        time={time}
        opacity={0.04 + divertProgress * 0.96}
      />
      <RockDam z={-31} progress={damProgress} assets={assets} />
      <RockDam z={72} progress={damProgress} assets={assets} />
      <Spillway assets={assets} reveal={smooth((time - 2.2) / 1.8)} />
      <DryWorkZone progress={dryProgress} />
      <FlowArrows time={time} opacity={divertProgress} />
      <CameraRig time={time} />
    </>
  );
};

const Ready: React.FC<{handle: number}> = ({handle}) => {
  useEffect(() => {
    requestAnimationFrame(() =>
      requestAnimationFrame(() => continueRender(handle)),
    );
  }, [handle]);
  return null;
};

const StageLabel: React.FC<{
  time: number;
  from: number;
  to: number;
  eyebrow: string;
  children: React.ReactNode;
}> = ({time, from, to, eyebrow, children}) => {
  const opacity =
    smooth((time - from) / 0.35) * (1 - smooth((time - to) / 0.35));
  const y = interpolate(opacity, [0, 1], [18, 0]);
  return (
    <div
      style={{
        position: "absolute",
        top: 210,
        left: 72,
        right: 72,
        textAlign: "center",
        opacity,
        transform: `translateY(${y}px)`,
        fontFamily: "Inter, Arial, sans-serif",
        color: "white",
        textShadow: "0 3px 20px rgba(0,0,0,.48)",
      }}
    >
      <div
        style={{
          fontSize: 25,
          fontWeight: 800,
          letterSpacing: 4.5,
          textTransform: "uppercase",
          color: "#ff9b43",
          marginBottom: 15,
        }}
      >
        {eyebrow}
      </div>
      <div style={{fontSize: 64, lineHeight: 1.05, fontWeight: 850}}>
        {children}
      </div>
    </div>
  );
};

const BottomCaption: React.FC<{time: number}> = ({time}) => {
  const first = time < 5.35;
  const change = smooth((time - 5.05) / 0.45);
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 70,
        top: 1308,
        textAlign: "center",
        fontFamily: "Inter, Arial, sans-serif",
        fontSize: 58,
        lineHeight: 1.18,
        fontWeight: 760,
        color: "white",
        textShadow: "0 3px 18px rgba(0,0,0,.58)",
      }}
    >
      <div style={{opacity: 1 - change}}>
        Nadhiki addanga <span style={{color: "#ff8a31"}}>2 cofferdams</span>
      </div>
      <div
        style={{
          opacity: change,
          transform: `translateY(${first ? 18 : 0}px)`,
          marginTop: -68,
        }}
      >
        Godavari <span style={{color: "#ff8a31"}}>pakkaki mallindhi</span>
      </div>
    </div>
  );
};

export const PolavaramDiversion10: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const time = frame / fps;
  const {assets, handle} = useAssets();
  return (
    <AbsoluteFill style={{backgroundColor: "#adbdc3"}}>
      {assets ? (
        <ThreeCanvas
          width={width}
          height={height}
          shadows
          gl={{antialias: true, preserveDrawingBuffer: true}}
          camera={{fov: 34, near: 0.2, far: 1400}}
          style={{position: "absolute", inset: 0}}
        >
          <Scene assets={assets} time={time} />
          <Ready handle={handle} />
        </ThreeCanvas>
      ) : null}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(4,15,20,.36) 0%, transparent 27%, transparent 58%, rgba(4,12,16,.46) 100%)",
        }}
      />
      <StageLabel time={time} from={0.25} to={3.55} eyebrow="Polavaram">
        Oka nadhini pakkaki thippadam ela?
      </StageLabel>
      <StageLabel time={time} from={3.55} to={6.65} eyebrow="Step 01">
        Upstream + downstream cofferdams
      </StageLabel>
      <StageLabel time={time} from={6.65} to={10.4} eyebrow="Result">
        Dry construction zone
      </StageLabel>
      <BottomCaption time={time} />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 63,
          textAlign: "center",
          fontFamily: "Inter, Arial, sans-serif",
          color: "rgba(255,255,255,.78)",
          fontWeight: 700,
          fontSize: 25,
          letterSpacing: 1.4,
        }}
      >
        kathavitu
      </div>
    </AbsoluteFill>
  );
};
