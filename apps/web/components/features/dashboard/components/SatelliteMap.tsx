"use client";

import { useState } from "react";
import { MapContainer, TileLayer, WMSTileLayer } from "react-leaflet";
import type { WMSParams } from "leaflet";
import type L from "leaflet";
import { useSatelliteData } from "@/hooks/useSatelliteData";
import { FincaBoundary } from "./FincaBoundary";
import { MapControls } from "./MapControls";
import { LayerSwitcher } from "./LayerSwitcher";
import { LayerLegend } from "./LayerLegend";
import "leaflet/dist/leaflet.css";

interface SentinelWMSParams extends WMSParams {
  maxcc?: number;
  time?: string;
}

export function SatelliteMap() {
  const {
    activeLayer,
    setActiveLayer,
    farmCoordinates,
    getWmsUrl,
    layerName,
    layerConfig,
    isConfigured,
  } = useSatelliteData();

  const [fincaBounds, setFincaBounds] = useState<L.LatLngBounds | undefined>();
  const wmsUrl = getWmsUrl();

  return (
    <div className="w-full h-[500px] relative z-0">
      <MapContainer
        center={farmCoordinates}
        zoom={16}
        minZoom={12}
        maxZoom={21}
        scrollWheelZoom={true}
        style={{ height: "100%", width: "100%", zIndex: 0 }}
      >
        <TileLayer
          attribution="Tiles &copy; Esri"
          url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          maxNativeZoom={19}
          maxZoom={21}
        />

        <FincaBoundary onBoundsReady={setFincaBounds} />

        {isConfigured && wmsUrl && (
          <WMSTileLayer
            key={`${layerName}-${wmsUrl}`}
            url={wmsUrl}
            attribution="&copy; ESA Sentinel-2"
            bounds={fincaBounds}
            params={
              {
                layers: layerName,
                format: "image/png",
                transparent: true,
                maxcc: 40,
                time: "2024-01-01/2026-12-31",
              } as SentinelWMSParams
            }
            opacity={0.55}
            maxZoom={21}
          />
        )}

        <MapControls fincaBounds={fincaBounds} fincaCenter={farmCoordinates} />
      </MapContainer>

      {/* Overlays HTML por encima del mapa */}
      <LayerSwitcher active={activeLayer} onChange={setActiveLayer} />
      <LayerLegend config={layerConfig} />
    </div>
  );
}
