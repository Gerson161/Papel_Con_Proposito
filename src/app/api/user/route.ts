import { NextRequest, NextResponse } from "next/server";
import { getUserByEmail } from "@/lib/server/store";

export const dynamic = "force-dynamic";

/**
 * GET /api/user?correo= — Returns a user's profile and Eco-Puntos balance.
 */
export async function GET(req: NextRequest) {
  const correo = req.nextUrl.searchParams.get("correo") ?? "";
  const result = await getUserByEmail(correo);

  if (!result.ok) {
    const status = result.error?.includes("obligatorio") ? 400 : 404;
    return NextResponse.json(result, { status });
  }

  return NextResponse.json(result, { status: 200 });
}
