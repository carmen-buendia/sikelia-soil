// apps/web/app/api/farm/boundary/route.ts
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const raw = process.env.FARM_BOUNDARY_JSON;
  if (!raw) {
    return NextResponse.json(
      { error: "FARM_BOUNDARY_JSON not configured" },
      { status: 500 },
    );
  }
  try {
    return NextResponse.json(JSON.parse(raw));
  } catch {
    return NextResponse.json(
      { error: "FARM_BOUNDARY_JSON is not valid JSON" },
      { status: 500 },
    );
  }
}
