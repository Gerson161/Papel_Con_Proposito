"use client";

import React, { Component, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, Lightformer, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { BookOpen, Leaf, RotateCw, Sprout } from "lucide-react";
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
/* Procedural Canvas Textures (Embossed Linen Cover + Cotton Botanical Pages) */
/* -------------------------------------------------------------------------- */

interface BookTextures {
  coverMap: THREE.CanvasTexture;
  leftPageMap: THREE.CanvasTexture;
  rightPageMap: THREE.CanvasTexture;
}

function createFrontCoverTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;

  // Rich emerald bookcloth gradient
  const grad = ctx.createLinearGradient(0, 0, 768, 1024);
  grad.addColorStop(0, "#0b3b28");
  grad.addColorStop(0.5, "#062c1e");
  grad.addColorStop(1, "#031b12");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 768, 1024);

  // Subtle woven linen micro-grain
  ctx.strokeStyle = "rgba(167, 243, 208, 0.04)";
  ctx.lineWidth = 1;
  for (let y = 0; y < 1024; y += 6) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(768, y);
    ctx.stroke();
  }
  for (let x = 0; x < 768; x += 6) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 1024);
    ctx.stroke();
  }

  // Warm gold-foil embossed border
  ctx.strokeStyle = "#d9a441";
  ctx.lineWidth = 5;
  ctx.strokeRect(48, 48, 672, 928);
  ctx.strokeStyle = "rgba(251, 191, 36, 0.45)";
  ctx.lineWidth = 2;
  ctx.strokeRect(66, 66, 636, 892);

  // Corner botanical flourishes
  const corners: [number, number][] = [
    [66, 66],
    [702, 66],
    [66, 958],
    [702, 958],
  ];
  ctx.fillStyle = "#fbbf24";
  corners.forEach(([cx, cy]) => {
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();
  });

  // Central golden botanical crest ring
  ctx.save();
  ctx.translate(384, 430);
  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 152, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "rgba(52, 211, 153, 0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 134, 0, Math.PI * 2);
  ctx.stroke();

  // Embossed sprout / leaf icon inside crest
  ctx.fillStyle = "#34d399";
  ctx.beginPath();
  ctx.moveTo(0, -82);
  ctx.bezierCurveTo(64, -44, 70, 26, 0, 68);
  ctx.bezierCurveTo(-70, 26, -64, -44, 0, -82);
  ctx.fill();

  ctx.strokeStyle = "#fde68a";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(0, -64);
  ctx.lineTo(0, 82);
  ctx.moveTo(0, -18);
  ctx.lineTo(28, -38);
  ctx.moveTo(0, 10);
  ctx.lineTo(-30, -12);
  ctx.stroke();
  ctx.restore();

  // Cover typography
  ctx.fillStyle = "#fde68a";
  ctx.textAlign = "center";
  ctx.font = "700 42px Georgia, serif";
  ctx.fillText("PAPEL CON", 384, 675);
  ctx.fillText("PROPÓSITO", 384, 730);

  ctx.fillStyle = "rgba(167, 243, 208, 0.78)";
  ctx.font = "600 22px system-ui, sans-serif";
  ctx.fillText("CUADERNO BOTÁNICO · UC CUSCO", 384, 808);

  ctx.fillStyle = "rgba(251, 191, 36, 0.75)";
  ctx.font = "500 18px system-ui, sans-serif";
  ctx.fillText("EDICIÓN SEMILLA VIVA", 384, 882);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createPageSpreadTexture(side: "left" | "right"): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;

  // Recycled cotton paper base with subtle spine vignette
  const grad = ctx.createLinearGradient(
    side === "left" ? 768 : 0,
    0,
    side === "left" ? 0 : 768,
    0
  );
  grad.addColorStop(0, "#e5dcc8");
  grad.addColorStop(0.14, "#f7f1e3");
  grad.addColorStop(0.88, "#fbf8ef");
  grad.addColorStop(1, "#efe6d4");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 768, 1024);

  // Subtle organic paper pulp flecks
  for (let i = 0; i < 420; i++) {
    const px = ((i * 197) % 748) + 10;
    const py = ((i * 313) % 1004) + 10;
    ctx.fillStyle =
      i % 3 === 0 ? "rgba(16, 185, 129, 0.16)" : "rgba(120, 96, 64, 0.14)";
    ctx.fillRect(px, py, (i % 3) + 1.5, 1.5);
  }

  // Ruled horizontal botanical journal lines
  ctx.strokeStyle = "rgba(16, 85, 58, 0.12)";
  ctx.lineWidth = 1.5;
  for (let y = 170; y < 910; y += 36) {
    ctx.beginPath();
    ctx.moveTo(72, y);
    ctx.lineTo(696, y);
    ctx.stroke();
  }

  // Editorial header text
  ctx.fillStyle = "#065f46";
  ctx.font = "700 22px Georgia, serif";
  ctx.fillText(
    side === "left" ? "HERBARIO CIRCULAR · I" : "SEMILLAS NATIVAS · II",
    72,
    112
  );

  ctx.fillStyle = "rgba(6, 95, 70, 0.55)";
  ctx.font = "italic 18px Georgia, serif";
  ctx.fillText(
    side === "left"
      ? "Fibra reciclada en Campus Angostura"
      : "Muña, Manzanilla y Huacatay germinables",
    72,
    144
  );

  // Delicate ink botanical sketch on the page
  ctx.save();
  ctx.translate(side === "left" ? 410 : 360, 560);
  ctx.strokeStyle = "rgba(5, 150, 105, 0.42)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 180);
  ctx.bezierCurveTo(-18, 40, 26, -80, 0, -210);
  ctx.stroke();

  const leafOffsets = [
    [-20, 75, -0.6],
    [22, 20, 0.65],
    [-24, -45, -0.55],
    [20, -110, 0.5],
  ];
  leafOffsets.forEach(([lx, ly, rot]) => {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(rot);
    ctx.fillStyle = "rgba(16, 185, 129, 0.16)";
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/* -------------------------------------------------------------------------- */
/* Procedural Geometries: Curved Pages, Sculpted Leaves, & Stems              */
/* -------------------------------------------------------------------------- */

function createBotanicalLeafGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.55);
  shape.bezierCurveTo(0.36, -0.34, 0.44, 0.14, 0, 0.64);
  shape.bezierCurveTo(-0.44, 0.14, -0.36, -0.34, 0, -0.55);

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: 2,
    curveSegments: 20,
  });
  // Shift base near Y=0 so leaves scale cleanly outward from their stems
  geom.translate(0, 0.48, 0);

  const pos = geom.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const arch = Math.sin(y * 2.2) * 0.11 - Math.abs(x) * 0.24;
    pos.setZ(i, z + arch);
  }
  geom.computeVertexNormals();
  return geom;
}

