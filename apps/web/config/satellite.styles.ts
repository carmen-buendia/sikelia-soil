import {
  StyleSpecification,
  HillshadeLayerSpecification,
  RasterLayerSpecification,
  FillLayerSpecification,
  LineLayerSpecification,
} from "maplibre-gl";

export const ESRI_HOST = ["server", "arcgisonline", "com"].join(".");
export const ESRI_URL = [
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

export const TERRAIN_HOST = ["s3", "amazonaws", "com"].join(".");
export const TERRAIN_URL = [
  "https:/",
  TERRAIN_HOST,
  "elevation-tiles-prod",
  "terrarium",
  "{z}",
  "{x}",
  "{y}.png",
].join("/");

export const BASE_MAP_STYLE: StyleSpecification = {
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

export const INDEX_RASTER_PAINT: RasterLayerSpecification["paint"] = {
  "raster-opacity": 0.7,
  "raster-resampling": "linear",
  "raster-fade-duration": 200,
};

export const SPOTLIGHT_MASK_PAINT: FillLayerSpecification["paint"] = {
  "fill-color": "#0c140f",
  "fill-opacity": 0.42,
};

export const BOUNDARY_GLOW_PAINT: LineLayerSpecification["paint"] = {
  "line-color": "#6ee7b7",
  "line-width": 7,
  "line-blur": 5,
  "line-opacity": 0.55,
};

export const LOCAL_GRID_PAINT: LineLayerSpecification["paint"] = {
  "line-color": "#a7f3d0",
  "line-width": 0.8,
  "line-opacity": 0.14,
};
export const SENTINEL_MIN_ZOOM = 12;
export const SENTINEL_MAX_ZOOM = 15;
export const FARM_FIT_MAX_ZOOM = 15;
export const INITIAL_ZOOM = 14.5;
export const MOVE_THROTTLE_MS = 100;
