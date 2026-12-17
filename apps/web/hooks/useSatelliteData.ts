// apps/web/hooks/useSatelliteData.ts
"use client";

import { useEffect, useState } from "react";
import { getLayerConfig, type SatelliteLayer } from "@/data/layerConfig";

export type { SatelliteLayer };
export type LngLatBoundsTuple = [number, number, number, number]; // [west, south, east, north]

const WMS_PROXY_URL = "/api/copernicus-wms";

// Caché en memoria del cliente: evita repetir la petición al cambiar de pestaña
let cachedBoundary: any = null;
let hasFetchedBoundary = false;
let inflightBoundary: Promise<any> | null = null;

export function invalidateBoundaryCache() {
  cachedBoundary = null;
  hasFetchedBoundary = false;
}

async function fetchBoundaryOnce(): Promise<any> {
  if (hasFetchedBoundary) return cachedBoundary;
  if (!inflightBoundary) {
    inflightBoundary = fetch("/api/farm/boundary")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        cachedBoundary = json;
        hasFetchedBoundary = true;
        return json;
      })
      .finally(() => {
        inflightBoundary = null;
      });
  }
  return inflightBoundary;
}

function extractGeometryStats(geojson: any): {
  center: [number, number] | null;
  bounds: LngLatBoundsTuple | null;
} {
  let west = Infinity;
  let south = Infinity;
  let east = -Infinity;
  let north = -Infinity;
  let sumLon = 0;
  let sumLat = 0;
  let count = 0;

  const scanCoords = (coords: any) => {
    if (!Array.isArray(coords)) return;
    if (typeof coords[0] === "number" && typeof coords[1] === "number") {
      const [lon, lat] = coords;
      if (lon < west) west = lon;
      if (lon > east) east = lon;
      if (lat < south) south = lat;
      if (lat > north) north = lat;
      sumLon += lon;
      sumLat += lat;
      count += 1;
    } else {
      coords.forEach(scanCoords);
    }
  };

  if (geojson?.type === "FeatureCollection") {
    geojson.features?.forEach((f: any) => scanCoords(f.geometry?.coordinates));
  } else if (geojson?.type === "Feature") {
    scanCoords(geojson.geometry?.coordinates);
  } else if (geojson?.coordinates) {
    scanCoords(geojson.coordinates);
  }

  if (count === 0 || west === Infinity) {
    return { center: null, bounds: null };
  }

  return {
    center: [sumLat / count, sumLon / count],
    bounds: [west, south, east, north],
  };
}

export function useSatelliteData() {
  const [activeLayer, setActiveLayer] = useState<SatelliteLayer>("NDVI");
  const [boundary, setBoundary] = useState<any>(cachedBoundary);
  const [isLoadingBoundary, setIsLoadingBoundary] =
    useState<boolean>(!hasFetchedBoundary);
  const [farmCoordinates, setFarmCoordinates] = useState<
    [number, number] | null
  >(() =>
    cachedBoundary ? extractGeometryStats(cachedBoundary).center : null,
  );
  const [fincaBounds, setFincaBounds] = useState<LngLatBoundsTuple | undefined>(
    () =>
      cachedBoundary
        ? (extractGeometryStats(cachedBoundary).bounds ?? undefined)
        : undefined,
  );

  useEffect(() => {
    let cancelled = false;
    fetchBoundaryOnce()
      .then((json) => {
        if (cancelled) return;
        setBoundary(json);
        if (json) {
          const { center, bounds } = extractGeometryStats(json);
          setFarmCoordinates(center);
          setFincaBounds(bounds ?? undefined);
        } else {
          setFarmCoordinates(null);
          setFincaBounds(undefined);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setBoundary(null);
          setFarmCoordinates(null);
          setFincaBounds(undefined);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingBoundary(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const config = getLayerConfig(activeLayer);

  return {
    activeLayer,
    setActiveLayer,
    boundary,
    fincaBounds,
    farmCoordinates,
    isLoadingBoundary,
    getWmsUrl: () => WMS_PROXY_URL,
    layerName: config.wmsName,
    layerConfig: config,
    isConfigured: Boolean(boundary && farmCoordinates),
  };
}
