"use client";

import React, { useEffect, useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Coins,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { LiquidSurface } from "@/components/ui/LiquidSurface";
import {
  cn,
  computeDiscountSoles,
  computeMaxApplicablePoints,
  getEcoPuntos,
  MIN_REDEEM_POINTS,
} from "@/lib/utils";

export function CartDrawer() {
  const {
    cart,
    webConfig,
    updateCartQty,
    removeFromCart,
    clearCart,
    isCartDrawerOpen,
    setIsCartDrawerOpen,
    setActiveSection,
    currentUser,
    atmosphere,
    showToast,
  } = useApp();

  const isPrisma = atmosphere === "prisma";
  const cleanWa = String(webConfig.whatsappPhone || "51972213867").replace(/\D/g, "");
  const whatsappDigits = cleanWa.startsWith("51") ? cleanWa : `51${cleanWa}`;
  const whatsappUrl = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
    "Hola Papel con Propósito UC Cusco, quisiera comunicarme con el vendedor para consultar sobre un producto o pedido."
  )}`;

  useEffect(() => {
    if (!isCartDrawerOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsCartDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isCartDrawerOpen, setIsCartDrawerOpen]);

  const totalItems = useMemo(
    () => cart.reduce((acc, item) => acc + item.qty, 0),
    [cart]
  );

  const subtotal = useMemo(
    () =>
      Number(
        cart.reduce((acc, item) => acc + item.priceSoles * item.qty, 0).toFixed(2)
      ),
    [cart]
  );

  const userPoints = getEcoPuntos(currentUser);
  const maxPoints = useMemo(
    () => computeMaxApplicablePoints(subtotal, userPoints),
    [subtotal, userPoints]
  );
  const maxDiscount = useMemo(
    () => computeDiscountSoles(maxPoints, subtotal),
    [maxPoints, subtotal]
  );
  const estimatedTotal = Math.max(0, Number((subtotal - maxDiscount).toFixed(2)));

  const handleGoToCheckout = () => {
    setIsCartDrawerOpen(false);
    setActiveSection("productos", "checkout-panel");
  };

  const handleClearCart = () => {
    clearCart();
    showToast("Carrito vaciado", "Puedes seguir explorando el catálogo UC.", "info");
  };

  return (
    <>
      {/* Desktop Bottom-Right Floating Stack: WhatsApp Seller CTA directly above Cart Capsule */}
      <div className="fixed bottom-4 right-4 z-40 hidden flex-col items-end gap-2 md:flex">
        <LiquidSurface
          variant="capsule"
          liquidPress
          interactiveLight
          borderRadius={999}
          configOverrides={{
            blur: 16,
            tintOpacity: isPrisma ? 0.56 : 0.65,
          }}
        >
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Contactar al vendedor por WhatsApp (972213867)"
            className="flex items-center gap-2 px-3 py-1.5 text-[var(--text-primary)] transition hover:text-emerald-500"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#25D366] text-white shadow-md shadow-[#25D366]/30">
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm5.8 14.12c-.24.68-1.41 1.3-1.95 1.38-.52.08-1.18.11-1.91-.12-.45-.14-1.02-.34-1.75-.66-3.09-1.34-5.1-4.47-5.26-4.68-.15-.21-1.26-1.67-1.26-3.19s.79-2.26 1.07-2.57c.28-.31.62-.39.82-.39.2 0 .41 0 .59.01.19.01.44-.07.69.53.26.62.87 2.13.95 2.28.08.16.13.34.03.55-.1.21-.15.34-.31.52-.15.18-.32.4-.46.54-.15.15-.31.32-.13.62.18.31.8 1.32 1.72 2.14 1.18 1.05 2.18 1.38 2.49 1.54.31.15.49.13.67-.08.18-.21.77-.9.98-1.21.21-.31.41-.26.69-.16.28.11 1.8.85 2.11 1 .31.15.51.23.59.36.08.13.08.75-.16 1.43z" />
              </svg>
            </span>
            <div className="text-left leading-tight">
              <p className="text-[9.5px] font-bold uppercase tracking-wider text-emerald-500">
                WhatsApp Vendedor
              </p>
              <p className="text-[11.5px] font-extrabold">972 213 867</p>
            </div>
          </a>
        </LiquidSurface>

        <AnimatePresence>
          {totalItems > 0 && !isCartDrawerOpen && (
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.9 }}
            >
              <LiquidSurface
                variant="capsule"
                liquidPress
                interactiveLight
                borderRadius={999}
                configOverrides={{
                  blur: 16,
                  tintOpacity: isPrisma ? 0.56 : 0.62,
                }}
              >
                <button
                  type="button"
                  onClick={() => setIsCartDrawerOpen(true)}
                  aria-label={`Abrir carrito (${totalItems} productos)`}
                  className="flex items-center gap-3 px-4 py-2.5 text-[var(--text-primary)] cursor-pointer"
                >
                  <div className="apple-liquid-inset relative flex h-9 w-9 items-center justify-center rounded-full text-emerald-500">
                    <ShoppingBag className="h-4.5 w-4.5" />
                    <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-amber-400 px-1 text-[10px] font-black text-[#0f2419] shadow">
                      {totalItems}
                    </span>
                  </div>

                  <div className="text-left leading-tight">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Tu Carrito
                    </p>
                    <p className="text-sm font-extrabold">
                      S/ {subtotal.toFixed(2)}
                    </p>
                  </div>
                </button>
              </LiquidSurface>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile Bottom-Right Floating Stack: WhatsApp above Cart Pill */}
      <div className="fixed bottom-24 right-4 z-40 flex flex-col items-end gap-2 md:hidden">
        <LiquidSurface
          variant="capsule"
          liquidPress
          borderRadius={999}
          configOverrides={{ blur: 18, tintOpacity: isPrisma ? 0.6 : 0.7 }}
        >
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Contactar vendedor por WhatsApp"
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-extrabold text-[var(--text-primary)]"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#25D366] text-white">
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
                <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm5.8 14.12c-.24.68-1.41 1.3-1.95 1.38-.52.08-1.18.11-1.91-.12-.45-.14-1.02-.34-1.75-.66-3.09-1.34-5.1-4.47-5.26-4.68-.15-.21-1.26-1.67-1.26-3.19s.79-2.26 1.07-2.57c.28-.31.62-.39.82-.39.2 0 .41 0 .59.01.19.01.44-.07.69.53.26.62.87 2.13.95 2.28.08.16.13.34.03.55-.1.21-.15.34-.31.52-.15.18-.32.4-.46.54-.15.15-.31.32-.13.62.18.31.8 1.32 1.72 2.14 1.18 1.05 2.18 1.38 2.49 1.54.31.15.49.13.67-.08.18-.21.77-.9.98-1.21.21-.31.41-.26.69-.16.28.11 1.8.85 2.11 1 .31.15.51.23.59.36.08.13.08.75-.16 1.43z" />
              </svg>
            </span>
            <span>WhatsApp</span>
          </a>
        </LiquidSurface>

        <AnimatePresence>
          {totalItems > 0 && !isCartDrawerOpen && (
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.9 }}
            >
              <LiquidSurface
                variant="capsule"
                liquidPress
                borderRadius={999}
                configOverrides={{ blur: 18, tintOpacity: isPrisma ? 0.6 : 0.68 }}
              >
                <button
                  type="button"
                  onClick={() => setIsCartDrawerOpen(true)}
                  aria-label={`Ver carrito (${totalItems} artículos)`}
                  className="flex items-center gap-2 px-3.5 py-2 text-xs font-bold text-[var(--text-primary)] cursor-pointer"
                >
                  <ShoppingBag className="h-3.5 w-3.5 text-amber-500" />
                  <span>{totalItems}</span>
                  <span className="opacity-60">·</span>
                  <span>S/ {subtotal.toFixed(2)}</span>
                </button>
              </LiquidSurface>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Slide-Over Cart Drawer */}
      <AnimatePresence>
        {isCartDrawerOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-drawer-title"
            className="fixed inset-0 z-50 flex justify-end"
          >
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCartDrawerOpen(false)}
              className={cn(
                "fixed inset-0 backdrop-blur-sm",
                isPrisma ? "bg-black/75" : "bg-[#0f2419]/45"
              )}
            />

            {/* Panel */}
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 34 }}
              className={cn(
                "apple-liquid-glass relative z-10 flex h-full w-full max-w-md flex-col rounded-l-[32px]",
                isPrisma
                  ? "!bg-[#07110d]/82 text-emerald-50"
                  : "!bg-[#f5f7f9]/84 text-[#0f2419]"
              )}
            >
              {/* Drawer Header */}
              <div
                className={cn(
                  "flex items-center justify-between border-b px-5 py-4",
                  isPrisma ? "border-emerald-400/15" : "border-emerald-950/10"
                )}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-2xl",
                      isPrisma
                        ? "bg-emerald-400/15 text-emerald-300"
                        : "bg-emerald-500/12 text-emerald-800"
                    )}
                  >
                    <ShoppingBag className="h-5 w-5" />
                  </div>
                  <div>
                    <h2
                      id="cart-drawer-title"
                      className="text-base font-extrabold tracking-tight"
                    >
                      Carrito Circular UC
                    </h2>
                    <p className="text-xs text-[var(--text-muted)]">
                      {totalItems === 0
                        ? "Sin productos aún"
                        : `${totalItems} ${totalItems === 1 ? "producto" : "productos"} seleccionados`}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsCartDrawerOpen(false)}
                  aria-label="Cerrar carrito"
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full border transition-colors cursor-pointer",
                    isPrisma
                      ? "border-emerald-400/20 bg-white/5 text-emerald-200 hover:bg-white/10"
                      : "border-emerald-950/10 bg-white text-[#456051] hover:text-[#0f2419]"
                  )}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Drawer Items List */}
              <div className="flex-1 overflow-y-auto px-5 py-4">
                {cart.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center py-10 text-center">
                    <div
                      className={cn(
                        "flex h-16 w-16 items-center justify-center rounded-3xl border",
                        isPrisma
                          ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
                          : "border-emerald-950/10 bg-emerald-500/10 text-emerald-700"
                      )}
                    >
                      <ShoppingBag className="h-7 w-7" />
                    </div>
                    <h3 className="mt-4 text-base font-bold">
                      Tu carrito está vacío
                    </h3>
                    <p className="mt-1 max-w-xs text-xs text-[var(--text-muted)]">
                      Explora libretas artesanales, papel germinable y organizadores
                      hechos con papel recuperado del campus.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setIsCartDrawerOpen(false);
                        setActiveSection("productos");
                      }}
                      className={cn(
                        "mt-5 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold transition-all cursor-pointer",
                        isPrisma
                          ? "bg-emerald-400 text-[#04140d]"
                          : "bg-[#0f2419] text-white"
                      )}
                    >
                      <span>Ver Catálogo de Productos</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <AnimatePresence initial={false}>
                      {cart.map((item) => (
                        <motion.div
                          key={item.id}
                          layout
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: 40 }}
                          className={cn(
                            "flex gap-3 rounded-2xl border p-3",
                            isPrisma
                              ? "border-emerald-400/15 bg-black/35"
                              : "border-emerald-950/10 bg-white/90 shadow-sm"
                          )}
                        >
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="h-18 w-18 shrink-0 rounded-xl object-cover"
                          />

                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="line-clamp-2 text-xs font-bold leading-snug">
                                {item.name}
                              </h3>
                              <button
                                type="button"
                                onClick={() => removeFromCart(item.id)}
                                aria-label={`Eliminar ${item.name}`}
                                className="shrink-0 rounded-lg p-1 text-[var(--text-muted)] transition-colors hover:bg-rose-500/10 hover:text-rose-500 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                              Semilla: {item.seedType} · S/ {item.priceSoles.toFixed(2)} c/u
                            </p>

                            <div className="mt-2.5 flex items-center justify-between">
                              <div
                                className={cn(
                                  "inline-flex items-center gap-1 rounded-full border p-0.5",
                                  isPrisma
                                    ? "border-emerald-400/20 bg-white/5"
                                    : "border-emerald-950/10 bg-emerald-950/5"
                                )}
                              >
                                <button
                                  type="button"
                                  onClick={() => updateCartQty(item.id, -1)}
                                  aria-label={`Disminuir cantidad de ${item.name}`}
                                  className="flex h-6 w-6 items-center justify-center rounded-full transition-colors hover:bg-emerald-500/20 cursor-pointer"
                                >
                                  <Minus className="h-3 w-3" />
                                </button>
                                <span className="min-w-[1.5rem] text-center text-xs font-bold">
                                  {item.qty}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateCartQty(item.id, 1)}
                                  aria-label={`Aumentar cantidad de ${item.name}`}
                                  className="flex h-6 w-6 items-center justify-center rounded-full transition-colors hover:bg-emerald-500/20 cursor-pointer"
                                >
                                  <Plus className="h-3 w-3" />
                                </button>
                              </div>

                              <span className="text-sm font-extrabold">
                                S/ {(item.priceSoles * item.qty).toFixed(2)}
                              </span>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                )}
              </div>

              {/* Footer: Eco-Puntos Preview & Primary Checkout CTA */}
              {cart.length > 0 && (
                <div
                  className={cn(
                    "border-t px-5 py-4",
                    isPrisma
                      ? "border-emerald-400/15 bg-black/40"
                      : "border-emerald-950/10 bg-white/85"
                  )}
                >
                  {/* Eco-Puntos Discount Preview */}
                  <div
                    className={cn(
                      "rounded-2xl border p-3 text-xs",
                      isPrisma
                        ? "border-emerald-400/25 bg-emerald-400/10"
                        : "border-emerald-700/15 bg-emerald-500/8"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2 font-bold">
                      <span className="flex items-center gap-1.5">
                        <Coins className="h-3.5 w-3.5 text-amber-500" />
                        Vista previa Eco-Puntos
                      </span>
                      {currentUser && (
                        <span className="text-[11px] text-[var(--text-muted)]">
                          Saldo: {userPoints} Pts
                        </span>
                      )}
                    </div>

                    {!currentUser ? (
                      <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                        Inicia sesión al confirmar pago para aplicar hasta 50% de
                        descuento con tus Eco-Puntos.
                      </p>
                    ) : maxPoints >= MIN_REDEEM_POINTS ? (
                      <div className="mt-1.5 space-y-0.5 text-[11px]">
                        <p
                          className={cn(
                            "font-semibold",
                            isPrisma ? "text-emerald-300" : "text-emerald-700"
                          )}
                        >
                          <Sparkles className="mr-1 inline h-3 w-3" />
                          Puedes canjear hasta {maxPoints} Pts (-S/{" "}
                          {maxDiscount.toFixed(2)}, tope 50%)
                        </p>
                        <p className="text-[var(--text-muted)]">
                          Total estimado con descuento máximo:{" "}
                          <strong className="text-[var(--text-primary)]">
                            S/ {estimatedTotal.toFixed(2)}
                          </strong>
                        </p>
                      </div>
                    ) : (
                      <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                        Tienes {userPoints} Pts. Reúne al menos {MIN_REDEEM_POINTS}{" "}
                        Pts entregando papel en el campus para canjear descuentos.
                      </p>
                    )}
                  </div>

                  {/* Subtotal Summary */}
                  <div className="mt-3 flex items-center justify-between text-sm">
                    <span className="font-semibold text-[var(--text-muted)]">
                      Subtotal productos
                    </span>
                    <span className="text-lg font-black">
                      S/ {subtotal.toFixed(2)}
                    </span>
                  </div>

                  {/* Primary & Secondary Actions */}
                  <div className="mt-3.5 flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={handleGoToCheckout}
                      className={cn(
                        "flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold transition-all cursor-pointer",
                        isPrisma
                          ? "bg-gradient-to-r from-emerald-400 via-emerald-300 to-teal-300 text-[#04140d] shadow-lg shadow-emerald-500/20 hover:brightness-105"
                          : "bg-gradient-to-r from-[#0f2419] via-[#123d28] to-[#0f5132] text-white shadow-lg shadow-emerald-950/20 hover:brightness-110"
                      )}
                    >
                      <span>Ir a Confirmar Pago</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={handleClearCart}
                      className={cn(
                        "flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition-colors cursor-pointer",
                        isPrisma
                          ? "text-emerald-200/70 hover:bg-white/5 hover:text-rose-300"
                          : "text-[#456051] hover:bg-rose-50 hover:text-rose-700"
                      )}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Vaciar carrito</span>
                    </button>
                  </div>
                </div>
              )}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
