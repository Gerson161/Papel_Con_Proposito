"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import type { ThemeAtmosphere } from "@/types";

export interface ScrollReactiveBackgroundProps {
  atmosphere: ThemeAtmosphere;
}

const AURORA_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const AURORA_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform float uTime;
  uniform float uScroll;
  uniform float uVelocity;
  uniform float uTheme; // 0.0 = solar, 1.0 = prisma
  uniform vec2 uMouse;
  uniform vec2 uResolution;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

    // Pointer influence & scroll parallax
    vec2 mouseOffset = (uMouse - 0.5) * 0.32;
    float scrollShift = uScroll * 1.45;
    float velBoost = clamp(abs(uVelocity) * 0.85, 0.0, 1.2);

    // Diagonal prism beam coordinates
    float angle = 0.52 + uScroll * 0.25 + mouseOffset.x * 0.35;
    mat2 prismRot = mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
    vec2 pr = prismRot * (p - mouseOffset * 0.5);

    float wave1 = fbm(vec2(pr.x * 1.9 + uTime * 0.12, pr.y * 1.2 - scrollShift * 0.6));
    float wave2 = fbm(vec2(pr.x * 2.6 - uTime * 0.09 + velBoost * 0.4, pr.y * 1.7 + scrollShift * 0.45));

    // Chromatic dispersion channels along prism ridge
    float ridgeR = exp(-abs(pr.x + (wave1 - 0.5) * 0.65 - 0.04 * (1.0 + velBoost)) * 4.5);
    float ridgeG = exp(-abs(pr.x + (wave1 - 0.5) * 0.65) * 4.8);
    float ridgeB = exp(-abs(pr.x + (wave1 - 0.5) * 0.65 + 0.04 * (1.0 + velBoost)) * 4.5);

    float secondaryBand = exp(-abs(pr.y + (wave2 - 0.5) * 0.8 + sin(uTime * 0.25 + uScroll * 2.0) * 0.22) * 3.4);

    // Solar palette (warm mineral paper + luminous emerald & sunlit amber)
    vec3 solarBase = vec3(0.957, 0.949, 0.925);
    vec3 solarEmerald = vec3(0.063, 0.725, 0.506);
    vec3 solarLime = vec3(0.518, 0.800, 0.086);
    vec3 solarAmber = vec3(0.961, 0.620, 0.043);

    vec3 solarAura = solarBase;
    solarAura = mix(solarAura, solarEmerald, ridgeG * 0.14 + wave2 * 0.05);
    solarAura += solarAmber * (ridgeR * 0.11 + secondaryBand * 0.07);
    solarAura += solarLime * (ridgeB * 0.06);

    // Prisma palette (deep obsidian + refractive emerald-cyan-amber beams, Image 5 style)
    vec3 prismaBase = vec3(0.024, 0.035, 0.031);
    vec3 prismaEmerald = vec3(0.11, 0.84, 0.58);
    vec3 prismaCyan = vec3(0.08, 0.78, 0.88);
    vec3 prismaAmber = vec3(0.98, 0.72, 0.16);

    vec3 prismaAura = prismaBase;
    prismaAura += prismaEmerald * (ridgeG * (0.34 + velBoost * 0.15) + wave1 * 0.07);
    prismaAura += prismaCyan * (ridgeB * (0.28 + velBoost * 0.14) + secondaryBand * 0.14);
    prismaAura += prismaAmber * (ridgeR * (0.22 + velBoost * 0.12) + secondaryBand * wave2 * 0.11);

    vec3 color = mix(solarAura, prismaAura, uTheme);

    // Soft radial vignette so center editorial copy stays crystal legible
    float dist = length(p);
    float vignette = smoothstep(1.35, 0.25, dist);
    color = mix(color * (uTheme > 0.5 ? 0.85 : 0.98), color, vignette);

    float alpha = mix(0.68, 0.88, uTheme);
    gl_FragColor = vec4(color, alpha);
  }
