"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import {
  Check,
  Clock,
  Coins,
  Copy,
  Droplets,
  FileText,
  MapPin,
  Scale,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { cn, pointsToSoles } from "@/lib/utils";

export function DeliveryVoucherModal() {
  const {
    activeDeliveryVoucher,
    setActiveDeliveryVoucher,
    showToast,
    atmosphere,
  } = useApp();

  const isPrisma = atmosphere === "prisma";
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [activeDeliveryVoucher?.idTicket]);

  useEffect(() => {
    if (!activeDeliveryVoucher) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveDeliveryVoucher(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeDeliveryVoucher, setActiveDeliveryVoucher]);

  const handleCopyCode = async () => {
    if (!activeDeliveryVoucher) return;
    const code = activeDeliveryVoucher.codigoValidacion;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      showToast(
        "Código copiado",
        `Código ${code} listo para mostrar en recepción.`
      );
      setTimeout(() => setCopied(false), 2200);
    } catch {
      showToast("Código de validación", `Tu código es ${code}`, "info");
    }
  };

  return (
    <AnimatePresence>
      {activeDeliveryVoucher && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="voucher-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveDeliveryVoucher(null)}
            className={cn(
              "fixed inset-0 backdrop-blur-md",
              isPrisma ? "bg-black/78" : "bg-[#0f2419]/50"
            )}
          />

          {/* Voucher Card (Apple Liquid Glass) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            className={cn(
              "apple-liquid-glass relative z-10 max-h-[92vh] w-full max-w-md overflow-y-auto rounded-[32px] p-5 sm:p-6",
              isPrisma
                ? "!bg-[#091410]/86 text-emerald-50"
                : "!bg-white/84 text-[#0f2419]"
            )}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                      activeDeliveryVoucher.estado === "Validado"
                        ? isPrisma
                          ? "bg-emerald-400/20 text-emerald-300"
                          : "bg-emerald-500/15 text-emerald-800"
                        : isPrisma
                          ? "bg-amber-400/20 text-amber-300"
                          : "bg-amber-500/15 text-amber-800"
                    )}
                  >
                    {activeDeliveryVoucher.estado}
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-[var(--text-muted)]">
                    #{activeDeliveryVoucher.idTicket}
                  </span>
                </div>
                <h2
                  id="voucher-modal-title"
                  className="mt-1.5 text-lg font-extrabold tracking-tight"
                >
                  Pase Digital de Entrega UC
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setActiveDeliveryVoucher(null)}
                aria-label="Cerrar voucher de entrega"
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

            {/* Highlighted Reception Notice */}
            <div
              className={cn(
                "mt-4 rounded-2xl border px-3.5 py-2.5 text-center",
                isPrisma
                  ? "border-amber-300/35 bg-amber-400/15 text-amber-200"
                  : "border-amber-500/35 bg-amber-50 text-amber-900"
              )}
            >
              <p className="text-xs font-extrabold tracking-wide">
                📌 MUESTRA ESTO EN LA RECEPCIÓN
              </p>
              <p className="mt-0.5 text-[11px] opacity-85">
                El encargado pesará tu papel, escaneará este QR y acreditará tus
                Eco-Puntos al instante.
              </p>
            </div>

            {/* Real Offline SVG QR + Copyable Unique Code */}
            <div
              className={cn(
                "mt-4 flex flex-col items-center rounded-2xl border p-4",
                isPrisma
                  ? "border-emerald-400/20 bg-black/35"
                  : "border-emerald-950/10 bg-emerald-500/5"
              )}
            >
              <div className="rounded-2xl bg-white p-3.5 shadow-md ring-1 ring-black/5">
                <QRCodeSVG
                  value={`UC-VALIDA-${activeDeliveryVoucher.idTicket}-${activeDeliveryVoucher.codigoValidacion}`}
                  size={168}
                  level="M"
                  bgColor="#ffffff"
                  fgColor="#0f2419"
                  title={`QR de validación ${activeDeliveryVoucher.codigoValidacion}`}
                />
              </div>

              <button
                type="button"
                onClick={handleCopyCode}
                title="Haz clic para copiar el código de validación"
                className={cn(
                  "mt-3.5 flex items-center gap-2.5 rounded-2xl border px-4 py-2 transition-all active:scale-[0.98] cursor-pointer",
                  isPrisma
                    ? "border-emerald-400/30 bg-emerald-400/10 hover:bg-emerald-400/20"
                    : "border-emerald-700/20 bg-white hover:border-emerald-600/40"
                )}
              >
                <span className="font-mono text-2xl font-black tracking-widest text-[var(--text-primary)]">
                  {activeDeliveryVoucher.codigoValidacion}
                </span>
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-xl px-2 py-1 text-[11px] font-bold",
                    copied
                      ? "bg-emerald-500 text-white"
                      : isPrisma
                        ? "bg-emerald-400/20 text-emerald-200"
                        : "bg-emerald-950/8 text-[#0f2419]"
                  )}
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Copiado
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copiar
                    </>
                  )}
                </span>
              </button>
            </div>

            {/* Complete Ticket Breakdown */}
            <div
              className={cn(
                "mt-4 divide-y rounded-2xl border text-xs",
                isPrisma
                  ? "divide-emerald-400/15 border-emerald-400/20 bg-black/30"
                  : "divide-emerald-950/8 border-emerald-950/10 bg-white/80"
              )}
            >
              <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                <span className="flex items-center gap-1.5 text-[var(--text-muted)]">
                  <User className="h-3.5 w-3.5" />
                  Estudiante / Usuario
                </span>
                <span className="text-right font-bold">
                  {activeDeliveryVoucher.estudiante}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                <span className="flex items-center gap-1.5 text-[var(--text-muted)]">
                  <FileText className="h-3.5 w-3.5" />
                  Cantidad estimada
                </span>
                <span className="font-bold">
                  {activeDeliveryVoucher.hojas} hojas
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                <span className="flex items-center gap-1.5 text-[var(--text-muted)]">
                  <Scale className="h-3.5 w-3.5" />
                  Peso estimado & Agua
                </span>
                <span className="flex items-center gap-2 font-bold">
                  <span>{activeDeliveryVoucher.kilos} kg</span>
                  <span
                    className={cn(
                      "inline-flex items-center gap-0.5",
                      isPrisma ? "text-cyan-300" : "text-cyan-700"
                    )}
                  >
                    <Droplets className="h-3 w-3" />
                    {activeDeliveryVoucher.agua} L
                  </span>
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                <span className="flex items-center gap-1.5 text-[var(--text-muted)]">
                  <Coins className="h-3.5 w-3.5 text-amber-500" />
                  Puntos por acreditar
                </span>
                <span
                  className={cn(
                    "font-extrabold",
                    isPrisma ? "text-emerald-300" : "text-emerald-700"
                  )}
                >
                  +{activeDeliveryVoucher.puntosAcreditar} Pts (S/{" "}
                  {pointsToSoles(activeDeliveryVoucher.puntosAcreditar).toFixed(2)})
                </span>
              </div>

              <div className="flex items-start justify-between gap-3 px-3.5 py-2.5">
                <span className="flex shrink-0 items-center gap-1.5 text-[var(--text-muted)]">
                  <MapPin className="h-3.5 w-3.5" />
                  Estación
                </span>
                <span className="text-right font-semibold">
                  {activeDeliveryVoucher.estacion}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                <span className="flex items-center gap-1.5 text-[var(--text-muted)]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Confidencialidad
                </span>
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[11px] font-bold",
                    activeDeliveryVoucher.confidencial
                      ? isPrisma
                        ? "bg-cyan-400/15 text-cyan-300"
                        : "bg-cyan-500/12 text-cyan-800"
                      : isPrisma
                        ? "bg-white/10 text-emerald-200"
                        : "bg-emerald-950/6 text-[#456051]"
                  )}
                >
                  {activeDeliveryVoucher.confidencial
                    ? "Trituración Confidencial"
                    : "Acopio Estándar"}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                <span className="flex items-center gap-1.5 text-[var(--text-muted)]">
                  <Clock className="h-3.5 w-3.5" />
                  Fecha de emisión
                </span>
                <span className="font-mono text-[11px] text-[var(--text-muted)]">
                  {activeDeliveryVoucher.fecha}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setActiveDeliveryVoucher(null)}
              className={cn(
                "mt-5 w-full rounded-2xl px-4 py-3 text-sm font-bold transition-all cursor-pointer",
                isPrisma
                  ? "bg-gradient-to-r from-emerald-400 to-teal-300 text-[#04140d] hover:brightness-105"
                  : "bg-[#0f2419] text-white hover:bg-[#163826]"
              )}
            >
              Entendido, listo para recepción
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
