// apps/web/app/api/farm/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/getCurrentUser";
import { getFarmsByUserId, createFarm } from "@sikelia-soil/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const farms = await getFarmsByUserId(user.id);
  return NextResponse.json(
    farms.map((f) => ({
      id: f.id,
      name: f.name,
      ownerId: f.ownerId,
      boundary: f.boundaryGeoJson,
      createdAt: f.createdAt,
      updatedAt: f.updatedAt,
    })),
    { headers: { "Cache-Control": "private, no-store" } },
  );
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: { name?: string; boundary?: unknown };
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

  const normalized =
    geojson?.type === "Feature"
      ? geojson
      : { type: "Feature", properties: {}, geometry: geom };

  const farmName =
    typeof body.name === "string" && body.name.trim()
      ? body.name.trim().slice(0, 100)
      : "Mi Finca";

  const farmId = await createFarm(user.id, farmName, normalized);
  return NextResponse.json(
    { ok: true, farmId },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