`;

const PARTICLE_VERTEX_SHADER = /* glsl */ `
  attribute float aScale;
  attribute vec3 aColor;
  attribute float aPhase;

  uniform float uTime;
  uniform float uScroll;
  uniform float uVelocity;
  uniform float uPixelRatio;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;
    vec3 pos = position;

    // Gentle floating sway + scroll reaction
    pos.y += sin(uTime * 0.7 + aPhase) * 0.35 + mod(uScroll * 3.5 + aPhase, 14.0) - 7.0;
    pos.x += cos(uTime * 0.5 + aPhase * 1.3) * 0.28;
    pos.z += sin(uTime * 0.4 + aPhase * 0.7) * 0.25;

    // Velocity streak dispersion
    pos.y -= uVelocity * 0.4 * (0.5 + fract(aPhase));

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = aScale * uPixelRatio * (18.0 / max(-mvPosition.z, 1.5));

    vAlpha = clamp(0.35 + 0.45 * sin(uTime * 1.1 + aPhase), 0.18, 0.88);
  }
`;

const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float glow = pow(1.0 - d * 2.0, 2.2);
    gl_FragColor = vec4(vColor, glow * vAlpha);
  }
`;

function createFoldedPaperGeometry(): THREE.BufferGeometry {
  // Subtle origami crease along X=0 so each sheet catches light on two angled facets
  const geom = new THREE.PlaneGeometry(0.65, 0.92, 2, 2);
  const pos = geom.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const zBend = Math.abs(x) * 0.26 - y * 0.04;
    pos.setZ(i, zBend);
  }
  geom.computeVertexNormals();
  return geom;
}

