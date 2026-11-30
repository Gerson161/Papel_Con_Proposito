import { NextRequest, NextResponse } from "next/server";
import { getGlobalStats } from "@/lib/server/store";

export const dynamic = "force-dynamic";

/**
 * GET /api/stats?correo= — Returns global impact metrics and optional user deliveries/orders.
 */
export async function GET(req: NextRequest) {
  const correo = req.nextUrl.searchParams.get("correo") ?? undefined;
  const result = await getGlobalStats(correo);

  if (!result.ok) {
    return NextResponse.json(result, { status: 502 });
  }

  return NextResponse.json(result, { status: 200 });
}
