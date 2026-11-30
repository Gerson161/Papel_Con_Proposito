"use client";

import React, { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Coins,
  Home,
  Leaf,
  LogIn,
  Package,
  Recycle,
  ShoppingBag,
  Sparkles,
  Sun,
  User,
  UserPlus,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { LiquidSurface } from "@/components/ui/LiquidSurface";
import { cn, getEcoPuntos, pointsToSoles } from "@/lib/utils";
import type { SectionId } from "@/types";

interface NavItem {
  id: SectionId;
  label: string;
  mobileLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: "inicio", label: "Inicio", mobileLabel: "Inicio", icon: Home },
  { id: "productos", label: "Productos", mobileLabel: "Productos", icon: Package },
  { id: "entrega", label: "Entrega de Papel", mobileLabel: "Entrega", icon: Recycle },
];

function BotanicalEmblem({ isPrisma }: { isPrisma: boolean }) {
  return (
    <span
      className={cn(
        "relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-300",
        isPrisma
          ? "border-emerald-400/35 bg-gradient-to-br from-emerald-500/25 via-teal-500/15 to-amber-400/20 shadow-[0_0_20px_rgba(52,211,153,0.28)]"
          : "border-emerald-700/20 bg-gradient-to-br from-emerald-500 to-teal-700 shadow-md shadow-emerald-900/15"
      )}
    >
      <Leaf
        className={cn(
          "h-4.5 w-4.5 transition-transform duration-300 group-hover:rotate-12",
          isPrisma ? "text-emerald-300" : "text-white"
        )}
      />
      <span
        aria-hidden="true"
        className={cn(
          "absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 bg-amber-400",
          isPrisma ? "border-[#060908]" : "border-white"
        )}
      />
    </span>
  );
}

