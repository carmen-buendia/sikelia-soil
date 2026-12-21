"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Map, { Source, Layer, type MapRef } from "react-map-gl/maplibre";
import type {
  FillLayerSpecification,
  HillshadeLayerSpecification,
  LineLayerSpecification,
  RasterLayerSpecification,
  StyleSpecification,
} from "maplibre-gl";
import type { Feature, FeatureCollection, LineString, Polygon } from "geojson";
import { useSatelliteData } from "@/hooks/useSatelliteData";
import { getLayerConfig, type SatelliteLayer } from "@/data/layerConfig";
import { FincaBoundary } from "./FincaBoundary";
import { MapControls } from "./MapControls";
import { LayerSwitcher } from "./LayerSwitcher";
import { LayerLegend } from "./LayerLegend";
import "maplibre-gl/dist/maplibre-gl.css";

interface SatelliteMapProps {
  activeLayer?: SatelliteLayer;
  onLayerChange?: (layer: SatelliteLayer) => void;
}

const ESRI_HOST = ["server", "arcgisonline", "com"].join(".");
const ESRI_URL = [
  "https:/",
  ESRI_HOST,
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

const TERRAIN_HOST = ["s3", "amazonaws", "com"].join(".");
const TERRAIN_URL = [
  "https:/",
  TERRAIN_HOST,
  "elevation-tiles-prod",
  "terrarium",
  "{z}",
  "{x}",
  "{y}.png",
].join("/");

const BASE_MAP_STYLE: StyleSpecification = {
  version: 8,
  sources: {
    "base-imagery": {
      type: "raster",
      tiles: [ESRI_URL],
      tileSize: 256,
      maxzoom: 17,
      attribution: "Tiles &copy; Esri",
    },
    "terrain-dem": {
      type: "raster-dem",
      tiles: [TERRAIN_URL],
      encoding: "terrarium",
      tileSize: 256,
      maxzoom: 15,
    },
  },
  terrain: { source: "terrain-dem", exaggeration: 1.35 },
  layers: [
    {
      id: "base-imagery-layer",
      type: "raster",
      source: "base-imagery",
      paint: {
        "raster-resampling": "linear",
        "raster-contrast": 0.08,
        "raster-saturation": 0.12,
      },
    },
    {
      id: "terrain-hillshade",
      type: "hillshade",
      source: "terrain-dem",
      paint: {
        "hillshade-exaggeration": 0.25,
        "hillshade-shadow-color": "#0b140e",
        "hillshade-highlight-color": "#ffffff",
      } satisfies HillshadeLayerSpecification["paint"],
    },
  ],
};

const INDEX_RASTER_PAINT: RasterLayerSpecification["paint"] = {
  "raster-opacity": 0.7,
  "raster-resampling": "linear",
  "raster-fade-duration": 200,
};

const SPOTLIGHT_MASK_PAINT: FillLayerSpecification["paint"] = {
  "fill-color": "#0c140f",
  "fill-opacity": 0.42,
};

const BOUNDARY_GLOW_PAINT: LineLayerSpecification["paint"] = {
  "line-color": "#6ee7b7",
  "line-width": 7,
  "line-blur": 5,
  "line-opacity": 0.55,
};

const LOCAL_GRID_PAINT: LineLayerSpecification["paint"] = {
  "line-color": "#a7f3d0",
  "line-width": 0.8,
  "line-opacity": 0.14,
};

const SENTINEL_MIN_ZOOM = 12;
const SENTINEL_MAX_ZOOM = 15;
const FARM_FIT_MAX_ZOOM = 15;
const INITIAL_ZOOM = 14.5;
const MOVE_THROTTLE_MS = 100;

function buildSpotlightMask(boundary: unknown): Feature<Polygon> | null {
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

function buildLocalGridGeoJson(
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

export function SatelliteMap({
  activeLayer: controlledLayer,
  onLayerChange,
}: SatelliteMapProps = {}) {
  const {
    activeLayer: internalLayer,
    setActiveLayer: setInternalLayer,
    boundary,
    fincaBounds,
    farmCoordinates,
    isLoadingBoundary,
    isCopernicusConfigured,
    isCopernicusLoading,
    getWmsUrl,
    layerName: defaultLayerName,
  } = useSatelliteData();

  const activeLayer = controlledLayer ?? internalLayer;
  const setActiveLayer = onLayerChange ?? setInternalLayer;
  const layerConfig = getLayerConfig(activeLayer);
  const layerName = layerConfig.wmsName ?? defaultLayerName;

  const mapRef = useRef<MapRef | null>(null);
  const hasFittedRef = useRef(false);
  const lastMoveRef = useRef(0);
  const [cursorCoords, setCursorCoords] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  const wmsUrl = getWmsUrl();
  const isRadar = activeLayer === "S1_SAR";
  const spotlightMask = useMemo(() => buildSpotlightMask(boundary), [boundary]);

  const localGrid = useMemo(() => {
    if (!farmCoordinates) return null;
    return buildLocalGridGeoJson(farmCoordinates[0], farmCoordinates[1]);
  }, [farmCoordinates]);

  const handleMapLoad = useCallback(() => {
    if (!mapRef.current || !fincaBounds || hasFittedRef.current) return;
    hasFittedRef.current = true;
    const sw: [number, number] = [fincaBounds[0], fincaBounds[1]];
    const ne: [number, number] = [fincaBounds[2], fincaBounds[3]];
    mapRef.current.fitBounds([sw, ne], {
      padding: 70,
      maxZoom: FARM_FIT_MAX_ZOOM,
      pitch: 35,
      bearing: -10,
      duration: 1400,
    });
  }, [fincaBounds]);

  useEffect(() => {
    if (fincaBounds && mapRef.current && !hasFittedRef.current) {
      handleMapLoad();
    }
  }, [fincaBounds, handleMapLoad]);

  const sentinelTiles = useMemo(() => {
    if (
      !isCopernicusConfigured ||
      !wmsUrl ||
      !layerName ||
      typeof window === "undefined"
    ) {
      return null;
    }
    const baseUrl = wmsUrl.startsWith("/")
      ? window.location.origin + wmsUrl
      : wmsUrl;
    const sep = baseUrl.includes("?") ? "&" : "?";
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - 60);
    const timeRange =
      start.toISOString().slice(0, 10) + "/" + end.toISOString().slice(0, 10);

    const params = new URLSearchParams({
      service: "WMS",
      request: "GetMap",
      version: "1.1.1",
      layers: layerName,
      styles: "",
      format: "image/png",
      transparent: "true",
      srs: "EPSG:3857",
      width: "512",
      height: "512",
      upsampling: "BICUBIC",
      time: timeRange,
    });

    // El radar SAR (Sentinel-1) atraviesa las nubes; maxcc solo aplica a Sentinel-2
    if (!isRadar) {
      params.set("maxcc", "80");
    }

    return [baseUrl + sep + params.toString() + "&bbox={bbox-epsg-3857}"];
  }, [isCopernicusConfigured, wmsUrl, layerName, isRadar]);

  const handleMouseMove = (e: { lngLat: { lat: number; lng: number } }) => {
    const now = performance.now();
    if (now - lastMoveRef.current < MOVE_THROTTLE_MS) return;
    lastMoveRef.current = now;
    setCursorCoords({ lat: e.lngLat.lat, lng: e.lngLat.lng });
  };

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
    <div className="w-full h-[540px] relative z-0 overflow-hidden rounded-lg border border-black/15 shadow-sm bg-[#161c18]">
      <Map
        ref={mapRef}
        onLoad={handleMapLoad}
        initialViewState={{
          longitude: farmCoordinates[1],
          latitude: farmCoordinates[0],
          zoom: INITIAL_ZOOM,
          pitch: 35,
          bearing: -10,
        }}
        minZoom={11}
        maxZoom={19}
        maxPitch={75}
        mapStyle={BASE_MAP_STYLE}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setCursorCoords(null)}
        style={{ width: "100%", height: "100%" }}
      >
        {localGrid && (
          <Source id="local-grid" type="geojson" data={localGrid}>
            <Layer id="local-grid-lines" type="line" paint={LOCAL_GRID_PAINT} />
          </Source>
        )}

        {sentinelTiles && (
          <Source
            key={layerName}
            id="sentinel-wms"
            type="raster"
            tiles={sentinelTiles}
            tileSize={512}
            minzoom={SENTINEL_MIN_ZOOM}
            maxzoom={SENTINEL_MAX_ZOOM}
          >
            <Layer
              id="sentinel-wms-layer"
              type="raster"
              paint={INDEX_RASTER_PAINT}
            />
          </Source>
        )}

        {spotlightMask && (
          <Source id="spotlight" type="geojson" data={spotlightMask}>
            <Layer
              id="spotlight-layer"
              type="fill"
              paint={SPOTLIGHT_MASK_PAINT}
            />
          </Source>
        )}

        <Source id="finca-glow" type="geojson" data={boundary}>
          <Layer
            id="finca-glow-layer"
            type="line"
            paint={BOUNDARY_GLOW_PAINT}
          />
        </Source>

        <FincaBoundary boundary={boundary} bounds={fincaBounds} />

        <MapControls
          fincaBounds={fincaBounds}
          fincaCenter={farmCoordinates}
          cursorCoords={cursorCoords}
        />
      </Map>

      <div className="absolute bottom-11 left-3 z-[1100] bg-black/70 text-white font-mono text-[10px] tracking-wider px-2.5 py-1 rounded backdrop-blur-sm pointer-events-none">
        {isRadar
          ? "Sentinel-1 SAR · 10 m/px · atraviesa nubes"
          : "Sentinel-2 · 10 m/px · zoom útil 12–15"}
      </div>

      {!isCopernicusLoading && !isCopernicusConfigured && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 z-10 flex items-center gap-3 rounded border border-ink/20 bg-paper/95 px-3.5 py-2 shadow-sm backdrop-blur-sm">
          <span className="font-mono text-[11px] text-ink/80">
            Capa satelital Copernicus sin configurar
          </span>
          <Link
            href="/configuration/copernicus"
            className="font-mono text-[11px] font-bold uppercase underline text-chloro hover:opacity-80"
          >
            Conectar
          </Link>
        </div>
      )}

      <LayerSwitcher active={activeLayer} onChange={setActiveLayer} />
      <LayerLegend config={layerConfig} />
    </div>
  );
}