function createCurvedSheetGeometry(
  width: number,
  height: number,
  arch: number
): THREE.PlaneGeometry {
  const geom = new THREE.PlaneGeometry(width, height, 18, 2);
  geom.translate(width * 0.5, 0, 0);

  const pos = geom.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const u = Math.max(0, Math.min(1, x / width));
    const bow = Math.sin(u * Math.PI) * arch + Math.pow(u, 1.8) * (arch * 0.18);
    pos.setZ(i, pos.getZ(i) + bow);
  }
  geom.computeVertexNormals();
  return geom;
}

function createCurvedStemGeometry(
  points: [number, number, number][],
  radiusBottom: number
): THREE.TubeGeometry {
  const vectors = points.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
  const curve = new THREE.CatmullRomCurve3(vectors);
  const geom = new THREE.TubeGeometry(curve, 24, radiusBottom, 10, false);

  // Taper stem gently from base to tip
  const pos = geom.attributes.position;
  const center = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    const segIdx = Math.min(24, Math.floor(i / 11));
    const t = segIdx / 24;
    curve.getPointAt(t, center);
    const scale = 1 - t * 0.58;
    pos.setXYZ(
      i,
      center.x + (pos.getX(i) - center.x) * scale,
      center.y + (pos.getY(i) - center.y) * scale,
      center.z + (pos.getZ(i) - center.z) * scale
    );
  }
  geom.computeVertexNormals();
  return geom;
}

/* -------------------------------------------------------------------------- */
/* Parametric Flora Definitions Growing From Open Book Gutter                 */
/* -------------------------------------------------------------------------- */

interface StemSpec {
  id: string;
  points: [number, number, number][];
  radius: number;
  color: string;
  delay: number;
}

interface LeafSpec {
  pos: [number, number, number];
  rot: [number, number, number];
  scale: number;
  color: string;
  emissive: string;
  delay: number;
  swayPhase: number;
}

interface BlossomSpec {
  pos: [number, number, number];
  rot: [number, number, number];
  scale: number;
  petalColor: string;
  centerColor: string;
  delay: number;
  swayPhase: number;
}

const STEM_SPECS: StemSpec[] = [
  {
    id: "main-center",
    points: [
      [0, -0.1, 0.04],
      [0.03, 0.25, 0.12],
      [-0.04, 0.68, 0.08],
      [0.02, 1.12, 0.14],
    ],
    radius: 0.032,
    color: "#15803d",
    delay: 0.0,
  },
  {
    id: "left-arch",
    points: [
      [-0.04, -0.06, 0.06],
      [-0.22, 0.24, 0.16],
      [-0.44, 0.56, 0.22],
      [-0.56, 0.84, 0.18],
    ],
    radius: 0.024,
    color: "#16a34a",
    delay: 0.08,
  },
  {
    id: "right-arch",
    points: [
      [0.04, -0.06, 0.05],
      [0.24, 0.26, 0.14],
      [0.46, 0.58, 0.18],
      [0.58, 0.86, 0.12],
    ],
    radius: 0.024,
    color: "#22c55e",
    delay: 0.1,
  },
  {
    id: "front-sprout",
    points: [
      [-0.01, -0.12, 0.12],
      [0.08, 0.12, 0.28],
      [0.18, 0.36, 0.38],
    ],
    radius: 0.019,
    color: "#4ade80",
    delay: 0.16,
  },
  {
    id: "back-tall",
    points: [
      [0.02, -0.05, -0.04],
      [-0.14, 0.32, -0.06],
      [-0.22, 0.72, -0.02],
      [-0.16, 0.98, 0.04],
    ],
    radius: 0.02,
    color: "#059669",
    delay: 0.14,
  },
];

