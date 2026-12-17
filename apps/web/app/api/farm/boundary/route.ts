// apps/web/app/api/farm/boundary/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUserId } from "@/lib/auth/getCurrentUser";
import { getFarmByUserId, upsertFarmBoundary } from "@sikelia-soil/db";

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

  const geojson = body.boundary as any;
  const geom = geojson?.type === "Feature" ? geojson.geometry : geojson;

  if (
    !geom ||
    (geom.type !== "Polygon" && geom.type !== "MultiPolygon") ||
    !Array.isArray(geom.coordinates) ||
    geom.coordinates.length === 0
  ) {
    return NextResponse.json(
      {
        error:
          "El GeoJSON debe ser un Polygon o Feature con geometría Polygon.",
      },
      { status: 400 },
    );
  }

  const normalizedFeature =
    geojson.type === "Feature"
      ? geojson
      : { type: "Feature", properties: {}, geometry: geom };

  const farmId = await upsertFarmBoundary(
    userId,
    normalizedFeature,
    body.name?.trim() || "Mi Finca",
  );

  return NextResponse.json(
    { ok: true, farmId },
    { status: 200, headers: { "Cache-Control": "private, no-store" } },
  );
}
