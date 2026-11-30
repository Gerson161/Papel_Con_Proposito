"use client";

import React, { Component, useCallback, useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, Lightformer, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { Leaf, RotateCw, Sparkles as SparklesIcon } from "lucide-react";
import type { ThemeAtmosphere } from "@/types";
import { CircularText } from "@/components/motion/ReactBitsText";

export interface Hero3DArtifactProps {
  atmosphere: ThemeAtmosphere;
  onCycleClick?: () => void;
}

/* -------------------------------------------------------------------------- */
/* Error Boundary so WebGL runtime failures never crash the page              */
/* -------------------------------------------------------------------------- */

class WebGLErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch() {
    // Fallback renders cleanly
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

/* -------------------------------------------------------------------------- */
/* Procedural Botanical Leaf & Folded Handmade Notebook 3D Geometries         */
/* -------------------------------------------------------------------------- */

function createBotanicalLeafGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.68);
  shape.bezierCurveTo(0.42, -0.45, 0.52, 0.12, 0.0, 0.72);
  shape.bezierCurveTo(-0.52, 0.12, -0.42, -0.45, 0, -0.68);

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.035,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 3,
    curveSegments: 24,
  });
  geom.center();

  // Gentle organic arch along the Y axis
  const pos = geom.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const arch = Math.sin(y * 2.2) * 0.08 - Math.abs(x) * 0.18;
    pos.setZ(i, z + arch);
  }
  geom.computeVertexNormals();
  return geom;
}

function createCrystalEdgesGeometry(): THREE.EdgesGeometry {
  const base = new THREE.OctahedronGeometry(1.42, 0);
  const edges = new THREE.EdgesGeometry(base);
  base.dispose();
  return edges;
}

/* -------------------------------------------------------------------------- */
/* 3D Scene Rig                                                               */
/* -------------------------------------------------------------------------- */

interface ArtifactRigProps {
  atmosphere: ThemeAtmosphere;
  pointerRef: React.MutableRefObject<{
    isDragging: boolean;
    rotX: number;
    rotY: number;
    hoverX: number;
    hoverY: number;
    impulse: number;
  }>;
}

