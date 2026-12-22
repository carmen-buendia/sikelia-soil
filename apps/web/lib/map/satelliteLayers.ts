import type { Feature, FeatureCollection, LineString, Polygon } from "geojson";

export function buildSpotlightMask(boundary: unknown): Feature<Polygon> | null {
  if (!boundary || typeof boundary !== "object") return null;
  const b = boundary as {
    type?: string;
    geometry?: { type?: string; coordinates?: unknown };
    coordinates?: unknown;
  };
  const geom = b.type === "Feature" ? b.geometry : b;
  if (!geom || !Array.isArray(geom.coordinates)) return null;

  const worldRing: [number, number][] = [
    [-180, -85],
    [180, -85],
    [180, 85],
    [-180, 85],
    [-180, -85],
  ];

  const holes: [number, number][][] = [];
  if (geom.type === "Polygon") {
    const outer = (geom.coordinates as [number, number][][])[0];
    if (Array.isArray(outer) && outer.length >= 4) holes.push(outer);
  } else if (geom.type === "MultiPolygon") {
    for (const poly of geom.coordinates as [number, number][][][]) {
      if (Array.isArray(poly?.[0]) && poly[0].length >= 4) holes.push(poly[0]);
    }
  }
  if (holes.length === 0) return null;
  return {
    type: "Feature",
    properties: {},
    geometry: { type: "Polygon", coordinates: [worldRing, ...holes] },
  };
}

export function buildLocalGridGeoJson(
  centerLat: number,
  centerLng: number,
): FeatureCollection<LineString> {
  const features: Feature<LineString>[] = [];
  const stepLat = 0.0009;
  const stepLng = 0.0011;
  const radius = 10;

  for (let i = -radius; i <= radius; i++) {
    features.push(
      {
        type: "Feature",
        properties: {},
        geometry: {
          type: "LineString",
          coordinates: [
            [centerLng - radius * stepLng, centerLat + i * stepLat],
            [centerLng + radius * stepLng, centerLat + i * stepLat],
          ],
        },
      },
      {
        type: "Feature",
        properties: {},
        geometry: {
          type: "LineString",
          coordinates: [
            [centerLng + i * stepLng, centerLat - radius * stepLat],
            [centerLng + i * stepLng, centerLat + radius * stepLat],
          ],
        },
      },
    );
  }
  return { type: "FeatureCollection", features };
}
