import { NextResponse } from "next/server";
import { readTraces } from "@/security/iast/trace-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const traces = readTraces();
  return NextResponse.json({
    traces,
    count: traces.length,
  });
}
