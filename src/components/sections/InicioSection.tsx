"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  ChevronDown,
  Leaf,
  MapPin,
  Package,
  Pause,
  Play,
  QrCode,
  Recycle,
  Scale,
  Sparkles,
  Sprout,
  Sun,
  Users,
} from "lucide-react";
import {
  BlurText,
  Magnet,
  SplitText,
} from "@/components/motion/ReactBitsText";
import { Carousel3DCylinder } from "@/components/three/Carousel3DCylinder";
import { Hero3DArtifact } from "@/components/three/Hero3DArtifact";
import { LiquidSurface } from "@/components/ui/LiquidSurface";
import { useApp } from "@/context/AppContext";
import { SEED_SPECIES } from "@/data/seeds";
import { cn, getEcoPuntos, pointsToSoles } from "@/lib/utils";
import type { SeedSpecies } from "@/types";

const CIRCULAR_STEPS = [
  {
    step: "01",
    title: "Acopio en Campus",
    desc: "Separa tus apuntes, impresiones y evaluaciones en desuso. Cada 200 hojas equivalen a 1 kg.",
    badge: "200 hojas = 1 kg",
    icon: Recycle,
  },
  {
    step: "02",
    title: "Pase QR & Pesaje",
    desc: "Genera tu pase digital desde la calculadora y valídalo en cualquiera de nuestras 4 Eco-Estaciones.",
    badge: "+100 Eco-Puntos / kg",
    icon: QrCode,
  },
  {
    step: "03",
    title: "Supraciclaje Studio",
    desc: "Transformamos la fibra en libretas Kuskalla, portalápices y láminas con semillas vivas andinas.",
    badge: "12 L agua ahorrada / kg",
    icon: Package,
  },
  {
    step: "04",
    title: "Canje & Germinación",
    desc: "Canjea hasta 50% de descuento en tienda y siembra tu papel al terminar el ciclo académico.",
    badge: "Muña · Manzanilla · Huacatay",
    icon: Sprout,
  },
];

function getGerminationPhase(day: number, species: SeedSpecies): {
  title: string;
  hint: string;
  progress: number;
} {
  const progress = Math.round((day / 10) * 100);
  if (day <= 2) {
    return {
      title: "Hidratación de Fibra",
      hint: "La pulpa reciclada retiene la humedad inicial y ablanda la cubierta de la semilla.",
      progress,
    };
  }
  if (day <= 4) {
    return {
      title: "Activación Radicular",
      hint: "Emerge la radícula primaria anclándose al papel biodegradable y la tierra.",
      progress,
    };
  }
  if (day < species.minDays) {
    return {
      title: "Emergencia de Cotiledones",
      hint: `El brote verde rompe la superficie buscando luz solar indirecta (${species.waterNeed}).`,
      progress,
    };
  }
  if (day < species.maxDays) {
    return {
      title: "¡Germinación Activa!",
      hint: `Dentro de la ventana óptima (${species.daysToSprout}). Se desarrollan hojas verdaderas de ${species.name}.`,
      progress,
    };
  }
  return {
    title: "Plántula Lista para Maceta",
    hint: `Brote vigoroso con aroma ${species.aroma.toLowerCase()}. Lista para trasplante definitivo.`,
    progress,
  };
}

