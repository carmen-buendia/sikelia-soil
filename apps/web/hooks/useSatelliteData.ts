// apps/web/hooks/useSatelliteData.ts
"use client";

import { useEffect, useState } from "react";
import { getLayerConfig, type SatelliteLayer } from "@/data/layerConfig";

export type { SatelliteLayer };

const FINCA_CENTER_FALLBACK: [number, number] = [37.6353, 14.41153];
const WMS_PROXY_URL = "/api/copernicus-wms";

function centerFromPolygon(geom: any): [number, number] | null {
  if (!geom || geom.type !== "Polygon") return null;
  const ring: [number, number][] = geom.coordinates?.[0] ?? [];
  if (ring.length === 0) return null;
  let sumLon = 0;
  let sumLat = 0;
  let n = 0;
  for (const [lon, lat] of ring) {
    sumLon += lon;
    sumLat += lat;
    n += 1;
  }
  if (n === 0) return null;
  return [sumLat / n, sumLon / n];
}

export function useSatelliteData() {
  const [activeLayer, setActiveLayer] = useState<SatelliteLayer>("NDVI");
  const [farmCoordinates, setFarmCoordinates] = useState<[number, number]>(
    FINCA_CENTER_FALLBACK,
  );

  // Fetch del polígono → centroide
  useEffect(() => {
    let cancelled = false;
    fetch("/api/farm/boundary")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (cancelled || !json) return;
        const c = centerFromPolygon(json.geometry);
        if (c) setFarmCoordinates(c);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const config = getLayerConfig(activeLayer);

  return {
    activeLayer,
    setActiveLayer,
    farmCoordinates,
    getWmsUrl: () => WMS_PROXY_URL,
    layerName: config.wmsName,
    layerConfig: config,
    isConfigured: true,
  };
}
