// packages/core/src/data/copernicus.defaults.ts

import type { CopernicusLayer } from "../types/monitoring/copernicus.types";

export const FARM_DEFAULT_ZOOM = 16;
export const FARM_MINI_ZOOM = 14;

// ============================================================================
// Layer Configuration for the Map
// ============================================================================

export interface LayerConfig {
  label: string;
  url: string;
  attribution: string;
  opacity: number;
  maxNativeZoom: number;
  maxZoom: number;
}

export const COPERNICUS_LAYER_CONFIG: Record<CopernicusLayer, LayerConfig> = {
  satellite: {
    label: "Satélite (ESRI World Imagery)",
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attribution: "Tiles &copy; Esri",
    opacity: 1,
    maxNativeZoom: 19,
    maxZoom: 22,
  },
  ndvi: {
    label: "NDVI (Vigor Vegetal)",
    url: "https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/MODIS_Terra_CorrectedReflectance_TrueColor/default/GoogleMapsCompatible_Level9/{z}/{y}/{x}.jpg",
    attribution: "NASA GIBS",
    opacity: 0.75,
    maxNativeZoom: 9,
    maxZoom: 22,
  },
  ndwi: {
    label: "NDWI (Agua Foliar)",
    url: "https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/MODIS_Terra_L3_Land_Water_Mask/default/GoogleMapsCompatible_Level9/{z}/{y}/{x}.png",
    attribution: "NASA GIBS",
    opacity: 0.7,
    maxNativeZoom: 9,
    maxZoom: 22,
  },
  ssm: {
    label: "Humedad del Suelo (SAR)",
    url: "https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/SMAP_L3_Soil_Moisture/default/GoogleMapsCompatible_Level9/{z}/{y}/{x}.png",
    attribution: "NASA GIBS / SMAP",
    opacity: 0.75,
    maxNativeZoom: 9,
    maxZoom: 22,
  },
  lst: {
    label: "Temperatura Superficie (LST)",
    url: "https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/MODIS_Terra_L3_Land_Surface_Temp_Daily_Day/default/GoogleMapsCompatible_Level7/{z}/{y}/{x}.png",
    attribution: "NASA GIBS / MODIS",
    opacity: 0.7,
    maxNativeZoom: 7,
    maxZoom: 22,
  },
};

