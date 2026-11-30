"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Clock,
  Compass,
  Droplets,
  ExternalLink,
  FileText,
  Lock,
  MapPin,
  Minus,
  Navigation,
  Plus,
  QrCode,
  Scale,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { LiquidSurface } from "@/components/ui/LiquidSurface";
import { CAMPUS_MAP_CONFIG, CAMPUS_STATIONS } from "@/data/stations";
import {
  cn,
  kgToWaterLiters,
  pointsToSoles,
  sheetsToKg,
  sheetsToPoints,
} from "@/lib/utils";
import type { CampusStation } from "@/types";

const SHEET_PRESETS = [100, 200, 500, 1000] as const;

export function EntregaSection() {
  const {
    currentUser,
    atmosphere,
    deliveries,
    registerPaperDelivery,
    validateDeliveryTicket,
    setActiveDeliveryVoucher,
    setAuthTab,
    setIsAuthModalOpen,
  } = useApp();

  const isPrisma = atmosphere === "prisma";

  const [hojas, setHojas] = useState<number>(200);
  const [confidencial, setConfidencial] = useState<boolean>(false);
  const [selectedStationId, setSelectedStationId] = useState<string>(CAMPUS_STATIONS[0].id);
  const [mapMode, setMapMode] = useState<"croquis" | "satelital">("croquis");
  const [isSubmittingTicket, setIsSubmittingTicket] = useState<boolean>(false);
  const [validatingId, setValidatingId] = useState<string | null>(null);
  const [ticketFilter, setTicketFilter] = useState<"todos" | "pendientes" | "validados">("todos");

  const selectedStation: CampusStation = useMemo(
    () => CAMPUS_STATIONS.find((s) => s.id === selectedStationId) ?? CAMPUS_STATIONS[0],
    [selectedStationId]
  );

  const kilos = useMemo(() => sheetsToKg(hojas), [hojas]);
  const puntos = useMemo(() => sheetsToPoints(hojas), [hojas]);
  const aguaLitros = useMemo(() => kgToWaterLiters(kilos), [kilos]);
  const solesEquiv = useMemo(() => pointsToSoles(puntos), [puntos]);

  const pendingCount = useMemo(
    () => deliveries.filter((d) => d.estado === "Pendiente de Validación en Recepción").length,
    [deliveries]
  );
  const validatedCount = useMemo(
    () => deliveries.filter((d) => d.estado === "Validado").length,
    [deliveries]
  );

  const filteredDeliveries = useMemo(() => {
    if (ticketFilter === "pendientes") {
      return deliveries.filter((d) => d.estado === "Pendiente de Validación en Recepción");
    }
    if (ticketFilter === "validados") {
      return deliveries.filter((d) => d.estado === "Validado");
    }
    return deliveries;
  }, [deliveries, ticketFilter]);

  const handleSpotlightMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
  };

  const handleGeneratePass = async () => {
    if (isSubmittingTicket) return;
    setIsSubmittingTicket(true);
    try {
      await registerPaperDelivery({
        hojas,
        puntoAcopio: selectedStation.name,
        confidencial,
      });
    } finally {
      setIsSubmittingTicket(false);
    }
  };

  const handleValidateTicket = async (idTicket: string) => {
    if (validatingId) return;
    setValidatingId(idTicket);
    try {
      await validateDeliveryTicket(idTicket);
    } finally {
      setValidatingId(null);
    }
  };

  const adjustSheets = (delta: number) => {
    setHojas((prev) => Math.min(1000, Math.max(20, prev + delta)));
  };

  return (
    <section className="relative mx-auto w-full max-w-7xl px-4 pb-32 pt-24 sm:px-6 md:pb-28 lg:px-8">
      {/* Header Editorial */}
      <div className="mb-10 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[var(--glass-border)] bg-[var(--glass-bg)] px-3.5 py-1.5 text-xs font-semibold tracking-wider uppercase text-emerald-500 backdrop-blur-md">
            <Scale className="h-3.5 w-3.5" />
            <span>Eco-Estaciones &amp; Trazabilidad · UC Cusco</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
            Entrega de Papel &amp;{" "}
            <span className="bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-500 bg-clip-text text-transparent">
              Calculadora de Impacto
            </span>
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
            Calcula tus Eco-Puntos al instante (200 hojas = 1 kg = 100 Eco-Puntos), elige una de
            las 4 Eco-Estaciones del campus Angostura y genera tu pase QR para validación en
            recepción.
          </p>
        </div>

        {/* User Balance Quick Chip (Apple Liquid Glass Capsule) */}
        <LiquidSurface
          variant="capsule"
          borderRadius={24}
          className="self-start lg:self-auto"
          innerClassName="flex flex-wrap items-center gap-3 px-4 py-3"
        >
          {currentUser ? (
            <>
              <div className="apple-liquid-inset flex h-10 w-10 items-center justify-center rounded-xl text-emerald-500">
                <Sparkles className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-[var(--text-muted)]">
                  Saldo de {currentUser.nombre}
                </p>
                <p className="text-base font-bold">
                  {currentUser.ecoPuntos} Eco-Puntos{" "}
                  <span className="text-xs font-semibold text-emerald-500">
                    (S/ {pointsToSoles(currentUser.ecoPuntos).toFixed(2)})
                  </span>
                </p>
              </div>
            </>
          ) : (
            <button
              type="button"
              onClick={() => {
                setAuthTab("registro");
                setIsAuthModalOpen(true);
              }}
              className="flex items-center gap-2.5 text-left text-sm font-semibold transition hover:text-emerald-500 cursor-pointer"
            >
              <Sparkles className="h-4 w-4 text-amber-500" />
              <span>Inicia sesión o regístrate (+50 Pts) para emitir tu QR</span>
            </button>
          )}
        </LiquidSurface>
      </div>

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* LEFT COLUMN: Interactive Paper Calculator (Apple Liquid Glass Panel) */}
        <div className="lg:col-span-5">
          <LiquidSurface
            variant="panel"
            borderRadius={28}
            onMouseMove={handleSpotlightMove}
            className="spotlight-card h-full"
            innerClassName="flex h-full flex-col justify-between p-6 sm:p-7"
          >
            <div className="relative z-10 space-y-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold tracking-widest uppercase text-emerald-500">
                    Paso 01 · Estimación
                  </span>
                  <h2 className="mt-1 text-xl font-bold sm:text-2xl">
                    Calculadora de Papel
                  </h2>
                </div>
                <span
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-semibold",
                    isPrisma
                      ? "bg-emerald-500/15 text-emerald-300"
                      : "bg-emerald-900/10 text-emerald-800"
                  )}
                >
                  200 hojas = 1 kg
                </span>
              </div>

              {/* Big Sheet Counter + Presets */}
              <div
                className={cn(
                  "rounded-2xl border p-5",
                  isPrisma
                    ? "border-emerald-500/20 bg-black/30"
                    : "border-emerald-950/10 bg-white/60"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Cantidad de hojas a entregar
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => adjustSheets(-20)}
                      aria-label="Restar 20 hojas"
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--glass-border)] transition hover:border-emerald-500 hover:text-emerald-500"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => adjustSheets(20)}
                      aria-label="Sumar 20 hojas"
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--glass-border)] transition hover:border-emerald-500 hover:text-emerald-500"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-4xl font-black tracking-tight text-emerald-500 sm:text-5xl">
                    {hojas}
                  </span>
                  <span className="text-sm font-semibold text-[var(--text-muted)]">
                    hojas Bond / apuntes
                  </span>
                </div>

                <div className="mt-4">
                  <input
                    type="range"
                    min={20}
                    max={1000}
                    step={10}
                    value={hojas}
                    onChange={(e) => setHojas(Number(e.target.value))}
                    aria-label="Selector de cantidad de hojas de papel"
                    className="h-2 w-full cursor-pointer appearance-none rounded-full bg-emerald-500/25 accent-emerald-500"
                  />
                  <div className="mt-1.5 flex justify-between text-[11px] font-medium text-[var(--text-muted)]">
                    <span>20 hojas</span>
                    <span>500 hojas</span>
                    <span>1000 hojas</span>
                  </div>
                </div>

                {/* Quick Presets */}
                <div className="mt-4 flex flex-wrap gap-2">
                  {SHEET_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setHojas(preset)}
                      className={cn(
                        "rounded-full border px-3 py-1 text-xs font-semibold transition",
                        hojas === preset
                          ? "border-emerald-500 bg-emerald-500 text-white shadow-sm"
                          : "border-[var(--glass-border)] text-[var(--text-muted)] hover:border-emerald-500/50 hover:text-[var(--text-primary)]"
                      )}
                    >
                      {preset} {preset === 200 ? "· 1 kg" : "hojas"}
                    </button>
                  ))}
                </div>
              </div>

              {/* 4 Live Calculated KPIs */}
              <div className="grid grid-cols-2 gap-3">
                <div
                  className={cn(
                    "rounded-2xl border p-3.5",
                    isPrisma
                      ? "border-emerald-500/20 bg-emerald-950/25"
                      : "border-emerald-950/10 bg-white/55"
                  )}
                >
                  <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]">
                    <Scale className="h-3.5 w-3.5 text-emerald-500" />
                    <span>Peso estimado</span>
                  </div>
                  <p className="mt-1 text-xl font-extrabold">{kilos.toFixed(2)} kg</p>
                </div>

                <div
                  className={cn(
                    "rounded-2xl border p-3.5",
                    isPrisma
                      ? "border-amber-500/25 bg-amber-950/20"
                      : "border-amber-600/20 bg-amber-50/70"
                  )}
                >
                  <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]">
                    <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                    <span>A acreditar</span>
                  </div>
                  <p className="mt-1 text-xl font-extrabold text-amber-500">
                    +{puntos} Pts
                  </p>
                  <p className="text-[11px] font-medium text-[var(--text-muted)]">
                    ≈ S/ {solesEquiv.toFixed(2)} en tienda
                  </p>
                </div>

                <div
                  className={cn(
                    "rounded-2xl border p-3.5",
                    isPrisma
                      ? "border-cyan-500/20 bg-cyan-950/20"
                      : "border-cyan-700/15 bg-cyan-50/60"
                  )}
                >
                  <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]">
                    <Droplets className="h-3.5 w-3.5 text-cyan-500" />
                    <span>Agua ahorrada</span>
                  </div>
                  <p className="mt-1 text-xl font-extrabold text-cyan-500">
                    {aguaLitros} L
                  </p>
                </div>

                <div
                  className={cn(
                    "rounded-2xl border p-3.5",
                    isPrisma
                      ? "border-emerald-500/20 bg-black/25"
                      : "border-emerald-950/10 bg-white/55"
                  )}
                >
                  <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]">
                    <FileText className="h-3.5 w-3.5 text-teal-500" />
                    <span>Equivalencia</span>
                  </div>
                  <p className="mt-1 text-sm font-bold leading-snug">
                    {Math.max(1, Math.round(hojas / 100))} libreta(s) Kuskalla
                  </p>
                </div>
              </div>

              {/* Confidential Shredding Toggle */}
              <div
                className={cn(
                  "flex items-center justify-between gap-4 rounded-2xl border p-4 transition",
                  confidencial
                    ? "border-amber-500/50 bg-amber-500/10"
                    : "border-[var(--glass-border)] bg-[var(--glass-bg)]"
                )}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={cn(
                      "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                      confidencial
                        ? "bg-amber-500 text-white"
                        : "bg-emerald-500/10 text-emerald-500"
                    )}
                  >
                    <Lock className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-bold">
                      Trituración Confidencial Certificada
                    </p>
                    <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                      Ideal para exámenes, sílabos, fichas o documentos académicos sensibles.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={confidencial}
                  aria-label="Activar trituración confidencial"
                  onClick={() => setConfidencial((prev) => !prev)}
                  className={cn(
                    "relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full p-1 transition-colors",
                    confidencial ? "bg-amber-500" : "bg-emerald-900/25 dark:bg-white/20"
                  )}
                >
                  <span
                    className={cn(
                      "inline-block h-5 w-5 rounded-full bg-white shadow transition-transform",
                      confidencial ? "translate-x-5" : "translate-x-0"
                    )}
                  />
                </button>
              </div>

              {/* Station Selector Synced with Map */}
              <div>
                <label
                  htmlFor="station-select"
                  className="mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]"
                >
                  Eco-Estación de entrega seleccionada
                </label>
                <select
                  id="station-select"
                  value={selectedStationId}
                  onChange={(e) => setSelectedStationId(e.target.value)}
                  className={cn(
                    "w-full rounded-xl border border-[var(--glass-border)] px-3.5 py-2.5 text-sm font-semibold outline-none transition focus:border-emerald-500",
                    isPrisma ? "bg-[#0d1814] text-emerald-50" : "bg-white/90 text-[#0f2419]"
                  )}
                >
                  {CAMPUS_STATIONS.map((station) => (
                    <option key={station.id} value={station.id}>
                      {station.code} · {station.shortName} ({station.schedule})
                    </option>
                  ))}
                </select>
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                  <span>{selectedStation.location}</span>
                </p>
              </div>
            </div>

            {/* Generate Pass CTA */}
            <div className="relative z-10 mt-6 border-t border-[var(--glass-border)] pt-5">
              <button
                type="button"
                onClick={handleGeneratePass}
                disabled={isSubmittingTicket}
                className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-500/25 transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 sm:text-base"
              >
                <QrCode className="h-5 w-5" />
                <span>
                  {isSubmittingTicket
                    ? "Generando Pase QR..."
                    : "Generar Pase Digital y QR de Validación"}
                </span>
              </button>
              <p className="mt-2.5 text-center text-[11px] text-[var(--text-muted)]">
                Los puntos se acreditan automáticamente al validar el pesaje físico en recepción.
              </p>
            </div>
          </LiquidSurface>
        </div>

        {/* RIGHT COLUMN: Dual Map + Synced 4 Eco-Stations */}
        <div className="flex flex-col gap-6 lg:col-span-7">
          {/* Dual Interactive Map Card (Apple Liquid Glass Panel) */}
          <LiquidSurface
            variant="panel"
            borderRadius={28}
            innerClassName="p-4 sm:p-6"
          >
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <span className="text-[11px] font-bold tracking-widest uppercase text-emerald-500">
                  Paso 02 · Ubicación en Campus
                </span>
                <h2 className="text-lg font-bold sm:text-xl">
                  Mapa Dual de Eco-Estaciones
                </h2>
              </div>

              {/* Dual Tab Switcher (Apple Liquid Glass Capsule + Lens) */}
              <div className="apple-liquid-inset inline-flex w-full rounded-full p-1 sm:w-auto">
                <button
                  type="button"
                  onClick={() => setMapMode("croquis")}
                  className={cn(
                    "flex flex-1 items-center justify-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition sm:flex-initial cursor-pointer",
                    mapMode === "croquis"
                      ? "apple-liquid-lens text-[var(--text-primary)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  )}
                >
                  <Compass className="h-3.5 w-3.5 text-emerald-500" />
                  <span>Croquis Interactivo Campus</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMapMode("satelital")}
                  className={cn(
                    "flex flex-1 items-center justify-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition sm:flex-initial cursor-pointer",
                    mapMode === "satelital"
                      ? "apple-liquid-lens text-[var(--text-primary)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  )}
                >
                  <MapPin className="h-3.5 w-3.5 text-emerald-500" />
                  <span>Google Maps Satelital</span>
                </button>
              </div>
            </div>

            {/* Map Viewport */}
            {mapMode === "croquis" ? (
              <div
                className={cn(
                  "relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[var(--glass-border)]",
                  isPrisma
                    ? "bg-gradient-to-br from-[#07130f] via-[#0a1c16] to-[#08120e]"
                    : "bg-gradient-to-br from-[#ece8dd] via-[#e2e8df] to-[#dde6de]"
                )}
              >
                {/* Architectural Campus Blueprint SVG */}
                <svg
                  viewBox="0 0 800 500"
                  className="h-full w-full"
                  aria-label="Croquis arquitectónico del Campus Universidad Continental Cusco"
                >
                  <defs>
                    <pattern
                      id="campusGrid"
                      width="40"
                      height="40"
                      patternUnits="userSpaceOnUse"
                    >
                      <path
                        d="M 40 0 L 0 0 0 40"
                        fill="none"
                        stroke={isPrisma ? "rgba(52,211,153,0.09)" : "rgba(15,36,25,0.08)"}
                        strokeWidth="1"
                      />
                    </pattern>
                  </defs>
                  <rect width="800" height="500" fill="url(#campusGrid)" />

                  {/* Carretera Cusco - San Jeronimo (Angostura) */}
                  <path
                    d="M 0 455 Q 400 442 800 455"
                    fill="none"
                    stroke={isPrisma ? "rgba(251,191,36,0.28)" : "rgba(180,83,9,0.28)"}
                    strokeWidth="18"
                  />
                  <text
                    x="400"
                    y="460"
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="700"
                    letterSpacing="2"
                    fill={isPrisma ? "#fbbf24" : "#92400e"}
                  >
                    CARRETERA CUSCO – SAN JERÓNIMO (SECTOR ANGOSTURA KM. 10)
                  </text>

                  {/* Central Campus Walkways */}
                  <path
                    d="M 208 170 L 576 140 L 632 355 L 320 345 Z"
                    fill="none"
                    stroke={isPrisma ? "rgba(52,211,153,0.22)" : "rgba(16,185,129,0.32)"}
                    strokeWidth="3"
                    strokeDasharray="7 6"
                  />

                  {/* Central Green Quad */}
                  <ellipse
                    cx="420"
                    cy="255"
                    rx="115"
                    ry="62"
                    fill={isPrisma ? "rgba(16,185,129,0.10)" : "rgba(16,185,129,0.16)"}
                    stroke={isPrisma ? "rgba(52,211,153,0.28)" : "rgba(16,185,129,0.35)"}
                    strokeWidth="1.5"
                  />
                  <text
                    x="420"
                    y="252"
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="700"
                    fill={isPrisma ? "#6ee7b7" : "#065f46"}
                  >
                    PLAZA CIRCULAR UC
                  </text>
                  <text
                    x="420"
                    y="269"
                    textAnchor="middle"
                    fontSize="10"
                    fill={isPrisma ? "#8ab4a1" : "#456051"}
                  >
                    Áreas Verdes &amp; Jardín Andino
                  </text>

                  {/* Building Blocks matching station coords */}
                  {/* Biblioteca Central (26%, 34% -> ~208, 170) */}
                  <rect
                    x="110"
                    y="105"
                    width="180"
                    height="110"
                    rx="16"
                    fill={isPrisma ? "rgba(16,185,129,0.12)" : "rgba(255,255,255,0.72)"}
                    stroke={isPrisma ? "rgba(52,211,153,0.35)" : "rgba(15,36,25,0.18)"}
                    strokeWidth="1.5"
                  />
                  <text
                    x="200"
                    y="128"
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="700"
                    fill={isPrisma ? "#ecfdf5" : "#0f2419"}
                  >
                    PABELLÓN A · BIBLIOTECA
                  </text>

                  {/* Pabellon Ingenieria (72%, 28% -> ~576, 140) */}
                  <rect
                    x="485"
                    y="78"
                    width="195"
                    height="108"
                    rx="16"
                    fill={isPrisma ? "rgba(20,184,166,0.12)" : "rgba(255,255,255,0.72)"}
                    stroke={isPrisma ? "rgba(45,212,191,0.35)" : "rgba(15,36,25,0.18)"}
                    strokeWidth="1.5"
                  />
                  <text
                    x="582"
                    y="102"
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="700"
                    fill={isPrisma ? "#ecfdf5" : "#0f2419"}
                  >
                    PABELLÓN DE INGENIERÍA
                  </text>

                  {/* Centro de Fotocopiadoras (40%, 69% -> ~320, 345) */}
                  <rect
                    x="220"
                    y="305"
                    width="190"
                    height="92"
                    rx="14"
                    fill={isPrisma ? "rgba(245,158,11,0.10)" : "rgba(255,255,255,0.72)"}
                    stroke={isPrisma ? "rgba(251,191,36,0.35)" : "rgba(15,36,25,0.18)"}
                    strokeWidth="1.5"
                  />
                  <text
                    x="315"
                    y="382"
                    textAnchor="middle"
                    fontSize="10.5"
                    fontWeight="700"
                    fill={isPrisma ? "#ecfdf5" : "#0f2419"}
                  >
                    SERVICIOS &amp; FOTOCOPIADORAS
                  </text>

                  {/* Area Academica (79%, 71% -> ~632, 355) */}
                  <rect
                    x="530"
                    y="305"
                    width="195"
                    height="96"
                    rx="14"
                    fill={isPrisma ? "rgba(16,185,129,0.10)" : "rgba(255,255,255,0.72)"}
                    stroke={isPrisma ? "rgba(52,211,153,0.35)" : "rgba(15,36,25,0.18)"}
                    strokeWidth="1.5"
                  />
                  <text
                    x="627"
                    y="386"
                    textAnchor="middle"
                    fontSize="10.5"
                    fontWeight="700"
                    fill={isPrisma ? "#ecfdf5" : "#0f2419"}
                  >
                    ÁREA ACADÉMICA &amp; DOCENCIA
                  </text>

                  {/* Compass Badge */}
                  <g transform="translate(46, 46)">
                    <circle
                      r="20"
                      fill={isPrisma ? "rgba(0,0,0,0.45)" : "rgba(255,255,255,0.85)"}
                      stroke={isPrisma ? "rgba(52,211,153,0.35)" : "rgba(15,36,25,0.15)"}
                    />
                    <text
                      y="4"
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="800"
                      fill="#10b981"
                    >
                      N ↑
                    </text>
                  </g>
                </svg>

                {/* Interactive Animated Station Pins */}
                {CAMPUS_STATIONS.map((station) => {
                  const isActive = station.id === selectedStation.id;
                  return (
                    <button
                      key={station.id}
                      type="button"
                      onClick={() => setSelectedStationId(station.id)}
                      style={{
                        left: `${station.coords.x}%`,
                        top: `${station.coords.y}%`,
                      }}
                      aria-label={`Seleccionar ${station.name}`}
                      className="group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer focus:outline-none"
                    >
                      {isActive && (
                        <span className="absolute inset-0 -m-2.5 animate-ping rounded-full bg-emerald-400/50" />
                      )}
                      <motion.div
                        animate={{ scale: isActive ? 1.12 : 1 }}
                        transition={{ type: "spring", stiffness: 360, damping: 22 }}
                        className={cn(
                          "relative flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-extrabold shadow-lg transition",
                          isActive
                            ? "border-white bg-emerald-500 text-white shadow-emerald-500/40"
                            : isPrisma
                              ? "border-emerald-400/40 bg-[#0b1914]/95 text-emerald-200 hover:border-emerald-400"
                              : "border-emerald-950/20 bg-white/95 text-[#0f2419] hover:border-emerald-500"
                        )}
                      >
                        <MapPin className="h-3 w-3 shrink-0" />
                        <span>{station.code}</span>
                      </motion.div>
                    </button>
                  );
                })}

                {/* Floating Active Station Callout */}
                <div className="pointer-events-none absolute right-3 bottom-9 left-3 hidden sm:block">
                  <div className="frosted-capsule pointer-events-auto mx-auto flex max-w-lg items-center justify-between gap-3 rounded-2xl px-4 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-extrabold text-emerald-500">
                        {selectedStation.name}
                      </p>
                      <p className="truncate text-[11px] text-[var(--text-muted)]">
                        {selectedStation.location} · {selectedStation.schedule}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-500">
                      {selectedStation.capacityPercent}% llenado
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[var(--glass-border)] bg-[var(--bg-secondary)]">
                <iframe
                  src={CAMPUS_MAP_CONFIG.embedUrl}
                  title={CAMPUS_MAP_CONFIG.campusTitle}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="block h-full w-full border-0"
                  allowFullScreen
                />
              </div>
            )}

            {/* Map Footer with Address + Google Maps GPS Route */}
            <div className="mt-3.5 flex flex-col gap-2 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <Navigation className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                <span>
                  <strong className="text-[var(--text-primary)]">
                    {CAMPUS_MAP_CONFIG.campusTitle}:
                  </strong>{" "}
                  {CAMPUS_MAP_CONFIG.address}
                </span>
              </div>
              <a
                href={CAMPUS_MAP_CONFIG.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1.5 font-bold text-emerald-500 hover:underline"
              >
                <span>Abrir ruta GPS</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </LiquidSurface>

          {/* 4 Synced Eco-Station Cards */}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {CAMPUS_STATIONS.map((station) => {
              const isSelected = station.id === selectedStation.id;
              return (
                <button
                  key={station.id}
                  type="button"
                  onClick={() => setSelectedStationId(station.id)}
                  className={cn(
                    "frosted-capsule flex cursor-pointer flex-col justify-between rounded-2xl p-4 text-left transition",
                    isSelected
                      ? "border-emerald-500 ring-2 ring-emerald-500/35"
                      : "hover:border-emerald-500/45"
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[11px] font-extrabold",
                          isSelected
                            ? "bg-emerald-500 text-white"
                            : "bg-emerald-500/15 text-emerald-500"
                        )}
                      >
                        {station.code}
                      </span>
                      <span className="text-[11px] font-medium text-[var(--text-muted)]">
                        {station.schedule}
                      </span>
                    </div>
                    <h3 className="mt-2.5 text-sm font-bold leading-snug">
                      {station.shortName}
                    </h3>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">{station.location}</p>
                  </div>

                  <div className="mt-3.5 space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-emerald-500">{station.status}</span>
                      <span className="font-bold">{station.capacityPercent}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-emerald-500/15">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
                        style={{ width: `${station.capacityPercent}%` }}
                      />
                    </div>
                    <p className="text-[11px] font-medium text-[var(--text-muted)]">
                      {station.bonus}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* BOTTOM SECTION: Historial de Entregas & Validador de Recepción (Apple Liquid Glass) */}
      <div className="mt-12">
        <LiquidSurface
          variant="panel"
          borderRadius={28}
          innerClassName="p-6 sm:p-8"
        >
          <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="mb-1.5 inline-flex items-center gap-2 text-xs font-bold tracking-wider uppercase text-amber-500">
                <ShieldCheck className="h-4 w-4" />
                <span>Flujo de Validación en Campus</span>
              </div>
              <h2 className="text-xl font-extrabold sm:text-2xl">
                Historial de Entregas &amp; Validador de Recepción (Demo)
              </h2>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                Cada pase inicia en estado pendiente. Pulsa{" "}
                <strong className="text-[var(--text-primary)]">
                  &ldquo;Validar Pesaje en Recepción&rdquo;
                </strong>{" "}
                para simular al encargado acreditando los Eco-Puntos tras pesar las hojas.
              </p>
            </div>

            {/* Ticket Status Filter Pills */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setTicketFilter("todos")}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-xs font-bold transition",
                  ticketFilter === "todos"
                    ? "border-emerald-500 bg-emerald-500 text-white"
                    : "border-[var(--glass-border)] text-[var(--text-muted)]"
                )}
              >
                Todos ({deliveries.length})
              </button>
              <button
                type="button"
                onClick={() => setTicketFilter("pendientes")}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-xs font-bold transition",
                  ticketFilter === "pendientes"
                    ? "border-amber-500 bg-amber-500 text-white"
                    : "border-[var(--glass-border)] text-[var(--text-muted)]"
                )}
              >
                Pendientes ({pendingCount})
              </button>
              <button
                type="button"
                onClick={() => setTicketFilter("validados")}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-xs font-bold transition",
                  ticketFilter === "validados"
                    ? "border-emerald-500 bg-emerald-500 text-white"
                    : "border-[var(--glass-border)] text-[var(--text-muted)]"
                )}
              >
                Validados ({validatedCount})
              </button>
            </div>
          </div>

          {filteredDeliveries.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--glass-border)] p-8 text-center">
              <QrCode className="mx-auto h-10 w-10 text-emerald-500/60" />
              <p className="mt-3 text-sm font-semibold">
                No hay entregas en esta vista todavía.
              </p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Usa la calculadora arriba para generar tu primer pase digital y QR.
              </p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {filteredDeliveries.map((ticket) => {
                const isPending = ticket.estado === "Pendiente de Validación en Recepción";
                const isValidatingThis = validatingId === ticket.idTicket;

                return (
                  <div
                    key={ticket.idTicket}
                    className={cn(
                      "flex flex-col gap-4 rounded-2xl border p-4 transition sm:p-5 lg:flex-row lg:items-center lg:justify-between",
                      isPending
                        ? "border-amber-500/35 bg-amber-500/5"
                        : "border-[var(--glass-border)] bg-[var(--glass-bg)]"
                    )}
                  >
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-lg bg-emerald-500/15 px-2.5 py-0.5 font-mono text-xs font-extrabold text-emerald-500">
                          {ticket.idTicket}
                        </span>
                        <span className="rounded-lg border border-[var(--glass-border)] px-2 py-0.5 font-mono text-xs font-bold">
                          {ticket.codigoValidacion}
                        </span>
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold",
                            isPending
                              ? "bg-amber-500/15 text-amber-500"
                              : "bg-emerald-500/15 text-emerald-500"
                          )}
                        >
                          {isPending ? (
                            <Clock className="h-3.5 w-3.5" />
                          ) : (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          )}
                          {ticket.estado}
                        </span>
                        {ticket.confidencial && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-bold text-rose-500">
                            <Lock className="h-3 w-3" />
                            Confidencial
                          </span>
                        )}
                      </div>

                      <p className="text-sm font-bold">
                        {ticket.estudiante}{" "}
                        <span className="font-normal text-[var(--text-muted)]">
                          · {ticket.estacion}
                        </span>
                      </p>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--text-muted)]">
                        <span>{ticket.fecha}</span>
                        <span>
                          <strong className="text-[var(--text-primary)]">{ticket.hojas}</strong>{" "}
                          hojas ({ticket.kilos.toFixed(2)} kg)
                        </span>
                        <span>
                          <strong className="text-cyan-500">{ticket.agua} L</strong> agua
                        </span>
                        <span>
                          <strong className="text-amber-500">
                            +{ticket.puntosAcreditar} Eco-Puntos
                          </strong>
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setActiveDeliveryVoucher(ticket)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--glass-border)] px-3.5 py-2 text-xs font-bold transition hover:border-emerald-500 hover:text-emerald-500"
                      >
                        <QrCode className="h-4 w-4" />
                        <span>Ver Pase QR</span>
                      </button>

                      {isPending && (
                        <button
                          type="button"
                          onClick={() => handleValidateTicket(ticket.idTicket)}
                          disabled={isValidatingThis}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-white shadow-md shadow-amber-500/20 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <ShieldCheck className="h-4 w-4" />
                          <span>
                            {isValidatingThis
                              ? "Validando..."
                              : "Validar Pesaje en Recepción"}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </LiquidSurface>
      </div>
    </section>
  );
}
