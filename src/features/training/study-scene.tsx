import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import { CanvasTexture, Group, SRGBColorSpace } from "three";
import type { ReactNode } from "react";
type Palette = { mat: string; model: string; background: string; light: string; accent: string };
function token(name: string) {
  const c = document.createElement("canvas");
  c.width = 1;
  c.height = 1;
  const ctx = c.getContext("2d");
  if (!ctx) return "rgb(120,120,120)";
  ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  ctx.fillRect(0, 0, 1, 1);
  const pixel = ctx.getImageData(0, 0, 1, 1).data;
  return `rgb(${pixel[0]},${pixel[1]},${pixel[2]})`;
}
function Limb({
  position,
  rotation,
  length,
  color,
  children,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  length: number;
  color: string;
  children?: ReactNode;
}) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, -length / 2, 0]}>
        <capsuleGeometry args={[0.085, length - 0.17, 4, 8]} />
        <meshStandardMaterial color={color} roughness={0.7} />
      </mesh>
      {children}
    </group>
  );
}
function Diagram({
  playing,
  speed,
  palette,
  reset,
}: {
  playing: boolean;
  speed: number;
  palette: Palette;
  reset: number;
}) {
  const figure = useRef<Group>(null);
  const hip = useRef<Group>(null);
  const time = useRef(0);
  useEffect(() => {
    time.current = 0;
  }, [reset]);
  useFrame((_, delta) => {
    if (playing) time.current += Math.min(delta, 0.05) * speed;
    const phase = (Math.sin(time.current * 1.3) + 1) / 2;
    if (figure.current) {
      figure.current.position.x = -0.25 + phase * 0.45;
      figure.current.rotation.z = phase * 0.25;
    }
    if (hip.current) hip.current.rotation.z = -0.15 - phase * 0.38;
  });
  return (
    <group ref={figure} position={[-0.25, 0.34, 0]} rotation={[0, 0, 0]}>
      <mesh position={[0, 0.02, 0]}>
        <sphereGeometry args={[0.2, 16, 12]} />
        <meshStandardMaterial color={palette.model} />
      </mesh>
      <group position={[0.0, 0, 0.44]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <capsuleGeometry args={[0.21, 0.4, 8, 12]} />
          <meshStandardMaterial color={palette.model} roughness={0.65} />
        </mesh>
        <mesh position={[0, 0, 0.49]}>
          <sphereGeometry args={[0.16, 16, 12]} />
          <meshStandardMaterial color={palette.model} />
        </mesh>
        <Limb
          position={[-0.24, 0, 0.67]}
          rotation={[Math.PI / 2, 0, -0.6]}
          length={0.4}
          color={palette.accent}
        />
        <Limb
          position={[0.24, 0, 0.67]}
          rotation={[Math.PI / 2, 0, 0.7]}
          length={0.4}
          color={palette.accent}
        />
      </group>
      <group ref={hip}>
        <Limb
          position={[-0.13, 0, -0.1]}
          rotation={[Math.PI / 2 + 0.55, 0, -0.2]}
          length={0.48}
          color={palette.model}
        >
          <Limb
            position={[0, -0.48, 0]}
            rotation={[-1.45, 0, 0]}
            length={0.48}
            color={palette.model}
          />
        </Limb>
        <Limb
          position={[0.13, 0, -0.1]}
          rotation={[Math.PI / 2 + 0.75, 0, 0.2]}
          length={0.48}
          color={palette.model}
        >
          <Limb
            position={[0, -0.48, 0]}
            rotation={[-1.5, 0, 0]}
            length={0.48}
            color={palette.model}
          />
        </Limb>
      </group>
    </group>
  );
}
function Mat({ palette }: { palette: Palette }) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = palette.mat;
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = palette.background;
      ctx.lineWidth = 2;
      for (let i = 0; i < 512; i += 64) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, 512);
        ctx.moveTo(0, i);
        ctx.lineTo(512, i);
        ctx.stroke();
      }
      ctx.globalAlpha = 0.15;
      for (let i = 0; i < 512; i += 4) {
        ctx.fillRect(i, 0, 1, 512);
      }
    }
    const t = new CanvasTexture(canvas);
    t.colorSpace = SRGBColorSpace;
    return t;
  }, [palette]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[7, 7]} />
      <meshStandardMaterial map={texture} roughness={0.95} />
    </mesh>
  );
}
export default function StudyScene({
  playing,
  speed,
  reset,
}: {
  playing: boolean;
  speed: number;
  reset: number;
}) {
  const [palette, setPalette] = useState<Palette | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setPalette({
      mat: token("--mat"),
      model: token("--model-a"),
      background: token("--background"),
      light: token("--light"),
      accent: token("--model-b"),
    });
  }, []);
  if (!palette) return <div className="empty-state">Preparando el estudio…</div>;
  return (
    <div className="viewer-scene" data-scene-ready={ready ? "true" : undefined}>
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [3, 3, 3], fov: 42 }}
        onCreated={() => setReady(true)}
      >
        <color attach="background" args={[palette.background]} />
        <ambientLight intensity={0.8} />
        <directionalLight position={[3, 5, 2]} intensity={2} />
        <Environment resolution={64}>
          <Lightformer
            position={[0, 4, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={[5, 5, 1]}
            intensity={2}
            color={palette.light}
          />
        </Environment>
        <Mat palette={palette} />
        <Diagram playing={playing} speed={speed} reset={reset} palette={palette} />
        <OrbitControls
          target={[0, 0.3, 0]}
          enablePan={false}
          minDistance={2.4}
          maxDistance={7}
          maxPolarAngle={Math.PI / 2.2}
        />
      </Canvas>
      <span className="badge is-waiting viewer-tag">DIAGRAMA CONCEPTUAL · SALIDA DE CADERA</span>
    </div>
  );
}