function SproutVisualizer({
  species,
  day,
  isPrisma,
}: {
  species: SeedSpecies;
  day: number;
  isPrisma: boolean;
}) {
  const growth = (day - 1) / 9; // 0.0 -> 1.0
  const stemHeight = Math.max(0, (day - 2) * 16); // up to ~128px
  const leafScale = day >= 4 ? Math.min(1.15, (day - 3) * 0.17) : 0;
  const flowerScale = day >= species.minDays ? Math.min(1, (day - species.minDays + 1) * 0.35) : 0;
  const rootDepth = day >= 2 ? Math.min(48, (day - 1) * 6) : 4;

  const petalColor =
    species.id === "manzanilla"
      ? "#fef08a"
      : species.id === "huacatay"
        ? "#bef264"
        : "#6ee7b7";

  return (
    <div
      className={cn(
        "relative flex h-60 w-full items-center justify-center overflow-hidden rounded-2xl border border-[var(--glass-border)] sm:h-64",
        isPrisma
          ? "bg-gradient-to-b from-[#071612] via-[#0a1d17] to-[#111915]"
          : "bg-gradient-to-b from-[#e8f5ee] via-[#f2f6ee] to-[#e7dfd1]"
      )}
    >
      {/* Day indicator & optimal window badge */}
      <div className="absolute top-3 right-3 left-3 flex items-center justify-between gap-2">
        <span className="apple-liquid-inset rounded-full px-3 py-1 font-mono text-xs font-extrabold text-[var(--text-primary)]">
          DÍA {String(day).padStart(2, "0")} / 10
        </span>
        {day >= species.minDays && (
          <span
            className="rounded-full px-2.5 py-1 text-[11px] font-extrabold text-white shadow"
            style={{ backgroundColor: species.accentHex }}
          >
            ¡Germinación Exitosa!
          </span>
        )}
      </div>

      {/* Botanical SVG Stage */}
      <svg
        viewBox="0 0 320 220"
        className="h-full w-full max-w-[340px]"
        aria-label={`Simulación de crecimiento día ${day} de ${species.name}`}
      >
        {/* Soft aura */}
        <circle
          cx="160"
          cy="115"
          r={45 + growth * 45}
          fill={species.accentHex}
          opacity={0.08 + growth * 0.12}
        />

        {/* Soil horizon */}
        <path
          d="M 24 162 Q 160 152 296 162 L 296 220 L 24 220 Z"
          fill={isPrisma ? "#1d1814" : "#78553a"}
          opacity="0.9"
        />

        {/* Recycled paper sheet layer buried at top of soil */}
        <path
          d="M 62 158 Q 160 150 258 158 L 250 167 Q 160 160 70 167 Z"
          fill={isPrisma ? "#d6d3c9" : "#f5f2e8"}
          opacity={Math.max(0.28, 0.92 - growth * 0.55)}
        />

        {/* Moisture droplets in early days */}
        {day <= 4 && (
          <g fill="#38bdf8" opacity="0.8">
            <circle cx="132" cy="142" r="3" />
            <circle cx="186" cy="138" r="2.5" />
            <circle cx="160" cy="147" r="3.5" />
          </g>
        )}

        {/* Roots expanding underground */}
        <g
          stroke={isPrisma ? "#d6d3c9" : "#e7e5e4"}
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        >
          <path d={`M 160 162 Q 156 ${162 + rootDepth * 0.5} ${150 - growth * 12} ${162 + rootDepth}`} />
          {day >= 3 && (
            <path d={`M 160 164 Q 168 ${164 + rootDepth * 0.55} ${176 + growth * 14} ${164 + rootDepth * 0.85}`} />
          )}
          {day >= 5 && (
            <path d={`M 160 170 Q 158 ${170 + rootDepth * 0.4} 162 ${168 + rootDepth}`} />
          )}
        </g>

        {/* Seed */}
        <ellipse
          cx="160"
          cy="159"
          rx={6 + Math.min(3, day * 0.4)}
          ry={4 + Math.min(2, day * 0.25)}
          fill={species.accentHex}
        />

        {/* Growing Stem */}
        {stemHeight > 0 && (
          <path
            d={`M 160 158 Q ${157 - growth * 4} ${158 - stemHeight * 0.5} 160 ${158 - stemHeight}`}
            stroke={species.accentHex}
            strokeWidth={3.5 + growth * 1.8}
            strokeLinecap="round"
            fill="none"
          />
        )}

        {/* Cotyledons / True Leaves */}
        {leafScale > 0 && (
          <g
            transform={`translate(160, ${158 - stemHeight * 0.72}) scale(${leafScale})`}
          >
            <path
              d="M 0 0 C -18 -14 -42 -10 -46 6 C -26 14 -8 10 0 0 Z"
              fill={species.accentHex}
            />
            <path
              d="M 0 0 C 18 -14 42 -10 46 6 C 26 14 8 10 0 0 Z"
              fill={species.accentHex}
              opacity="0.9"
            />
          </g>
        )}

        {/* Upper True Leaves */}
        {day >= 6 && (
          <g
            transform={`translate(160, ${158 - stemHeight * 0.94}) scale(${Math.min(
              1.1,
              (day - 5) * 0.22
            )})`}
          >
            <path
              d="M 0 0 C -14 -20 -36 -18 -38 -2 C -22 8 -6 6 0 0 Z"
              fill="#22c55e"
            />
            <path
              d="M 0 0 C 14 -20 36 -18 38 -2 C 22 8 6 6 0 0 Z"
              fill="#34d399"
            />
          </g>
        )}

        {/* Blooming Crown / Aromatic Tip */}
        {flowerScale > 0 && (
          <g
            transform={`translate(160, ${158 - stemHeight - 4}) scale(${flowerScale})`}
          >
            <circle cx="-8" cy="-4" r="5.5" fill={petalColor} />
            <circle cx="8" cy="-4" r="5.5" fill={petalColor} />
            <circle cx="0" cy="-10" r="5.5" fill={petalColor} />
            <circle cx="-5" cy="4" r="5" fill={petalColor} />
            <circle cx="5" cy="4" r="5" fill={petalColor} />
            <circle cx="0" cy="-2" r="5.5" fill="#f59e0b" />
          </g>
        )}
      </svg>
    </div>
  );
}