const LEAF_SPECS: LeafSpec[] = [
  // Lower broad canopy hugging the pages
  { pos: [-0.14, 0.08, 0.12], rot: [0.65, 0.35, 0.75], scale: 0.58, color: "#10b981", emissive: "#047857", delay: 0.1, swayPhase: 0.2 },
  { pos: [0.16, 0.08, 0.1], rot: [0.6, -0.4, -0.78], scale: 0.56, color: "#22c55e", emissive: "#15803d", delay: 0.12, swayPhase: 1.1 },
  { pos: [-0.02, 0.05, 0.22], rot: [1.05, 0.1, 0.15], scale: 0.5, color: "#4ade80", emissive: "#16a34a", delay: 0.15, swayPhase: 2.0 },
  { pos: [0.02, 0.12, -0.06], rot: [-0.45, 0.2, -0.2], scale: 0.54, color: "#059669", emissive: "#064e3b", delay: 0.16, swayPhase: 2.8 },

  // Mid-tier branching foliage
  { pos: [-0.28, 0.36, 0.18], rot: [0.45, 0.25, 0.88], scale: 0.48, color: "#84cc16", emissive: "#3f6212", delay: 0.22, swayPhase: 0.6 },
  { pos: [0.3, 0.38, 0.15], rot: [0.42, -0.25, -0.92], scale: 0.46, color: "#34d399", emissive: "#047857", delay: 0.24, swayPhase: 1.7 },
  { pos: [0.02, 0.52, 0.12], rot: [0.48, -0.65, -0.58], scale: 0.44, color: "#22c55e", emissive: "#15803d", delay: 0.28, swayPhase: 2.4 },
  { pos: [-0.04, 0.64, 0.1], rot: [0.36, 0.75, 0.62], scale: 0.42, color: "#a3e635", emissive: "#4d7c0f", delay: 0.3, swayPhase: 3.3 },
  { pos: [0.16, 0.32, 0.34], rot: [0.75, -0.35, -0.5], scale: 0.34, color: "#86efac", emissive: "#16a34a", delay: 0.32, swayPhase: 4.1 },

  // Upper crisp crown sprouts
  { pos: [-0.44, 0.64, 0.2], rot: [0.32, 0.2, 0.62], scale: 0.35, color: "#84cc16", emissive: "#365314", delay: 0.36, swayPhase: 1.4 },
  { pos: [0.46, 0.66, 0.15], rot: [0.28, -0.2, -0.6], scale: 0.34, color: "#4ade80", emissive: "#15803d", delay: 0.38, swayPhase: 2.9 },
  { pos: [-0.18, 0.78, 0.02], rot: [0.2, 0.5, 0.55], scale: 0.32, color: "#34d399", emissive: "#065f46", delay: 0.4, swayPhase: 3.7 },
];

const BLOSSOM_SPECS: BlossomSpec[] = [
  {
    pos: [0.02, 1.13, 0.14],
    rot: [0.38, 0, 0.06],
    scale: 1.0,
    petalColor: "#fefce8",
    centerColor: "#f59e0b",
    delay: 0.34,
    swayPhase: 0.4,
  },
  {
    pos: [-0.56, 0.85, 0.18],
    rot: [0.42, 0.25, 0.32],
    scale: 0.76,
    petalColor: "#fffbeb",
    centerColor: "#fbbf24",
    delay: 0.42,
    swayPhase: 1.9,
  },
  {
    pos: [0.58, 0.87, 0.12],
    rot: [0.42, -0.25, -0.32],
    scale: 0.74,
    petalColor: "#ecfdf5",
    centerColor: "#f59e0b",
    delay: 0.44,
    swayPhase: 3.1,
  },
  {
    pos: [-0.16, 0.99, 0.04],
    rot: [0.34, 0.15, 0.18],
    scale: 0.64,
    petalColor: "#fef3c7",
    centerColor: "#d97706",
    delay: 0.46,
    swayPhase: 2.5,
  },
];

/* -------------------------------------------------------------------------- */
/* Book Dimensions                                                            */
/* -------------------------------------------------------------------------- */

const COVER_W = 1.18;
const COVER_H = 1.58;
const COVER_T = 0.052;
const PAGE_W = 1.1;
const PAGE_H = 1.48;
const HALF_D = 0.1;
const MAX_OPEN_ANGLE = -2.44; // ~140° open V facing forward

