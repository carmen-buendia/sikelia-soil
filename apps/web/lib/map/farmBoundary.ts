export interface FarmGeometry {
  type: "Polygon" | "MultiPolygon";
  coordinates: unknown[];
}

export interface FarmFeature {
  type: "Feature";
  properties: Record<string, unknown>;
  geometry: FarmGeometry;
}

export function normalizeFarmBoundary(
  boundary: unknown,
): FarmFeature | null {
  if (!boundary || typeof boundary !== "object") return null;

  const candidate = boundary as {
    type?: unknown;
    geometry?: unknown;
  };
  const geom =
    candidate.type === "Feature"
      ? (candidate.geometry as Partial<FarmGeometry> | undefined)
      : (candidate as Partial<FarmGeometry>);

  if (
    !geom ||
    (geom.type !== "Polygon" && geom.type !== "MultiPolygon") ||
    !Array.isArray(geom.coordinates) ||
    geom.coordinates.length === 0
  ) {
    return null;
  }

  return {
    type: "Feature",
    properties: {},
    geometry: {
      type: geom.type,
      coordinates: geom.coordinates,
    },
  };
}