export function InicioSection() {
  const {
    currentUser,
    atmosphere,
    setAtmosphere,
    toggleAtmosphere,
    globalMetrics,
    products,
    webConfig,
    addToCart,
    setActiveSection,
    setAuthTab,
    setIsAuthModalOpen,
  } = useApp();

  const isPrisma = atmosphere === "prisma";
  const userPts = getEcoPuntos(currentUser);

  const [selectedSpeciesId, setSelectedSpeciesId] = useState<SeedSpecies["id"]>("muna");
  const [germinationDay, setGerminationDay] = useState<number>(7);
  const [isAutoPlayingLab, setIsAutoPlayingLab] = useState<boolean>(false);

  const bentoRef = useRef<HTMLDivElement>(null);

  const selectedSpecies = useMemo(
    () => SEED_SPECIES.find((s) => s.id === selectedSpeciesId) ?? SEED_SPECIES[0],
    [selectedSpeciesId]
  );

  const phaseInfo = useMemo(
    () => getGerminationPhase(germinationDay, selectedSpecies),
    [germinationDay, selectedSpecies]
  );

  // GSAP ScrollTrigger staggered entrance for Banda 2 Bento Impact cards
  useEffect(() => {
    if (typeof window === "undefined" || !bentoRef.current) return;
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>(".bento-impact-card");
      if (cards.length > 0) {
        gsap.from(cards, {
          y: 26,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: bentoRef.current,
            start: "top 86%",
            once: true,
          },
        });
      }
    }, bentoRef);

    return () => ctx.revert();
  }, []);

  // Optional auto-play cycle in Germination Lab
  useEffect(() => {
    if (!isAutoPlayingLab) return;
    const timer = setInterval(() => {
      setGerminationDay((d) => (d >= 10 ? 1 : d + 1));
    }, 900);
    return () => clearInterval(timer);
  }, [isAutoPlayingLab]);

  const handleSpotlightMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
  };

  const scrollToImpact = () => {
    const el = document.getElementById("banda-vitrina") ?? document.getElementById("banda-impacto");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="relative w-full overflow-x-hidden">
      {/* =================================================================== */}
      {/* BANDA 1: HERO 3D EDITORIAL STUDIO                                   */}
      {/* =================================================================== */}
      <section className="editorial-grid-bg relative flex min-h-[calc(100vh-1rem)] flex-col justify-between pt-24 pb-8 sm:pt-28 sm:pb-10">
        <div className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-6 lg:px-8">
          {/* Left Asymmetric Editorial Column */}
          <div className="relative z-10 space-y-6 lg:col-span-6">
            {webConfig.heroAnnouncement && (
              <div className="apple-liquid-glass flex items-center gap-2 rounded-2xl border border-amber-500/35 px-4 py-2 text-xs font-bold text-[var(--text-primary)] shadow-sm">
                <Sparkles className="h-4 w-4 shrink-0 text-amber-500" />
                <span>{webConfig.heroAnnouncement}</span>
              </div>
            )}

            <div className="apple-liquid-glass inline-flex items-center gap-2.5 rounded-full px-4 py-1.5 text-[11px] font-bold tracking-widest uppercase">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
              <span className="text-[var(--text-muted)]">
                {webConfig.heroKicker}
              </span>
            </div>

            {/* Monumental Contrasted Editorial Typography */}
            <h1 className="text-4xl font-black leading-[0.98] tracking-tight sm:text-5xl md:text-6xl lg:text-[4.25rem]">
              <SplitText
                text="APUNTES HOY."
                as="span"
                triggerOnView={false}
                className="block"
              />
              <SplitText
                text="VIDA QUE FLORECE."
                as="span"
                delay={0.08}
                triggerOnView={false}
                className="mt-1 block"
                unitClassName="bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-500 bg-clip-text text-transparent"
              />
            </h1>

            {/* Personalized / Welcome Copy */}
            <div className="max-w-xl text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
              {currentUser ? (
                <BlurText triggerOnView={false} delay={0.1}>
                  Hola,{" "}
                  <strong className="text-[var(--text-primary)]">{currentUser.nombre}</strong>.
                  Tienes{" "}
                  <strong className="text-emerald-500">{userPts} Eco-Puntos</strong>{" "}
                  (equivalentes a{" "}
                  <strong className="text-[var(--text-primary)]">
                    S/ {pointsToSoles(userPts).toFixed(2)}
                  </strong>
                  ) listos para canjear en libretas y papel germinable o seguir sumando en campus.
                </BlurText>
              ) : (
                <BlurText
                  triggerOnView={false}
                  delay={0.1}
                  text="Transformamos el papel residual de la Universidad Continental Cusco en libretas artesanales y papel biodegradable con semillas nativas de Muña, Manzanilla y Huacatay. Regístrate y recibe +50 Eco-Puntos de bienvenida."
                />
              )}
            </div>

            {/* Architectural Apple Liquid Glass KPI Strip */}
            <LiquidSurface
              variant="widget"
              borderRadius={24}
              interactiveLight
              innerClassName="grid grid-cols-1 divide-y divide-[var(--glass-border)] sm:grid-cols-3 sm:divide-x sm:divide-y-0"
            >
              <div className="px-4 py-3.5">
                <span className="block text-[10px] font-bold tracking-widest uppercase text-[var(--text-muted)]">
                  {currentUser ? "Tu Saldo Actual" : "+50 Pts Bienvenida"}
                </span>
                <span className="mt-0.5 block text-base font-black text-emerald-500 sm:text-lg">
                  {currentUser
                    ? `${userPts} Pts · S/ ${pointsToSoles(userPts).toFixed(2)}`
                    : "Bono Registro"}
                </span>
              </div>
              <div className="px-4 py-3.5">
                <span className="block text-[10px] font-bold tracking-widest uppercase text-[var(--text-muted)]">
                  Conversión Tienda
                </span>
                <span className="mt-0.5 block text-base font-black sm:text-lg">
                  100 Pts = S/ 0.50
                </span>
              </div>
              <div className="px-4 py-3.5">
                <span className="block text-[10px] font-bold tracking-widest uppercase text-[var(--text-muted)]">
                  Campus Angostura
                </span>
                <span className="mt-0.5 block text-base font-black text-amber-500 sm:text-lg">
                  4 Eco-Estaciones
                </span>
              </div>
            </LiquidSurface>

            {/* Magnetic Action CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              {currentUser ? (
                <Magnet>
                  <button
                    type="button"
                    onClick={() => setActiveSection("entrega")}
                    className="inline-flex cursor-pointer items-center gap-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-3.5 text-sm font-extrabold text-white shadow-xl shadow-emerald-500/25 transition hover:brightness-110"
                  >
                    <Recycle className="h-4 w-4" />
                    <span>Entregar Papel +Pts</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </Magnet>
              ) : (
                <Magnet>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthTab("registro");
                      setIsAuthModalOpen(true);
                    }}
                    className="inline-flex cursor-pointer items-center gap-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-3.5 text-sm font-extrabold text-white shadow-xl shadow-emerald-500/25 transition hover:brightness-110"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>Crear Cuenta (+50 Pts)</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </Magnet>
              )}

              <Magnet>
                <button
                  type="button"
                  onClick={() => setActiveSection("productos")}
                  className="frosted-capsule inline-flex cursor-pointer items-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-extrabold transition hover:border-emerald-500 hover:text-emerald-500"
                >
                  <Package className="h-4 w-4" />
                  <span>Ver Productos</span>
                </button>
              </Magnet>
            </div>
          </div>

          {/* Right Interactive 3D Artifact Stage */}
          <div className="relative flex flex-col items-center justify-center lg:col-span-6">
            <Hero3DArtifact atmosphere={atmosphere} onCycleClick={toggleAtmosphere} />
          </div>
        </div>

        {/* Hero Base Bar: Apple Liquid Glass Segmented Switcher + Scroll Cue */}
        <div className="mx-auto mt-8 flex w-full max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8 md:pr-48">
          {/* Segmented Atmosphere Control (QuickLiquid + Droplet Lens) */}
          <LiquidSurface
            variant="capsule"
            interactiveLight
            borderRadius={999}
            innerClassName="inline-flex items-center p-1"
          >
            <div role="group" aria-label="Selector de atmósfera visual" className="inline-flex items-center">
              <button
                type="button"
                onClick={() => setAtmosphere("solar")}
                className={cn(
                  "relative flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-extrabold transition",
                  atmosphere === "solar"
                    ? "text-[#0d1f16]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                )}
              >
                {atmosphere === "solar" && (
                  <motion.span
                    layoutId="heroAtmosphereSegment"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    className="apple-liquid-lens absolute inset-0 rounded-full"
                  />
                )}
                <Sun className="relative z-10 h-3.5 w-3.5 text-amber-500" />
                <span className="relative z-10">☀️ Solar</span>
              </button>

              <button
                type="button"
                onClick={() => setAtmosphere("prisma")}
                className={cn(
                  "relative flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-extrabold transition",
                  atmosphere === "prisma"
                    ? "text-white"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                )}
              >
                {atmosphere === "prisma" && (
                  <motion.span
                    layoutId="heroAtmosphereSegment"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    className="apple-liquid-lens absolute inset-0 rounded-full"
                  />
                )}
                <span className="relative z-10">◈ Prisma 3D</span>
              </button>
            </div>
          </LiquidSurface>

          {/* Scroll to Explore Cue */}
          <button
            type="button"
            onClick={scrollToImpact}
            className="group flex cursor-pointer items-center gap-2.5 text-[11px] font-bold tracking-[0.22em] uppercase text-[var(--text-muted)] transition hover:text-emerald-500"
          >
            <span>SCROLL TO EXPLORE</span>
            <span className="apple-liquid-lens flex h-8 w-8 items-center justify-center rounded-full transition group-hover:scale-110">
              <ChevronDown className="h-3.5 w-3.5 animate-bounce" />
            </span>
          </button>
        </div>
      </section>

      {/* Kinetic Editorial Marquee Ribbon */}
      <div className="apple-liquid-inset relative overflow-hidden border-x-0 py-3">
        <div className="animate-marquee flex w-max items-center gap-8 whitespace-nowrap font-mono text-xs font-bold tracking-widest uppercase text-[var(--text-muted)]">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-8">
              <span className="text-emerald-500">200 HOJAS = 1 KG RECUPERADO</span>
              <span>·</span>
              <span>1 KG = 100 ECO-PUNTOS</span>
              <span>·</span>
              <span className="text-cyan-500">12 LITROS DE AGUA AHORRADA</span>
              <span>·</span>
              <span className="text-amber-500">100 PTS = S/ 0.50 EN TIENDA</span>
              <span>·</span>
              <span>MUÑA · MANZANILLA · HUACATAY</span>
              <span>·</span>
              <span>UC CUSCO ANGOSTURA</span>
              <span>·</span>
            </div>
          ))}
        </div>
      </div>

      {/* =================================================================== */}
      {/* BANDA 2: CARRUSEL 3D CILÍNDRICO                                     */}
      {/* =================================================================== */}
      <section
        id="banda-vitrina"
        className="mx-auto w-full max-w-7xl scroll-mt-20 px-4 py-14 sm:px-6 sm:py-20 lg:px-8"
      >
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="text-xs font-bold tracking-widest uppercase text-emerald-500">
              02 / Vitrina 3D Interactiva
            </span>
            <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
              Colección Artesanal UC Cusco
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[var(--text-muted)]">
              Arrastra el cilindro 3D o usa la cápsula inferior para explorar nuestros {products.length} productos
              y añadirlos al instante.
            </p>
          </div>

          <Magnet>
            <button
              type="button"
              onClick={() => setActiveSection("productos")}
              className="inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-emerald-500 px-5 py-3 text-xs font-extrabold text-white shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400 sm:text-sm"
            >
              <span>Explorar Catálogo Completo</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </Magnet>
        </div>

        <Carousel3DCylinder
          products={products}
          onAddToCart={(product) => addToCart(product, 1)}
          onSelectProduct={() => setActiveSection("productos")}
        />
      </section>

      {/* =================================================================== */}
      {/* BANDA 3: BENTO IMPACTO + LABORATORIO DE GERMINACIÓN                 */}
      {/* =================================================================== */}
      <section
        id="banda-impacto"
        ref={bentoRef}
        className="mx-auto w-full max-w-7xl scroll-mt-20 px-4 py-12 sm:px-6 sm:py-20 lg:px-8"
      >
        <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="text-xs font-bold tracking-widest uppercase text-emerald-500">
              03 / Impacto Real &amp; Ciencia Botánica
            </span>
            <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
              Métricas del Campus &amp; Laboratorio Vivo
            </h2>
          </div>
          <div className="frosted-capsule inline-flex items-center gap-2 self-start rounded-full px-4 py-2 text-xs font-bold md:self-auto">
            <Users className="h-4 w-4 text-emerald-500" />
            <span>{globalMetrics.activeUsers} miembros activos en UC Cusco</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Single Focused Paper Recycled Metric (editable in Admin) */}
          <div className="lg:col-span-5">
            <LiquidSurface
              variant="panel"
              borderRadius={28}
              interactiveLight
              className="bento-impact-card h-full"
              innerClassName="spotlight-card flex h-full flex-col justify-between p-6 sm:p-8"
            >
              <div
                onMouseMove={handleSpotlightMove}
                className="flex h-full flex-col justify-between gap-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-emerald-500">
                      <Recycle className="h-3.5 w-3.5" />
                      <span>Impacto Real UC Cusco</span>
                    </span>
                    <h3 className="mt-3 text-xl font-extrabold sm:text-2xl">
                      Cantidad de Papel Reciclado
                    </h3>
                  </div>
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-500">
                    <Scale className="h-6 w-6" />
                  </span>
                </div>

                <div className="py-4">
                  <p className="text-5xl font-black tracking-tight text-emerald-500 sm:text-6xl">
                    {globalMetrics.totalKg.toFixed(1)}{" "}
                    <span className="text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
                      kg
                    </span>
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">
                    Total de papel reciclado y recuperado dentro de nuestro campus universitario para transformarlo en papel plantable y libretas artesanales.
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-[var(--glass-border)] pt-4 text-xs">
                  <span className="font-semibold text-[var(--text-muted)]">
                    200 hojas recuperadas = 1 kg
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveSection("entrega")}
                    className="inline-flex cursor-pointer items-center gap-1 font-extrabold text-emerald-500 hover:underline"
                  >
                    <span>Sumar papel</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </LiquidSurface>
          </div>

          {/* Right: Interactive Germination Lab (Apple Liquid Glass Panel) */}
          <LiquidSurface
            variant="panel"
            borderRadius={28}
            className="bento-impact-card lg:col-span-7"
            innerClassName="p-5 sm:p-7"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase text-emerald-500">
                  <Sprout className="h-3.5 w-3.5" />
                  <span>Laboratorio Interactivo de Germinación</span>
                </span>
                <h3 className="mt-1 text-xl font-extrabold sm:text-2xl">
                  Simula tu Papel Plantable (Día 1 → Día 10)
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setIsAutoPlayingLab((p) => !p)}
                className="inline-flex cursor-pointer items-center gap-1.5 self-start rounded-full border border-[var(--glass-border)] px-3.5 py-1.5 text-xs font-bold transition hover:border-emerald-500 sm:self-auto"
              >
                {isAutoPlayingLab ? (
                  <>
                    <Pause className="h-3.5 w-3.5 text-amber-500" />
                    <span>Pausar ciclo</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 text-emerald-500" />
                    <span>Animar brote</span>
                  </>
                )}
              </button>
            </div>

            {/* Species Selector Pills */}
            <div className="mt-5 flex flex-wrap gap-2">
              {SEED_SPECIES.map((sp) => {
                const active = sp.id === selectedSpecies.id;
                return (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => setSelectedSpeciesId(sp.id)}
                    className={cn(
                      "cursor-pointer rounded-full border px-4 py-1.5 text-xs font-extrabold transition",
                      active
                        ? "border-transparent text-white shadow-md"
                        : "border-[var(--glass-border)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    )}
                    style={active ? { backgroundColor: sp.accentHex } : undefined}
                  >
                    {sp.name}
                  </button>
                );
              })}
            </div>

            {/* Visualizer + Controls Grid */}
            <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-12">
              <div className="md:col-span-6">
                <SproutVisualizer
                  species={selectedSpecies}
                  day={germinationDay}
                  isPrisma={isPrisma}
                />
              </div>

              <div className="flex flex-col justify-between space-y-4 md:col-span-6">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      Evolución temporal
                    </span>
                    <span className="font-mono text-xs font-bold text-emerald-500">
                      {phaseInfo.progress}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    step={1}
                    value={germinationDay}
                    onChange={(e) => {
                      setIsAutoPlayingLab(false);
                      setGerminationDay(Number(e.target.value));
                    }}
                    aria-label="Deslizador de días de germinación"
                    className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-full bg-emerald-500/25 accent-emerald-500"
                  />
                  <div className="mt-1 flex justify-between text-[10px] font-semibold text-[var(--text-muted)]">
                    <span>Día 1</span>
                    <span>Día 5</span>
                    <span>Día 10</span>
                  </div>
                </div>

                <div
                  className={cn(
                    "rounded-2xl border p-3.5",
                    isPrisma
                      ? "border-emerald-500/20 bg-black/30"
                      : "border-emerald-950/10 bg-white/60"
                  )}
                >
                  <p className="text-sm font-extrabold" style={{ color: selectedSpecies.accentHex }}>
                    {phaseInfo.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                    {phaseInfo.hint}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="rounded-xl border border-[var(--glass-border)] px-3 py-2">
                    <span className="block text-[var(--text-muted)]">Especie</span>
                    <strong className="italic">{selectedSpecies.scientificName}</strong>
                  </div>
                  <div className="rounded-xl border border-[var(--glass-border)] px-3 py-2">
                    <span className="block text-[var(--text-muted)]">Ventana brote</span>
                    <strong>{selectedSpecies.daysToSprout}</strong>
                  </div>
                  <div className="col-span-2 rounded-xl border border-[var(--glass-border)] px-3 py-2">
                    <span className="block text-[var(--text-muted)]">Beneficio &amp; Aroma</span>
                    <strong>
                      {selectedSpecies.aroma} · {selectedSpecies.benefits}
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          </LiquidSurface>
        </div>
      </section>

      {/* =================================================================== */}
      {/* BANDA 4: CICLO CIRCULAR UC CUSCO + FOOTER ELEGANTE                  */}
      {/* =================================================================== */}
      <section className="mx-auto w-full max-w-7xl px-4 pt-12 pb-28 sm:px-6 md:pb-16 lg:px-8">
        <div className="mb-8 max-w-2xl">
          <span className="text-xs font-bold tracking-widest uppercase text-emerald-500">
            04 / Arquitectura Circular
          </span>
          <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
            Cómo funciona el Ciclo Circular UC Cusco
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CIRCULAR_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                onMouseMove={handleSpotlightMove}
                className="spotlight-card frosted-capsule flex flex-col justify-between rounded-3xl p-6"
              >
                <div className="relative z-10">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-black text-emerald-500">
                      PASO {item.step}
                    </span>
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-500">
                      <Icon className="h-5 w-5" />
                    </span>
                  </div>
                  <h3 className="mt-5 text-lg font-extrabold">{item.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">
                    {item.desc}
                  </p>
                </div>

                <span className="relative z-10 mt-5 inline-block self-start rounded-full border border-[var(--glass-border)] px-3 py-1 text-[11px] font-bold text-emerald-500">
                  {item.badge}
                </span>
              </div>
            );
          })}
        </div>

        {/* Nuestras Redes Oficiales (TikTok, Instagram, Facebook) */}
        <LiquidSurface
          variant="panel"
          borderRadius={32}
          interactiveLight
          className="mt-16"
          innerClassName="p-6 sm:p-8"
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <span className="text-xs font-bold tracking-widest uppercase text-emerald-500">
                05 / Comunidad &amp; Novedades
              </span>
              <h2 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">
                Nuestras Redes
              </h2>
              <p className="mt-2 text-sm text-[var(--text-muted)]">
                Sigue nuestras jornadas de reciclaje en Campus Angostura, ferias circulares, tutoriales de siembra de papel plantable y lanzamientos exclusivos.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:w-auto lg:min-w-[560px]">
              {/* TikTok */}
              <a
                href={webConfig.socialTikTok || "https://www.tiktok.com/@papelconproposito.uc"}
                target="_blank"
                rel="noopener noreferrer"
                className="frosted-capsule group flex items-center gap-3 rounded-2xl p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-500/50"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-neutral-900 text-white shadow-md transition-transform group-hover:scale-105">
                  <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                  </svg>
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-extrabold">TikTok</p>
                  <p className="text-[11px] font-medium text-[var(--text-muted)]">
                    Videos &amp; retos
                  </p>
                </div>
              </a>

              {/* Instagram */}
              <a
                href={webConfig.socialInstagram || "https://www.instagram.com/papelconproposito.uc/"}
                target="_blank"
                rel="noopener noreferrer"
                className="frosted-capsule group flex items-center gap-3 rounded-2xl p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-pink-500/50"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 text-white shadow-md transition-transform group-hover:scale-105">
                  <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth="2" aria-hidden="true">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                  </svg>
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-extrabold">Instagram</p>
                  <p className="text-[11px] font-medium text-[var(--text-muted)]">
                    Fotos &amp; reels
                  </p>
                </div>
              </a>

              {/* Facebook */}
              <a
                href={webConfig.socialFacebook || "https://www.facebook.com/papelconproposito.uc"}
                target="_blank"
                rel="noopener noreferrer"
                className="frosted-capsule group flex items-center gap-3 rounded-2xl p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-500/50"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#1877F2] text-white shadow-md transition-transform group-hover:scale-105">
                  <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
                    <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.7V4.9c-.3 0-1.3-.1-2.5-.1-2.4 0-4.1 1.5-4.1 4.2V11H7.5v3h2.7v8h3.3z" />
                  </svg>
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-extrabold">Facebook</p>
                  <p className="text-[11px] font-medium text-[var(--text-muted)]">
                    Comunidad UC
                  </p>
                </div>
              </a>
            </div>
          </div>
        </LiquidSurface>

        {/* Elegant Apple Liquid Glass Studio Footer */}
        <LiquidSurface
          variant="panel"
          borderRadius={32}
          className="mt-8"
          innerClassName="p-6 sm:p-8"
        >
        <footer>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
            <div className="space-y-3 md:col-span-5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500 text-white">
                  <Leaf className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-black tracking-tight">Papel con Propósito</p>
                  <p className="text-[11px] font-semibold text-emerald-500">
                    Universidad Continental · Campus Cusco
                  </p>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                Plataforma estudiantil de supraciclaje y papel plantable. Convertimos residuos
                académicos en herramientas útiles con semillas nativas cusqueñas.
              </p>
              <p className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                <MapPin className="h-3.5 w-3.5 text-emerald-500" />
                <span>Sector Angostura Km. 10 (Carretera Cusco - San Jerónimo)</span>
              </p>
            </div>

            <div className="space-y-2 md:col-span-3">
              <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-500">
                Navegación
              </p>
              <ul className="space-y-1.5 text-xs font-semibold">
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveSection("inicio")}
                    className="cursor-pointer hover:text-emerald-500"
                  >
                    Inicio 3D &amp; Germinación
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveSection("productos")}
                    className="cursor-pointer hover:text-emerald-500"
                  >
                    Catálogo &amp; Checkout
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveSection("entrega")}
                    className="cursor-pointer hover:text-emerald-500"
                  >
                    Calculadora &amp; Eco-Estaciones
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-2 md:col-span-4">
              <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-500">
                Reglas Oficiales de Canje
              </p>
              <div className="space-y-1 text-xs text-[var(--text-muted)]">
                <p>• 200 hojas = 1 kg de papel recuperado</p>
                <p>• 1 kg = 100 Eco-Puntos (12 L de agua ahorrada)</p>
                <p>• 100 Eco-Puntos = S/ 0.50 (máx. 50% en tienda)</p>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col items-start justify-between gap-2 border-t border-[var(--glass-border)] pt-4 text-[11px] text-[var(--text-muted)] sm:flex-row sm:items-center">
            <span>© 2026 Papel con Propósito · Equipo Fundador C505 UC Cusco</span>
            <span>Economía Circular &amp; Supraciclaje Universitario</span>
          </div>
        </footer>
        </LiquidSurface>
      </section>
    </div>
  );
}
