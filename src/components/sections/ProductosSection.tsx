"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Droplets,
  ExternalLink,
  Eye,
  MapPin,
  Minus,
  PackageCheck,
  Phone,
  Plus,
  Printer,
  Receipt,
  RefreshCw,
  Search,
  ShoppingBag,
  ShoppingCart,
  Smartphone,
  Sparkles,
  Sprout,
  Trash2,
  Truck,
  User,
  Wallet,
  X,
} from "lucide-react";
import { TiltedCard } from "@/components/motion/ReactBitsText";
import { LiquidSurface } from "@/components/ui/LiquidSurface";
import { useApp } from "@/context/AppContext";
import { PRODUCT_CATEGORIES } from "@/data/catalog";
import { CAMPUS_MAP_CONFIG, PICKUP_POINTS } from "@/data/stations";
import {
  cn,
  computeDiscountSoles,
  computeMaxApplicablePoints,
  getEcoPuntos,
  MIN_REDEEM_POINTS,
  POINTS_STEP,
  pointsToSoles,
} from "@/lib/utils";
import type { DeliveryMode, PaymentMethod, Product } from "@/types";

export function ProductosSection() {
  const {
    currentUser,
    atmosphere,
    cart,
    products,
    webConfig,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    lastOrderReceipt,
    setLastOrderReceipt,
    orders,
    submitOrder,
    refreshData,
    setActiveSection,
    setAuthTab,
    setIsAuthModalOpen,
    showToast,
  } = useApp();

  const isPrisma = atmosphere === "prisma";

  const [selectedCategory, setSelectedCategory] =
    useState<(typeof PRODUCT_CATEGORIES)[number]>("Todos");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [detailQty, setDetailQty] = useState<number>(1);

  // Checkout state
  const [checkoutStep, setCheckoutStep] = useState<"summary" | "payment">("summary");
  const [pointsUsed, setPointsUsed] = useState<number>(0);
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>("recojo");
  const [selectedPickupCampus, setSelectedPickupCampus] = useState<string>(PICKUP_POINTS[0]);
  const [deliveryAddress, setDeliveryAddress] = useState<string>("");
  const [deliveryReference, setDeliveryReference] = useState<string>("");
  const [deliveryPhone, setDeliveryPhone] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("yape");
  const [payerName, setPayerName] = useState<string>("");
  const [payerPhone, setPayerPhone] = useState<string>("");
  const [isSubmittingOrder, setIsSubmittingOrder] = useState<boolean>(false);
  const [isRefreshingOrders, setIsRefreshingOrders] = useState<boolean>(false);
  const [expandedMapOrderId, setExpandedMapOrderId] = useState<string | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  // Close quick detail modal with Escape
  useEffect(() => {
    if (!detailProduct) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDetailProduct(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [detailProduct]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchCategory = selectedCategory === "Todos" || p.category === selectedCategory;
      if (!matchCategory) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.seedType.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [products, searchQuery, selectedCategory]);

  const userPts = getEcoPuntos(currentUser);
  const cartItemCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.qty, 0),
    [cart]
  );
  const subtotal = useMemo(
    () => Number(cart.reduce((acc, item) => acc + item.priceSoles * item.qty, 0).toFixed(2)),
    [cart]
  );

  const maxApplicablePoints = useMemo(
    () => computeMaxApplicablePoints(subtotal, userPts),
    [subtotal, userPts]
  );

  const effectivePointsUsed = useMemo(() => {
    if (maxApplicablePoints < MIN_REDEEM_POINTS) return 0;
    const clamped = Math.min(pointsUsed, maxApplicablePoints);
    const stepped = Math.floor(clamped / POINTS_STEP) * POINTS_STEP;
    if (stepped > 0 && stepped < MIN_REDEEM_POINTS) return 0;
    return stepped;
  }, [pointsUsed, maxApplicablePoints]);

  const discountSoles = useMemo(
    () => computeDiscountSoles(effectivePointsUsed, subtotal),
    [effectivePointsUsed, subtotal]
  );

  const shippingCost = deliveryMode === "envio" && cart.length > 0 ? webConfig.shippingCostSoles : 0;
  const finalPaid = useMemo(
    () => Math.max(0, Number((subtotal - discountSoles + shippingCost).toFixed(2))),
    [subtotal, discountSoles, shippingCost]
  );

  const handlePointsSliderChange = (nextRaw: number) => {
    if (maxApplicablePoints < MIN_REDEEM_POINTS) {
      setPointsUsed(0);
      return;
    }
    if (nextRaw > 0 && nextRaw < MIN_REDEEM_POINTS) {
      if (effectivePointsUsed === 0) {
        setPointsUsed(Math.min(maxApplicablePoints, MIN_REDEEM_POINTS));
      } else {
        setPointsUsed(0);
      }
      return;
    }
    setPointsUsed(Math.min(maxApplicablePoints, nextRaw));
  };

  const scrollToCheckout = () => {
    const el = document.getElementById("checkout-panel");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleOpenDetail = (product: Product) => {
    setDetailProduct(product);
    setDetailQty(1);
  };

  const handleContinueToPayment = () => {
    setCheckoutError(null);
    if (cart.length === 0) {
      setCheckoutError("Agrega al menos un producto artesanal antes de continuar.");
      return;
    }
    if (!currentUser) {
      setAuthTab("login");
      setIsAuthModalOpen(true);
      showToast("Inicia sesión primero", "Accede a tu cuenta para continuar con tu pedido.", "warning");
      return;
    }
    if (deliveryMode === "envio") {
      if (!deliveryAddress.trim()) {
        setCheckoutError("Ingresa tu dirección en Cusco para programar el despacho.");
        return;
      }
      if (deliveryPhone.trim() && deliveryPhone.trim().length < 7) {
        setCheckoutError("Verifica el número de celular para coordinación de entrega.");
        return;
      }
    }

    if (!payerName.trim() && currentUser.nombre) {
      setPayerName(currentUser.nombre);
    }
    if (!payerPhone.trim() && deliveryPhone.trim()) {
      setPayerPhone(deliveryPhone.trim());
    }
    setCheckoutStep("payment");
  };

  const handleConfirmOrder = async () => {
    setCheckoutError(null);
    if (cart.length === 0) {
      setCheckoutError("Agrega al menos un producto artesanal antes de confirmar.");
      return;
    }
    if (deliveryMode === "envio" && !deliveryAddress.trim()) {
      setCheckoutError("Ingresa tu dirección en Cusco para programar el despacho.");
      return;
    }
    if (paymentMethod === "yape") {
      if (payerName.trim().length < 2) {
        setCheckoutError("Ingresa el nombre completo de quien realiza el pago en Yape.");
        return;
      }
      if (payerPhone.trim().replace(/\D/g, "").length < 7) {
        setCheckoutError("Ingresa un número de teléfono válido del titular del Yape.");
        return;
      }
    }

    setIsSubmittingOrder(true);
    try {
      const res = await submitOrder({
        pointsUsed: effectivePointsUsed,
        deliveryMode,
        deliveryAddress: deliveryAddress.trim(),
        deliveryReference: deliveryReference.trim(),
        deliveryPhone: deliveryPhone.trim(),
        selectedPickupCampus,
        paymentMethod,
        payerName: paymentMethod === "yape" ? payerName.trim() : undefined,
        payerPhone: paymentMethod === "yape" ? payerPhone.trim() : undefined,
      });
      if (!res.ok && res.error) {
        setCheckoutError(res.error);
      } else if (res.ok) {
        setPointsUsed(0);
        setCheckoutStep("summary");
        setPayerName("");
        setPayerPhone("");
      }
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  const handleRefreshOrders = async () => {
    if (isRefreshingOrders) return;
    setIsRefreshingOrders(true);
    try {
      await refreshData();
    } finally {
      setIsRefreshingOrders(false);
    }
  };

  const handleCopyReceipt = async () => {
    if (!lastOrderReceipt) return;
    const summary = [
      `COMPROBANTE PAPEL CON PROPÓSITO · UC CUSCO`,
      `Pedido: ${lastOrderReceipt.orderId}`,
      `Fecha: ${lastOrderReceipt.date}`,
      `Estudiante: ${lastOrderReceipt.buyer} (${lastOrderReceipt.email})`,
      `Artículos: ${lastOrderReceipt.items.map((i) => `${i.qty}x ${i.name}`).join(", ")}`,
      `Subtotal: S/ ${lastOrderReceipt.subtotal.toFixed(2)}`,
      `Descuento Eco-Puntos (${lastOrderReceipt.pointsUsed} Pts): -S/ ${lastOrderReceipt.discountSoles.toFixed(2)}`,
      `Envío: S/ ${lastOrderReceipt.shippingCost.toFixed(2)}`,
      `Total Pagado: S/ ${lastOrderReceipt.finalPaid.toFixed(2)}`,
      `Entrega: ${lastOrderReceipt.deliveryMode} · ${lastOrderReceipt.deliveryDetail}`,
      `Método: ${lastOrderReceipt.method}`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(summary);
      showToast("Comprobante copiado", `Código ${lastOrderReceipt.orderId} listo para pegar.`);
    } catch {
      showToast("No se pudo copiar", "Copia manualmente el código de pedido.", "warning");
    }
  };

  return (
    <section className="relative mx-auto w-full max-w-7xl px-4 pb-28 pt-24 sm:px-6 md:pb-20 lg:px-8">
      {/* Header & Top Action Bar */}
      <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[var(--glass-border)] bg-[var(--glass-bg)] px-3.5 py-1.5 text-xs font-semibold tracking-wider uppercase text-emerald-500 backdrop-blur-md">
            <Sprout className="h-3.5 w-3.5" />
            <span>Catálogo Circular · UC Cusco</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
            Papel que Florece &amp;{" "}
            <span className="bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-500 bg-clip-text text-transparent">
              Supraciclaje Studio
            </span>
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
            Cada pieza reutiliza fibra recuperada del campus e incluye semillas nativas andinas.
            Canjea tus Eco-Puntos hasta por un{" "}
            <strong className="text-[var(--text-primary)]">50% de descuento</strong>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {currentUser ? (
            <div className="frosted-capsule flex items-center gap-2.5 rounded-2xl px-4 py-2.5">
              <Sparkles className="h-4 w-4 text-amber-500" />
              <div className="text-xs">
                <span className="block text-[var(--text-muted)]">Tu Saldo Disponible</span>
                <span className="font-extrabold text-emerald-500">
                  {userPts} Pts (S/ {pointsToSoles(userPts).toFixed(2)})
                </span>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setAuthTab("registro");
                setIsAuthModalOpen(true);
              }}
              className="frosted-capsule flex cursor-pointer items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold transition hover:border-emerald-500"
            >
              <Sparkles className="h-4 w-4 text-amber-500" />
              <span>Crear Cuenta (+50 Pts)</span>
            </button>
          )}

          <button
            type="button"
            onClick={scrollToCheckout}
            className="inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400 sm:text-sm"
          >
            <ShoppingCart className="h-4 w-4" />
            <span>
              Ir a Confirmación de Pago{cartItemCount > 0 ? ` (${cartItemCount})` : ""}
            </span>
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Category Filter Pills (Apple Liquid Glass Capsule + Droplet Lens) & Search */}
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <LiquidSurface
          variant="capsule"
          interactiveLight
          borderRadius={999}
          className="self-start max-w-full"
          innerClassName="flex flex-wrap gap-1 p-1.5"
        >
          {PRODUCT_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={cn(
                  "relative cursor-pointer rounded-full px-4 py-1.5 text-xs font-bold transition sm:text-sm",
                  active
                    ? isPrisma
                      ? "text-white font-extrabold"
                      : "text-[#0d1f16] font-extrabold"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="activeCatalogCat"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    className="apple-liquid-lens absolute inset-0 -z-0 rounded-full"
                  />
                )}
                <span className="relative z-10">{category}</span>
              </button>
            );
          })}
        </LiquidSurface>

        {/* Real-time Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 z-10 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar libreta, muña, semillas..."
            aria-label="Buscar productos del catálogo"
            className="apple-liquid-glass w-full rounded-full py-2.5 pr-9 pl-10 text-sm outline-none transition focus:ring-2 focus:ring-emerald-500/40"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Limpiar búsqueda"
              className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Product Grid (1 col mobile, 2 tablet, 3 desktop) */}
      {filteredProducts.length === 0 ? (
        <div className="frosted-capsule mb-14 rounded-3xl p-10 text-center">
          <Search className="mx-auto h-10 w-10 text-emerald-500/50" />
          <h3 className="mt-3 text-lg font-bold">No encontramos coincidencias</h3>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Prueba con otra categoría o limpia el término de búsqueda.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("Todos");
              setSearchQuery("");
            }}
            className="mt-4 cursor-pointer rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-white"
          >
            Ver todos los productos
          </button>
        </div>
      ) : (
        <div className="mb-16 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => {
            const inCartQty = cart.find((c) => c.id === product.id)?.qty ?? 0;
            return (
              <TiltedCard
                key={product.id}
                rotateAmplitude={7}
                scaleOnHover={1.015}
                className="spotlight-card frosted-capsule flex h-full flex-col justify-between rounded-3xl p-4 sm:p-5"
              >
                <div>
                  {/* Image Frame */}
                  <div
                    onClick={() => handleOpenDetail(product)}
                    className="group relative aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-2xl bg-black/10"
                  >
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />

                    {/* Top Badges */}
                    <div className="absolute top-3 right-3 left-3 flex items-center justify-between gap-2">
                      <span
                        className="rounded-full px-2.5 py-1 text-[11px] font-extrabold text-white shadow"
                        style={{ backgroundColor: product.accentColor }}
                      >
                        {product.badge}
                      </span>
                      <span className="rounded-full bg-black/60 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-md">
                        {product.category}
                      </span>
                    </div>

                    {/* Quick View Pill on Hover */}
                    <div className="absolute right-3 bottom-3 flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-[#0f2419] opacity-95 shadow backdrop-blur-sm transition group-hover:bg-emerald-500 group-hover:text-white">
                      <Eye className="h-3.5 w-3.5" />
                      <span>Ver specs</span>
                    </div>
                  </div>

                  {/* Card Details */}
                  <div className="mt-4 space-y-2.5">
                    <h3 className="text-lg font-extrabold leading-snug">{product.name}</h3>
                    <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                      {product.subtitle}
                    </p>

                    {/* Environmental Chips */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/12 px-2.5 py-1 text-[11px] font-semibold text-cyan-500">
                        <Droplets className="h-3 w-3" />
                        {product.waterSaved}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2.5 py-1 text-[11px] font-semibold text-emerald-500">
                        <Sprout className="h-3 w-3" />
                        {product.seedType}
                      </span>
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold",
                          product.stock <= 0
                            ? "bg-rose-500/15 text-rose-500"
                            : product.stock <= 5
                              ? "bg-amber-500/15 text-amber-500"
                              : "border border-[var(--glass-border)] text-[var(--text-muted)]"
                        )}
                      >
                        {product.stock <= 0 ? "Agotado" : `Stock: ${product.stock}`}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Pricing & Actions */}
                <div className="mt-5 border-t border-[var(--glass-border)] pt-4">
                  <div className="mb-3.5 flex items-end justify-between gap-2">
                    <div>
                      <span className="block text-[11px] font-medium text-[var(--text-muted)]">
                        Precio comunitario
                      </span>
                      <span className="text-2xl font-black tracking-tight">
                        S/ {product.priceSoles.toFixed(2)}
                      </span>
                    </div>
                    <span className="rounded-xl bg-amber-500/12 px-2.5 py-1 text-right text-[11px] font-bold text-amber-500">
                      Hasta 50% desc. con {product.pointsCost} Pts
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenDetail(product)}
                      className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[var(--glass-border)] px-3.5 py-2.5 text-xs font-bold transition hover:border-emerald-500 hover:text-emerald-500"
                    >
                      <Eye className="h-4 w-4" />
                      <span>Detalles</span>
                    </button>
                    <button
                      type="button"
                      disabled={product.stock <= 0 || inCartQty >= product.stock}
                      onClick={() => addToCart(product, 1)}
                      className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2.5 text-xs font-extrabold text-white shadow-md shadow-emerald-500/20 transition hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <ShoppingBag className="h-4 w-4" />
                      <span>
                        {product.stock <= 0
                          ? "Agotado"
                          : inCartQty >= product.stock
                            ? `Máx. (${product.stock})`
                            : inCartQty > 0
                              ? `Añadir (+${inCartQty} en carrito)`
                              : "Añadir"}
                      </span>
                    </button>
                  </div>
                </div>
              </TiltedCard>
            );
          })}
        </div>
      )}

      {/* ===================================================================== */}
      {/* INTEGRATED CHECKOUT & PAYMENT CONFIRMATION PANEL (id="checkout-panel") */}
      {/* ===================================================================== */}
      <LiquidSurface
        id="checkout-panel"
        variant="panel"
        borderRadius={32}
        className="scroll-mt-24"
        innerClassName="p-5 sm:p-8"
      >
        <div className="mb-7 flex flex-col gap-3 border-b border-[var(--glass-border)] pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-1.5 inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-emerald-500">
              <PackageCheck className="h-4 w-4" />
              <span>Caja Circular · Paso Final</span>
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Confirmación de Pago y Pedido
            </h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Revisa tus artículos, aplica hasta 50% de descuento con tus Eco-Puntos y confirma tu
              entrega en campus o domicilio.
            </p>
          </div>

          {cart.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="inline-flex cursor-pointer items-center gap-1.5 self-start rounded-xl border border-[var(--glass-border)] px-3 py-1.5 text-xs font-semibold text-[var(--text-muted)] transition hover:border-rose-500/50 hover:text-rose-500 sm:self-auto"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Vaciar carrito</span>
            </button>
          )}
        </div>

        {/* Confirmed Order Premium Receipt */}
        {lastOrderReceipt ? (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              "rounded-3xl border p-6 sm:p-8",
              isPrisma
                ? "border-emerald-400/40 bg-emerald-950/30"
                : "border-emerald-500/35 bg-emerald-50/80"
            )}
          >
            <div className="flex flex-col gap-4 border-b border-[var(--glass-border)] pb-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3.5">
                <div
                  className={cn(
                    "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-lg",
                    lastOrderReceipt.status === "Pendiente de Verificación de Pago"
                      ? "bg-amber-500 shadow-amber-500/30"
                      : "bg-emerald-500 shadow-emerald-500/30"
                  )}
                >
                  {lastOrderReceipt.status === "Pendiente de Verificación de Pago" ? (
                    <Clock className="h-7 w-7" />
                  ) : (
                    <BadgeCheck className="h-7 w-7" />
                  )}
                </div>
                <div>
                  <span
                    className={cn(
                      "inline-block rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase",
                      lastOrderReceipt.status === "Pendiente de Verificación de Pago"
                        ? "bg-amber-500/20 text-amber-500"
                        : "bg-emerald-500/20 text-emerald-500"
                    )}
                  >
                    {lastOrderReceipt.status === "Pendiente de Verificación de Pago"
                      ? "Pendiente de Verificación Yape"
                      : lastOrderReceipt.status}
                  </span>
                  <h3 className="mt-1 text-xl font-black sm:text-2xl">
                    Orden {lastOrderReceipt.orderId}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    {lastOrderReceipt.date} · {lastOrderReceipt.buyer}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleCopyReceipt}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--glass-border)] bg-[var(--glass-bg)] px-3.5 py-2 text-xs font-bold transition hover:border-emerald-500"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copiar comprobante</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--glass-border)] bg-[var(--glass-bg)] px-3.5 py-2 text-xs font-bold transition hover:border-emerald-500"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Imprimir</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLastOrderReceipt(null)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-white shadow transition hover:bg-emerald-400"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Hacer otro pedido</span>
                </button>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Detalle de artículos
                </h4>
                <div className="space-y-2">
                  {lastOrderReceipt.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between rounded-xl border border-[var(--glass-border)] bg-[var(--glass-bg)] px-3.5 py-2.5 text-sm"
                    >
                      <span className="font-semibold">
                        {item.qty}× {item.name}
                      </span>
                      <span className="font-bold">
                        S/ {(item.priceSoles * item.qty).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="rounded-xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-3.5 text-xs space-y-1">
                  <p>
                    <strong className="text-[var(--text-primary)]">Modalidad:</strong>{" "}
                    {lastOrderReceipt.deliveryMode}
                  </p>
                  <p>
                    <strong className="text-[var(--text-primary)]">Detalle entrega:</strong>{" "}
                    {lastOrderReceipt.deliveryDetail}
                  </p>
                  <p>
                    <strong className="text-[var(--text-primary)]">Método de pago:</strong>{" "}
                    {lastOrderReceipt.method}
                  </p>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-5">
                <div className="space-y-2.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Subtotal</span>
                    <span className="font-bold">S/ {lastOrderReceipt.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-emerald-500">
                    <span>Canje Eco-Puntos ({lastOrderReceipt.pointsUsed} Pts)</span>
                    <span className="font-bold">
                      - S/ {lastOrderReceipt.discountSoles.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Envío</span>
                    <span className="font-bold">
                      {lastOrderReceipt.shippingCost === 0
                        ? "Gratis"
                        : `S/ ${lastOrderReceipt.shippingCost.toFixed(2)}`}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[var(--glass-border)] pt-3 text-lg font-black">
                    <span>Total Pagado</span>
                    <span className="text-emerald-500">
                      S/ {lastOrderReceipt.finalPaid.toFixed(2)}
                    </span>
                  </div>
                </div>
                <p className="mt-4 text-xs text-[var(--text-muted)]">
                  Guarda tu código <strong className="font-mono">{lastOrderReceipt.orderId}</strong>{" "}
                  para recoger o hacer seguimiento en campus.
                </p>
              </div>
            </div>
          </motion.div>
        ) : checkoutStep === "summary" ? (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* LEFT: Cart Items + Delivery Mode + Payment Method */}
            <div className="space-y-6 lg:col-span-7">
              {/* 1. Cart Items */}
              <div>
                <h3 className="mb-3 flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                  <ShoppingBag className="h-4 w-4 text-emerald-500" />
                  <span>1. Artículos en tu pedido ({cartItemCount})</span>
                </h3>

                {cart.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-[var(--glass-border)] p-6 text-center">
                    <ShoppingCart className="mx-auto h-8 w-8 text-emerald-500/50" />
                    <p className="mt-2 text-sm font-bold">Tu carrito está vacío</p>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      Añade libretas, portalápices o Papel que Florece del catálogo superior para
                      calcular tu canje.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {cart.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col gap-3 rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-3.5 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="h-14 w-14 shrink-0 rounded-xl object-cover"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold">{item.name}</p>
                            <p className="text-xs text-[var(--text-muted)]">
                              S/ {item.priceSoles.toFixed(2)} c/u · {item.seedType}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-4 sm:justify-end">
                          <div className="flex items-center gap-1.5 rounded-xl border border-[var(--glass-border)] px-1.5 py-1">
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.id, -1)}
                              aria-label={`Disminuir cantidad de ${item.name}`}
                              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg transition hover:bg-emerald-500/15"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-6 text-center text-xs font-extrabold">
                              {item.qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.id, 1)}
                              aria-label={`Aumentar cantidad de ${item.name}`}
                              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg transition hover:bg-emerald-500/15"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <div className="flex items-center gap-2.5">
                            <span className="min-w-[4.5rem] text-right text-sm font-extrabold">
                              S/ {(item.priceSoles * item.qty).toFixed(2)}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.id)}
                              aria-label={`Eliminar ${item.name}`}
                              className="cursor-pointer rounded-lg p-1.5 text-[var(--text-muted)] transition hover:bg-rose-500/15 hover:text-rose-500"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 2. Delivery Mode */}
              <div>
                <h3 className="mb-3 flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                  <Truck className="h-4 w-4 text-emerald-500" />
                  <span>2. Modalidad de Entrega</span>
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setDeliveryMode("recojo")}
                    className={cn(
                      "flex cursor-pointer items-start gap-3 rounded-2xl border p-4 text-left transition",
                      deliveryMode === "recojo"
                        ? "border-emerald-500 bg-emerald-500/10 ring-2 ring-emerald-500/25"
                        : "border-[var(--glass-border)] hover:border-emerald-500/40"
                    )}
                  >
                    <Building2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
                    <div>
                      <p className="text-sm font-extrabold">🏫 En el Campus (Gratis)</p>
                      <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                        Recoge en Biblioteca, Ingeniería, Fotocopiadoras o Recepción.
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeliveryMode("envio")}
                    className={cn(
                      "flex cursor-pointer items-start gap-3 rounded-2xl border p-4 text-left transition",
                      deliveryMode === "envio"
                        ? "border-emerald-500 bg-emerald-500/10 ring-2 ring-emerald-500/25"
                        : "border-[var(--glass-border)] hover:border-emerald-500/40"
                    )}
                  >
                    <Truck className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
                    <div>
                      <p className="text-sm font-extrabold">
                        🚴 Envío a Domicilio (+S/ {webConfig.shippingCostSoles.toFixed(2)})
                      </p>
                      <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                        Despacho local en Cusco (entre S/ 1.00 y S/ 2.00 según ruta).
                      </p>
                    </div>
                  </button>
                </div>

                {deliveryMode === "recojo" ? (
                  <div className="mt-3">
                    <label
                      htmlFor="pickup-point-select"
                      className="mb-1.5 block text-xs font-bold text-[var(--text-muted)]"
                    >
                      Punto de recojo dentro de UC Cusco
                    </label>
                    <select
                      id="pickup-point-select"
                      value={selectedPickupCampus}
                      onChange={(e) => setSelectedPickupCampus(e.target.value)}
                      className={cn(
                        "w-full rounded-xl border border-[var(--glass-border)] px-3.5 py-2.5 text-sm font-semibold outline-none focus:border-emerald-500",
                        isPrisma ? "bg-[#0d1814] text-emerald-50" : "bg-white/90 text-[#0f2419]"
                      )}
                    >
                      {PICKUP_POINTS.map((pt) => (
                        <option key={pt} value={pt}>
                          {pt}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-bold text-[var(--text-muted)]">
                        Dirección exacta en Cusco *
                      </label>
                      <input
                        type="text"
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        placeholder="Ej. Av. De la Cultura 1420, Wanchaq"
                        className={cn(
                          "w-full rounded-xl border border-[var(--glass-border)] px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500",
                          isPrisma ? "bg-[#0d1814] text-emerald-50" : "bg-white/90 text-[#0f2419]"
                        )}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-[var(--text-muted)]">
                        Referencia
                      </label>
                      <input
                        type="text"
                        value={deliveryReference}
                        onChange={(e) => setDeliveryReference(e.target.value)}
                        placeholder="Ej. Frente al paradero / portón verde"
                        className={cn(
                          "w-full rounded-xl border border-[var(--glass-border)] px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500",
                          isPrisma ? "bg-[#0d1814] text-emerald-50" : "bg-white/90 text-[#0f2419]"
                        )}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-[var(--text-muted)]">
                        Celular de contacto
                      </label>
                      <input
                        type="tel"
                        value={deliveryPhone}
                        onChange={(e) => setDeliveryPhone(e.target.value)}
                        placeholder="984 000 000"
                        className={cn(
                          "w-full rounded-xl border border-[var(--glass-border)] px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500",
                          isPrisma ? "bg-[#0d1814] text-emerald-50" : "bg-white/90 text-[#0f2419]"
                        )}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* 3. Payment Method (Solo Yape o En Campus) */}
              <div>
                <h3 className="mb-3 flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                  <Wallet className="h-4 w-4 text-emerald-500" />
                  <span>3. Método de Pago</span>
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("yape")}
                    className={cn(
                      "flex cursor-pointer items-center gap-3 rounded-2xl border p-4 text-left transition",
                      paymentMethod === "yape"
                        ? "border-emerald-500 bg-emerald-500/10 ring-2 ring-emerald-500/25"
                        : "border-[var(--glass-border)] hover:border-emerald-500/40"
                    )}
                  >
                    <Smartphone className="h-5 w-5 shrink-0 text-purple-500" />
                    <div>
                      <p className="text-xs font-extrabold">Yape / Plin</p>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        Escanea el QR y verifica tu pago
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod("efectivo")}
                    className={cn(
                      "flex cursor-pointer items-center gap-3 rounded-2xl border p-4 text-left transition",
                      paymentMethod === "efectivo"
                        ? "border-emerald-500 bg-emerald-500/10 ring-2 ring-emerald-500/25"
                        : "border-[var(--glass-border)] hover:border-emerald-500/40"
                    )}
                  >
                    <Building2 className="h-5 w-5 shrink-0 text-emerald-500" />
                    <div>
                      <p className="text-xs font-extrabold">En Campus</p>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        Recoge en UC Cusco (pago opcional QR)
                      </p>
                    </div>
                  </button>
                </div>

                {/* Method Hint */}
                <div
                  className={cn(
                    "mt-3 rounded-2xl border p-4 text-xs",
                    isPrisma
                      ? "border-emerald-500/20 bg-black/30"
                      : "border-emerald-950/10 bg-white/60"
                  )}
                >
                  {paymentMethod === "yape" ? (
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <p className="leading-relaxed text-[var(--text-muted)]">
                        Al presionar <strong className="text-[var(--text-primary)]">Continuar con el pago</strong> verás nuestro QR oficial de Yape y podrás ingresar tus datos para validar tu transferencia.
                      </p>
                      <span className="shrink-0 rounded-xl border border-purple-500/30 bg-purple-500/10 px-3 py-1.5 font-mono text-xs font-bold text-purple-500">
                        Total: S/ {finalPaid.toFixed(2)}
                      </span>
                    </div>
                  ) : (
                    <p className="leading-relaxed text-[var(--text-muted)]">
                      <strong className="text-[var(--text-primary)]">
                        Pago en Campus ({selectedPickupCampus}):
                      </strong>{" "}
                      En el siguiente paso verás la ubicación exacta del campus en Google Maps y también el QR por si deseas adelantar tu pago (S/ {finalPaid.toFixed(2)}).
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* RIGHT: Eco-Puntos Slider + Summary Totals + Submit */}
            <div className="lg:col-span-5">
              <div
                className={cn(
                  "flex h-full flex-col justify-between rounded-3xl border p-5 sm:p-6",
                  isPrisma
                    ? "border-emerald-500/25 bg-[#08130f]/90"
                    : "border-emerald-950/15 bg-white/80"
                )}
              >
                <div className="space-y-5">
                  <div>
                    <h3 className="text-lg font-extrabold">Resumen &amp; Canje Eco-Puntos</h3>
                    <p className="text-xs text-[var(--text-muted)]">
                      Regla oficial: 100 Eco-Puntos = S/ 0.50 (máximo 50% del subtotal).
                    </p>
                  </div>

                  {/* Eco-Puntos Slider Box */}
                  <div
                    className={cn(
                      "rounded-2xl border p-4",
                      isPrisma
                        ? "border-amber-500/25 bg-amber-950/15"
                        : "border-amber-600/20 bg-amber-50/75"
                    )}
                  >
                    {!currentUser ? (
                      <div className="space-y-2.5">
                        <p className="text-xs font-bold">
                          Inicia sesión para canjear tus Eco-Puntos
                        </p>
                        <p className="text-xs text-[var(--text-muted)]">
                          Al registrarte recibes +50 Pts de bienvenida y sumas +100 Pts por cada
                          kilo de papel entregado.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setAuthTab("login");
                            setIsAuthModalOpen(true);
                          }}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-white"
                        >
                          <span>Ingresar / Crear Cuenta</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : userPts < MIN_REDEEM_POINTS ? (
                      <div className="space-y-2.5">
                        <div className="flex items-start gap-2 text-amber-500">
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                          <p className="text-xs font-bold">
                            Saldo insuficiente para canje mínimo ({userPts} / {MIN_REDEEM_POINTS}{" "}
                            Pts)
                          </p>
                        </div>
                        <p className="text-xs text-[var(--text-muted)]">
                          Necesitas al menos <strong>100 Eco-Puntos</strong> para activar
                          descuentos en tienda. Entrega hojas usadas en campus para sumar puntos
                          rápido.
                        </p>
                        <button
                          type="button"
                          onClick={() => setActiveSection("entrega")}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-amber-400"
                        >
                          <span>Ir a Entregar Papel (+Pts)</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold">
                            Aplicar Eco-Puntos (Saldo: {userPts} Pts)
                          </span>
                          <span className="rounded-lg bg-amber-500/20 px-2 py-0.5 text-xs font-extrabold text-amber-500">
                            {effectivePointsUsed} Pts (-S/ {discountSoles.toFixed(2)})
                          </span>
                        </div>

                        <input
                          type="range"
                          min={0}
                          max={maxApplicablePoints}
                          step={POINTS_STEP}
                          value={effectivePointsUsed}
                          disabled={cart.length === 0 || maxApplicablePoints < MIN_REDEEM_POINTS}
                          onChange={(e) => handlePointsSliderChange(Number(e.target.value))}
                          aria-label="Deslizador de Eco-Puntos a aplicar"
                          className="h-2 w-full cursor-pointer appearance-none rounded-full bg-amber-500/30 accent-amber-500 disabled:cursor-not-allowed disabled:opacity-40"
                        />

                        <div className="flex items-center justify-between text-[11px] font-medium text-[var(--text-muted)]">
                          <span>0 Pts</span>
                          <span>Mínimo {MIN_REDEEM_POINTS} Pts</span>
                          <span>Máx. {maxApplicablePoints} Pts</span>
                        </div>

                        {cart.length > 0 && maxApplicablePoints >= MIN_REDEEM_POINTS && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            <button
                              type="button"
                              onClick={() => setPointsUsed(0)}
                              className="cursor-pointer rounded-lg border border-[var(--glass-border)] px-2.5 py-1 text-[11px] font-bold hover:border-amber-500"
                            >
                              Sin canje
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setPointsUsed(
                                  Math.max(
                                    MIN_REDEEM_POINTS,
                                    Math.floor(maxApplicablePoints / 2 / POINTS_STEP) * POINTS_STEP
                                  )
                                )
                              }
                              className="cursor-pointer rounded-lg border border-[var(--glass-border)] px-2.5 py-1 text-[11px] font-bold hover:border-amber-500"
                            >
                              Mitad
                            </button>
                            <button
                              type="button"
                              onClick={() => setPointsUsed(maxApplicablePoints)}
                              className="cursor-pointer rounded-lg bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-500 hover:bg-amber-500/25"
                            >
                              Usar Máximo ({maxApplicablePoints} Pts)
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Totals Breakdown */}
                  <div className="space-y-2.5 border-t border-[var(--glass-border)] pt-4 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-[var(--text-muted)]">Subtotal productos</span>
                      <span className="font-bold">S/ {subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex items-center justify-between text-emerald-500">
                      <span>Descuento ({effectivePointsUsed} Eco-Puntos)</span>
                      <span className="font-bold">- S/ {discountSoles.toFixed(2)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[var(--text-muted)]">
                        {deliveryMode === "envio" ? "Envío a domicilio" : "Recojo en campus UC"}
                      </span>
                      <span className="font-bold">
                        {shippingCost === 0 ? "Gratis" : `+ S/ ${shippingCost.toFixed(2)}`}
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-t border-[var(--glass-border)] pt-3">
                      <span className="text-base font-extrabold">Total a Pagar</span>
                      <span className="text-2xl font-black text-emerald-500">
                        S/ {finalPaid.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {checkoutError && (
                    <div className="flex items-start gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs font-semibold text-rose-500">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{checkoutError}</span>
                    </div>
                  )}
                </div>

                {/* Continue to Payment Step Button */}
                <div className="mt-6">
                  <button
                    type="button"
                    onClick={handleContinueToPayment}
                    disabled={cart.length === 0}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-emerald-500/25 transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 sm:text-base"
                  >
                    <span>Continuar con el pago</span>
                    <ArrowRight className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* Dedicated Step 2: Yape QR + Name/Phone Verification OR Campus Pickup QR + Google Maps */}
        {!lastOrderReceipt && checkoutStep === "payment" && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 gap-8 lg:grid-cols-12"
          >
            {/* Left: Official Yape QR Card */}
            <div className="lg:col-span-5">
              <div
                className={cn(
                  "flex h-full flex-col items-center justify-between rounded-3xl border p-6 text-center",
                  isPrisma
                    ? "border-purple-400/30 bg-[#120b1d]/80"
                    : "border-purple-500/25 bg-gradient-to-b from-purple-50/90 to-white/95"
                )}
              >
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-500/15 px-3 py-1 text-[11px] font-extrabold uppercase text-purple-500">
                    <Smartphone className="h-3.5 w-3.5" />
                    <span>
                      {paymentMethod === "yape" ? "Pago Oficial Yape" : "Yape Opcional Adelantado"}
                    </span>
                  </span>
                  <h3 className="text-xl font-black">
                    {paymentMethod === "yape"
                      ? "Escanea el QR y paga"
                      : "Si quieres pagar, ya puedes ir pagando"}
                  </h3>
                  {paymentMethod === "efectivo" && (
                    <p className="text-xs text-[var(--text-muted)]">
                      Este paso es opcional si eliges pagar al recoger en el campus.
                    </p>
                  )}
                </div>

                <div className="my-5 rounded-3xl bg-white p-3 shadow-xl ring-1 ring-purple-500/20">
                  <img
                    src="/images/yape-qr.jpg"
                    alt="Código QR oficial de Yape Papel con Propósito"
                    className="h-60 w-60 rounded-2xl object-contain sm:h-64 sm:w-64"
                  />
                </div>

                <div className="w-full space-y-2 rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-4 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--text-muted)]">Número Yape</span>
                    <span className="font-mono text-sm font-black text-purple-500">
                      {webConfig.yapeNumber || "984 505 202"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--text-muted)]">Total exacto</span>
                    <span className="text-lg font-black text-emerald-500">
                      S/ {finalPaid.toFixed(2)}
                    </span>
                  </div>
                  {effectivePointsUsed > 0 && (
                    <p className="text-[11px] font-semibold text-amber-500">
                      Incluye -{effectivePointsUsed} Eco-Puntos (-S/ {discountSoles.toFixed(2)})
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Yape Verification Inputs OR Campus Map + Confirm */}
            <div className="lg:col-span-7">
              <div
                className={cn(
                  "flex h-full flex-col justify-between rounded-3xl border p-6 sm:p-7",
                  isPrisma
                    ? "border-emerald-500/25 bg-[#08130f]/90"
                    : "border-emerald-950/15 bg-white/85"
                )}
              >
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-2 border-b border-[var(--glass-border)] pb-4">
                    <div>
                      <h3 className="text-xl font-extrabold">
                        {paymentMethod === "yape"
                          ? "Verificación de tu pago Yape"
                          : "Ubicación para recoger en Campus UC"}
                      </h3>
                      <p className="text-xs text-[var(--text-muted)]">
                        {paymentMethod === "yape"
                          ? "Ingresa el nombre y celular desde donde hiciste el Yape para que el administrador verifique y apruebe tu pedido."
                          : "Acércate a la estación seleccionada con tu código de pedido."}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setCheckoutError(null);
                        setCheckoutStep("summary");
                      }}
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--glass-border)] px-3 py-1.5 text-xs font-bold hover:border-emerald-500"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      <span>Volver</span>
                    </button>
                  </div>

                  {paymentMethod === "yape" ? (
                    <div className="space-y-4">
                      <div>
                        <label
                          htmlFor="yape-payer-name"
                          className="mb-1.5 block text-xs font-bold text-[var(--text-muted)]"
                        >
                          Nombre completo (como aparece en Yape) *
                        </label>
                        <div className="relative">
                          <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                          <input
                            id="yape-payer-name"
                            type="text"
                            value={payerName}
                            onChange={(e) => setPayerName(e.target.value)}
                            placeholder="Ej. Valeria Quispe Mendoza"
                            className={cn(
                              "w-full rounded-xl border border-[var(--glass-border)] py-2.5 pl-10 pr-3.5 text-sm outline-none focus:border-emerald-500",
                              isPrisma ? "bg-[#0d1814] text-emerald-50" : "bg-white text-[#0f2419]"
                            )}
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="yape-payer-phone"
                          className="mb-1.5 block text-xs font-bold text-[var(--text-muted)]"
                        >
                          Número de teléfono / celular del Yape *
                        </label>
                        <div className="relative">
                          <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                          <input
                            id="yape-payer-phone"
                            type="tel"
                            value={payerPhone}
                            onChange={(e) => setPayerPhone(e.target.value)}
                            placeholder="Ej. 984 123 456"
                            className={cn(
                              "w-full rounded-xl border border-[var(--glass-border)] py-2.5 pl-10 pr-3.5 text-sm outline-none focus:border-emerald-500",
                              isPrisma ? "bg-[#0d1814] text-emerald-50" : "bg-white text-[#0f2419]"
                            )}
                          />
                        </div>
                      </div>

                      <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs leading-relaxed">
                        <strong className="text-amber-500">Importante:</strong> Tu pedido quedará registrado como{" "}
                        <strong>Pendiente de Verificación de Pago</strong> y aparecerá abajo en{" "}
                        <strong>Mis Pedidos Pendientes</strong>. Apenas el administrador confirme tu Yape, tu pedido pasará a preparación/envío.
                      </div>

                      {deliveryMode === "envio" && (
                        <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-4 text-xs space-y-1">
                          <p className="font-extrabold text-emerald-500">
                            Envío a Domicilio (+S/ {shippingCost.toFixed(2)})
                          </p>
                          <p className="text-[var(--text-muted)]">
                            Destino: <strong className="text-[var(--text-primary)]">{deliveryAddress}</strong>
                            {deliveryReference ? ` · Ref: ${deliveryReference}` : ""}
                          </p>
                          <p className="text-[var(--text-muted)]">
                            Una vez confirmado, podrás seguir tu pedido en <strong>Google Maps</strong> desde la sección de pedidos pendientes.
                          </p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-4 text-xs space-y-1.5">
                        <p className="font-extrabold text-emerald-500">
                          Punto de recojo seleccionado:
                        </p>
                        <p className="text-sm font-bold">{selectedPickupCampus}</p>
                        <p className="text-[var(--text-muted)]">{CAMPUS_MAP_CONFIG.address}</p>
                      </div>

                      <div className="overflow-hidden rounded-2xl border border-[var(--glass-border)]">
                        <iframe
                          src={CAMPUS_MAP_CONFIG.embedUrl}
                          title="Ubicación Universidad Continental Cusco en Google Maps"
                          loading="lazy"
                          referrerPolicy="no-referrer-when-downgrade"
                          className="h-52 w-full border-0"
                        />
                      </div>

                      <a
                        href={CAMPUS_MAP_CONFIG.directionsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-extrabold text-emerald-500 transition hover:bg-emerald-500 hover:text-white"
                      >
                        <MapPin className="h-4 w-4" />
                        <span>Abrir ubicación del Campus en Google Maps</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  )}

                  {checkoutError && (
                    <div className="flex items-start gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs font-semibold text-rose-500">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{checkoutError}</span>
                    </div>
                  )}
                </div>

                <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => {
                      setCheckoutError(null);
                      setCheckoutStep("summary");
                    }}
                    className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-[var(--glass-border)] px-5 py-3.5 text-sm font-bold transition hover:border-emerald-500"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Atrás</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmOrder}
                    disabled={isSubmittingOrder}
                    className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-emerald-500/25 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <CheckCircle2 className="h-5 w-5" />
                    <span>
                      {isSubmittingOrder
                        ? "Registrando..."
                        : paymentMethod === "yape"
                          ? "Confirmar envío de pago"
                          : "Confirmar pedido en Campus"}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Mis Pedidos Pendientes & Seguimiento (Google Maps para Domicilio y Campus) */}
        <div className="mt-8 border-t border-[var(--glass-border)] pt-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
              <Receipt className="h-4 w-4 text-emerald-500" />
              <span>Mis Pedidos Pendientes &amp; Seguimiento ({orders.length})</span>
            </h3>
            {currentUser && (
              <button
                type="button"
                onClick={handleRefreshOrders}
                disabled={isRefreshingOrders}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--glass-border)] px-3 py-1.5 text-xs font-bold transition hover:border-emerald-500 disabled:opacity-50"
              >
                <RefreshCw className={cn("h-3.5 w-3.5", isRefreshingOrders && "animate-spin")} />
                <span>Actualizar estado</span>
              </button>
            )}
          </div>

          {orders.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">
              Tus pedidos aparecerán aquí para verificar si tu pago fue aprobado y seguir tu entrega en Google Maps.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {orders.map((order) => {
                const isPendingPay = order.status === "Pendiente de Verificación de Pago";
                const isRejected = order.status === "Pago Rechazado";
                const isHomeDelivery = order.deliveryMode === "Envío a Domicilio";
                const mapDestinationQuery = encodeURIComponent(`${order.deliveryDetail || "Cusco"}, Cusco, Peru`);
                const mapsDirectUrl =
                  order.trackingMapUrl ||
                  (isHomeDelivery
                    ? `https://www.google.com/maps/dir/?api=1&origin=-13.55621,-71.85640&destination=${mapDestinationQuery}`
                    : CAMPUS_MAP_CONFIG.directionsUrl);
                const mapEmbedSrc = isHomeDelivery
                  ? `https://maps.google.com/maps?q=${mapDestinationQuery}&z=15&ie=UTF8&iwloc=&output=embed`
                  : CAMPUS_MAP_CONFIG.embedUrl;
                const isMapExpanded = expandedMapOrderId === order.orderId;

                return (
                  <div
                    key={order.orderId}
                    className={cn(
                      "apple-liquid-inset flex flex-col justify-between gap-3 rounded-2xl p-4 text-xs",
                      isPendingPay && "border border-amber-500/40"
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-sm font-extrabold text-emerald-500">
                        {order.orderId}
                      </span>
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 font-bold",
                          isRejected
                            ? "bg-rose-500/15 text-rose-500"
                            : isPendingPay
                              ? "bg-amber-500/15 text-amber-500"
                              : "bg-emerald-500/15 text-emerald-500"
                        )}
                      >
                        {order.status}
                      </span>
                    </div>

                    <p className="font-semibold">
                      {order.items.map((it) => `${it.qty}× ${it.name}`).join(", ")}
                    </p>

                    {order.payerName && (
                      <p className="text-[11px] text-[var(--text-muted)]">
                        Titular Yape: <strong>{order.payerName}</strong>{" "}
                        {order.payerPhone && `· Tel: ${order.payerPhone}`}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[var(--text-muted)]">
                      <span>
                        {order.date} · {order.deliveryMode}
                      </span>
                      <span className="font-extrabold text-[var(--text-primary)]">
                        Total: S/ {order.finalPaid.toFixed(2)}{" "}
                        {order.pointsUsed > 0 && `(-${order.pointsUsed} Pts)`}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 border-t border-[var(--glass-border)] pt-2.5">
                      {isHomeDelivery ? (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedMapOrderId(isMapExpanded ? null : order.orderId)
                            }
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-500/15 px-3 py-1.5 font-bold text-emerald-500 transition hover:bg-emerald-500 hover:text-white"
                          >
                            <MapPin className="h-3.5 w-3.5" />
                            <span>{isMapExpanded ? "Ocultar mapa" : "Ver mapa de mi pedido"}</span>
                          </button>
                          <a
                            href={mapsDirectUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-xl border border-[var(--glass-border)] px-3 py-1.5 font-bold hover:border-emerald-500"
                          >
                            <span>Abrir en Google Maps</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </>
                      ) : (
                        <a
                          href={CAMPUS_MAP_CONFIG.directionsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 px-3 py-1.5 font-bold text-emerald-500 transition hover:bg-emerald-500 hover:text-white"
                        >
                          <MapPin className="h-3.5 w-3.5" />
                          <span>Ver ubicación Campus en Google Maps</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>

                    {isMapExpanded && (
                      <div className="overflow-hidden rounded-xl border border-[var(--glass-border)]">
                        <iframe
                          src={mapEmbedSrc}
                          title={`Seguimiento en Google Maps del pedido ${order.orderId}`}
                          loading="lazy"
                          referrerPolicy="no-referrer-when-downgrade"
                          className="h-44 w-full border-0"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </LiquidSurface>

      {/* Quick Detail / Specs Modal */}
      <AnimatePresence>
        {detailProduct && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDetailProduct(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={`Detalles de ${detailProduct.name}`}
              className={cn(
                "apple-liquid-glass relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[32px] p-5 sm:p-7",
                isPrisma ? "!bg-[#091410]/86 text-emerald-50" : "!bg-white/86 text-[#0f2419]"
              )}
            >
              <button
                type="button"
                onClick={() => setDetailProduct(null)}
                aria-label="Cerrar modal"
                className="absolute top-4 right-4 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--glass-border)] bg-[var(--glass-bg)] transition hover:border-emerald-500"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div className="overflow-hidden rounded-2xl bg-black/10">
                  <img
                    src={detailProduct.imageUrl}
                    alt={detailProduct.name}
                    className="h-full max-h-72 w-full object-cover sm:max-h-full"
                  />
                </div>

                <div className="flex flex-col justify-between space-y-4">
                  <div>
                    <span
                      className="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-extrabold text-white"
                      style={{ backgroundColor: detailProduct.accentColor }}
                    >
                      {detailProduct.badge}
                    </span>
                    <h3 className="mt-2 text-xl font-extrabold leading-tight">
                      {detailProduct.name}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
                      {detailProduct.description}
                    </p>

                    <div className="mt-4 space-y-1.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-500">
                        Especificaciones
                      </p>
                      <ul className="space-y-1.5 text-xs">
                        {detailProduct.specs.map((spec) => (
                          <li key={spec} className="flex items-start gap-2">
                            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                            <span>{spec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-semibold">
                      <span className="rounded-full bg-cyan-500/12 px-2.5 py-1 text-cyan-500">
                        {detailProduct.waterSaved}
                      </span>
                      <span className="rounded-full bg-emerald-500/12 px-2.5 py-1 text-emerald-500">
                        Semilla: {detailProduct.seedType}
                      </span>
                      <span className="rounded-full border border-[var(--glass-border)] px-2.5 py-1">
                        Stock: {detailProduct.stock}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3 border-t border-[var(--glass-border)] pt-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-2xl font-black">
                          S/ {detailProduct.priceSoles.toFixed(2)}
                        </span>
                        <span className="block text-[11px] font-bold text-amber-500">
                          Hasta 50% desc. con {detailProduct.pointsCost} Pts
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 rounded-xl border border-[var(--glass-border)] px-2 py-1">
                        <button
                          type="button"
                          onClick={() => setDetailQty((q) => Math.max(1, q - 1))}
                          className="cursor-pointer p-1 hover:text-emerald-500"
                          aria-label="Restar cantidad"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-6 text-center text-sm font-extrabold">
                          {detailQty}
                        </span>
                        <button
                          type="button"
                          onClick={() => setDetailQty((q) => Math.min(detailProduct.stock, q + 1))}
                          className="cursor-pointer p-1 hover:text-emerald-500"
                          aria-label="Sumar cantidad"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={detailProduct.stock <= 0}
                        onClick={() => {
                          addToCart(detailProduct, detailQty);
                          setDetailProduct(null);
                        }}
                        className="flex-1 cursor-pointer rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-white shadow transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {detailProduct.stock <= 0 ? "Agotado" : "Añadir al carrito"}
                      </button>
                      <button
                        type="button"
                        disabled={detailProduct.stock <= 0}
                        onClick={() => {
                          addToCart(detailProduct, detailQty);
                          setDetailProduct(null);
                          setTimeout(scrollToCheckout, 120);
                        }}
                        className="cursor-pointer rounded-xl border border-emerald-500 px-3.5 py-2.5 text-xs font-extrabold text-emerald-500 transition hover:bg-emerald-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Ir a pagar
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