function ArtifactScene({ atmosphere, pointerRef }: ArtifactRigProps) {
  const rigRef = useRef<THREE.Group>(null);
  const prismRef = useRef<THREE.Mesh>(null);
  const innerCoreRef = useRef<THREE.Group>(null);
  const leafRef = useRef<THREE.Mesh>(null);

  const [geometries, setGeometries] = useState<{
    leaf: THREE.ExtrudeGeometry;
    edges: THREE.EdgesGeometry;
  } | null>(null);

  const isPrisma = atmosphere === "prisma";

  useEffect(() => {
    const leaf = createBotanicalLeafGeometry();
    const edges = createCrystalEdgesGeometry();
    setGeometries({ leaf, edges });
    return () => {
      leaf.dispose();
      edges.dispose();
    };
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    const ptr = pointerRef.current;

    if (!ptr.isDragging) {
      ptr.rotY += dt * 0.34 + ptr.impulse * dt * 4.5;
      ptr.impulse = THREE.MathUtils.lerp(ptr.impulse, 0, 0.08);
    }

    if (rigRef.current) {
      const targetX = ptr.rotX + ptr.hoverY * 0.32;
      const targetY = ptr.rotY + ptr.hoverX * 0.45;
      rigRef.current.rotation.x = THREE.MathUtils.lerp(rigRef.current.rotation.x, targetX, 0.1);
      rigRef.current.rotation.y = THREE.MathUtils.lerp(rigRef.current.rotation.y, targetY, 0.1);
    }

    if (prismRef.current) {
      prismRef.current.rotation.z = Math.sin(t * 0.55) * 0.12;
    }

    if (innerCoreRef.current) {
      innerCoreRef.current.rotation.y = -t * 0.25;
      innerCoreRef.current.rotation.z = Math.cos(t * 0.7) * 0.1;
    }

    if (leafRef.current) {
      leafRef.current.rotation.z = -0.35 + Math.sin(t * 0.9) * 0.12;
      leafRef.current.position.y = Math.sin(t * 1.1) * 0.06;
    }
  });

  return (
    <>
      {/* Procedural indoor studio reflections without external CDN HDR dependencies */}
      <Environment key={atmosphere} resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={isPrisma ? 3.2 : 2.6}
          color={isPrisma ? "#34d399" : "#ffffff"}
          position={[4, 4, 3]}
          scale={[6, 2.5, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={isPrisma ? 2.6 : 1.8}
          color={isPrisma ? "#22d3ee" : "#d1fae5"}
          position={[-5, 2, -2]}
          scale={[5, 3, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={2.1}
          color="#fbbf24"
          position={[0, -4, 2]}
          scale={[4, 4, 1]}
          target={[0, 0, 0]}
        />
      </Environment>

      <hemisphereLight
        args={[
          isPrisma ? "#34d399" : "#fffbeb",
          isPrisma ? "#052e16" : "#a7f3d0",
          isPrisma ? 0.9 : 1.25,
        ]}
      />
      <directionalLight
        position={[4, 5, 4]}
        intensity={isPrisma ? 2.1 : 1.85}
        color={isPrisma ? "#a7f3d0" : "#ffffff"}
      />
      <pointLight
        position={[-3.2, -1.8, 2.5]}
        intensity={isPrisma ? 2.4 : 1.5}
        color="#f59e0b"
      />
      <pointLight
        position={[2.8, 2.2, -2]}
        intensity={isPrisma ? 2.2 : 1.2}
        color={isPrisma ? "#06b6d4" : "#10b981"}
      />

      <Float speed={2.1} rotationIntensity={0.22} floatIntensity={0.38}>
        <group ref={rigRef}>
          {/* 1. Outer Refractive Chromatic Prism */}
          <mesh ref={prismRef} scale={[1.0, 1.24, 1.0]}>
            <octahedronGeometry args={[1.4, 0]} />
            <meshPhysicalMaterial
              color={isPrisma ? "#a7f3d0" : "#ecfdf5"}
              transmission={0.84}
              opacity={1}
              transparent
              roughness={0.06}
              metalness={0.04}
              ior={1.58}
              thickness={1.45}
              dispersion={2.8}
              iridescence={0.95}
              iridescenceIOR={1.36}
              iridescenceThicknessMinimum={140}
              iridescenceThicknessMaximum={520}
              clearcoat={1}
              clearcoatRoughness={0.05}
              attenuationColor={isPrisma ? "#10b981" : "#34d399"}
              attenuationDistance={1.9}
            />
          </mesh>

          {/* Faceted Luminous Prism Wireframe Edges */}
          {geometries && (
            <lineSegments geometry={geometries.edges} scale={[1.004, 1.244, 1.004]}>
              <lineBasicMaterial
                color={isPrisma ? "#34d399" : "#059669"}
                transparent
                opacity={isPrisma ? 0.55 : 0.38}
              />
            </lineSegments>
          )}

          {/* 2. Inner Recycled Folded Notebook + Botanical Leaf */}
          <group ref={innerCoreRef} position={[0, 0, 0]} rotation={[0.22, -0.35, 0.14]}>
            {/* Handmade Notebook Cover */}
            <mesh position={[0, 0, -0.04]} castShadow>
              <boxGeometry args={[0.78, 1.06, 0.12]} />
              <meshStandardMaterial
                color={isPrisma ? "#065f46" : "#059669"}
                roughness={0.55}
                metalness={0.12}
              />
            </mesh>

            {/* Recycled Cream Paper Block */}
            <mesh position={[0.025, 0, 0.02]}>
              <boxGeometry args={[0.72, 1.0, 0.085]} />
              <meshStandardMaterial
                color="#f7f2e7"
                roughness={0.85}
                metalness={0.02}
              />
            </mesh>

            {/* Exposed Organic Spine Accent */}
            <mesh position={[-0.39, 0, -0.01]}>
              <boxGeometry args={[0.06, 1.06, 0.14]} />
              <meshStandardMaterial
                color="#d97706"
                roughness={0.45}
                metalness={0.2}
              />
            </mesh>

            {/* Golden Seed Bookmark Seal */}
            <mesh position={[0.14, 0.22, 0.085]} rotation={[0, 0, 0.2]}>
              <cylinderGeometry args={[0.11, 0.11, 0.02, 24]} />
              <meshStandardMaterial
                color="#fbbf24"
                roughness={0.28}
                metalness={0.65}
                emissive="#f59e0b"
                emissiveIntensity={0.25}
              />
            </mesh>

            {/* Sculpted Organic Botanical Leaf */}
            {geometries && (
              <mesh
                ref={leafRef}
                geometry={geometries.leaf}
                position={[0.42, 0.34, 0.22]}
                scale={0.64}
                rotation={[0.35, -0.3, -0.45]}
              >
                <meshPhysicalMaterial
                  color="#84cc16"
                  emissive="#10b981"
                  emissiveIntensity={isPrisma ? 0.32 : 0.14}
                  roughness={0.26}
                  metalness={0.08}
                  clearcoat={0.7}
                  iridescence={0.45}
                />
              </mesh>
            )}
          </group>

          {/* 3. Subtle Orbital Ring */}
          <mesh rotation={[Math.PI / 2.4, 0.25, 0]}>
            <torusGeometry args={[1.65, 0.012, 16, 96]} />
            <meshStandardMaterial
              color={isPrisma ? "#22d3ee" : "#10b981"}
              emissive={isPrisma ? "#22d3ee" : "#10b981"}
              emissiveIntensity={isPrisma ? 0.9 : 0.35}
              transparent
              opacity={0.7}
            />
          </mesh>
        </group>
      </Float>

      <Sparkles
        count={28}
        scale={3.6}
        size={isPrisma ? 2.8 : 2.1}
        speed={0.45}
        opacity={isPrisma ? 0.78 : 0.55}
        color={isPrisma ? "#34d399" : "#10b981"}
      />
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Clean SVG/CSS Fallback if WebGL is Unavailable                             */
/* -------------------------------------------------------------------------- */

function HeroArtifactFallback({
  atmosphere,
  onCycleClick,
}: {
  atmosphere: ThemeAtmosphere;
  onCycleClick?: () => void;
}) {
  const isPrisma = atmosphere === "prisma";
  return (
    <button
      type="button"
      onClick={onCycleClick}
      aria-label="Artefacto circular Papel con Propósito"
      className="group relative flex h-56 w-56 items-center justify-center rounded-[2.2rem] border border-[var(--glass-border)] bg-[var(--glass-bg)] shadow-2xl backdrop-blur-xl transition-transform duration-500 hover:scale-105 sm:h-64 sm:w-64"
    >
      <div
        className={`absolute inset-4 rounded-3xl transition-opacity duration-500 ${
          isPrisma
            ? "bg-gradient-to-br from-emerald-500/25 via-cyan-500/20 to-amber-500/25"
            : "bg-gradient-to-br from-emerald-400/20 via-lime-300/20 to-amber-300/20"
        }`}
      />
      <div className="relative flex flex-col items-center gap-3 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-emerald-500/35 bg-emerald-500/15 shadow-inner">
          <Leaf className="h-10 w-10 text-emerald-500 transition-transform duration-500 group-hover:rotate-12" />
        </div>
        <span className="text-xs font-bold tracking-widest text-[var(--text-primary)] uppercase">
          Fibra &amp; Semilla 3D
        </span>
      </div>
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/* Public Hero3DArtifact Component                                            */
/* -------------------------------------------------------------------------- */

export function Hero3DArtifact({ atmosphere, onCycleClick }: Hero3DArtifactProps) {
  const [hasWebGL, setHasWebGL] = useState(true);
  const [ringSize, setRingSize] = useState(360);
  const containerRef = useRef<HTMLDivElement>(null);

  const pointerRef = useRef({
    isDragging: false,
    rotX: 0.12,
    rotY: -0.2,
    hoverX: 0,
    hoverY: 0,
    impulse: 0,
  });

  const dragOriginRef = useRef<{ x: number; y: number; dist: number }>({
    x: 0,
    y: 0,
    dist: 0,
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const testCanvas = document.createElement("canvas");
      const gl =
        testCanvas.getContext("webgl2") ||
        testCanvas.getContext("webgl") ||
        testCanvas.getContext("experimental-webgl");
      if (!gl) setHasWebGL(false);
    } catch {
      setHasWebGL(false);
    }

    const updateSize = () => {
      if (!containerRef.current) return;
      const w = containerRef.current.clientWidth;
      setRingSize(Math.min(410, Math.max(275, Math.round(w * 0.92))));
    };
    updateSize();

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(updateSize)
        : null;
    if (ro && containerRef.current) {
      ro.observe(containerRef.current);
    } else {
      window.addEventListener("resize", updateSize);
    }

    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", updateSize);
    };
  }, []);

  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    pointerRef.current.isDragging = true;
    dragOriginRef.current = { x: e.clientX, y: e.clientY, dist: 0 };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  }, []);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
    const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;

    pointerRef.current.hoverX = nx;
    pointerRef.current.hoverY = ny;

    if (pointerRef.current.isDragging) {
      const dx = e.clientX - dragOriginRef.current.x;
      const dy = e.clientY - dragOriginRef.current.y;
      dragOriginRef.current.dist += Math.hypot(dx, dy);
      dragOriginRef.current.x = e.clientX;
      dragOriginRef.current.y = e.clientY;

      pointerRef.current.rotY += dx * 0.011;
      pointerRef.current.rotX = THREE.MathUtils.clamp(
        pointerRef.current.rotX + dy * 0.009,
        -0.85,
        0.85
      );
    }
  }, []);

  const handlePointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const wasClick = dragOriginRef.current.dist < 8;
      pointerRef.current.isDragging = false;
      e.currentTarget.releasePointerCapture?.(e.pointerId);

      if (wasClick) {
        pointerRef.current.impulse = 1.65;
        onCycleClick?.();
      }
    },
    [onCycleClick]
  );

  const handlePointerLeave = useCallback(() => {
    pointerRef.current.isDragging = false;
    pointerRef.current.hoverX = 0;
    pointerRef.current.hoverY = 0;
  }, []);

  const isPrisma = atmosphere === "prisma";

  return (
    <div
      ref={containerRef}
      className="relative mx-auto flex aspect-square w-full max-w-[440px] items-center justify-center select-none"
    >
      {/* Editorial radial glow behind prism */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-10 rounded-full blur-3xl transition-all duration-700 ${
          isPrisma
            ? "bg-[radial-gradient(circle,rgba(16,185,129,0.30),rgba(6,182,212,0.18)_52%,transparent_75%)]"
            : "bg-[radial-gradient(circle,rgba(16,185,129,0.22),rgba(245,158,11,0.14)_52%,transparent_75%)]"
        }`}
      />

      {/* Image 4 inspired architectural crosshair frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 rounded-full border border-[var(--glass-border)] opacity-60"
      />

      {/* 360° Orbital CircularText */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <CircularText
          text="PAPEL CON PROPÓSITO · UC CUSCO · ECONOMÍA CIRCULAR · "
          size={ringSize}
          spinDuration={24}
          onHover="speedUp"
        />
      </div>

      {/* Interactive 3D Canvas Stage */}
      <div
        role="button"
        tabIndex={0}
        aria-label="Cristal prismático y libreta reciclada 3D interactiva. Arrastra para rotar o presiona para impulsar el ciclo."
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            pointerRef.current.impulse = 1.65;
            onCycleClick?.();
          }
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerLeave}
        onPointerLeave={handlePointerLeave}
        className="relative z-10 flex h-[76%] w-[76%] cursor-grab touch-pan-y items-center justify-center rounded-full active:cursor-grabbing focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
      >
        {hasWebGL ? (
          <WebGLErrorBoundary
            fallback={<HeroArtifactFallback atmosphere={atmosphere} onCycleClick={onCycleClick} />}
          >
            <Canvas
              dpr={[1, 2]}
              camera={{ position: [0, 0, 5.1], fov: 39 }}
              gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
              style={{ width: "100%", height: "100%", background: "transparent" }}
            >
              <ArtifactScene atmosphere={atmosphere} pointerRef={pointerRef} />
            </Canvas>
          </WebGLErrorBoundary>
        ) : (
          <HeroArtifactFallback atmosphere={atmosphere} onCycleClick={onCycleClick} />
        )}
      </div>

      {/* Subtle interactive hint badge */}
      <div className="frosted-capsule pointer-events-none absolute -bottom-1 z-20 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[10px] font-semibold tracking-[0.14em] text-[var(--text-muted)] uppercase sm:text-[11px]">
        <RotateCw className="h-3 w-3 text-emerald-500" />
        <span>Arrastra 3D</span>
        <span className="opacity-40">·</span>
        <SparklesIcon className="h-3 w-3 text-amber-500" />
        <span>Clic ciclo</span>
      </div>
    </div>
  );
}