export function ScrollReactiveBackground({ atmosphere }: ScrollReactiveBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const atmosphereRef = useRef<ThemeAtmosphere>(atmosphere);
  const [webglReady, setWebglReady] = useState(true);

  useEffect(() => {
    atmosphereRef.current = atmosphere;
  }, [atmosphere]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglReady(false);
      return;
    }

    const prefersReducedMotion =
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight, false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      48,
      window.innerWidth / Math.max(window.innerHeight, 1),
      0.1,
      40
    );
    camera.position.set(0, 0, 8.5);

    // 1. Fullscreen Aurora + Prism Shader Backdrop
    const auroraGeom = new THREE.PlaneGeometry(2, 2);
    const auroraUniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uVelocity: { value: 0 },
      uTheme: { value: atmosphereRef.current === "prisma" ? 1 : 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
    };
    const auroraMat = new THREE.ShaderMaterial({
      vertexShader: AURORA_VERTEX_SHADER,
      fragmentShader: AURORA_FRAGMENT_SHADER,
      uniforms: auroraUniforms,
      depthWrite: false,
      depthTest: false,
      transparent: true,
    });
    const auroraMesh = new THREE.Mesh(auroraGeom, auroraMat);
    auroraMesh.frustumCulled = false;
    auroraMesh.renderOrder = -10;
    scene.add(auroraMesh);

    // Lighting for 3D paper sheets
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0x34d399, 1.45);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xfbbf24, 1.15);
    rimLight.position.set(-5, -3, 3);
    scene.add(rimLight);

    // 2. Translucent 3D Folded Recycled Paper Sheets
    const sheetCount = window.innerWidth < 768 ? 12 : 20;
    const sheetGeom = createFoldedPaperGeometry();
    const sheetGroup = new THREE.Group();
    scene.add(sheetGroup);

    interface SheetMeta {
      mesh: THREE.Mesh;
      mat: THREE.MeshPhysicalMaterial;
      basePos: THREE.Vector3;
      rotSpeed: THREE.Vector3;
      phase: number;
      depthFactor: number;
      solarColor: THREE.Color;
      prismaColor: THREE.Color;
    }

    const solarSheetColors = [
      new THREE.Color("#faf7ef"),
      new THREE.Color("#e8dfd1"),
      new THREE.Color("#a7f3d0"),
      new THREE.Color("#fde68a"),
    ];
    const prismaSheetColors = [
      new THREE.Color("#10b981"),
      new THREE.Color("#06b6d4"),
      new THREE.Color("#1e3a2f"),
      new THREE.Color("#f59e0b"),
    ];

    const sheets: SheetMeta[] = [];
    for (let i = 0; i < sheetCount; i++) {
      const solarCol = solarSheetColors[i % solarSheetColors.length];
      const prismaCol = prismaSheetColors[i % prismaSheetColors.length];
      const mat = new THREE.MeshPhysicalMaterial({
        color: atmosphereRef.current === "prisma" ? prismaCol.clone() : solarCol.clone(),
        roughness: 0.25,
        metalness: 0.08,
        transmission: 0.25,
        transparent: true,
        opacity: atmosphereRef.current === "prisma" ? 0.34 : 0.52,
        side: THREE.DoubleSide,
        iridescence: 0.65,
        iridescenceIOR: 1.3,
      });

      const mesh = new THREE.Mesh(sheetGeom, mat);
      const spreadX = (Math.random() - 0.5) * 14;
      const spreadY = (Math.random() - 0.5) * 10;
      const spreadZ = -1.5 - Math.random() * 5.2;
      const scale = 0.55 + Math.random() * 0.75;

      mesh.position.set(spreadX, spreadY, spreadZ);
      mesh.scale.setScalar(scale);
      mesh.rotation.set(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI
      );

      sheetGroup.add(mesh);
      sheets.push({
        mesh,
        mat,
        basePos: new THREE.Vector3(spreadX, spreadY, spreadZ),
        rotSpeed: new THREE.Vector3(
          (Math.random() - 0.5) * 0.35,
          (Math.random() - 0.5) * 0.45,
          (Math.random() - 0.5) * 0.25
        ),
        phase: Math.random() * Math.PI * 2,
        depthFactor: 0.5 + Math.random() * 1.1,
        solarColor: solarCol,
        prismaColor: prismaCol,
      });
    }

    // 3. Botanical Spores / Seed Particles
    const particleCount = window.innerWidth < 768 ? 75 : 135;
    const positions = new Float32Array(particleCount * 3);
    const scales = new Float32Array(particleCount);
    const colors = new Float32Array(particleCount * 3);
    const phases = new Float32Array(particleCount);

    const sporePalette = [
      new THREE.Color("#10b981"),
      new THREE.Color("#34d399"),
      new THREE.Color("#84cc16"),
      new THREE.Color("#fbbf24"),
      new THREE.Color("#22d3ee"),
    ];

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 16;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 2] = -0.5 - Math.random() * 6.5;
      scales[i] = 1.6 + Math.random() * 3.4;
      phases[i] = Math.random() * Math.PI * 2;
      const c = sporePalette[i % sporePalette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const particleGeom = new THREE.BufferGeometry();
    particleGeom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    particleGeom.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));
    particleGeom.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    particleGeom.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));

    const particleUniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uVelocity: { value: 0 },
      uPixelRatio: { value: dpr },
    };

    const particleMat = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_VERTEX_SHADER,
      fragmentShader: PARTICLE_FRAGMENT_SHADER,
      uniforms: particleUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(particleGeom, particleMat);
    scene.add(particles);

    // State trackers for smooth interpolation
    let targetMouseX = 0.5;
    let targetMouseY = 0.5;
    let currentMouseX = 0.5;
    let currentMouseY = 0.5;

    let lastScrollY = window.scrollY || 0;
    let scrollVelocity = 0;
    let smoothScrollProgress = 0;
    let smoothVelocity = 0;
    let smoothTheme = atmosphereRef.current === "prisma" ? 1 : 0;

    const handleScroll = () => {
      const y = window.scrollY || 0;
      const delta = y - lastScrollY;
      lastScrollY = y;
      scrollVelocity = THREE.MathUtils.clamp(scrollVelocity + delta * 0.015, -2.5, 2.5);
    };

    const handlePointerMove = (e: PointerEvent) => {
      targetMouseX = e.clientX / Math.max(window.innerWidth, 1);
      targetMouseY = 1.0 - e.clientY / Math.max(window.innerHeight, 1);
    };

    const handleResize = () => {
      if (!renderer) return;
      const w = window.innerWidth;
      const h = Math.max(window.innerHeight, 1);
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      auroraUniforms.uResolution.value.set(w, h);
      particleUniforms.uPixelRatio.value = nextDpr;
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglReady(false);
    };

    canvas.addEventListener("webglcontextlost", handleContextLost);
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("resize", handleResize);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        800
      );
      const rawProgress = (window.scrollY || 0) / maxScroll;

      smoothScrollProgress = THREE.MathUtils.lerp(smoothScrollProgress, rawProgress, 0.08);
      scrollVelocity = THREE.MathUtils.lerp(scrollVelocity, 0, 0.085);
      smoothVelocity = THREE.MathUtils.lerp(smoothVelocity, scrollVelocity, 0.14);

      currentMouseX = THREE.MathUtils.lerp(currentMouseX, targetMouseX, 0.06);
      currentMouseY = THREE.MathUtils.lerp(currentMouseY, targetMouseY, 0.06);

      const targetTheme = atmosphereRef.current === "prisma" ? 1 : 0;
      smoothTheme = THREE.MathUtils.lerp(smoothTheme, targetTheme, 0.06);

      // Update uniforms
      const motionSpeed = prefersReducedMotion ? 0.15 : 1.0;
      auroraUniforms.uTime.value = elapsed * motionSpeed;
      auroraUniforms.uScroll.value = smoothScrollProgress;
      auroraUniforms.uVelocity.value = smoothVelocity;
      auroraUniforms.uTheme.value = smoothTheme;
      auroraUniforms.uMouse.value.set(currentMouseX, currentMouseY);

      particleUniforms.uTime.value = elapsed * motionSpeed;
      particleUniforms.uScroll.value = smoothScrollProgress;
      particleUniforms.uVelocity.value = smoothVelocity;

      // Camera responds smoothly to scroll angle & pointer parallax
      camera.position.x = (currentMouseX - 0.5) * 0.85;
      camera.position.y = (currentMouseY - 0.5) * 0.55 - smoothScrollProgress * 1.4;
      camera.position.z = 8.5 - smoothScrollProgress * 1.15 - Math.abs(smoothVelocity) * 0.25;
      camera.rotation.z = smoothScrollProgress * 0.12 + smoothVelocity * 0.035;
      camera.rotation.x = (currentMouseY - 0.5) * 0.08 - smoothScrollProgress * 0.09;
      camera.rotation.y = -(currentMouseX - 0.5) * 0.1;

      // Animate floating recycled sheets reacting to scroll + velocity
      const targetOpacity = THREE.MathUtils.lerp(0.48, 0.34, smoothTheme);
      for (let i = 0; i < sheets.length; i++) {
        const s = sheets[i];
        const scrollWave = smoothScrollProgress * 6.5 * s.depthFactor;
        const wrappedY =
          ((((s.basePos.y + scrollWave + elapsed * 0.18 * motionSpeed + 6) % 12) + 12) % 12) - 6;

        s.mesh.position.y = wrappedY - smoothVelocity * 0.28 * s.depthFactor;
        s.mesh.position.x =
          s.basePos.x +
          Math.sin(elapsed * 0.45 * motionSpeed + s.phase) * 0.45 +
          (currentMouseX - 0.5) * 0.55 * s.depthFactor;

        const velSpin = 1 + Math.abs(smoothVelocity) * 1.6;
        s.mesh.rotation.x += s.rotSpeed.x * dt * velSpin * motionSpeed;
        s.mesh.rotation.y += s.rotSpeed.y * dt * velSpin * motionSpeed;
        s.mesh.rotation.z += s.rotSpeed.z * dt * motionSpeed;

        const targetScale = (0.72 + Math.sin(s.phase + smoothScrollProgress * 4.0) * 0.16) *
          (1 + Math.min(Math.abs(smoothVelocity) * 0.08, 0.22));
        s.mesh.scale.setScalar(targetScale);

        s.mat.color.copy(s.solarColor).lerp(s.prismaColor, smoothTheme);
        s.mat.opacity = targetOpacity;
      }

      renderer?.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("resize", handleResize);

      auroraGeom.dispose();
      auroraMat.dispose();
      sheetGeom.dispose();
      sheets.forEach((s) => s.mat.dispose());
      particleGeom.dispose();
      particleMat.dispose();
      renderer?.dispose();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden transition-colors duration-700"
    >
      {/* Editorial CSS backdrop & subtle architectural grid fallback */}
      <div
        className={`editorial-grid-bg absolute inset-0 transition-opacity duration-700 ${
          atmosphere === "prisma" ? "opacity-90" : "opacity-80"
        }`}
      />
      <div
        className="absolute inset-0 transition-all duration-700"
        style={{
          background:
            atmosphere === "prisma"
              ? "radial-gradient(circle at 22% 20%, rgba(16,185,129,0.16), transparent 45%), radial-gradient(circle at 80% 74%, rgba(6,182,212,0.14), transparent 50%), radial-gradient(circle at 52% 48%, rgba(245,158,11,0.08), transparent 55%)"
              : "radial-gradient(circle at 20% 18%, rgba(16,185,129,0.12), transparent 48%), radial-gradient(circle at 82% 72%, rgba(245,158,11,0.10), transparent 52%)",
        }}
      />

      {webglReady && (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full"
        />
      )}
    </div>
  );
}
