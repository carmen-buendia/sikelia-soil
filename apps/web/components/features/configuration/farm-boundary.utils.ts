export interface FarmCenter {
  lat: number;
  lng: number;
  radiusMeters: number;
}

export function parseFarmCenter(
  latInput: string,
  lngInput: string,
  radiusInput: string,
): FarmCenter | null {
  const latValue = latInput.trim().replace(",", ".");
  const lngValue = lngInput.trim().replace(",", ".");
  if (!latValue || !lngValue) return null;

  const lat = Number(latValue);
  const lng = Number(lngValue);
  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat <= -90 ||
    lat >= 90 ||
    lng < -180 ||
    lng > 180
  ) {
    return null;
  }

  const radius = Number(radiusInput);
  return {
    lat,
    lng,
    radiusMeters: Math.max(20, Math.min(5000, radius || 150)),
  };
}

export function buildPolygonFromCenter(
  lat: number,
  lng: number,
  radiusMeters: number,
) {
  const dLat = radiusMeters / 111320;
  const dLng = radiusMeters / (111320 * Math.cos((lat * Math.PI) / 180));

  return {
    type: "Feature",
    properties: {},
    geometry: {
      type: "Polygon",
      coordinates: [
        [
          [lng - dLng, lat - dLat],
          [lng + dLng, lat - dLat],
          [lng + dLng, lat + dLat],
          [lng - dLng, lat + dLat],
          [lng - dLng, lat - dLat],
        ],
      ],
    },
  };
}
