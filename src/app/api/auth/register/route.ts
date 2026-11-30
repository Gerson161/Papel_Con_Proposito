import { NextResponse } from "next/server";
import { getBackendMode, parseJsonBody, registerUser } from "@/lib/server/store";

export const dynamic = "force-dynamic";

interface RegisterPayload extends Record<string, unknown> {
  nombre?: string;
  correo?: string;
  pin?: string;
  password?: string;
}

/**
 * POST /api/auth/register — Registers a new user with strict validation and +50 welcome Eco-Puntos.
 */
export async function POST(req: Request) {
  const body = await parseJsonBody<RegisterPayload>(req);
  if (!body) {
    return NextResponse.json(
      { ok: false, error: "Cuerpo JSON inválido.", backendMode: getBackendMode() },
      { status: 400 }
    );
  }

  const result = await registerUser({
    nombre: String(body.nombre ?? ""),
    correo: String(body.correo ?? ""),
    pin: String(body.pin ?? body.password ?? ""),
  });

  if (!result.ok) {
    const status = result.error?.includes("Ya existe") ? 409 : 400;
    return NextResponse.json(result, { status });
  }

  return NextResponse.json(result, { status: 201 });
}
