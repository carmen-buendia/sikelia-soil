// apps/web/data/satellite.ts

export type SatelliteLayer =
  | "NDVI"
  | "NDI45"
  | "NDWI"
  | "RE_NDWI"
  | "RED_EDGE_NDVI"
  | "BSI"
  | "NDMI"
  | "TRUE_COLOR";

export type Locale = "es";

export interface LayerContent {
  /** Nombre corto del botón en el selector */
  label: string;
  /** Qué mide el índice, en una frase */
  description: string;
  /** Qué vigila (viñetas del tooltip) */
  watches: string[];
  /**
   * Etiquetas de la leyenda, en el MISMO orden que `legendColors`
   * de layerConfig.ts. Solo para capas con leyenda por rangos.
   */
  legendLabels?: string[];
  /** Nota al pie de la leyenda */
  legendNote?: string;
}

export const LAYER_CONTENT: Record<
  Locale,
  Record<SatelliteLayer, LayerContent>
> = {
  es: {
    NDVI: {
      label: "NDVI",
      description:
        "Índice de vegetación normalizado. Mide vigor y cobertura vegetal a partir de rojo (B04) e infrarrojo cercano (B08).",
      watches: [
        "Cobertura vegetal y vigor general del cultivo",
        "Emergencia, desarrollo y senescencia",
        "Zonas con estrés hídrico o nutricional",
        "Suelo desnudo (valores bajos)",
      ],
      legendLabels: [
        "< 0 · Agua / sin vegetación",
        "0,0–0,2 · Suelo desnudo",
        "0,2–0,3 · Vegetación escasa",
        "0,3–0,4 · Vigor bajo",
        "0,4–0,5 · Vigor medio",
        "0,5–0,7 · Vigor alto",
        "> 0,7 · Vigor muy alto",
      ],
      legendNote:
        "Escala agronómica configurada en tu evalscript de Sentinel Hub. Se satura en cultivos muy densos.",
    },

    NDI45: {
      label: "NDI45",
      description:
        "Índice de vegetación con banda de borde rojo (B05) y rojo (B04). Menos saturación que el NDVI en vegetación densa.",
      watches: [
        "Cambios finos de vigor cuando el NDVI ya está alto",
        "Cultivos densos donde el NDVI deja de discriminar",
        "Diferencias de calidad foliar",
      ],
      legendNote:
        "La paleta exacta depende del evalscript configurado en Sentinel Hub. Interpreta la escala como bajo → alto.",
    },

    NDWI: {
      label: "NDWI",
      description:
        "Índice de agua normalizado. Mide contenido de agua en la vegetación y agua superficial (B03 y B08).",
      watches: [
        "Humedad de la vegetación",
        "Encharcamientos y escorrentía",
        "Zonas con exceso o déficit de riego",
      ],
      legendNote:
        "Valores altos indican más agua. La paleta exacta depende del evalscript de Sentinel Hub.",
    },

    RE_NDWI: {
      label: "RE_NDWI",
      description:
        "NDWI con banda de borde rojo. Mejor discriminación frente a construcciones y suelo en zonas heterogéneas.",
      watches: [
        "Humedad del cultivo con menor confusión de suelo/edificios",
        "Zonas con riego reciente",
      ],
      legendNote:
        "Valores altos indican más agua. La paleta exacta depende del evalscript de Sentinel Hub.",
    },

    RED_EDGE_NDVI: {
      label: "Red-Edge NDVI",
      description:
        "NDVI con banda de borde rojo. Más sensible a clorofila y contenido de nitrógeno que el NDVI clásico.",
      watches: [
        "Estado nutricional (nitrógeno)",
        "Clorofila y estrés fisiológico",
        "Deficiencias nutricionales antes de que caiga el NDVI",
      ],
      legendNote:
        "Valores altos indican mayor actividad fotosintética/clorofila. La paleta exacta depende del evalscript de Sentinel Hub.",
    },

    BSI: {
      label: "BSI",
      description:
        "Índice de suelo desnudo (Bare Soil Index). Mide la fracción de suelo sin cobertura vegetal a partir de azul (B02), rojo (B04), NIR (B08) y SWIR (B11).",
      watches: [
        "Superficie de suelo desnudo y erosión",
        "Eficacia de cubiertas vegetales y siembra directa",
        "Zonas con pérdida de cobertura vegetal",
      ],
      legendLabels: [
        "< -0,1 · Vegetación densa",
        "-0,1–0,0 · Vegetación",
        "0,0–0,1 · Mixto / rastrojo",
        "0,1–0,2 · Poca cobertura",
        "0,2–0,3 · Suelo desnudo",
        "> 0,3 · Suelo muy desnudo / erosionado",
      ],
      legendNote:
        "Valores altos indican más suelo desnudo: peor para la regeneración. Escala configurada en tu evalscript de Sentinel Hub.",
    },

    NDMI: {
      label: "NDMI",
      description:
        "Índice de humedad normalizado (Normalized Difference Moisture Index). Mide agua en la vegetación usando NIR (B08) y SWIR (B11).",
      watches: [
        "Estrés hídrico del cultivo",
        "Humedad foliar y contenido de agua en la planta",
        "Respuesta al riego o a la lluvia",
      ],
      legendLabels: [
        "< -0,2 · Muy seco / estrés severo",
        "-0,2–0,0 · Seco",
        "0,0–0,2 · Humedad baja",
        "0,2–0,4 · Humedad media",
        "0,4–0,6 · Humedad alta",
        "> 0,6 · Muy húmedo",
      ],
      legendNote:
        "Valores altos indican mayor humedad en la vegetación. Escala configurada en tu evalscript de Sentinel Hub.",
    },

    TRUE_COLOR: {
      label: "Color real",
      description:
        "Imagen en color natural (B04, B03, B02). Referencia visual para orientarse sobre el terreno.",
      watches: [
        "Orientación y reconocimiento del terreno",
        "Nubes, sombras y cambios visibles",
      ],
    },
  },
};

export const satellite = LAYER_CONTENT.es;
