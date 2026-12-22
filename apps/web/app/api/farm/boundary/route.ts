// apps/web/app/api/farm/boundary/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUserId } from "@/lib/auth/getCurrentUser";
import { getFarmByUserId, upsertFarmBoundary } from "@sikelia-soil/db";
import { normalizeFarmBoundary } from "@/lib/map/farmBoundary";

export async function GET() {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const farm = await getFarmByUserId(userId);
  if (!farm?.boundaryGeoJson) {
    return NextResponse.json(null, {
      status: 200,
      headers: { "Cache-Control": "private, no-store" },
    });
  }

  return NextResponse.json(farm.boundaryGeoJson, {
    status: 200,
    headers: { "Cache-Control": "private, no-store" },
  });
}

export async function POST(req: NextRequest) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { boundary?: unknown; name?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  const normalizedFeature = normalizeFarmBoundary(body.boundary);
  if (!normalizedFeature) {
    return NextResponse.json(
      {
        error:
          "El GeoJSON debe ser un Polygon o Feature con geometría Polygon.",
      },
      { status: 400 },
    );
  }

  const farmId = await upsertFarmBoundary(
    userId,
    normalizedFeature,
    body.name?.trim() || "Mi Finca",
  );

  if (!farmId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json(
    { ok: true, farmId },
    { status: 200, headers: { "Cache-Control": "private, no-store" } },
  );
}
