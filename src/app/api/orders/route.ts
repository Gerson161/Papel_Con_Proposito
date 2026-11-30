import { NextRequest, NextResponse } from "next/server";
import {
  createOrder,
  getBackendMode,
  getOrders,
  parseJsonBody,
} from "@/lib/server/store";
import type { DeliveryMode, PaymentMethod } from "@/types";

export const dynamic = "force-dynamic";

interface CreateOrderPayload extends Record<string, unknown> {
  correo?: string;
  nombre?: string;
  items?: { id: string; name: string; priceSoles: number; qty: number }[];
  subtotal?: number;
  pointsUsed?: number;
  discountSoles?: number;
  shippingCost?: number;
  finalPaid?: number;
  deliveryMode?: DeliveryMode | string;
  deliveryDetail?: string;
  deliveryAddress?: string;
  pickupPoint?: string;
  paymentMethod?: PaymentMethod | string;
  payerName?: string;
  payerPhone?: string;
}

/**
 * GET /api/orders?correo= — Lists order receipts, optionally filtered by buyer email.
 */
export async function GET(req: NextRequest) {
  const correo = req.nextUrl.searchParams.get("correo") ?? undefined;
  const result = await getOrders(correo);

  if (!result.ok) {
    return NextResponse.json(result, { status: 502 });
  }

  return NextResponse.json(result, { status: 200 });
}

/**
 * POST /api/orders — Validates pricing, 50% Eco-Puntos cap, shipping, and creates an order.
 */
export async function POST(req: Request) {
  const body = await parseJsonBody<CreateOrderPayload>(req);
  if (!body) {
    return NextResponse.json(
      { ok: false, error: "Cuerpo JSON inválido.", backendMode: getBackendMode() },
      { status: 400 }
    );
  }

  const result = await createOrder({
    correo: String(body.correo ?? ""),
    nombre: String(body.nombre ?? ""),
    items: Array.isArray(body.items) ? body.items : [],
    subtotal: body.subtotal !== undefined ? Number(body.subtotal) : undefined,
    pointsUsed: body.pointsUsed !== undefined ? Number(body.pointsUsed) : 0,
    discountSoles: body.discountSoles !== undefined ? Number(body.discountSoles) : undefined,
    shippingCost: body.shippingCost !== undefined ? Number(body.shippingCost) : undefined,
    finalPaid: body.finalPaid !== undefined ? Number(body.finalPaid) : undefined,
    deliveryMode: body.deliveryMode ? String(body.deliveryMode) : "recojo",
    deliveryDetail: body.deliveryDetail ? String(body.deliveryDetail) : undefined,
    deliveryAddress: body.deliveryAddress ? String(body.deliveryAddress) : undefined,
    pickupPoint: body.pickupPoint ? String(body.pickupPoint) : undefined,
    paymentMethod: body.paymentMethod ? String(body.paymentMethod) : "yape",
    payerName: body.payerName ? String(body.payerName) : undefined,
    payerPhone: body.payerPhone ? String(body.payerPhone) : undefined,
  });

  if (!result.ok) {
    return NextResponse.json(result, { status: 400 });
  }

  return NextResponse.json(result, { status: 201 });
}
