// apps/web/data/layerConfig.ts

export type SatelliteLayer =
  | "NDVI"
  | "NDVI_GREEN"
  | "NDMI"
  | "BSI"
  | "NDWI"
  | "RED_EDGE_NDVI"
  | "RE_NDWI"
  | "NDI45"
  | "S1_SAR"
  | "TRUE_COLOR";

export interface LegendStop {
  color: string;
  label: string;
}

export interface LayerConfig {
  id: SatelliteLayer;
  /** Nombre visible en el selector y la leyenda */
  label: string;
  /** 1-2 frases: qué mide esta capa */
  description: string;
  /** Bullets para el tooltip del selector: qué vigila */
  watches: string[];
  /** Nombre EXACTO de la capa en tu configuración de Sentinel Hub */
  wmsName: string;
  /** Escala de color */
  legend: LegendStop[];
  /** Nota interpretativa: cómo leer los valores */
  legendNote: string;
}

export const LAYER_CONFIGS: Record<SatelliteLayer, LayerConfig> = {
  NDVI: {
    id: "NDVI",
    label: "NDVI · Vigor vegetal",
    description:
      "Índice de vegetación normalizado. Mide salud y densidad del cultivo.",
    watches: [
      "Vigor y densidad del cultivo",
      "Estrés hídrico temprano",
      "Cobertura vegetal efectiva",
    ],
    wmsName: "NDVI",
    legend: [
      { color: "#8B4513", label: "Suelo desnudo (< 0.2)" },
      { color: "#D2B48C", label: "Vegetación escasa (0.2–0.4)" },
      { color: "#90EE90", label: "Vegetación moderada (0.4–0.6)" },
      { color: "#32CD32", label: "Cultivo sano (0.6–0.8)" },
      { color: "#006400", label: "Vegetación densa (> 0.8)" },
    ],
    legendNote:
      "Valores altos = cultivo vigoroso y sano. Bajos = suelo desnudo o estrés.",
  },

  NDVI_GREEN: {
    id: "NDVI_GREEN",
    label: "GNDVI · Clorofila",
    description:
      "NDVI con banda verde. Más sensible a la clorofila que el NDVI clásico.",
    watches: [
      "Contenido de clorofila",
      "Nutrición nitrogenada",
      "Cultivos densos",
    ],
    wmsName: "NDVI_GREEN",
    legend: [
      { color: "#8B4513", label: "Muy bajo (< 0.2)" },
      { color: "#D2B48C", label: "Bajo (0.2–0.4)" },
      { color: "#90EE90", label: "Medio (0.4–0.6)" },
      { color: "#32CD32", label: "Alto (0.6–0.8)" },
      { color: "#006400", label: "Muy alto (> 0.8)" },
    ],
    legendNote:
      "Mejor que NDVI cuando el cultivo ya es denso y el NDVI se satura.",
  },

  NDMI: {
    id: "NDMI",
    label: "NDMI · Humedad del dosel",
    description:
      "Índice de humedad en la vegetación. Detecta estrés hídrico antes de que se vea.",
    watches: ["Estrés hídrico", "Agua en la vegetación", "Necesidad de riego"],
    wmsName: "NDMI",
    legend: [
      { color: "#8B0000", label: "Estrés severo (< -0.2)" },
      { color: "#FF4500", label: "Estrés (-0.2 a -0.1)" },
      { color: "#FFD700", label: "Moderado (-0.1 a 0.1)" },
      { color: "#90EE90", label: "Buena humedad (0.1–0.3)" },
      { color: "#006400", label: "Alta humedad (> 0.3)" },
    ],
    legendNote:
      "Valores negativos = déficit hídrico. Positivos = buena hidratación.",
  },

  BSI: {
    id: "BSI",
    label: "BSI · Suelo desnudo",
    description:
      "Índice de suelo desnudo. Identifica zonas sin cobertura vegetal.",
    watches: [
      "Suelo desnudo y erosión",
      "Cobertura vegetal efectiva",
      "Zonas de barbecho",
    ],
    wmsName: "BSI",
    legend: [
      { color: "#006400", label: "Muy poca tierra desnuda (< -0.2)" },
      { color: "#90EE90", label: "Poca tierra desnuda (-0.2 a 0)" },
      { color: "#FFD700", label: "Moderada (0 a 0.1)" },
      { color: "#FFA500", label: "Mucha tierra desnuda (0.1–0.2)" },
      { color: "#8B4513", label: "Suelo desnudo (> 0.2)" },
    ],
    legendNote:
      "Valores altos = suelo sin cubierta. Útil para planificar cubiertas vegetales.",
  },

  NDWI: {
    id: "NDWI",
    label: "NDWI · Agua",
    description: "Índice de agua. Destaca cuerpos de agua y zonas muy húmedas.",
    watches: ["Cuerpos de agua", "Humedad superficial", "Encharcamientos"],
    wmsName: "NDWI",
    legend: [
      { color: "#8B4513", label: "Sin agua (< -0.3)" },
      { color: "#D2B48C", label: "Seco (-0.3 a 0)" },
      { color: "#87CEEB", label: "Agua moderada (0–0.2)" },
      { color: "#1E90FF", label: "Agua abundante (0.2–0.5)" },
      { color: "#0000CD", label: "Cuerpo de agua (> 0.5)" },
    ],
    legendNote: "Útil para detectar balsas, encharcamientos y zonas de riego.",
  },

  RED_EDGE_NDVI: {
    id: "RED_EDGE_NDVI",
    label: "NDRE · Clorofila",
    description:
      "NDVI con banda red edge. Muy sensible a clorofila en cultivos densos.",
    watches: [
      "Clorofila en cultivos densos",
      "Nutrición tardía",
      "Senescencia temprana",
    ],
    wmsName: "RED_EDGE_NDVI",
    legend: [
      { color: "#8B4513", label: "Estrés severo (< 0.1)" },
      { color: "#FFA500", label: "Estrés (0.1–0.2)" },
      { color: "#FFD700", label: "Crecimiento inicial (0.2–0.3)" },
      { color: "#90EE90", label: "Desarrollo (0.3–0.4)" },
      { color: "#32CD32", label: "Cultivo sano (0.4–0.6)" },
      { color: "#006400", label: "Muy vigoroso (> 0.6)" },
    ],
    legendNote:
      "Mejor que NDVI cuando el cultivo es denso y el NDVI se satura.",
  },

  RE_NDWI: {
    id: "RE_NDWI",
    label: "RE-NDWI · Humedad (red edge)",
    description: "NDWI con banda red edge. Humedad del dosel más precisa.",
    watches: ["Humedad del dosel", "Estrés hídrico", "Cultivos densos"],
    wmsName: "RE_NDWI",
    legend: [
      { color: "#8B4513", label: "Sin agua (< -0.1)" },
      { color: "#D2B48C", label: "Seco (-0.1 a 0.1)" },
      { color: "#87CEEB", label: "Húmedo (0.1–0.2)" },
      { color: "#1E90FF", label: "Muy húmedo (0.2–0.3)" },
      { color: "#0000CD", label: "Agua (> 0.3)" },
    ],
    legendNote:
      "Detecta estrés hídrico en cultivos densos donde NDMI se satura.",
  },

  NDI45: {
    id: "NDI45",
    label: "NDI45 · Clorofila + biomasa",
    description: "Índice entre rojo y red edge. Combina clorofila y biomasa.",
    watches: [
      "Clorofila y biomasa",
      "Desarrollo del cultivo",
      "Estrés temprano",
    ],
    wmsName: "NDI45",
    legend: [
      { color: "#8B4513", label: "Estrés severo (< -0.1)" },
      { color: "#FFA500", label: "Estrés (-0.1 a 0)" },
      { color: "#FFD700", label: "Vegetación escasa (0–0.1)" },
      { color: "#90EE90", label: "Moderada (0.1–0.2)" },
      { color: "#32CD32", label: "Buena (0.2–0.4)" },
      { color: "#006400", label: "Densa (> 0.4)" },
    ],
    legendNote: "Sensible a cambios tempranos en clorofila y biomasa.",
  },

  S1_SAR: {
    id: "S1_SAR",
    label: "Sentinel-1 · Radar SAR",
    description:
      "Radar de apertura sintética (banda C, VV/VH). Atraviesa nubes y mide humedad y estructura del suelo.",
    watches: [
      "Humedad superficial del suelo",
      "Encharcamientos bajo nubes",
      "Labores de arado y rugosidad",
    ],
    wmsName: "S1_SAR",
    legend: [
      { color: "#1E3A8A", label: "Agua / encharcamiento" },
      { color: "#8B4513", label: "Suelo desnudo o arado" },
      { color: "#D97706", label: "Vegetación baja / rastrojo" },
      { color: "#65A30D", label: "Cultivo en desarrollo" },
      { color: "#15803D", label: "Biomasa densa / arbolado" },
    ],
    legendNote:
      "Funciona con nubes o lluvia. Azul = agua/humedad alta; verde/amarillo = estructura vegetal.",
  },

  TRUE_COLOR: {
    id: "TRUE_COLOR",
    label: "Color real",
    description:
      "Imagen satelital en color real (composición RGB de Sentinel-2 L2A).",
    watches: [
      "Foto satelital real",
      "Verificación visual",
      "Estado general del campo",
    ],
    wmsName: "TRUE_COLOR",
    legend: [],
    legendNote:
      "Composición RGB real (bandas B4, B3, B2). Sin interpretación de valores.",
  },
};

export function getLayerConfig(id: SatelliteLayer): LayerConfig {
  const config = LAYER_CONFIGS[id];
  if (!config) {
    console.warn(`[layerConfig] Unknown layer "${id}", falling back to NDVI`);
    return LAYER_CONFIGS.NDVI;
  }
  return config;
}

export function getLayerConfigs(): LayerConfig[] {
  return Object.values(LAYER_CONFIGS);
}

/** Set de nombres WMS válidos — lo usa el proxy /api/copernicus-wms */
export const ALL_WMS_LAYER_NAMES = new Set<string>(
  Object.values(LAYER_CONFIGS).map((c) => c.wmsName),
);
