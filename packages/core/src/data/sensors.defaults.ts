// packages/core/src/data/sensors.default.ts

// ============================================================================
// DEFAULT DATA — Sensores por parcela
// // Reemplazar por hook useSensors() cuando IoT esté conectado
// ============================================================================

import type {
  RecommendationRuleInput,
  RecommendationCropType,
} from "../types/decision-support/recommendation.types";

// ----------------------------------------------------------------------------
// Mapeo plot id → cropType
// ----------------------------------------------------------------------------

export const PLOT_CROP_TYPE: Record<string, RecommendationCropType> = {
  esparto: "esparto",
  "huerta-tomates": "hortaliza",
  olivar: "olivo",
  "jardin-hierbas": "hortaliza",
  compost: "farm",
  "deposito-agua": "farm",
  cereal: "cereal",
  barbecho: "barbecho",
};

