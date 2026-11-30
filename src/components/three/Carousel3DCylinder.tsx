"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Plus,
  RotateCw,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import type { Product } from "@/types";
import { LiquidSurface } from "@/components/ui/LiquidSurface";
import { cn } from "@/lib/utils";

export interface Carousel3DCylinderProps {
  products: Product[];
  onAddToCart: (product: Product) => void;
  onSelectProduct?: (product: Product) => void;
}

interface LayoutSpec {
  cardWidth: number;
  cardHeight: number;
  radius: number;
  perspective: number;
  stageHeight: number;
}

function normalizeAngle(deg: number): number {
  let a = deg % 360;
  if (a > 180) a -= 360;
  if (a < -180) a += 360;
  return a;
}

export function Carousel3DCylinder({
  products,
  onAddToCart,
  onSelectProduct,
}: Carousel3DCylinderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<LayoutSpec>({
    cardWidth: 244,
    cardHeight: 324,
    radius: 390,
    perspective: 1400,
    stageHeight: 440,
  });

  const count = Math.max(products.length, 1);
  const stepDeg = 360 / count;

  const [rotationDeg, setRotationDeg] = useState(0);
  const [autoSpin, setAutoSpin] = useState(true);
  const [isDragging, setIsDragging] = useState(false);

  // Physics refs for buttery smooth inertia & snap
  const currentRotRef = useRef(0);
  const targetRotRef = useRef(0);
  const velocityRef = useRef(0);
  const isDraggingRef = useRef(false);
  const isHoveringRef = useRef(false);
  const dragStartRef = useRef({
    x: 0,
    y: 0,
    totalDist: 0,
    lastX: 0,
    lastTime: 0,
    captured: false,
  });
  const modeRef = useRef<"auto" | "snap" | "inertia">("auto");
  const pauseUntilRef = useRef<number>(0);

  // Responsive cylinder geometry
  useEffect(() => {
    if (typeof window === "undefined") return;

    const updateLayout = () => {
      const w = containerRef.current?.clientWidth ?? window.innerWidth;
      if (w < 540) {
        const cardWidth = 186;
        const radius = Math.max(215, Math.round((cardWidth * count) / (Math.PI * 2) * 1.18));
        setLayout({
          cardWidth,
          cardHeight: 254,
          radius,
          perspective: 920,
          stageHeight: 360,
        });
      } else if (w < 960) {
        const cardWidth = 222;
        const radius = Math.max(300, Math.round((cardWidth * count) / (Math.PI * 2) * 1.24));
        setLayout({
          cardWidth,
          cardHeight: 298,
          radius,
          perspective: 1180,
          stageHeight: 410,
        });
      } else {
        const cardWidth = 252;
        const radius = Math.max(385, Math.round((cardWidth * count) / (Math.PI * 2) * 1.32));
        setLayout({
          cardWidth,
          cardHeight: 334,
          radius,
          perspective: 1420,
          stageHeight: 455,
        });
      }
    };

    updateLayout();
    const ro =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(updateLayout) : null;
    if (ro && containerRef.current) {
      ro.observe(containerRef.current);
    } else {
      window.addEventListener("resize", updateLayout);
    }

    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", updateLayout);
    };
  }, [count]);

  // Physics loop
  useEffect(() => {
    if (typeof window === "undefined") return;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (isDraggingRef.current) return;

      if (modeRef.current === "inertia") {
        currentRotRef.current += velocityRef.current;
        velocityRef.current *= 0.92;
        if (Math.abs(velocityRef.current) < 0.08) {
          const snappedIndex = Math.round(-currentRotRef.current / stepDeg);
          targetRotRef.current = -snappedIndex * stepDeg;
          modeRef.current = "snap";
        }
        setRotationDeg(currentRotRef.current);
      } else if (modeRef.current === "snap") {
        const diff = targetRotRef.current - currentRotRef.current;
        currentRotRef.current += diff * Math.min(1, dt * 8.5);
        if (Math.abs(diff) < 0.05) {
          currentRotRef.current = targetRotRef.current;
          if (autoSpin && !isHoveringRef.current && now > pauseUntilRef.current) {
            modeRef.current = "auto";
          }
        }
        setRotationDeg(currentRotRef.current);
      } else if (autoSpin && !isHoveringRef.current && now > pauseUntilRef.current) {
        currentRotRef.current -= dt * 13.5;
        targetRotRef.current = currentRotRef.current;
        setRotationDeg(currentRotRef.current);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [autoSpin, stepDeg]);

  // Active front product index
  const activeIndex = useMemo(() => {
    if (products.length === 0) return 0;
    const rawIdx = Math.round(-rotationDeg / stepDeg);
    return ((rawIdx % count) + count) % count;
  }, [count, products.length, rotationDeg, stepDeg]);

  const activeProduct = products[activeIndex];

  const snapToIndex = useCallback(
    (targetIdx: number) => {
      if (count === 0) return;
      const currentNearest = Math.round(-currentRotRef.current / stepDeg);
      const currentMod = ((currentNearest % count) + count) % count;
      let deltaIdx = targetIdx - currentMod;
      if (deltaIdx > count / 2) deltaIdx -= count;
      if (deltaIdx < -count / 2) deltaIdx += count;

      const finalSlot = currentNearest + deltaIdx;
      targetRotRef.current = -finalSlot * stepDeg;
      pauseUntilRef.current = performance.now() + 2400;
      modeRef.current = "snap";
    },
    [count, stepDeg]
  );

  const handlePrev = useCallback(() => {
    const currentNearest = Math.round(-currentRotRef.current / stepDeg);
    targetRotRef.current = -(currentNearest - 1) * stepDeg;
    pauseUntilRef.current = performance.now() + 2400;
    modeRef.current = "snap";
  }, [stepDeg]);

  const handleNext = useCallback(() => {
    const currentNearest = Math.round(-currentRotRef.current / stepDeg);
    targetRotRef.current = -(currentNearest + 1) * stepDeg;
    pauseUntilRef.current = performance.now() + 2400;
    modeRef.current = "snap";
  }, [stepDeg]);

  // Pointer drag interaction
  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    // Let buttons inside cards/controls handle clicks directly
    if ((e.target as HTMLElement).closest("button")) return;

    isDraggingRef.current = true;
    velocityRef.current = 0;
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      totalDist: 0,
      lastX: e.clientX,
      lastTime: performance.now(),
      captured: false,
    };
  }, []);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const now = performance.now();
    const dx = e.clientX - dragStartRef.current.lastX;
    dragStartRef.current.totalDist = Math.max(
      dragStartRef.current.totalDist,
      Math.abs(e.clientX - dragStartRef.current.x)
    );

    if (dragStartRef.current.totalDist > 5) {
      if (!dragStartRef.current.captured) {
        dragStartRef.current.captured = true;
        setIsDragging(true);
        modeRef.current = "inertia";
        try {
          e.currentTarget.setPointerCapture?.(e.pointerId);
        } catch {
          // Ignore if pointer already ended
        }
      }

      const degDelta = dx * 0.28;
      currentRotRef.current += degDelta;
      setRotationDeg(currentRotRef.current);

      const dt = Math.max(1, now - dragStartRef.current.lastTime);
      velocityRef.current = THREE_CLAMP((degDelta / dt) * 16, -8, 8);
    }

    dragStartRef.current.lastX = e.clientX;
    dragStartRef.current.lastTime = now;
  }, []);

  const handlePointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsDragging(false);
    if (dragStartRef.current.captured) {
      try {
        e.currentTarget.releasePointerCapture?.(e.pointerId);
      } catch {
        // Ignore release errors
      }
    }

    if (dragStartRef.current.totalDist <= 5) {
      return;
    }

    if (Math.abs(velocityRef.current) < 0.25) {
      const snappedIndex = Math.round(-currentRotRef.current / stepDeg);
      targetRotRef.current = -snappedIndex * stepDeg;
      pauseUntilRef.current = performance.now() + 2400;
      modeRef.current = "snap";
    } else {
      pauseUntilRef.current = performance.now() + 2400;
      modeRef.current = "inertia";
    }
  }, [stepDeg]);

  if (!products || products.length === 0) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          handlePrev();
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          handleNext();
        }
      }}
      onMouseEnter={() => {
        isHoveringRef.current = true;
      }}
      onMouseLeave={() => {
        isHoveringRef.current = false;
        if (autoSpin && modeRef.current !== "inertia") {
          modeRef.current = "auto";
        }
      }}
      className="relative w-full overflow-hidden py-6 select-none focus:outline-none sm:py-10"
      aria-label="Carrusel cilíndrico 3D del catálogo circular"
    >
      {/* Monumental Editorial Typography Behind Cylinder (Image 6 style) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 z-0 flex -translate-y-1/2 flex-col items-center justify-center overflow-hidden text-center"
      >
        <span className="text-[18vw] leading-[0.82] font-black tracking-tighter text-[var(--text-primary)] opacity-[0.06] sm:text-[9.5rem] lg:text-[12rem]">
          CATÁLOGO
        </span>
        <span className="-mt-2 text-[14vw] leading-[0.84] font-black tracking-[0.04em] text-emerald-500 opacity-[0.09] sm:-mt-4 sm:text-[7.5rem] lg:text-[9.5rem]">
          CIRCULAR
        </span>
      </div>

      {/* Subtle emerald floor glow under the cylinder */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-16 left-1/2 z-0 h-28 w-[76%] max-w-2xl -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(16,185,129,0.22),rgba(245,158,11,0.08)_55%,transparent_75%)] blur-2xl"
      />

      {/* 3D Cylindrical Ring Stage */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{
          height: `${layout.stageHeight}px`,
          perspective: `${layout.perspective}px`,
        }}
        className={cn(
          "relative z-10 mx-auto flex w-full touch-pan-y items-center justify-center",
          isDragging ? "cursor-grabbing" : "cursor-grab"
        )}
      >
        <div
          style={{
            transformStyle: "preserve-3d",
            transform: `translateZ(-${Math.round(layout.radius * 0.25)}px) rotateX(-3.5deg) rotateY(${rotationDeg}deg)`,
          }}
          className="relative flex h-full w-full items-center justify-center will-change-transform"
        >
          {products.map((product, index) => {
            const cardBaseAngle = index * stepDeg;
            const relAngle = normalizeAngle(cardBaseAngle + rotationDeg);
            const relRad = (relAngle * Math.PI) / 180;
            const facing = Math.cos(relRad); // 1 = dead center front, -1 = back
            const isFront = index === activeIndex;

            const depthScale = 0.86 + Math.max(0, facing) * 0.14;
            const cardOpacity = 0.34 + ((facing + 1) * 0.5) * 0.66;
            const zOrder = Math.round((facing + 1) * 50);

            return (
              <div
                key={product.id}
                style={{
                  position: "absolute",
                  width: `${layout.cardWidth}px`,
                  height: `${layout.cardHeight}px`,
                  transform: `rotateY(${cardBaseAngle}deg) translateZ(${layout.radius}px) scale(${depthScale})`,
                  transformStyle: "preserve-3d",
                  zIndex: zOrder,
                  opacity: cardOpacity,
                }}
                onClick={(e) => {
                  if (dragStartRef.current.totalDist > 9) return;
                  e.stopPropagation();
                  if (isFront) {
                    onSelectProduct?.(product);
                  } else {
                    snapToIndex(index);
                  }
                }}
                className="group transition-opacity duration-200 will-change-transform"
              >
                {/* Main Product Card Face (Apple Liquid Glass Beveled Frame) */}
                <div
                  className={cn(
                    "relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[28px] bg-[var(--bg-secondary)] transition-all duration-300",
                    isFront
                      ? "border border-white/75 ring-1 ring-emerald-400/45 shadow-[inset_0_1.5px_2px_rgba(255,255,255,0.72),0_28px_60px_-15px_rgba(16,185,129,0.42)]"
                      : "border border-white/40 shadow-[inset_0_1px_1px_rgba(255,255,255,0.45)] hover:border-white/65"
                  )}
                >
                  {/* Real Product Image */}
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    draggable={false}
                    loading="eager"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />

                  {/* Cinematic Gradient Overlay for Crisp Readability */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/15"
                  />

                  {/* Top Badges */}
                  <div className="relative z-10 flex items-start justify-between gap-2 p-3.5">
                    <span className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-black/55 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-emerald-300 uppercase backdrop-blur-md">
                      <Sparkles className="h-2.5 w-2.5 text-amber-400" />
                      {product.badge}
                    </span>
                    <span className="rounded-full border border-white/20 bg-black/60 px-2.5 py-0.5 font-mono text-[11px] font-bold text-white backdrop-blur-md">
                      S/ {product.priceSoles.toFixed(2)}
                    </span>
                  </div>

                  {/* Bottom Product Info */}
                  <div className="relative z-10 p-4 text-left">
                    <p className="text-[10px] font-semibold tracking-widest text-emerald-300/95 uppercase">
                      {product.seedType}
                    </p>
                    <h3 className="mt-0.5 line-clamp-2 text-sm leading-tight font-bold text-white sm:text-base">
                      {product.name}
                    </h3>
                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-white/75">
                        {product.waterSaved}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onAddToCart(product);
                        }}
                        className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-3 py-1 text-[11px] font-bold text-slate-950 shadow-md transition-transform hover:scale-105 hover:bg-emerald-400 active:scale-95"
                      >
                        <Plus className="h-3 w-3" />
                        <span>Añadir</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Specular Mirrored Reflection Underneath Cylinder Card (Image 6 detail) */}
                <div
                  aria-hidden="true"
                  style={{
                    top: "calc(100% + 10px)",
                    height: "72px",
                    WebkitMaskImage:
                      "linear-gradient(to bottom, rgba(0,0,0,0.42), transparent 88%)",
                    maskImage:
                      "linear-gradient(to bottom, rgba(0,0,0,0.42), transparent 88%)",
                  }}
                  className="pointer-events-none absolute inset-x-1 overflow-hidden rounded-[22px] opacity-40 blur-[1.2px]"
                >
                  <div
                    style={{ backgroundImage: `url(${product.imageUrl})` }}
                    className="h-full w-full -scale-y-100 bg-cover bg-bottom"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Floating Apple Liquid Glass Capsule Bar (Image 3 + Image 6) */}
      <div className="relative z-20 mx-auto mt-2 flex w-full max-w-2xl justify-center px-3">
        <LiquidSurface
          variant="capsule"
          interactiveLight
          borderRadius={999}
          className="w-full max-w-xl"
          innerClassName="flex items-center justify-between gap-2 px-2.5 py-2 sm:gap-3 sm:px-4 sm:py-2.5"
        >
          {/* Prev Button */}
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Producto anterior"
            className="apple-liquid-inset flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--text-primary)] transition-all hover:scale-105 hover:text-emerald-500 active:scale-95 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          {/* Active Product Name & Price */}
          <button
            type="button"
            onClick={() => activeProduct && onSelectProduct?.(activeProduct)}
            className="flex min-w-0 flex-1 items-center justify-center gap-2.5 text-center transition-opacity hover:opacity-85 cursor-pointer"
          >
            <span className="apple-liquid-inset hidden rounded-full px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-600 dark:text-emerald-300 sm:inline-block">
              {String(activeIndex + 1).padStart(2, "0")}/{String(count).padStart(2, "0")}
            </span>
            <span className="truncate text-xs font-bold text-[var(--text-primary)] sm:text-sm">
              {activeProduct?.name}
            </span>
            <span className="apple-liquid-inset shrink-0 rounded-full px-2 py-0.5 font-mono text-xs font-extrabold text-emerald-600 dark:text-emerald-300">
              S/ {activeProduct?.priceSoles.toFixed(2)}
            </span>
          </button>

          {/* Next Button */}
          <button
            type="button"
            onClick={handleNext}
            aria-label="Siguiente producto"
            className="apple-liquid-inset flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--text-primary)] transition-all hover:scale-105 hover:text-emerald-500 active:scale-95 cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          {/* Circular Auto-Spin Toggle */}
          <button
            type="button"
            onClick={() => {
              setAutoSpin((prev) => {
                const next = !prev;
                if (next) modeRef.current = "auto";
                else modeRef.current = "snap";
                return next;
              });
            }}
            aria-label={autoSpin ? "Pausar rotación automática" : "Activar rotación automática"}
            title={autoSpin ? "Pausar Auto-Spin" : "Activar Auto-Spin"}
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all hover:scale-105 active:scale-95 cursor-pointer",
              autoSpin
                ? "apple-liquid-lens text-emerald-600 dark:text-emerald-300"
                : "apple-liquid-inset text-[var(--text-muted)]"
            )}
          >
            {autoSpin ? (
              <RotateCw className="h-4 w-4 animate-spin" style={{ animationDuration: "5s" }} />
            ) : (
              <Pause className="h-4 w-4" />
            )}
          </button>

          {/* Quick + Añadir */}
          {activeProduct && (
            <button
              type="button"
              onClick={() => onAddToCart(activeProduct)}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 px-3.5 text-xs font-extrabold text-slate-950 shadow-lg shadow-emerald-500/25 transition-all hover:scale-105 hover:brightness-110 active:scale-95 cursor-pointer"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">+ Añadir</span>
              <span className="sm:hidden">+</span>
            </button>
          )}
        </LiquidSurface>
      </div>
    </div>
  );
}

function THREE_CLAMP(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}
