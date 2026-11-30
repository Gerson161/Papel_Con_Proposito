"use client";

import React, { useMemo } from "react";
import { LiquidGlass } from "quick-liquid/react";
import type { LiquidGlassConfig } from "quick-liquid/core";
import { useApp } from "@/context/AppContext";
import { cn } from "@/lib/utils";

export type LiquidVariant = "capsule" | "dock" | "widget" | "panel" | "button";

export interface LiquidSurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: LiquidVariant;
  borderRadius?: number;
  liquidPress?: boolean | { scale?: number; squish?: number };
  interactiveLight?: boolean;
  innerClassName?: string;
  configOverrides?: Partial<LiquidGlassConfig>;
  children: React.ReactNode;
}

export function LiquidSurface({
  variant = "widget",
  borderRadius,
  liquidPress = false,
  interactiveLight = false,
  className,
  innerClassName,
  configOverrides,
  children,
  ...rest
}: LiquidSurfaceProps) {
  const { atmosphere } = useApp();
  const isPrisma = atmosphere === "prisma";

  const resolvedConfig = useMemo<Partial<LiquidGlassConfig>>(() => {
    const appearance = isPrisma ? "dark" : "light";
    const tint = isPrisma ? "16, 26, 22" : "255, 255, 255";

    switch (variant) {
      case "capsule":
        return {
          material: "thin",
          appearance,
          tint,
          tintOpacity: isPrisma ? 0.42 : 0.34,
          blur: 14,
          saturation: 1.8,
          refractionStrength: 24,
          bezelWidth: 22,
          thickness: 18,
          ior: 1.48,
          chromaticAberration: 0.24,
          dispersionMode: "auto",
          edgeHighlight: 0.96,
          specularStrength: 0.38,
          fresnelPower: 2.1,
          borderRadius: borderRadius ?? 999,
          quality: "medium",
          cursorTracking: interactiveLight,
          hoverLighting: interactiveLight,
          elevation: 2,
          ...configOverrides,
        };

      case "dock":
        return {
          material: "regular",
          appearance,
          tint,
          tintOpacity: isPrisma ? 0.48 : 0.38,
          blur: 18,
          saturation: 1.9,
          refractionStrength: 20,
          bezelWidth: 24,
          thickness: 18,
          ior: 1.48,
          chromaticAberration: 0.2,
          edgeHighlight: 0.94,
          specularStrength: 0.34,
          fresnelPower: 2.2,
          borderRadius: borderRadius ?? 28,
          quality: "medium",
          elevation: 2,
          ...configOverrides,
        };

      case "button":
        return {
          material: "clear",
          appearance,
          tint,
          tintOpacity: isPrisma ? 0.34 : 0.26,
          blur: 8,
          saturation: 1.75,
          refractionStrength: 22,
          bezelWidth: 18,
          thickness: 16,
          ior: 1.5,
          chromaticAberration: 0.28,
          edgeHighlight: 0.98,
          specularStrength: 0.4,
          fresnelPower: 2.0,
          borderRadius: borderRadius ?? 999,
          quality: "low",
          cursorTracking: interactiveLight,
          hoverLighting: true,
          elevation: 1,
          ...configOverrides,
        };

      case "panel":
        return {
          material: "thick",
          appearance,
          tint,
          tintOpacity: isPrisma ? 0.52 : 0.46,
          blur: 24,
          saturation: 1.85,
          refractionStrength: 14,
          bezelWidth: 26,
          thickness: 18,
          ior: 1.45,
          chromaticAberration: 0.14,
          edgeHighlight: 0.92,
          specularStrength: 0.3,
          fresnelPower: 2.2,
          borderRadius: borderRadius ?? 28,
          quality: "low",
          elevation: 2,
          ...configOverrides,
        };

      case "widget":
      default:
        return {
          material: "regular",
          appearance,
          tint,
          tintOpacity: isPrisma ? 0.44 : 0.36,
          blur: 16,
          saturation: 1.85,
          refractionStrength: 18,
          bezelWidth: 24,
          thickness: 18,
          ior: 1.48,
          chromaticAberration: 0.18,
          edgeHighlight: 0.94,
          specularStrength: 0.34,
          fresnelPower: 2.2,
          borderRadius: borderRadius ?? 28,
          quality: "low",
          cursorTracking: interactiveLight,
          hoverLighting: interactiveLight,
          elevation: 2,
          ...configOverrides,
        };
    }
  }, [isPrisma, variant, borderRadius, interactiveLight, configOverrides]);

  const fallbackClass =
    variant === "capsule" || variant === "button"
      ? "apple-liquid-capsule-fallback"
      : "apple-liquid-panel-fallback";

  return (
    <LiquidGlass
      config={resolvedConfig}
      liquidPress={liquidPress}
      className={cn("apple-liquid-host", fallbackClass, className)}
      {...rest}
    >
      <div className={cn("w-full h-full", innerClassName)}>{children}</div>
    </LiquidGlass>
  );
}
