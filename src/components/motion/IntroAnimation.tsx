"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Sparkles } from "lucide-react";

export interface IntroAnimationProps {
  onComplete?: () => void;
}

export function IntroAnimation({ onComplete }: IntroAnimationProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const curtainTopRef = useRef<HTMLDivElement>(null);
  const curtainBottomRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const origamiPathRef = useRef<SVGPathElement>(null);
  const origamiVeinRef = useRef<SVGPathElement>(null);
  const titleLineRef = useRef<HTMLDivElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);

  const [percent, setPercent] = useState(0);
  const [isDone, setIsDone] = useState(false);
  const completedRef = useRef(false);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const finishIntro = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    setIsDone(true);
    onComplete?.();
  }, [onComplete]);

  const handleSkip = useCallback(() => {
    if (completedRef.current) return;
    if (tlRef.current) {
      tlRef.current.kill();
    }
    const root = rootRef.current;
    if (!root) {
      finishIntro();
      return;
    }

    gsap.to(root, {
      opacity: 0,
      scale: 1.02,
      duration: 0.35,
      ease: "power2.inOut",
      onComplete: finishIntro,
    });
  }, [finishIntro]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleSkip();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleSkip]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const prefersReducedMotion =
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;

    if (prefersReducedMotion) {
      setPercent(100);
      const timer = window.setTimeout(() => {
        finishIntro();
      }, 350);
      return () => window.clearTimeout(timer);
    }

    const ctx = gsap.context(() => {
      const counterObj = { val: 0 };

      if (origamiPathRef.current) {
        const len = origamiPathRef.current.getTotalLength();
        gsap.set(origamiPathRef.current, {
          strokeDasharray: len,
          strokeDashoffset: len,
        });
      }
      if (origamiVeinRef.current) {
        const len = origamiVeinRef.current.getTotalLength();
        gsap.set(origamiVeinRef.current, {
          strokeDasharray: len,
          strokeDashoffset: len,
        });
      }

      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
      });
      tlRef.current = tl;

      // 1. Origami botanical fold & stroke draw
      tl.to(
        [origamiPathRef.current, origamiVeinRef.current],
        {
          strokeDashoffset: 0,
          duration: 0.72,
          stagger: 0.12,
          ease: "power2.inOut",
        },
        0.05
      )
        // 2. Editorial typographic mask reveal
        .fromTo(
          titleLineRef.current,
          { yPercent: 115, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.65, ease: "power4.out" },
          0.18
        )
        .fromTo(
          subtitleRef.current,
          { y: 14, opacity: 0, filter: "blur(6px)" },
          { y: 0, opacity: 1, filter: "blur(0px)", duration: 0.55 },
          0.32
        )
        // 3. Dynamic percentage counter 00 -> 100 and hairline progress
        .to(
          counterObj,
          {
            val: 100,
            duration: 1.15,
            ease: "power2.inOut",
            onUpdate: () => {
              setPercent(Math.round(counterObj.val));
            },
          },
          0.08
        )
        .fromTo(
          progressBarRef.current,
          { scaleX: 0 },
          { scaleX: 1, duration: 1.15, ease: "power2.inOut" },
          0.08
        )
        // 4. Crisp editorial curtain split & reveal around ~1.9s total
        .to(
          contentRef.current,
          {
            opacity: 0,
            y: -18,
            scale: 0.98,
            duration: 0.36,
            ease: "power2.in",
          },
          1.34
        )
        .to(
          curtainTopRef.current,
          {
            yPercent: -105,
            duration: 0.54,
            ease: "expo.inOut",
          },
          1.42
        )
        .to(
          curtainBottomRef.current,
          {
            yPercent: 105,
            duration: 0.54,
            ease: "expo.inOut",
          },
          1.42
        )
        .call(() => {
          finishIntro();
        }, [], 1.96);
    }, rootRef);

    return () => {
      ctx.revert();
    };
  }, [finishIntro]);

  if (isDone) return null;

  const formattedPercent = String(percent).padStart(2, "0");

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-label="Presentación Papel con Propósito"
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden select-none"
    >
      {/* Top & bottom editorial paper curtains */}
      <div
        ref={curtainTopRef}
        className="editorial-grid-bg absolute inset-x-0 top-0 h-1/2 border-b border-[var(--glass-border)] bg-[var(--bg-primary)] shadow-[0_20px_60px_rgba(16,185,129,0.08)] will-change-transform"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_80%,rgba(16,185,129,0.14),transparent_55%)]"
        />
      </div>
      <div
        ref={curtainBottomRef}
        className="editorial-grid-bg absolute inset-x-0 bottom-0 h-1/2 border-t border-[var(--glass-border)] bg-[var(--bg-primary)] shadow-[0_-20px_60px_rgba(245,158,11,0.08)] will-change-transform"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_72%_20%,rgba(245,158,11,0.12),transparent_55%)]"
        />
      </div>

      {/* Centered editorial stage */}
      <div
        ref={contentRef}
        className="relative z-10 mx-auto flex w-full max-w-2xl flex-col items-center px-6 text-center"
      >
        {/* Origami botanical emblem */}
        <div className="relative mb-6 flex h-24 w-24 items-center justify-center rounded-3xl border border-emerald-500/25 bg-[var(--glass-bg)] shadow-[0_20px_50px_-12px_rgba(16,185,129,0.28)] backdrop-blur-xl">
          <div className="absolute -inset-3 rounded-[2rem] border border-dashed border-emerald-500/20 animate-orbital" />
          <svg
            viewBox="0 0 80 80"
            className="h-14 w-14 overflow-visible"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="origamiGrad" x1="12" y1="8" x2="68" y2="72" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#10b981" />
                <stop offset="55%" stopColor="#84cc16" />
                <stop offset="100%" stopColor="#f59e0b" />
              </linearGradient>
            </defs>
            {/* Folded origami leaf/paper facet */}
            <path
              ref={origamiPathRef}
              d="M40 8 L64 26 L56 60 L40 72 L24 60 L16 26 Z"
              stroke="url(#origamiGrad)"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="rgba(16, 185, 129, 0.08)"
            />
            {/* Botanical central rib & origami folds */}
            <path
              ref={origamiVeinRef}
              d="M40 12 L40 68 M18 28 L40 42 L62 28 M26 56 L40 42 L54 56"
              stroke="url(#origamiGrad)"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Badge */}
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-1 text-[11px] font-semibold tracking-[0.22em] text-emerald-700 uppercase dark:text-emerald-300">
          <Sparkles className="h-3 w-3 text-amber-500" />
          <span>Laboratorio Circular · Campus Angostura</span>
        </div>

        {/* Split/Mask Editorial Title */}
        <div className="overflow-hidden py-1">
          <div
            ref={titleLineRef}
            className="text-xl font-black tracking-[0.16em] text-[var(--text-primary)] uppercase sm:text-3xl md:text-4xl"
          >
            PAPEL CON PROPÓSITO <span className="text-emerald-500">·</span> UC CUSCO
          </div>
        </div>

        <p
          ref={subtitleRef}
          className="mt-2.5 text-xs font-medium tracking-[0.14em] text-[var(--text-muted)] uppercase sm:text-sm"
        >
          Fibra Recuperada · Semillas Andinas · Economía Circular 3D
        </p>

        {/* Counter & Progress Bar */}
        <div className="mt-8 w-full max-w-xs">
          <div className="mb-2 flex items-end justify-between font-mono">
            <span className="text-[11px] tracking-[0.2em] text-[var(--text-muted)] uppercase">
              Inicializando Escena
            </span>
            <span className="text-2xl font-bold tabular-nums text-[var(--text-primary)]">
              {formattedPercent}
              <span className="text-sm font-semibold text-emerald-500">%</span>
            </span>
          </div>
          <div className="h-[3px] w-full overflow-hidden rounded-full bg-[var(--glass-border)]">
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left rounded-full bg-gradient-to-r from-emerald-500 via-lime-400 to-amber-500"
            />
          </div>
        </div>
      </div>

      {/* Subtle Skip Button */}
      <button
        type="button"
        onClick={handleSkip}
        className="frosted-capsule fixed right-5 bottom-6 z-20 inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase transition-all hover:scale-105 hover:text-[var(--text-primary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 sm:right-8 sm:bottom-8"
      >
        <span>Saltar intro</span>
        <span aria-hidden="true">→</span>
      </button>
    </div>
  );
}