export function FloatingNavbar() {
  const {
    currentUser,
    activeSection,
    setActiveSection,
    atmosphere,
    toggleAtmosphere,
    cart,
    setIsCartDrawerOpen,
    setIsAuthModalOpen,
    setAuthTab,
    setIsProfileModalOpen,
  } = useApp();

  const isPrisma = atmosphere === "prisma";
  const capsuleRef = useRef<HTMLDivElement>(null);
  const [spotlight, setSpotlight] = useState({ x: 50, y: 50, active: false });

  const totalItems = useMemo(
    () => cart.reduce((acc, item) => acc + item.qty, 0),
    [cart]
  );

  const userPoints = getEcoPuntos(currentUser);
  const userSoles = pointsToSoles(userPoints).toFixed(2);
  const firstName = currentUser?.nombre?.trim().split(/\s+/)[0] || "Perfil";

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = capsuleRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setSpotlight({ x, y, active: true });
  };

  return (
    <>
      {/* Desktop / Tablet Floating Apple Liquid Glass Capsule Navbar (Image 3 style) */}
      <header className="pointer-events-none fixed inset-x-0 top-3.5 z-40 hidden px-4 md:block lg:px-8">
        <div ref={capsuleRef} onMouseMove={handleMouseMove} onMouseLeave={() => setSpotlight((s) => ({ ...s, active: false }))}>
          <LiquidSurface
            variant="capsule"
            interactiveLight
            borderRadius={999}
            configOverrides={{
              blur: 16,
              tintOpacity: isPrisma ? 0.44 : 0.36,
              refractionStrength: 24,
              chromaticAberration: 0.24,
            }}
            className="pointer-events-auto mx-auto max-w-6xl"
            innerClassName="relative flex items-center justify-between gap-3 px-3 py-2"
          >
            {/* Subtle dynamic glass specular beam */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-opacity duration-300"
              style={{
                opacity: spotlight.active ? 1 : 0,
                background: `radial-gradient(280px circle at ${spotlight.x}% ${spotlight.y}%, ${
                  isPrisma ? "rgba(255, 255, 255, 0.12)" : "rgba(255, 255, 255, 0.45)"
                }, transparent 70%)`,
              }}
            />

          {/* Left: Brand */}
          <button
            type="button"
            onClick={() => setActiveSection("inicio")}
            className="group relative z-10 flex shrink-0 items-center gap-2 rounded-full pr-1 text-left transition-opacity hover:opacity-90 lg:gap-2.5 lg:pr-2 cursor-pointer"
          >
            <BotanicalEmblem isPrisma={isPrisma} />
            <div className="flex flex-col leading-none">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold tracking-tight text-[var(--text-primary)] lg:text-sm">
                  Papel con Propósito
                </span>
                <span
                  className={cn(
                    "apple-liquid-inset rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider lg:px-2 lg:text-[10px]",
                    isPrisma ? "text-emerald-300" : "text-emerald-900"
                  )}
                >
                  UC Cusco
                </span>
              </div>
              <span className="mt-0.5 hidden text-[11px] font-medium text-[var(--text-muted)] xl:block">
                Plataforma Circular Campus Cusco
              </span>
            </div>
          </button>

          {/* Center: Apple Liquid Glass Lens Navigation (Image 3 droplet pill) */}
          <nav
            aria-label="Navegación principal"
            className="apple-liquid-inset relative z-10 flex items-center gap-0.5 rounded-full p-1 lg:gap-1"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeSection === item.id;
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={cn(
                    "relative flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold transition-colors lg:px-4 lg:text-sm cursor-pointer",
                    active
                      ? isPrisma
                        ? "text-white font-bold"
                        : "text-[#0b1f15] font-bold"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="activeNavPill"
                      transition={{ type: "spring", stiffness: 430, damping: 32 }}
                      className="apple-liquid-lens absolute inset-0 rounded-full"
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5" />
                  <span className="relative z-10 whitespace-nowrap">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right: Atmosphere, Eco-Puntos, Auth/Profile, Cart */}
          <div className="relative z-10 flex shrink-0 items-center gap-1.5 lg:gap-2">
            {/* Atmosphere Switcher */}
            <button
              type="button"
              onClick={toggleAtmosphere}
              title={
                isPrisma
                  ? "Cambiar a atmósfera Solar (día)"
                  : "Cambiar a atmósfera Prisma 3D (noche)"
              }
              className={cn(
                "apple-liquid-inset flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold transition-all hover:scale-105 cursor-pointer",
                isPrisma ? "text-amber-200" : "text-[#0f2419]"
              )}
            >
              {isPrisma ? (
                <>
                  <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                  <span className="hidden lg:inline">Prisma</span>
                </>
              ) : (
                <>
                  <Sun className="h-3.5 w-3.5 text-amber-600" />
                  <span className="hidden lg:inline">Solar</span>
                </>
              )}
            </button>

            {currentUser ? (
              <>
                {/* Eco-Puntos Balance Pill */}
                <button
                  type="button"
                  onClick={() => setActiveSection("entrega")}
                  title="Ir a Entrega de Papel y ganar más Eco-Puntos"
                  className={cn(
                    "apple-liquid-inset flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-all hover:scale-105 cursor-pointer",
                    isPrisma ? "text-emerald-200" : "text-emerald-950"
                  )}
                >
                  <Coins className="h-3.5 w-3.5 text-amber-500" />
                  <span>{userPoints} Pts</span>
                  <span
                    className={cn(
                      "hidden rounded-full px-1.5 py-0.5 text-[10px] font-bold xl:inline-block",
                      isPrisma
                        ? "bg-emerald-400/20 text-emerald-200"
                        : "bg-emerald-700/12 text-emerald-900"
                    )}
                  >
                    S/ {userSoles}
                  </span>
                </button>

                {/* Profile Button */}
                <button
                  type="button"
                  onClick={() => setIsProfileModalOpen(true)}
                  className={cn(
                    "apple-liquid-inset flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold transition-all hover:scale-105 cursor-pointer",
                    isPrisma ? "text-emerald-50" : "text-[#0f2419]"
                  )}
                >
                  <span
                    className={cn(
                      "flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold",
                      isPrisma
                        ? "bg-emerald-400/25 text-emerald-200"
                        : "bg-emerald-600 text-white"
                    )}
                  >
                    {firstName.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="hidden max-w-[84px] truncate lg:inline">
                    {firstName}
                  </span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab("login");
                    setIsAuthModalOpen(true);
                  }}
                  className={cn(
                    "apple-liquid-inset flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all hover:scale-105 cursor-pointer",
                    isPrisma ? "text-emerald-100" : "text-[#0f2419]"
                  )}
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span>Ingresar</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAuthTab("registro");
                    setIsAuthModalOpen(true);
                  }}
                  className={cn(
                    "hidden items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all lg:flex cursor-pointer",
                    isPrisma
                      ? "bg-gradient-to-r from-emerald-400 to-teal-300 text-[#04140d] shadow-md shadow-emerald-500/20 hover:brightness-105"
                      : "bg-[#0d1f16] text-white shadow-md shadow-emerald-950/20 hover:bg-[#163324]"
                  )}
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>Registrarme (+50 pts)</span>
                </button>
              </>
            )}

            {/* Cart Button with animated counter */}
            <button
              type="button"
              onClick={() => setIsCartDrawerOpen(true)}
              aria-label={`Abrir carrito (${totalItems} artículos)`}
              className={cn(
                "relative flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-bold transition-all cursor-pointer",
                isPrisma
                  ? "apple-liquid-inset text-emerald-100 hover:scale-105"
                  : "bg-[#0d1f16] text-white shadow-md hover:bg-[#173827]"
              )}
            >
              <ShoppingBag className="h-4 w-4" />
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={totalItems}
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.6, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 500, damping: 24 }}
                  className={cn(
                    "inline-flex min-w-[1.25rem] items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-extrabold",
                    totalItems > 0
                      ? "bg-amber-400 text-[#0f2419]"
                      : isPrisma
                        ? "bg-white/10 text-emerald-200"
                        : "bg-white/20 text-white"
                  )}
                >
                  {totalItems}
                </motion.span>
              </AnimatePresence>
            </button>
          </div>
          </LiquidSurface>
        </div>
      </header>

      {/* Mobile Compact Top Header (< md) */}
      <header className="pointer-events-none fixed inset-x-0 top-3 z-40 px-3 md:hidden">
        <LiquidSurface
          variant="capsule"
          borderRadius={999}
          configOverrides={{
            blur: 22,
            tintOpacity: isPrisma ? 0.58 : 0.65,
            refractionStrength: 18,
          }}
          className="pointer-events-auto"
          innerClassName="flex items-center justify-between gap-2 px-2.5 py-1.5"
        >
          <button
            type="button"
            onClick={() => setActiveSection("inicio")}
            className="flex min-w-0 items-center gap-2 text-left cursor-pointer"
          >
            <BotanicalEmblem isPrisma={isPrisma} />
            <div className="min-w-0">
              <p className="truncate text-xs font-bold tracking-tight text-[var(--text-primary)]">
                Papel con Propósito
              </p>
              <span
                className={cn(
                  "inline-block rounded-full px-1.5 py-[1px] text-[9px] font-bold uppercase tracking-wider",
                  isPrisma
                    ? "bg-emerald-400/15 text-emerald-300"
                    : "bg-emerald-500/15 text-emerald-800"
                )}
              >
                UC Cusco
              </span>
            </div>
          </button>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={toggleAtmosphere}
              aria-label="Cambiar atmósfera Solar o Prisma"
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer",
                isPrisma
                  ? "border-amber-300/30 bg-amber-400/15 text-amber-200"
                  : "border-emerald-950/12 bg-white/75 text-[#0f2419]"
              )}
            >
              {isPrisma ? (
                <Sparkles className="h-3.5 w-3.5" />
              ) : (
                <Sun className="h-3.5 w-3.5 text-amber-600" />
              )}
            </button>

            {currentUser ? (
              <>
                <button
                  type="button"
                  onClick={() => setActiveSection("entrega")}
                  className={cn(
                    "flex items-center gap-1 rounded-full border px-2 py-1 text-[11px] font-bold cursor-pointer",
                    isPrisma
                      ? "border-emerald-400/30 bg-emerald-400/15 text-emerald-200"
                      : "border-emerald-600/25 bg-emerald-500/12 text-emerald-900"
                  )}
                >
                  <Coins className="h-3 w-3 text-amber-500" />
                  <span>{userPoints}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsProfileModalOpen(true)}
                  aria-label="Ver perfil"
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full border cursor-pointer",
                    isPrisma
                      ? "border-emerald-400/30 bg-white/10 text-emerald-100"
                      : "border-emerald-950/12 bg-white/85 text-[#0f2419]"
                  )}
                >
                  <User className="h-3.5 w-3.5" />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setAuthTab("login");
                  setIsAuthModalOpen(true);
                }}
                className={cn(
                  "flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-bold cursor-pointer",
                  isPrisma
                    ? "bg-emerald-400 text-[#04140d]"
                    : "bg-[#0f2419] text-white"
                )}
              >
                <LogIn className="h-3 w-3" />
                <span>Ingresar</span>
              </button>
            )}
          </div>
        </LiquidSurface>
      </header>

      {/* Mobile Floating Apple Liquid Glass Dock (iOS 26 style) */}
      <nav
        aria-label="Dock móvil"
        className="pointer-events-none fixed inset-x-0 bottom-3 z-40 px-3 pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <LiquidSurface
          variant="dock"
          borderRadius={28}
          configOverrides={{
            blur: 22,
            tintOpacity: isPrisma ? 0.56 : 0.62,
          }}
          className="pointer-events-auto mx-auto max-w-md"
          innerClassName="grid grid-cols-4 gap-1 p-1.5"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeSection === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                className={cn(
                  "relative flex flex-col items-center justify-center gap-0.5 rounded-[22px] py-2 text-[11px] font-semibold transition-colors cursor-pointer",
                  active
                    ? isPrisma
                      ? "text-white font-bold"
                      : "text-[#0d1f16] font-bold"
                    : "text-[var(--text-muted)]"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="mobileDockPill"
                    transition={{ type: "spring", stiffness: 430, damping: 32 }}
                    className="apple-liquid-lens absolute inset-0 rounded-[22px]"
                  />
                )}
                <Icon className="relative z-10 h-4.5 w-4.5" />
                <span className="relative z-10 leading-none">{item.mobileLabel}</span>
              </button>
            );
          })}

          {/* 4th Dock Slot: Carrito with badge */}
          <button
            type="button"
            onClick={() => setIsCartDrawerOpen(true)}
            className={cn(
              "relative flex flex-col items-center justify-center gap-0.5 rounded-[22px] py-2 text-[11px] font-semibold transition-colors cursor-pointer",
              totalItems > 0
                ? isPrisma
                  ? "text-amber-300"
                  : "text-emerald-900"
                : "text-[var(--text-muted)]"
            )}
          >
            <div className="relative">
              <ShoppingBag className="h-4.5 w-4.5" />
              <AnimatePresence>
                {totalItems > 0 && (
                  <motion.span
                    key={totalItems}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    transition={{ type: "spring", stiffness: 500, damping: 25 }}
                    className="absolute -right-2.5 -top-1.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-amber-400 px-1 text-[9px] font-extrabold text-[#0f2419] shadow"
                  >
                    {totalItems}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
            <span className="leading-none">Carrito</span>
          </button>
        </LiquidSurface>
      </nav>
    </>
  );
}
