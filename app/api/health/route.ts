import { NextResponse } from "next/server";

/** Basic liveness endpoint for uptime checks / CI smoke tests. */
export async function GET() {
  return NextResponse.json({ status: "ok", timestamp: new Date().toISOString() });
}
