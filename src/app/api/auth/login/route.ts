import { NextResponse } from "next/server";
import { getBackendMode, loginUser, parseJsonBody } from "@/lib/server/store";

export const dynamic = "force-dynamic";

interface LoginPayload extends Record<string, unknown> {
  correo?: string;
  pin?: string;
  password?: string;
}

/**
 * POST /api/auth/login — Authenticates a UC Cusco user by email and PIN.
 */
export async function POST(req: Request) {
  const body = await parseJsonBody<LoginPayload>(req);
  if (!body) {
    return NextResponse.json(
      { ok: false, error: "Cuerpo JSON inválido.", backendMode: getBackendMode() },
      { status: 400 }
    );
  }

  const correo = String(body.correo ?? "");
  const pin = String(body.pin ?? body.password ?? "");
  const result = await loginUser(correo, pin);

  if (!result.ok) {
    const status =
      result.error?.includes("correo válido") || result.error?.includes("PIN de acceso")
        ? 400
        : 401;
    return NextResponse.json(result, { status });
  }

  return NextResponse.json(result, { status: 200 });
}
