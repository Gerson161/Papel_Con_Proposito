"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { LiquidSurface } from "@/components/ui/LiquidSurface";
import { cn } from "@/lib/utils";

const VARIANT_STYLES = {
  success: {
    icon: CheckCircle2,
    solarBadge: "bg-emerald-500/15 text-emerald-700 border-emerald-500/25",
    prismaBadge: "bg-emerald-400/15 text-emerald-300 border-emerald-400/30",
    glow: "shadow-emerald-500/15",
    bar: "bg-emerald-500",
  },
  info: {
    icon: Info,
    solarBadge: "bg-teal-500/15 text-teal-700 border-teal-500/25",
    prismaBadge: "bg-cyan-400/15 text-cyan-300 border-cyan-400/30",
    glow: "shadow-cyan-500/15",
    bar: "bg-cyan-500",
  },
  warning: {
    icon: AlertTriangle,
    solarBadge: "bg-amber-500/15 text-amber-700 border-amber-500/30",
    prismaBadge: "bg-amber-400/15 text-amber-300 border-amber-400/30",
    glow: "shadow-amber-500/15",
    bar: "bg-amber-500",
  },
} as const;

export function ToastBanner() {
  const { toasts, dismissToast, atmosphere, isCartDrawerOpen } = useApp();
  const isPrisma = atmosphere === "prisma";

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className={cn(
        "pointer-events-none fixed inset-x-0 top-20 z-[60] flex flex-col items-center gap-2.5 px-4 transition-[padding] duration-300 sm:top-24",
        isCartDrawerOpen && "md:pr-[28rem]"
      )}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {toasts.map((toast) => {
          const variant = toast.variant ?? "success";
          const cfg = VARIANT_STYLES[variant];
          const Icon = cfg.icon;

          return (
            <motion.div
              key={toast.id}
              layout
              role="status"
              initial={{ opacity: 0, y: -22, scale: 0.88 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -16, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 460, damping: 32, mass: 0.8 }}
              className="pointer-events-auto w-full max-w-md"
            >
              <LiquidSurface
                variant="capsule"
                borderRadius={999}
                configOverrides={{
                  blur: 22,
                  tintOpacity: isPrisma ? 0.56 : 0.62,
                }}
                className={cn("w-full", cfg.glow)}
                innerClassName="relative flex items-center gap-3 px-3.5 py-2.5"
              >
              {/* Dynamic Island subtle top shimmer line */}
              <span
                aria-hidden="true"
                className={cn(
                  "absolute inset-x-8 top-0 h-[1.5px] rounded-full opacity-75",
                  cfg.bar
                )}
              />

              <div
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border",
                  isPrisma ? cfg.prismaBadge : cfg.solarBadge
                )}
              >
                <Icon className="h-4.5 w-4.5" />
              </div>

              <div className="min-w-0 flex-1 pr-1">
                <p className="truncate text-sm font-semibold leading-tight text-[var(--text-primary)]">
                  {toast.title}
                </p>
                {toast.subtitle && (
                  <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-[var(--text-muted)]">
                    {toast.subtitle}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Cerrar notificación"
                className="apple-liquid-inset flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
              </LiquidSurface>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
