"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, MeshTransmissionMaterial } from "@react-three/drei";
import * as THREE from "three";
import type { MotionValue } from "motion/react";

type Props = {
  /** Hero scroll progress, 0 to 1 */
  progress: MotionValue<number>;
  /** False once the hero has scrolled off screen, which stops rendering */
  active: boolean;
  compact: boolean;
};

const GLASS_BACKDROP = new THREE.Color("#15110b");

/** Soft radial light used behind the ring so the glass has colour to bend. */
function Glow({ color, position, size }: { color: string; position: [number, number, number]; size: number }) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext("2d")!;
    const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(0.35, "rgba(255,255,255,0.35)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(canvas);
  }, []);

  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <mesh position={position}>
      <planeGeometry args={[size, size]} />
      <meshBasicMaterial
        map={texture}
        color={color}
        transparent
        opacity={0.42}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </mesh>
  );
}

/** Sixty fine ticks, like a countdown dial. They show the refraction clearly. */
function Dial() {
  const ref = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 60; i++) {
      const angle = (i / 60) * Math.PI * 2;
      const major = i % 5 === 0;
      dummy.position.set(Math.cos(angle) * 2.5, Math.sin(angle) * 2.5, 0);
      dummy.rotation.z = angle;
      dummy.scale.set(major ? 0.34 : 0.16, major ? 0.026 : 0.014, 0.01);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.z -= delta * 0.04;
  });

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, 60]} position={[0, 0, -1.1]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial color="#f1dcb3" transparent opacity={0.4} toneMapped={false} />
    </instancedMesh>
  );
}

