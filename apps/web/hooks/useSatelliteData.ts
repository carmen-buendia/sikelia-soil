// apps/web/hooks/useSatelliteData.ts
"use client";

import { useEffect, useState } from "react";
import {
  getLayerConfig,
  type LayerConfig,
  type SatelliteLayer,
} from "@/data/layerConfig";
import { registerCacheInvalidator } from "@/lib/cache/clientCacheRegistry";

export type { LayerConfig, SatelliteLayer };

export type LngLatBoundsTuple = [number, number, number, number];

const FINCA_CENTER_FALLBACK: [number, number] = [37.6253, 14.4217];
const WMS_PROXY_URL = "/api/copernicus-wms";

// Cache a nivel de módulo
let boundaryCache: any | null | undefined = undefined;
let boundaryPromise: Promise<any> | null = null;

/** Invalida la caché del boundary (p. ej. tras editar la finca). */
export function invalidateBoundaryCache() {
  boundaryCache = undefined;
  boundaryPromise = null;
}
registerCacheInvalidator(invalidateBoundaryCache);
function computeCenterAndBounds(boundary: any): {
  center: [number, number];
  bounds: LngLatBoundsTuple;
} | null {
  if (!boundary) return null;

  const geom = boundary.type === "Feature" ? boundary.geometry : boundary;
  if (!geom) return null;

  let rings: [number, number][][] = [];

  if (geom.type === "Polygon" && Array.isArray(geom.coordinates)) {
    rings = [geom.coordinates[0]];
  } else if (geom.type === "MultiPolygon" && Array.isArray(geom.coordinates)) {
    rings = geom.coordinates
      .map((poly: any) => poly?.[0])
      .filter((ring: any) => Array.isArray(ring));
  } else {
    return null;
  }

  let minLng = Infinity;
  let minLat = Infinity;
  let maxLng = -Infinity;
  let maxLat = -Infinity;
  let sumLng = 0;
  let sumLat = 0;
  let count = 0;

  for (const ring of rings) {
    for (const [lng, lat] of ring) {
      if (lng < minLng) minLng = lng;
      if (lng > maxLng) maxLng = lng;
      if (lat < minLat) minLat = lat;
      if (lat > maxLat) maxLat = lat;
      sumLng += lng;
      sumLat += lat;
      count++;
    }
  }

  if (count === 0) return null;

  return {
    center: [sumLat / count, sumLng / count],
    bounds: [minLng, minLat, maxLng, maxLat],
  };
}

/** Estado inicial derivado de la caché — se evalúa solo en el primer render. */
function getInitialBoundaryState() {
  if (boundaryCache === undefined) {
    return {
      boundary: null as any,
      center: FINCA_CENTER_FALLBACK,
      bounds: undefined as LngLatBoundsTuple | undefined,
      loading: true,
    };
  }
  if (!boundaryCache) {
    return {
      boundary: null as any,
      center: FINCA_CENTER_FALLBACK,
      bounds: undefined as LngLatBoundsTuple | undefined,
      loading: false,
    };
  }
  const computed = computeCenterAndBounds(boundaryCache);
  return {
    boundary: boundaryCache,
    center: computed?.center ?? FINCA_CENTER_FALLBACK,
    bounds: computed?.bounds,
    loading: false,
  };
}

export function useSatelliteData() {
  const [activeLayer, setActiveLayer] = useState<SatelliteLayer>("NDVI");

  const [initialBoundary] = useState(getInitialBoundaryState);
  const [boundary, setBoundary] = useState<any>(initialBoundary.boundary);
  const [farmCoordinates, setFarmCoordinates] = useState<[number, number]>(
    initialBoundary.center,
  );
  const [fincaBounds, setFincaBounds] = useState<LngLatBoundsTuple | undefined>(
    initialBoundary.bounds,
  );
  const [isLoadingBoundary, setIsLoadingBoundary] = useState(
    initialBoundary.loading,
  );

  // --- Copernicus BYOK ---
  const [isCopernicusConfigured, setIsCopernicusConfigured] =
    useState<boolean>(false);
  const [isCopernicusLoading, setIsCopernicusLoading] = useState(true);

  useEffect(() => {
    if (boundaryCache !== undefined) return;

    let cancelled = false;

    if (!boundaryPromise) {
      boundaryPromise = fetch("/api/farm/boundary")
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null);
    }

    boundaryPromise.then((json) => {
      if (cancelled) return;
      boundaryCache = json;
      if (json) {
        const computed = computeCenterAndBounds(json);
        setBoundary(json);
        if (computed) {
          setFarmCoordinates(computed.center);
          setFincaBounds(computed.bounds);
        }
      }
      setIsLoadingBoundary(false);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/user/copernicus-credentials")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (cancelled) return;
        // Si el user tiene creds O hay fallback env → mapa disponible
        setIsCopernicusConfigured(
          Boolean(json?.configured || json?.envFallback),
        );
      })
      .catch(() => {
        if (!cancelled) setIsCopernicusConfigured(false);
      })
      .finally(() => {
        if (!cancelled) setIsCopernicusLoading(false);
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
    isCopernicusConfigured,
    isCopernicusLoading,
    getWmsUrl: () => WMS_PROXY_URL,
    layerName: config.wmsName,
    layerConfig: config,
  };
}
