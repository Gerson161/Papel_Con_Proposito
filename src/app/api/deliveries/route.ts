import { NextRequest, NextResponse } from "next/server";
import {
  getBackendMode,
  getDeliveries,
  parseJsonBody,
  registerDeliveryPass,
  validateDeliveryPass,
} from "@/lib/server/store";

export const dynamic = "force-dynamic";

interface CreateDeliveryPayload extends Record<string, unknown> {
  correo?: string;
  nombre?: string;
  puntoAcopio?: string;
  hojas?: number;
  confidencial?: boolean | string;
}

interface ValidateDeliveryPayload extends Record<string, unknown> {
  idTicket?: string;
  kilosReales?: number;
  correo?: string;
  kilosTicket?: number;
}

/**
 * GET /api/deliveries?correo= — Lists delivery passes, optionally filtered by email.
 */
export async function GET(req: NextRequest) {
  const correo = req.nextUrl.searchParams.get("correo") ?? undefined;
  const result = await getDeliveries(correo);

  if (!result.ok) {
    return NextResponse.json(result, { status: 502 });
  }

  return NextResponse.json(result, { status: 200 });
}

/**
 * POST /api/deliveries — Generates a pending paper delivery pass without crediting points yet.
 */
export async function POST(req: Request) {
  const body = await parseJsonBody<CreateDeliveryPayload>(req);
  if (!body) {
    return NextResponse.json(
      { ok: false, error: "Cuerpo JSON inválido.", backendMode: getBackendMode() },
      { status: 400 }
    );
  }

  const result = await registerDeliveryPass({
    correo: String(body.correo ?? ""),
    nombre: String(body.nombre ?? ""),
    puntoAcopio: body.puntoAcopio ? String(body.puntoAcopio) : undefined,
    hojas: Number(body.hojas),
    confidencial: body.confidencial,
  });

  if (!result.ok) {
    return NextResponse.json(result, { status: 400 });
  }

  return NextResponse.json(result, { status: 201 });
}

/**
 * PATCH /api/deliveries — Validates physical weighing at reception and credits Eco-Puntos.
 */
export async function PATCH(req: Request) {
  const body = await parseJsonBody<ValidateDeliveryPayload>(req);
  if (!body) {
    return NextResponse.json(
      { ok: false, error: "Cuerpo JSON inválido.", backendMode: getBackendMode() },
      { status: 400 }
    );
  }

  const result = await validateDeliveryPass({
    idTicket: String(body.idTicket ?? ""),
    kilosReales: body.kilosReales !== undefined ? Number(body.kilosReales) : undefined,
    correo: body.correo ? String(body.correo) : undefined,
    kilosTicket: body.kilosTicket !== undefined ? Number(body.kilosTicket) : undefined,
  });

  if (!result.ok) {
    let status = 400;
    if (result.error?.includes("no encontrado")) status = 404;
    else if (result.error?.includes("validado anteriormente")) status = 409;
    return NextResponse.json(result, { status });
  }

  return NextResponse.json(result, { status: 200 });
}
