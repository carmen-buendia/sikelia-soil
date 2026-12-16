// apps/web/hooks/useSatelliteData.ts
"use client";

import { useState } from "react";
import { getLayerConfig, type SatelliteLayer } from "@/data/layerConfig";

export type { SatelliteLayer };

const INSTANCE_ID = process.env.NEXT_PUBLIC_COPERNICUS_INSTANCE_ID;

export function useSatelliteData() {
  const [activeLayer, setActiveLayer] = useState<SatelliteLayer>("NDVI");

  const farmCoordinates: [number, number] = [37.6353, 14.41153];

  const USE_PROXY = true;

  const getWmsUrl = () => {
    if (!INSTANCE_ID) return "";
    if (USE_PROXY) return "/api/copernicus-wms";
    return `https://sh.dataspace.copernicus.eu/ogc/wms/${INSTANCE_ID}`;
  };

  const config = getLayerConfig(activeLayer);

  return {
    activeLayer,
    setActiveLayer,
    farmCoordinates,
    getWmsUrl,
    layerName: config.wmsName,
    layerConfig: config,
    isConfigured: Boolean(INSTANCE_ID),
  };
}
