import { NextResponse } from "next/server";
import { clearTraces } from "@/security/iast/trace-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  clearTraces();
  return NextResponse.json({
    ok: true,
    message: "Registros eliminados.",
  });
}
