"use client";

import React, { useCallback, useEffect, useRef } from "react";

interface Spark {
  x: number;
  y: number;
  angle: number;
  speed: number;
  radius: number;
  color: string;
  createdAt: number;
  duration: number;
  shape: "line" | "diamond";
}

export interface ClickSparkProps {
  children: React.ReactNode;
  sparkCount?: number;
  sparkRadius?: number;
  duration?: number;
}

const SPARK_COLORS = [
  "#10b981", // Emerald 500
  "#34d399", // Emerald 400
  "#84cc16", // Lime 500
  "#a3e635", // Lime 400
  "#f59e0b", // Amber 500
  "#fbbf24", // Amber 400
];

export function ClickSpark({
  children,
  sparkCount = 10,
  sparkRadius = 24,
  duration = 460,
}: ClickSparkProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sparksRef = useRef<Spark[]>([]);
  const rafRef = useRef<number | null>(null);

  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }, []);

  const drawFrame = useCallback((now: number) => {
    const canvas = canvasRef.current;
    if (!canvas) {
      rafRef.current = null;
      return;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      rafRef.current = null;
      return;
    }

    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    const activeSparks: Spark[] = [];

    for (let i = 0; i < sparksRef.current.length; i++) {
      const spark = sparksRef.current[i];
      const elapsed = now - spark.createdAt;
      if (elapsed >= spark.duration) continue;

      const t = elapsed / spark.duration;
      const eased = 1 - Math.pow(1 - t, 3); // cubic ease-out
      const alpha = Math.max(0, 1 - Math.pow(t, 1.5));

      const dist = eased * spark.radius * spark.speed;
      const lineLength = (1 - eased) * 11 + 2;

      const x1 = spark.x + Math.cos(spark.angle) * dist;
      const y1 = spark.y + Math.sin(spark.angle) * dist;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = spark.color;
      ctx.fillStyle = spark.color;

      if (spark.shape === "line") {
        const x2 = spark.x + Math.cos(spark.angle) * (dist + lineLength);
        const y2 = spark.y + Math.sin(spark.angle) * (dist + lineLength);
        ctx.lineWidth = Math.max(1.2, (1 - t) * 2.4);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      } else {
        const size = Math.max(1.2, (1 - t) * 3.6);
        ctx.translate(x1, y1);
        ctx.rotate(spark.angle + Math.PI / 4);
        ctx.beginPath();
        ctx.moveTo(0, -size);
        ctx.lineTo(size * 0.7, 0);
        ctx.lineTo(0, size);
        ctx.lineTo(-size * 0.7, 0);
        ctx.closePath();
        ctx.fill();
      }

      ctx.restore();
      activeSparks.push(spark);
    }

    sparksRef.current = activeSparks;

    if (activeSparks.length > 0) {
      rafRef.current = window.requestAnimationFrame(drawFrame);
    } else {
      rafRef.current = null;
    }
  }, []);

  const spawnSparks = useCallback(
    (clientX: number, clientY: number) => {
      if (typeof window === "undefined") return;
      const now = performance.now();
      const baseAngle = Math.random() * Math.PI * 2;

      for (let i = 0; i < sparkCount; i++) {
        const angle = baseAngle + (i / sparkCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.28;
        sparksRef.current.push({
          x: clientX,
          y: clientY,
          angle,
          speed: 0.75 + Math.random() * 0.75,
          radius: sparkRadius * (0.85 + Math.random() * 0.4),
          color: SPARK_COLORS[i % SPARK_COLORS.length],
          createdAt: now,
          duration: duration * (0.85 + Math.random() * 0.3),
          shape: i % 3 === 0 ? "diamond" : "line",
        });
      }

      if (rafRef.current === null) {
        rafRef.current = window.requestAnimationFrame(drawFrame);
      }
    },
    [drawFrame, duration, sparkCount, sparkRadius]
  );

  useEffect(() => {
    if (typeof window === "undefined") return;

    const prefersReducedMotion =
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
    if (prefersReducedMotion) return;

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const handlePointerDown = (e: PointerEvent) => {
      // Only primary mouse button or touch/pen
      if (e.pointerType === "mouse" && e.button !== 0) return;
      spawnSparks(e.clientX, e.clientY);
    };

    window.addEventListener("pointerdown", handlePointerDown, { passive: true });

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("pointerdown", handlePointerDown);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [resizeCanvas, spawnSparks]);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[90]"
      />
      {children}
    </>
  );
}
