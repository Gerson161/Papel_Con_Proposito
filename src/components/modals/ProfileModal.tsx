"use client";

import React, { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Award,
  Coins,
  Database,
  Droplets,
  LogOut,
  Package,
  Recycle,
  Scale,
  Ticket,
  X,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { cn, getEcoPuntos, pointsToSoles } from "@/lib/utils";

const BACKEND_BADGE_MAP = {
  "google-sheets": {
    label: "Google Sheets en vivo",
    dot: "bg-emerald-400",
  },
  supabase: {
    label: "Supabase Cloud",
    dot: "bg-cyan-400",
  },
  "local-demo": {
    label: "Demo Local UC Cusco",
    dot: "bg-amber-400",
  },
} as const;

export function ProfileModal() {
  const {
    isProfileModalOpen,
    setIsProfileModalOpen,
    currentUser,
    deliveries,
    orders,
    backendMode,
    logout,
    setActiveSection,
    atmosphere,
  } = useApp();

  const isPrisma = atmosphere === "prisma";

  useEffect(() => {
    if (!isProfileModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsProfileModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isProfileModalOpen, setIsProfileModalOpen]);

  const points = getEcoPuntos(currentUser);
  const solesEquiv = pointsToSoles(points).toFixed(2);
  const backendBadge = BACKEND_BADGE_MAP[backendMode];

  const initials =
    currentUser?.nombre
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "UC";

  const validatedDeliveries = deliveries.filter(
    (d) => d.estado === "Validado"
  ).length;

  return (
    <AnimatePresence>
      {isProfileModalOpen && currentUser && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="profile-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsProfileModalOpen(false)}
            className={cn(
              "fixed inset-0 backdrop-blur-md",
              isPrisma ? "bg-black/75" : "bg-[#0f2419]/45"
            )}
          />

          {/* Modal Surface (Apple Liquid Glass) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            className={cn(
              "apple-liquid-glass relative z-10 max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-[32px] p-5 sm:p-6",
              isPrisma
                ? "!bg-[#091410]/84 text-emerald-50"
                : "!bg-white/82 text-[#0f2419]"
            )}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3.5">
                <div
                  className={cn(
                    "flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl text-lg font-extrabold shadow-md",
                    isPrisma
                      ? "bg-gradient-to-br from-emerald-400 to-teal-300 text-[#04140d]"
                      : "bg-gradient-to-br from-[#0f2419] to-emerald-700 text-white"
                  )}
                >
                  {initials}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                        isPrisma
                          ? "bg-emerald-400/15 text-emerald-300"
                          : "bg-emerald-500/15 text-emerald-800"
                      )}
                    >
                      {currentUser.rol}
                    </span>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                        isPrisma
                          ? "border-emerald-400/20 bg-black/35 text-emerald-200"
                          : "border-emerald-950/10 bg-white/80 text-[#456051]"
                      )}
                    >
                      <Database className="h-2.5 w-2.5" />
                      <span
                        className={cn("h-1.5 w-1.5 rounded-full", backendBadge.dot)}
                      />
                      {backendBadge.label}
                    </span>
                  </div>
                  <h2
                    id="profile-modal-title"
                    className="mt-1 truncate text-lg font-extrabold tracking-tight"
                  >
                    {currentUser.nombre}
                  </h2>
                  <p className="truncate text-xs text-[var(--text-muted)]">
                    {currentUser.correo}
                    {currentUser.facultad ? ` · ${currentUser.facultad}` : ""}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsProfileModalOpen(false)}
                aria-label="Cerrar perfil"
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer",
                  isPrisma
                    ? "border-emerald-400/20 bg-white/5 text-emerald-200 hover:bg-white/10"
                    : "border-emerald-950/10 bg-emerald-950/5 text-[#456051] hover:bg-emerald-950/10 hover:text-[#0f2419]"
                )}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Eco-Puntos Balance Banner */}
            <div
              className={cn(
                "mt-5 relative overflow-hidden rounded-2xl border p-4",
                isPrisma
                  ? "border-emerald-400/30 bg-gradient-to-br from-emerald-500/20 via-teal-500/10 to-amber-500/10"
                  : "border-emerald-700/15 bg-gradient-to-br from-[#0f2419] via-[#143927] to-[#0f5132] text-white"
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p
                    className={cn(
                      "flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider",
                      isPrisma ? "text-emerald-300" : "text-emerald-200"
                    )}
                  >
                    <Coins className="h-3.5 w-3.5 text-amber-400" />
                    Saldo Disponible Eco-Puntos
                  </p>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-3xl font-black tracking-tight">
                      {points}
                    </span>
                    <span className="text-sm font-bold opacity-80">Pts</span>
                  </div>
                </div>

                <div
                  className={cn(
                    "rounded-2xl border px-3.5 py-2 text-right",
                    isPrisma
                      ? "border-amber-300/30 bg-amber-400/15 text-amber-200"
                      : "border-white/15 bg-white/10 text-amber-200"
                  )}
                >
                  <p className="text-[10px] font-semibold uppercase tracking-wider opacity-85">
                    Equivalencia en tienda
                  </p>
                  <p className="text-lg font-extrabold">S/ {solesEquiv}</p>
                </div>
              </div>
              <p
                className={cn(
                  "mt-2 text-[11px]",
                  isPrisma ? "text-emerald-200/75" : "text-emerald-100/80"
                )}
              >
                100 Eco-Puntos = S/ 0.50 de descuento (hasta 50% en cualquier pedido).
              </p>
            </div>

            {/* Environmental & Activity Metrics */}
            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div
                className={cn(
                  "rounded-2xl border p-3",
                  isPrisma
                    ? "border-emerald-400/20 bg-black/30"
                    : "border-emerald-950/10 bg-white/75"
                )}
              >
                <Scale className="h-4 w-4 text-emerald-500" />
                <p className="mt-2 text-lg font-extrabold leading-none">
                  {Number(currentUser.kilos || 0).toFixed(1)} kg
                </p>
                <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                  Papel reciclado
                </p>
              </div>

              <div
                className={cn(
                  "rounded-2xl border p-3",
                  isPrisma
                    ? "border-emerald-400/20 bg-black/30"
                    : "border-emerald-950/10 bg-white/75"
                )}
              >
                <Droplets className="h-4 w-4 text-cyan-500" />
                <p className="mt-2 text-lg font-extrabold leading-none">
                  {Number(currentUser.agua || 0).toFixed(1)} L
                </p>
                <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                  Agua ahorrada
                </p>
              </div>

              <div
                className={cn(
                  "rounded-2xl border p-3",
                  isPrisma
                    ? "border-emerald-400/20 bg-black/30"
                    : "border-emerald-950/10 bg-white/75"
                )}
              >
                <Ticket className="h-4 w-4 text-amber-500" />
                <p className="mt-2 text-lg font-extrabold leading-none">
                  {deliveries.length}
                </p>
                <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                  Entregas ({validatedDeliveries} val.)
                </p>
              </div>

              <div
                className={cn(
                  "rounded-2xl border p-3",
                  isPrisma
                    ? "border-emerald-400/20 bg-black/30"
                    : "border-emerald-950/10 bg-white/75"
                )}
              >
                <Package className="h-4 w-4 text-teal-500" />
                <p className="mt-2 text-lg font-extrabold leading-none">
                  {orders.length}
                </p>
                <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                  Pedidos realizados
                </p>
              </div>
            </div>

            {/* Recognition Note */}
            <div
              className={cn(
                "mt-4 flex items-center gap-2.5 rounded-2xl border px-3.5 py-2.5 text-xs",
                isPrisma
                  ? "border-emerald-400/20 bg-emerald-400/8 text-emerald-200"
                  : "border-emerald-950/10 bg-emerald-500/8 text-emerald-900"
              )}
            >
              <Award className="h-4 w-4 shrink-0 text-amber-500" />
              <span>
                Cada 200 hojas entregadas en el campus recuperan 1 kg de fibra y suman{" "}
                <strong>+100 Eco-Puntos</strong> tras validar en recepción.
              </span>
            </div>

            {/* Actions */}
            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={() => {
                  setIsProfileModalOpen(false);
                  setActiveSection("entrega");
                }}
                className={cn(
                  "flex flex-1 items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold transition-all cursor-pointer",
                  isPrisma
                    ? "bg-gradient-to-r from-emerald-400 to-teal-300 text-[#04140d] shadow-lg shadow-emerald-500/20 hover:brightness-105"
                    : "bg-gradient-to-r from-[#0f2419] to-[#0f5132] text-white shadow-lg shadow-emerald-950/20 hover:brightness-110"
                )}
              >
                <Recycle className="h-4 w-4" />
                <span>Entregar Papel</span>
              </button>

              <button
                type="button"
                onClick={logout}
                className={cn(
                  "flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm font-bold transition-colors cursor-pointer",
                  isPrisma
                    ? "border-rose-400/30 bg-rose-500/10 text-rose-200 hover:bg-rose-500/20"
                    : "border-rose-500/25 bg-rose-50 text-rose-700 hover:bg-rose-100"
                )}
              >
                <LogOut className="h-4 w-4" />
                <span>Cerrar Sesión</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
