"use client";

import React, { useCallback, useRef, useState } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/* 1. SplitText (React Bits editorial mask reveal by words or characters)     */
/* -------------------------------------------------------------------------- */

export interface SplitTextProps {
  text?: string;
  children?: React.ReactNode;
  className?: string;
  unitClassName?: string;
  delay?: number;
  duration?: number;
  stagger?: number;
  splitBy?: "words" | "chars";
  as?: "h1" | "h2" | "h3" | "h4" | "p" | "span" | "div";
  triggerOnView?: boolean;
}

export function SplitText({
  text,
  children,
  className,
  unitClassName,
  delay = 0,
  duration = 0.52,
  stagger = 0.04,
  splitBy = "words",
  as = "div",
  triggerOnView = true,
}: SplitTextProps) {
  const rawText = text ?? (typeof children === "string" ? children : "");
  const Tag = motion[as] as React.ElementType;

  if (!rawText) {
    return (
      <Tag className={className} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
        {children}
      </Tag>
    );
  }

  const units =
    splitBy === "chars" ? Array.from(rawText) : rawText.split(/(\s+)/);

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        delayChildren: delay,
        staggerChildren: stagger,
      },
    },
  };

  const itemVariants = {
    hidden: {
      y: "115%",
      opacity: 0,
      rotateX: 28,
    },
    visible: {
      y: "0%",
      opacity: 1,
      rotateX: 0,
      transition: {
        duration,
        ease: [0.22, 1, 0.36, 1] as const,
      },
    },
  };

  return (
    <Tag
      className={cn("inline-block", className)}
      variants={containerVariants}
      initial="hidden"
      {...(triggerOnView
        ? { whileInView: "visible", viewport: { once: true, amount: 0.15 } }
        : { animate: "visible" })}
    >
      {units.map((unit, idx) => {
        if (/^\s+$/.test(unit)) {
          return (
            <span key={`space-${idx}`} className="whitespace-pre">
              {unit}
            </span>
          );
        }
        return (
          <span
            key={`unit-${idx}`}
            className="inline-block overflow-hidden align-bottom"
            style={{ perspective: "600px" }}
          >
            <motion.span
              className={cn("inline-block will-change-transform", unitClassName)}
              variants={itemVariants}
            >
              {unit === " " ? "\u00A0" : unit}
            </motion.span>
          </span>
        );
      })}
    </Tag>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. BlurText (React Bits crisp blur-to-sharp text entrance)                 */
/* -------------------------------------------------------------------------- */

export interface BlurTextProps {
  text?: string;
  children?: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  stepDelay?: number;
  animateBy?: "words" | "chars";
  direction?: "top" | "bottom";
  triggerOnView?: boolean;
}

export function BlurText({
  text,
  children,
  className,
  delay = 0,
  duration = 0.4,
  stepDelay = 0.015,
  animateBy = "words",
  direction = "bottom",
  triggerOnView = true,
}: BlurTextProps) {
  const rawText = text ?? (typeof children === "string" ? children : "");
  const yOffset = direction === "top" ? -16 : 16;

  if (!rawText) {
    return (
      <motion.div
        className={className}
        initial={{ opacity: 0, filter: "blur(10px)", y: yOffset }}
        whileInView={{ opacity: 1, filter: "blur(0px)", y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    );
  }

  const tokens = animateBy === "chars" ? Array.from(rawText) : rawText.split(/(\s+)/);

  return (
    <motion.span
      className={cn("inline-flex flex-wrap", className)}
      initial="hidden"
      {...(triggerOnView
        ? { whileInView: "visible", viewport: { once: true, amount: 0.15 } }
        : { animate: "visible" })}
    >
      {tokens.map((token, i) => {
        if (/^\s+$/.test(token)) {
          return (
            <span key={`bs-${i}`} className="whitespace-pre">
              {token}
            </span>
          );
        }
        return (
          <motion.span
            key={`bt-${i}`}
            className="inline-block will-change-[transform,filter,opacity]"
            variants={{
              hidden: {
                opacity: 0,
                filter: "blur(5px)",
                y: yOffset,
              },
              visible: {
                opacity: 1,
                filter: "blur(0px)",
                y: 0,
                transition: {
                  duration,
                  delay: delay + i * stepDelay,
                  ease: [0.22, 1, 0.36, 1],
                },
              },
            }}
          >
            {token === " " ? "\u00A0" : token}
          </motion.span>
        );
      })}
    </motion.span>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. CircularText (360° orbital spinning typography ring, Image 4 style)     */
/* -------------------------------------------------------------------------- */

export interface CircularTextProps {
  text?: string;
  spinDuration?: number;
  onHover?: "speedUp" | "slowDown" | "pause" | "goBonkers";
  className?: string;
  size?: number;
}

export function CircularText({
  text = "PAPEL CON PROPÓSITO · UC CUSCO · ECONOMÍA CIRCULAR · ",
  spinDuration = 22,
  onHover = "speedUp",
  className,
  size = 340,
}: CircularTextProps) {
  const [hovered, setHovered] = useState(false);
  const rotation = useMotionValue(0);
  const chars = Array.from(text);

  useAnimationFrame((_, delta) => {
    const baseDegPerSec = 360 / Math.max(spinDuration, 1);
    let speedMultiplier = 1;
    if (hovered) {
      switch (onHover) {
        case "slowDown":
          speedMultiplier = 0.4;
          break;
        case "speedUp":
          speedMultiplier = 2.8;
          break;
        case "goBonkers":
          speedMultiplier = 5.5;
          break;
        case "pause":
          speedMultiplier = 0;
          break;
      }
    }
    const next = (rotation.get() + baseDegPerSec * speedMultiplier * (delta / 1000)) % 360;
    rotation.set(next);
  });

  const radius = size / 2 - 18;

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ width: size, height: size }}
      className={cn(
        "relative flex items-center justify-center rounded-full select-none",
        className
      )}
    >
      {/* Subtle architectural orbital ring */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 rounded-full border border-dashed border-[var(--glass-border)] opacity-70"
      />

      <motion.div style={{ rotate: rotation }} className="relative h-full w-full will-change-transform">
        {chars.map((char, idx) => {
          const deg = (360 / chars.length) * idx;
          return (
            <span
              key={`${idx}-${char}`}
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                transform: `translate(-50%, -50%) rotate(${deg}deg) translateY(-${radius}px)`,
                transformOrigin: "center center",
              }}
              className={cn(
                "font-mono text-[10px] font-bold tracking-widest uppercase transition-colors sm:text-[11px]",
                char === "·"
                  ? "text-emerald-500 scale-125"
                  : "text-[var(--text-muted)]"
              )}
            >
              {char === " " ? "\u00A0" : char}
            </span>
          );
        })}
      </motion.div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Magnet (Cursor-reactive magnetic wrapper)                               */
/* -------------------------------------------------------------------------- */

export interface MagnetProps {
  children: React.ReactNode;
  className?: string;
  wrapperClassName?: string;
  padding?: number;
  disabled?: boolean;
  magnetStrength?: number;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
}

export function Magnet({
  children,
  className,
  wrapperClassName,
  padding = 48,
  disabled = false,
  magnetStrength = 0.34,
  onClick,
}: MagnetProps) {
  const ref = useRef<HTMLDivElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const springX = useSpring(rawX, { stiffness: 280, damping: 18, mass: 0.45 });
  const springY = useSpring(rawY, { stiffness: 280, damping: 18, mass: 0.45 });

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (disabled || !ref.current) return;
      if (typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)")?.matches) {
        return;
      }
      const rect = ref.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const distX = e.clientX - centerX;
      const distY = e.clientY - centerY;

      if (
        Math.abs(distX) < rect.width / 2 + padding &&
        Math.abs(distY) < rect.height / 2 + padding
      ) {
        rawX.set(distX * magnetStrength);
        rawY.set(distY * magnetStrength);
      } else {
        rawX.set(0);
        rawY.set(0);
      }
    },
    [disabled, magnetStrength, padding, rawX, rawY]
  );

  const handleMouseLeave = useCallback(() => {
    rawX.set(0);
    rawY.set(0);
  }, [rawX, rawY]);

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      className={cn("inline-block", wrapperClassName)}
    >
      <motion.div
        style={{ x: springX, y: springY }}
        className={cn("inline-block will-change-transform", className)}
      >
        {children}
      </motion.div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. TiltedCard (Interactive 3D card with specular shine + spotlight coords) */
/* -------------------------------------------------------------------------- */

export interface TiltedCardProps {
  children: React.ReactNode;
  className?: string;
  containerClassName?: string;
  rotateAmplitude?: number;
  scaleOnHover?: number;
  showSpecular?: boolean;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
}

export function TiltedCard({
  children,
  className,
  containerClassName,
  rotateAmplitude = 9,
  scaleOnHover = 1.02,
  showSpecular = true,
  onClick,
}: TiltedCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const rotateX = useSpring(
    useTransform(mouseY, [0, 1], [rotateAmplitude, -rotateAmplitude]),
    { stiffness: 260, damping: 24 }
  );
  const rotateY = useSpring(
    useTransform(mouseX, [0, 1], [-rotateAmplitude, rotateAmplitude]),
    { stiffness: 260, damping: 24 }
  );
  const scale = useSpring(isHovered ? scaleOnHover : 1, {
    stiffness: 260,
    damping: 22,
  });

  const shineBg = useTransform([mouseX, mouseY], ([x, y]: number[]) => {
    const px = Math.round(x * 100);
    const py = Math.round(y * 100);
    return `radial-gradient(360px circle at ${px}% ${py}%, rgba(255,255,255,0.20), rgba(16,185,129,0.08) 45%, transparent 72%)`;
  });

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!cardRef.current) return;
      if (typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)")?.matches) {
        return;
      }
      const rect = cardRef.current.getBoundingClientRect();
      const nx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      const ny = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
      mouseX.set(nx);
      mouseY.set(ny);

      cardRef.current.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
      cardRef.current.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
    },
    [mouseX, mouseY]
  );

  const handleMouseEnter = useCallback(() => {
    setIsHovered(true);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setIsHovered(false);
    mouseX.set(0.5);
    mouseY.set(0.5);
  }, [mouseX, mouseY]);

  return (
    <div
      style={{ perspective: "1000px" }}
      className={cn("relative", containerClassName)}
    >
      <motion.div
        ref={cardRef}
        onClick={onClick}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX,
          rotateY,
          scale,
          transformStyle: "preserve-3d",
        }}
        className={cn(
          "relative will-change-transform transition-shadow duration-300",
          className
        )}
      >
        {children}
        {showSpecular && (
          <motion.div
            aria-hidden="true"
            style={{
              background: shineBg,
              opacity: isHovered ? 1 : 0,
            }}
            className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] transition-opacity duration-300"
          />
        )}
      </motion.div>
    </div>
  );
}