/** Fine rings and light streaks sitting behind the glass body, so it has something to bend. */
function Caustics() {
  const ref = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.z = clock.elapsedTime * 0.09;
  });

  return (
    <group ref={ref} position={[0, 0, -0.85]}>
      {[
        { radius: 1.02, color: "#e9cf9e" },
        { radius: 1.38, color: "#fff6e6" },
        { radius: 1.72, color: "#e5b39a" },
      ].map((line) => (
        <mesh key={line.radius}>
          <torusGeometry args={[line.radius, 0.011, 8, 128]} />
          <meshBasicMaterial color={line.color} transparent opacity={0.5} toneMapped={false} />
        </mesh>
      ))}
      {[0.5, 2.6, 4.6].map((angle) => (
        <mesh key={angle} rotation-z={angle}>
          <torusGeometry args={[1.2, 0.04, 8, 48, Math.PI / 4]} />
          <meshBasicMaterial color="#f3e2c2" transparent opacity={0.55} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

const DROPLETS = [
  { radius: 2.05, size: 0.2, speed: 0.32, phase: 0.4, tilt: 0.5 },
  { radius: 2.4, size: 0.11, speed: -0.24, phase: 2.2, tilt: -0.35 },
  { radius: 1.95, size: 0.075, speed: 0.46, phase: 3.9, tilt: 0.9 },
  { radius: 2.75, size: 0.15, speed: 0.18, phase: 5.1, tilt: -0.75 },
  { radius: 2.3, size: 0.055, speed: -0.4, phase: 1.3, tilt: 0.15 },
];

function Droplets({ count }: { count: number }) {
  const refs = useRef<(THREE.Mesh | null)[]>([]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    DROPLETS.slice(0, count).forEach((d, i) => {
      const mesh = refs.current[i];
      if (!mesh) return;
      const a = d.phase + t * d.speed;
      mesh.position.set(
        Math.cos(a) * d.radius,
        Math.sin(a) * d.radius * Math.cos(d.tilt),
        Math.sin(a) * d.radius * Math.sin(d.tilt),
      );
    });
  });

  return (
    <>
      {DROPLETS.slice(0, count).map((d, i) => (
        <mesh key={i} ref={(el) => void (refs.current[i] = el)}>
          <sphereGeometry args={[d.size, 32, 32]} />
          <meshPhysicalMaterial
            color="#f2dfbd"
            metalness={0.2}
            roughness={0.04}
            clearcoat={1}
            iridescence={0.6}
            iridescenceIOR={1.3}
            envMapIntensity={2.2}
            transparent
            opacity={0.75}
          />
        </mesh>
      ))}
    </>
  );
}

function Rig({ progress, compact }: { progress: MotionValue<number>; compact: boolean }) {
  const rig = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const viewport = useThree((state) => state.viewport);

  // The canvas ignores pointer events (the copy sits on top), so track the window.
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame(({ clock }, delta) => {
    if (!rig.current || !ring.current) return;
    const p = progress.get();
    const t = clock.elapsedTime;
    const travel = THREE.MathUtils.smoothstep(p, 0.04, 0.34);
    const recede = THREE.MathUtils.smoothstep(p, 0.84, 1);
    const wide = viewport.width > viewport.height;

    // Wide screens: right to left, making room for the cards. Tall screens: stay on top.
    const x = wide ? THREE.MathUtils.lerp(0.23, -0.23, travel) * viewport.width : 0;
    const y = wide ? 0 : THREE.MathUtils.lerp(0.23, 0.3, travel) * viewport.height;
    const base = wide
      ? Math.min(viewport.height / 6.2, viewport.width / 11)
      : Math.min(viewport.width / 5.4, viewport.height / 11);
    const scale = base * (1 - (wide ? 0 : travel * 0.25)) * (1 - recede * 0.35);

    const damp = (from: number, to: number) => THREE.MathUtils.damp(from, to, 6, delta);
    rig.current.position.x = damp(rig.current.position.x, x);
    rig.current.position.y = damp(rig.current.position.y, y + Math.sin(t * 0.7) * 0.07);
    rig.current.scale.setScalar(damp(rig.current.scale.x, scale));
    rig.current.rotation.x = damp(rig.current.rotation.x, pointer.current.y * 0.22);
    rig.current.rotation.y = damp(rig.current.rotation.y, pointer.current.x * 0.32);

    ring.current.rotation.x = 0.32 + Math.sin(p * Math.PI) * 0.55 + Math.sin(t * 0.35) * 0.06;
    ring.current.rotation.y = -0.45 + p * Math.PI * 2 + Math.sin(t * 0.28) * 0.14;
    ring.current.rotation.z = p * 0.9;
  });

  return (
    <group ref={rig}>
      <Glow color="#c8913f" position={[-1.6, 1.1, -2.6]} size={5.5} />
      <Glow color="#8a6a48" position={[1.8, -0.6, -2.4]} size={5} />
      <Glow color="#c97a62" position={[0.1, -1.8, -2.8]} size={4} />
      <Dial />
      <Caustics />
      <mesh ref={ring}>
        <torusGeometry args={[1.35, 0.52, compact ? 48 : 96, compact ? 96 : 192]} />
        <MeshTransmissionMaterial
          background={GLASS_BACKDROP}
          samples={compact ? 6 : 12}
          resolution={compact ? 256 : 768}
          transmission={1}
          thickness={1.15}
          roughness={0.04}
          ior={1.42}
          chromaticAberration={0.06}
          anisotropicBlur={0.12}
          distortion={0.08}
          distortionScale={0.45}
          temporalDistortion={0.08}
          iridescence={0.12}
          iridescenceIOR={1.3}
          clearcoat={1}
          clearcoatRoughness={0.04}
          envMapIntensity={1.35}
          color="#fff3dd"
        />
      </mesh>
      <Droplets count={compact ? 3 : DROPLETS.length} />
    </group>
  );
}

export default function GlassScene({ progress, active, compact }: Props) {
  return (
    <Canvas
      aria-hidden="true"
      frameloop={active ? "always" : "never"}
      dpr={[1, compact ? 1.5 : 1.75]}
      camera={{ position: [0, 0, 8], fov: 35 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ pointerEvents: "none" }}
    >
      <Rig progress={progress} compact={compact} />
      {/* Studio lighting built from shapes, so nothing is downloaded */}
      <Environment resolution={256}>
        <Lightformer intensity={3.5} position={[0, 4, 3]} scale={[9, 1.4, 1]} color="#fff4e0" />
        <Lightformer intensity={2.4} position={[-5, 0, 2]} rotation-y={Math.PI / 2} scale={[7, 1.6, 1]} color="#e2bd7c" />
        <Lightformer intensity={2.4} position={[5, -1, 1]} rotation-y={-Math.PI / 2} scale={[7, 1.6, 1]} color="#d4d9df" />
        <Lightformer form="ring" intensity={2} position={[2.5, -2.5, 4]} scale={2} color="#e5b39a" />
        <Lightformer intensity={1.2} position={[-2, -4, 2]} scale={[6, 0.6, 1]} color="#ffffff" />
      </Environment>
    </Canvas>
  );
}
