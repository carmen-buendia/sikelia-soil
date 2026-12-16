// apps/web/data/layerConfig.ts

import {
  LAYER_CONTENT,
  Locale,
  SatelliteLayer,
} from "@sicilia-soil/core/content/locales/es/satellite";

export type { Locale, SatelliteLayer };

export interface LegendStop {
  color: string;
  label: string;
}

export interface LayerConfig {
  id: SatelliteLayer;
  wmsName: string;
  label: string;
  description: string;
  watches: string[];
  legend?: LegendStop[];
  legendNote?: string;
}

interface LayerTech {
  wmsName: string;
  /** Colores en el MISMO orden que legendLabels del content */
  legendColors?: string[];
}

const LAYER_TECH: Record<SatelliteLayer, LayerTech> = {
  NDVI: {
    wmsName: "NDVI",
    legendColors: [
      "#808080",
      "#A6611A",
      "#D9A15E",
      "#F5F5BF",
      "#B3E07A",
      "#4D9221",
      "#1C7838",
    ],
  },
  NDI45: { wmsName: "NDI45" },
  RED_EDGE_NDVI: { wmsName: "RED_EDGE_NDVI" },
  BSI: {
    wmsName: "BSI",
    legendColors: [
      "#1C7838",
      "#4D9221",
      "#F5F5BF",
      "#D9A15E",
      "#A6611A",
      "#66330D",
    ],
  },
  NDWI: { wmsName: "NDWI" },
  RE_NDWI: { wmsName: "RE_NDWI" },
  NDMI: {
    wmsName: "NDMI",
    legendColors: [
      "#A6611A",
      "#D9A15E",
      "#F5F5BF",
      "#B3E07A",
      "#4D9221",
      "#1C7838",
    ],
  },
  TRUE_COLOR: { wmsName: "TRUE_COLOR" },
};

export const LAYER_IDS: SatelliteLayer[] = [
  "NDVI",
  "NDI45",
  "RED_EDGE_NDVI",
  "BSI",
  "NDWI",
  "RE_NDWI",
  "NDMI",
  "TRUE_COLOR",
];

function buildLegend(
  colors: string[] | undefined,
  labels: string[] | undefined,
): LegendStop[] | undefined {
  if (!colors) return undefined;
  return colors.map((color, i) => ({ color, label: labels?.[i] ?? "" }));
}

export function getLayerConfig(
  id: SatelliteLayer,
  locale: Locale = "es",
): LayerConfig {
  const tech = LAYER_TECH[id];
  const content = LAYER_CONTENT[locale][id];

  return {
    id,
    wmsName: tech.wmsName,
    label: content.label,
    description: content.description,
    watches: content.watches,
    legend: buildLegend(tech.legendColors, content.legendLabels),
    legendNote: content.legendNote,
  };
}

export function getLayerConfigs(locale: Locale = "es"): LayerConfig[] {
  return LAYER_IDS.map((id) => getLayerConfig(id, locale));
}
