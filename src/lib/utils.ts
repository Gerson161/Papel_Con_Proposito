import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { UserProfile } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const SESSION_STORAGE_KEY = "papel_con_proposito_uc_v2_session";
export const LOCAL_DB_STORAGE_KEY = "papel_con_proposito_uc_v2_db";

/**
 * Regla oficial UC Cusco:
 * - 200 hojas = 1 kg de papel recuperado
 * - 1 kg de papel = 100 Eco-Puntos (12 L de agua ahorrada)
 * - 100 Eco-Puntos = S/ 0.50 de descuento (1 Eco-Punto = S/ 0.005)
 * - Tope máximo de descuento en tienda: 50% del subtotal de productos
 */
export const SOLES_PER_POINT = 0.005;
export const MIN_REDEEM_POINTS = 100;
export const POINTS_STEP = 50;
export const SHIPPING_COST_SOLES = 3.0;
export const MAX_DISCOUNT_RATIO = 0.5;

export function getEcoPuntos(user: Partial<UserProfile> | null | undefined): number {
  if (!user) return 0;
  const val = user.ecoPuntos !== undefined ? user.ecoPuntos : user.ecoPoints;
  return Math.max(0, Number(val) || 0);
}

export function pointsToSoles(points: number): number {
  return Number((Math.max(0, points) * SOLES_PER_POINT).toFixed(2));
}

export function sheetsToKg(sheets: number): number {
  return Number((Math.max(0, sheets) * 0.005).toFixed(2));
}

export function kgToPoints(kg: number): number {
  return Math.max(10, Math.round(Math.max(0, kg) * 100));
}

export function sheetsToPoints(sheets: number): number {
  return kgToPoints(sheetsToKg(sheets));
}

export function kgToWaterLiters(kg: number): number {
  return Number((Math.max(0, kg) * 12).toFixed(1));
}

export function computeMaxApplicablePoints(subtotalSoles: number, userPoints: number): number {
  if (subtotalSoles <= 0 || userPoints < MIN_REDEEM_POINTS) return 0;
  const neededForHalf = Math.round(subtotalSoles * 100); // 50% en soles / 0.005 = subtotal * 100
  const capped = Math.min(userPoints, neededForHalf);
  return Math.floor(capped / POINTS_STEP) * POINTS_STEP;
}

export function computeDiscountSoles(pointsUsed: number, subtotalSoles: number): number {
  const maxDiscount = Number((subtotalSoles * MAX_DISCOUNT_RATIO).toFixed(2));
  return Math.min(pointsToSoles(pointsUsed), maxDiscount);
}

export function validateCampusEmail(email: string): boolean {
  const clean = email.trim().toLowerCase();
  return clean.endsWith("@continental.edu.pe") || clean.endsWith("@gmail.com");
}

export const SOLO_LETRAS_REGEX = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]{2,60}$/;

export function validateFullName(name: string): boolean {
  return SOLO_LETRAS_REGEX.test(name.trim());
}