/* -------------------------------------------------------------------------- */
/* 3D Animated Living Book + Flora Scene                                      */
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

function BlossomCluster({
  spec,
  bloomRef,
  swayPhase,
  timeRef,
}: {
  spec: BlossomSpec;
  bloomRef: React.MutableRefObject<number>;
  swayPhase: number;
  timeRef: React.MutableRefObject<number>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const petals = useMemo(() => Array.from({ length: 8 }, (_, idx) => (idx * Math.PI * 2) / 8), []);

  useFrame(() => {
    if (!groupRef.current) return;
    const raw = (bloomRef.current - spec.delay) / (1 - spec.delay);
    const localScale = THREE.MathUtils.clamp(raw, 0, 1);
    const eased = localScale * localScale * (3 - 2 * localScale);

    groupRef.current.visible = eased > 0.01;
    const s = eased * spec.scale;
    groupRef.current.scale.set(s, s, s);

    const t = timeRef.current;
    groupRef.current.rotation.x = spec.rot[0] + Math.sin(t * 1.4 + swayPhase) * 0.08;
    groupRef.current.rotation.z = spec.rot[2] + Math.cos(t * 1.1 + swayPhase) * 0.08;
  });

  return (
    <group ref={groupRef} position={spec.pos} rotation={spec.rot}>
      {/* Golden Chamomile Pollen Receptacle */}
      <mesh position={[0, 0.02, 0]}>
        <sphereGeometry args={[0.075, 16, 12]} />
        <meshStandardMaterial
          color={spec.centerColor}
          emissive="#f59e0b"
          emissiveIntensity={0.42}
          roughness={0.35}
          metalness={0.1}
        />
      </mesh>
      {/* Radial 3D Petals */}
      {petals.map((angle, i) => (
        <group key={i} rotation={[0, angle, 0]}>
          <mesh position={[0.115, 0.006, 0]} rotation={[0.14, 0, -0.22]} scale={[1.35, 0.35, 0.65]}>
            <sphereGeometry args={[0.068, 12, 10]} />
            <meshPhysicalMaterial
              color={spec.petalColor}
              roughness={0.28}
              clearcoat={0.55}
              emissive="#fef3c7"
              emissiveIntensity={0.14}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function ArtifactScene({ atmosphere, pointerRef }: ArtifactRigProps) {
  const isPrisma = atmosphere === "prisma";
  const targetOpen = isPrisma ? 0 : 1;

  // Animation state refs
  const masterRef = useRef<number>(targetOpen);
  const bloomValueRef = useRef<number>(targetOpen);
  const timeRef = useRef<number>(0);

  // Scene graph refs
  const rigRef = useRef<THREE.Group>(null);
  const bookRootRef = useRef<THREE.Group>(null);
  const frontWingRef = useRef<THREE.Group>(null);
  const spineRef = useRef<THREE.Group>(null);
  const ribbonRef = useRef<THREE.Mesh>(null);
  const fanRefs = useRef<(THREE.Mesh | null)[]>([]);
  const leftSpreadRef = useRef<THREE.Mesh>(null);
  const rightSpreadRef = useRef<THREE.Mesh>(null);
  const floraRootRef = useRef<THREE.Group>(null);
  const stemRefs = useRef<(THREE.Mesh | null)[]>([]);
  const leafRefs = useRef<(THREE.Mesh | null)[]>([]);
  const pollenGroupRef = useRef<THREE.Group>(null);

  const [textures, setTextures] = useState<BookTextures | null>(null);

  // Procedural 3D geometries created cleanly inside useMemo & disposed on unmount
  const resources = useMemo(() => {
    const leafGeom = createBotanicalLeafGeometry();
    const curvedRightSpread = createCurvedSheetGeometry(PAGE_W, PAGE_H, 0.055);
    const curvedLeftSpread = createCurvedSheetGeometry(PAGE_W, PAGE_H, 0.055);
    const fanSheetGeoms = [
      createCurvedSheetGeometry(PAGE_W * 0.985, PAGE_H * 0.99, 0.075),
      createCurvedSheetGeometry(PAGE_W * 0.985, PAGE_H * 0.99, 0.09),
      createCurvedSheetGeometry(PAGE_W * 0.985, PAGE_H * 0.99, 0.095),
      createCurvedSheetGeometry(PAGE_W * 0.985, PAGE_H * 0.99, 0.09),
      createCurvedSheetGeometry(PAGE_W * 0.985, PAGE_H * 0.99, 0.075),
    ];
    const stemGeoms = STEM_SPECS.map((s) => createCurvedStemGeometry(s.points, s.radius));
    return {
      leafGeom,
      curvedRightSpread,
      curvedLeftSpread,
      fanSheetGeoms,
      stemGeoms,
    };
  }, []);

  useEffect(() => {
    return () => {
      resources.leafGeom.dispose();
      resources.curvedRightSpread.dispose();
      resources.curvedLeftSpread.dispose();
      resources.fanSheetGeoms.forEach((g) => g.dispose());
      resources.stemGeoms.forEach((g) => g.dispose());
    };
  }, [resources]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const coverMap = createFrontCoverTexture();
    const leftPageMap = createPageSpreadTexture("left");
    const rightPageMap = createPageSpreadTexture("right");
    setTextures({ coverMap, leftPageMap, rightPageMap });

    return () => {
      coverMap.dispose();
      leftPageMap.dispose();
      rightPageMap.dispose();
    };
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    timeRef.current = t;
    const ptr = pointerRef.current;

    // Master open/close progress smoothly interpolated between Solar (1) & Prisma (0)
    const desired = isPrisma ? 0 : 1;
    masterRef.current = THREE.MathUtils.damp(masterRef.current, desired, 4.2, dt);
    const m = masterRef.current;

    // Stagger: book opens first (0 -> 0.8), closes last (0.8 -> 0); plants bloom after opening (0.28 -> 1)
    const bookOpen = THREE.MathUtils.clamp(m / 0.82, 0, 1);
    const smoothBook = bookOpen * bookOpen * (3 - 2 * bookOpen);

    const plantRaw = THREE.MathUtils.clamp((m - 0.25) / 0.75, 0, 1);
    const plantBloom = plantRaw * plantRaw * (3 - 2 * plantRaw);
    bloomValueRef.current = plantBloom;

    // Gentle orbital sway + impulse momentum while preserving 3/4 hero visibility
    if (!ptr.isDragging) {
      ptr.rotY += ptr.impulse * dt * 3.8;
      ptr.impulse = THREE.MathUtils.lerp(ptr.impulse, 0, 0.08);
    }

    if (rigRef.current) {
      const idleSway = Math.sin(t * 0.55) * 0.26;
      const targetX = ptr.rotX + ptr.hoverY * 0.28;
      const targetY = ptr.rotY + idleSway + ptr.hoverX * 0.38;
      rigRef.current.rotation.x = THREE.MathUtils.lerp(rigRef.current.rotation.x, targetX, 0.1);
      rigRef.current.rotation.y = THREE.MathUtils.lerp(rigRef.current.rotation.y, targetY, 0.1);
    }

    // 1. Articulated Book Cover & Framing Kinematics
    const frontAngle = smoothBook * MAX_OPEN_ANGLE;
    if (bookRootRef.current) {
      bookRootRef.current.position.x = THREE.MathUtils.lerp(-COVER_W * 0.5, 0, smoothBook);
      bookRootRef.current.position.y = THREE.MathUtils.lerp(0.02, -0.48, smoothBook);
      bookRootRef.current.rotation.x = THREE.MathUtils.lerp(0.14, -0.78, smoothBook);
      bookRootRef.current.rotation.y = THREE.MathUtils.lerp(-0.14, -0.32, smoothBook);
      bookRootRef.current.rotation.z = THREE.MathUtils.lerp(-0.05, 0, smoothBook);
    }

    if (frontWingRef.current) {
      frontWingRef.current.rotation.y = frontAngle;
    }

    if (spineRef.current) {
      spineRef.current.rotation.y = frontAngle * 0.5;
    }

    if (ribbonRef.current) {
      ribbonRef.current.rotation.z = 0.06 + Math.sin(t * 1.6) * 0.05;
      ribbonRef.current.rotation.x = Math.cos(t * 1.1) * 0.06;
    }

    // Reveal open spread textured sheets only once book starts parting
    const showInteriorPages = smoothBook > 0.04;
    if (leftSpreadRef.current) {
      leftSpreadRef.current.visible = showInteriorPages;
      leftSpreadRef.current.scale.z = smoothBook;
    }
    if (rightSpreadRef.current) {
      rightSpreadRef.current.visible = showInteriorPages;
      rightSpreadRef.current.scale.z = smoothBook;
    }

    // Fan intermediate parchment leaves inside open V
    const fanFractions = [0.16, 0.32, 0.5, 0.68, 0.84];
    fanRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      mesh.visible = smoothBook > 0.08;
      const frac = fanFractions[idx];
      const breathe = Math.sin(t * 1.2 + idx * 0.7) * 0.015 * smoothBook;
      mesh.rotation.y = frontAngle * frac + breathe;
      mesh.scale.z = smoothBook;
    });

    // 2. Botanical Garden Sprouting & Retracting inside the Open Book
    if (floraRootRef.current) {
      floraRootRef.current.visible = plantBloom > 0.012;
      // Slide downward into crease as plants hide in dark mode
      floraRootRef.current.position.y = THREE.MathUtils.lerp(-0.56, -0.43, plantBloom);
      floraRootRef.current.position.z = THREE.MathUtils.lerp(-0.05, 0.08, plantBloom);
      floraRootRef.current.rotation.y = -0.05 + Math.sin(t * 0.7) * 0.04;
    }

    stemRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const spec = STEM_SPECS[idx];
      const raw = THREE.MathUtils.clamp((plantBloom - spec.delay) / (1 - spec.delay), 0, 1);
      const ease = raw * raw * (3 - 2 * raw);
      mesh.visible = ease > 0.015;
      const xz = THREE.MathUtils.lerp(0.25, 1, ease);
      mesh.scale.set(xz, Math.max(0.01, ease), xz);
      mesh.rotation.z = Math.sin(t * 1.1 + idx) * 0.035;
    });

    leafRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const spec = LEAF_SPECS[idx];
      const raw = THREE.MathUtils.clamp((plantBloom - spec.delay) / (1 - spec.delay), 0, 1);
      // Elastic overshoot bounce as leaves unfurl
      const s = raw * raw * (3 - 2 * raw) * spec.scale;
      mesh.visible = raw > 0.02;
      mesh.scale.set(s, s, s);
      mesh.rotation.x = spec.rot[0] + Math.sin(t * 1.45 + spec.swayPhase) * 0.065;
      mesh.rotation.z = spec.rot[2] + Math.cos(t * 1.15 + spec.swayPhase) * 0.07;
    });

    if (pollenGroupRef.current) {
      pollenGroupRef.current.visible = plantBloom > 0.35;
      const pScale = THREE.MathUtils.clamp((plantBloom - 0.35) / 0.65, 0, 1);
      pollenGroupRef.current.scale.setScalar(pScale);
    }
  });

  return (
    <>
      {/* Studio indoor reflection dome without external HDR CDN dependencies */}
      <Environment key={atmosphere} resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={isPrisma ? 2.5 : 2.8}
          color={isPrisma ? "#34d399" : "#ffffff"}
          position={[4, 4, 3]}
          scale={[6, 2.5, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={isPrisma ? 2.2 : 1.9}
          color={isPrisma ? "#22d3ee" : "#ecfdf5"}
          position={[-5, 2, -2]}
          scale={[5, 3, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={1.9}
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
          isPrisma ? 0.85 : 1.35,
        ]}
      />
      <directionalLight
        position={[3.8, 5.2, 4.4]}
        intensity={isPrisma ? 1.85 : 2.05}
        color={isPrisma ? "#a7f3d0" : "#ffffff"}
      />
      <pointLight
        position={[-3.2, -1.6, 2.6]}
        intensity={isPrisma ? 2.2 : 1.35}
        color="#f59e0b"
      />
      <pointLight
        position={[2.8, 2.2, -2]}
        intensity={isPrisma ? 2.1 : 1.1}
        color={isPrisma ? "#06b6d4" : "#10b981"}
      />

      <Float speed={1.9} rotationIntensity={0.14} floatIntensity={0.28}>
        <group ref={rigRef}>
          {/* ==================== 1. ARTICULATED 3D BOOK ==================== */}
          <group ref={bookRootRef}>
            {/* Rounded Cloth/Kraft Spine Hinge */}
            <group ref={spineRef}>
              <mesh position={[-0.015, 0, 0]} scale={[0.38, 1, 1.04]}>
                <cylinderGeometry args={[HALF_D + COVER_T, HALF_D + COVER_T, COVER_H, 16]} />
                <meshStandardMaterial
                  color={isPrisma ? "#052e1e" : "#064e3b"}
                  roughness={0.5}
                  metalness={0.15}
                />
              </mesh>
              {/* Brass spine bands */}
              {[-0.58, 0.58].map((yPos) => (
                <mesh key={yPos} position={[-0.018, yPos, 0]} scale={[0.41, 1, 1.07]}>
                  <cylinderGeometry
                    args={[HALF_D + COVER_T + 0.004, HALF_D + COVER_T + 0.004, 0.045, 16]}
                  />
                  <meshStandardMaterial
                    color="#d97706"
                    roughness={0.28}
                    metalness={0.78}
                    emissive="#b45309"
                    emissiveIntensity={isPrisma ? 0.25 : 0.08}
                  />
                </mesh>
              ))}
              {/* Golden draped ribbon bookmark emerging at bottom spine */}
              <mesh ref={ribbonRef} position={[0.04, -COVER_H * 0.5 - 0.14, 0.02]}>
                <boxGeometry args={[0.065, 0.34, 0.012]} />
                <meshStandardMaterial
                  color="#fbbf24"
                  emissive="#f59e0b"
                  emissiveIntensity={isPrisma ? 0.3 : 0.12}
                  roughness={0.35}
                  metalness={0.35}
                />
              </mesh>
            </group>

            {/* ---------- BACK COVER & RIGHT PAGE BLOCK ---------- */}
            <group>
              {/* Hard Back Cover */}
              <mesh position={[COVER_W * 0.5, 0, -HALF_D - COVER_T * 0.5]}>
                <boxGeometry args={[COVER_W, COVER_H, COVER_T]} />
                <meshStandardMaterial
                  color={isPrisma ? "#063b27" : "#065f46"}
                  roughness={0.55}
                  metalness={0.12}
                />
              </mesh>
              {/* Back-side Golden Corner Clasps */}
              {[COVER_H * 0.5 - 0.06, -COVER_H * 0.5 + 0.06].map((cy, idx) => (
                <mesh key={idx} position={[COVER_W - 0.05, cy, -HALF_D - COVER_T * 0.5]}>
                  <boxGeometry args={[0.12, 0.12, COVER_T + 0.012]} />
                  <meshStandardMaterial color="#f59e0b" metalness={0.75} roughness={0.28} />
                </mesh>
              ))}
              {/* Right Recycled Paper Stack */}
              <mesh position={[PAGE_W * 0.5 + 0.015, 0, -HALF_D * 0.5]}>
                <boxGeometry args={[PAGE_W, PAGE_H, HALF_D]} />
                <meshStandardMaterial color="#efe6d3" roughness={0.9} metalness={0.01} />
              </mesh>
              {/* Open Right Spread Illustrated Botanical Sheet */}
              <mesh
                ref={rightSpreadRef}
                geometry={resources.curvedRightSpread}
                position={[0.012, 0, 0.004]}
                visible={false}
              >
                <meshStandardMaterial
                  map={textures?.rightPageMap ?? null}
                  color="#fbf7ee"
                  roughness={0.86}
                  metalness={0.02}
                  side={THREE.DoubleSide}
                />
              </mesh>
            </group>

            {/* ---------- INTERMEDIATE CURVING FANNING SHEETS ---------- */}
            {resources.fanSheetGeoms.map((geom, idx) => (
              <mesh
                key={idx}
                ref={(el) => {
                  fanRefs.current[idx] = el;
                }}
                geometry={geom}
                position={[0.008, 0, 0]}
                visible={false}
              >
                <meshStandardMaterial
                  color={idx % 2 === 0 ? "#faf5e9" : "#f3ead6"}
                  roughness={0.88}
                  metalness={0.01}
                  side={THREE.DoubleSide}
                />
              </mesh>
            ))}

            {/* ---------- ARTICULATED FRONT COVER & LEFT PAGE BLOCK ---------- */}
            <group ref={frontWingRef}>
              {/* Left Recycled Paper Stack */}
              <mesh position={[PAGE_W * 0.5 + 0.015, 0, HALF_D * 0.5]}>
                <boxGeometry args={[PAGE_W, PAGE_H, HALF_D]} />
                <meshStandardMaterial color="#efe6d3" roughness={0.9} metalness={0.01} />
              </mesh>
              {/* Open Left Spread Illustrated Botanical Sheet (faces -Z -> visible when opened!) */}
              <mesh
                ref={leftSpreadRef}
                geometry={resources.curvedLeftSpread}
                position={[0.012, 0, -0.004]}
                scale={[1, 1, -1]}
                visible={false}
              >
                <meshStandardMaterial
                  map={textures?.leftPageMap ?? null}
                  color="#fbf7ee"
                  roughness={0.86}
                  metalness={0.02}
                  side={THREE.DoubleSide}
                />
              </mesh>
              {/* Hard Front Cover Board */}
              <mesh position={[COVER_W * 0.5, 0, HALF_D + COVER_T * 0.5]}>
                <boxGeometry args={[COVER_W, COVER_H, COVER_T]} />
                <meshStandardMaterial
                  color={isPrisma ? "#063b27" : "#065f46"}
                  roughness={0.52}
                  metalness={0.14}
                />
              </mesh>
              {/* Embossed Linen + Gold Crest Front Face (visible when Closed in Dark mode!) */}
              <mesh position={[COVER_W * 0.5, 0, HALF_D + COVER_T + 0.003]}>
                <planeGeometry args={[COVER_W - 0.04, COVER_H - 0.04]} />
                <meshStandardMaterial
                  map={textures?.coverMap ?? null}
                  roughness={0.42}
                  metalness={0.22}
                />
              </mesh>
              {/* Outer Fore-edge Metallic Corners & Emblem Frame */}
              {[COVER_H * 0.5 - 0.06, -COVER_H * 0.5 + 0.06].map((cy, idx) => (
                <mesh key={idx} position={[COVER_W - 0.05, cy, HALF_D + COVER_T * 0.5]}>
                  <boxGeometry args={[0.12, 0.12, COVER_T + 0.014]} />
                  <meshStandardMaterial color="#f59e0b" metalness={0.78} roughness={0.26} />
                </mesh>
              ))}
            </group>
          </group>

          {/* ==================== 2. EMERGING 3D PLANTS ==================== */}
          <group ref={floraRootRef} position={[0, -0.43, 0.08]}>
            {/* Sculpted Organic Curved Stems */}
            {resources.stemGeoms.map((stemGeom, idx) => (
              <mesh
                key={STEM_SPECS[idx].id}
                ref={(el) => {
                  stemRefs.current[idx] = el;
                }}
                geometry={stemGeom}
              >
                <meshStandardMaterial
                  color={STEM_SPECS[idx].color}
                  roughness={0.45}
                  metalness={0.04}
                />
              </mesh>
            ))}

            {/* 12 Layered Sculpted 3D Leaves */}
            {LEAF_SPECS.map((leaf, idx) => (
              <mesh
                key={idx}
                ref={(el) => {
                  leafRefs.current[idx] = el;
                }}
                geometry={resources.leafGeom}
                position={leaf.pos}
                rotation={leaf.rot}
              >
                <meshPhysicalMaterial
                  color={leaf.color}
                  emissive={leaf.emissive}
                  emissiveIntensity={0.18}
                  roughness={0.28}
                  metalness={0.04}
                  clearcoat={0.62}
                />
              </mesh>
            ))}

            {/* 4 Andean Chamomile / Seed Wildflower Blossoms */}
            {BLOSSOM_SPECS.map((blossom, idx) => (
              <BlossomCluster
                key={idx}
                spec={blossom}
                bloomRef={bloomValueRef}
                swayPhase={blossom.swayPhase}
                timeRef={timeRef}
              />
            ))}

            {/* Gentle Living Pollen Sparkles Rising Only Above Open Plants */}
            <group ref={pollenGroupRef} position={[0, 0.58, 0.12]}>
              <Sparkles
                count={22}
                scale={[1.4, 1.35, 0.9]}
                size={2.3}
                speed={0.55}
                opacity={0.75}
                color="#fbbf24"
              />
            </group>
          </group>

          {/* ==================== 3. SUBTLE ORBITAL HALO RING ==================== */}
          <mesh rotation={[Math.PI / 2.35, 0.22, 0]}>
            <torusGeometry args={[1.68, 0.011, 16, 96]} />
            <meshStandardMaterial
              color={isPrisma ? "#22d3ee" : "#10b981"}
              emissive={isPrisma ? "#22d3ee" : "#10b981"}
              emissiveIntensity={isPrisma ? 0.9 : 0.35}
              transparent
              opacity={0.68}
            />
          </mesh>
        </group>
      </Float>

      <Sparkles
        count={isPrisma ? 30 : 20}
        scale={3.6}
        size={isPrisma ? 2.6 : 1.9}
        speed={0.4}
        opacity={isPrisma ? 0.72 : 0.48}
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
      aria-label="Libro 3D interactivo Papel con Propósito"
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
          {isPrisma ? (
            <BookOpen className="h-10 w-10 text-emerald-400 transition-transform duration-500 group-hover:scale-105" />
          ) : (
            <div className="relative">
              <Sprout className="h-10 w-10 text-emerald-500 transition-transform duration-500 group-hover:-translate-y-1" />
              <Leaf className="absolute -right-2 -top-2 h-4 w-4 text-lime-500" />
            </div>
          )}
        </div>
        <span className="text-xs font-bold tracking-widest text-[var(--text-primary)] uppercase">
          {isPrisma ? "Libro Cerrado" : "Libro & Flora 3D"}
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
    rotX: 0.1,
    rotY: -0.14,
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
        pointerRef.current.impulse = 1.4;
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
      {/* Editorial radial glow behind living book */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-10 rounded-full blur-3xl transition-all duration-700 ${
          isPrisma
            ? "bg-[radial-gradient(circle,rgba(16,185,129,0.28),rgba(6,182,212,0.16)_52%,transparent_75%)]"
            : "bg-[radial-gradient(circle,rgba(16,185,129,0.24),rgba(245,158,11,0.16)_52%,transparent_75%)]"
        }`}
      />

      {/* Architectural crosshair frame */}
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
        aria-label={
          isPrisma
            ? "Libro 3D cerrado en modo oscuro. Arrastra para rotar o presiona para abrir y hacer germinar las plantas."
            : "Libro 3D abierto con plantas germinando en modo claro. Arrastra para rotar o presiona para cerrar."
        }
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            pointerRef.current.impulse = 1.4;
            onCycleClick?.();
          }
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerLeave}
        onPointerLeave={handlePointerLeave}
        className="relative z-10 flex h-[78%] w-[78%] cursor-grab touch-pan-y items-center justify-center rounded-full active:cursor-grabbing focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
      >
        {hasWebGL ? (
          <WebGLErrorBoundary
            fallback={<HeroArtifactFallback atmosphere={atmosphere} onCycleClick={onCycleClick} />}
          >
            <Canvas
              dpr={[1, 2]}
              camera={{ position: [0, 0.1, 5.25], fov: 39 }}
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
        <Sprout className="h-3 w-3 text-emerald-500" />
        <span>{isPrisma ? "Clic abrir" : "Clic cerrar"}</span>
      </div>
    </div>
  );
}
