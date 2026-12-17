// apps/web/components/features/dashboard/components/SatelliteMap.tsx
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Map, { Source, Layer } from "react-map-gl/maplibre";
import type {
  LineLayerSpecification,
  RasterLayerSpecification,
  StyleSpecification,
} from "maplibre-gl";
import { useSatelliteData } from "@/hooks/useSatelliteData";
import { FincaBoundary } from "./FincaBoundary";
import { MapControls } from "./MapControls";
import { LayerSwitcher } from "./LayerSwitcher";
import { LayerLegend } from "./LayerLegend";
import "maplibre-gl/dist/maplibre-gl.css";

const ESRI_HOST = ["server", "arcgisonline", "com"].join(".");
const ESRI_PATH = [
  "ArcGIS",
  "rest",
  "services",
  "World_Imagery",
  "MapServer",
  "tile",
  "{z}",
  "{y}",
  "{x}",
].join("/");

const BASE_MAP_STYLE: StyleSpecification = {
  version: 8,
  sources: {
    "base-imagery": {
      type: "raster",
      tiles: [`https://${ESRI_HOST}/${ESRI_PATH}`],
      tileSize: 256,
      maxzoom: 19,
      attribution: "Tiles &copy; Esri",
    },
  },
  layers: [
    {
      id: "base-imagery-layer",
      type: "raster",
      source: "base-imagery",
      paint: {
        "raster-resampling": "linear",
      },
    },
  ],
};

const TRUE_COLOR_PAINT: RasterLayerSpecification["paint"] = {
  "raster-opacity": 0.45,
  "raster-resampling": "linear",
  "raster-fade-duration": 250,
};

const INDEX_RASTER_PAINT: RasterLayerSpecification["paint"] = {
  "raster-opacity": 0.62,
  "raster-resampling": "linear",
  "raster-fade-duration": 250,
};

const LOCAL_GRID_PAINT: LineLayerSpecification["paint"] = {
  "line-color": "#4F7A5C",
  "line-width": 1,
  "line-opacity": 0.22,
};

function buildLocalGridGeoJson(
  centerLat: number,
  centerLng: number,
): GeoJSON.FeatureCollection<GeoJSON.LineString> {
  const features: GeoJSON.Feature<GeoJSON.LineString>[] = [];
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

export function SatelliteMap() {
  const {
    activeLayer,
    setActiveLayer,
    boundary,
    fincaBounds,
    farmCoordinates,
    isLoadingBoundary,
    getWmsUrl,
    layerName,
    layerConfig,
    isConfigured,
  } = useSatelliteData();

  const [cursorCoords, setCursorCoords] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  const wmsUrl = getWmsUrl();
  const isTrueColor = activeLayer === "TRUE_COLOR";

  const localGrid = useMemo(() => {
    if (!farmCoordinates) return null;
    return buildLocalGridGeoJson(farmCoordinates[0], farmCoordinates[1]);
  }, [farmCoordinates]);

  const sentinelTileUrl = useMemo(() => {
    if (
      !isConfigured ||
      !wmsUrl ||
      !layerName ||
      typeof window === "undefined"
    ) {
      return null;
    }

    const baseUrl = wmsUrl.startsWith("/")
      ? `${window.location.origin}${wmsUrl}`
      : wmsUrl;
    const separator = baseUrl.includes("?") ? "&" : "?";

    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - 45);
    const timeRange = `${start.toISOString().slice(0, 10)}/${end.toISOString().slice(0, 10)}`;

    const params = new URLSearchParams({
      service: "WMS",
      request: "GetMap",
      version: "1.1.1",
      layers: layerName,
      styles: "",
      format: "image/png",
      transparent: "true",
      srs: "EPSG:3857",
      width: "256",
      height: "256",
      maxcc: "35",
      time: timeRange,
    });
    return `${baseUrl}${separator}${params.toString()}&bbox={bbox-epsg-3857}`;
  }, [isConfigured, wmsUrl, layerName]);

  if (isLoadingBoundary) {
    return (
      <div className="w-full h-[540px] flex items-center justify-center rounded-lg border-2 border-ink/15 bg-paper-dark/20 font-mono text-xs uppercase tracking-wider text-ink/60">
        Cargando perímetro de la finca…
      </div>
    );
  }

  if (!farmCoordinates || !boundary) {
    return (
      <div className="w-full h-[540px] flex flex-col items-center justify-center gap-4 rounded-lg border-2 border-ink/15 bg-paper-dark/20 p-6 text-center">
        <p className="font-mono text-sm font-bold uppercase tracking-wider text-ink">
          Sin parcela configurada
        </p>
        <p className="max-w-md font-sans text-xs text-ink/60 leading-relaxed">
          Aún no has añadido las coordenadas de tu terreno. Por privacidad, cada
          cuenta muestra únicamente su propia finca.
        </p>
        <Link
          href="/configuration"
          className="bg-ink text-paper px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-widest hover:bg-chloro transition-colors"
        >
          Configurar parcela en mi perfil
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full h-[540px] relative z-0 overflow-hidden rounded-lg border border-black/15 shadow-sm bg-[#181d1a]">
      <Map
        initialViewState={{
          longitude: farmCoordinates[1],
          latitude: farmCoordinates[0],
          zoom: 16,
          pitch: 0,
          bearing: 0,
        }}
        minZoom={12}
        maxZoom={20}
        maxPitch={75}
        mapStyle={BASE_MAP_STYLE}
        onMouseMove={(e) =>
          setCursorCoords({ lat: e.lngLat.lat, lng: e.lngLat.lng })
        }
        onMouseLeave={() => setCursorCoords(null)}
        style={{ width: "100%", height: "100%" }}
      >
        {localGrid && (
          <Source id="local-grid" type="geojson" data={localGrid}>
            <Layer id="local-grid-lines" type="line" paint={LOCAL_GRID_PAINT} />
          </Source>
        )}

        {sentinelTileUrl && fincaBounds && (
          <Source
            key={`${layerName}-${wmsUrl}`}
            id="sentinel-wms"
            type="raster"
            tiles={[sentinelTileUrl]}
            tileSize={256}
            minzoom={14}
            maxzoom={15}
            bounds={fincaBounds}
          >
            <Layer
              id="sentinel-wms-layer"
              type="raster"
              paint={isTrueColor ? TRUE_COLOR_PAINT : INDEX_RASTER_PAINT}
            />
          </Source>
        )}

        <FincaBoundary boundary={boundary} bounds={fincaBounds} />

        <MapControls
          fincaBounds={fincaBounds}
          fincaCenter={farmCoordinates}
          cursorCoords={cursorCoords}
        />
      </Map>

      <LayerSwitcher active={activeLayer} onChange={setActiveLayer} />
      <LayerLegend config={layerConfig} />
    </div>
  );
}
