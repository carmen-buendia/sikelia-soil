// apps/web/hooks/useRecommendations.ts
"use client";

import { useMemo } from "react";
import type { RecommendationItem } from "@sicilia-soil/core";
import { decide } from "@isola-node/rule-engine";
import type {
  EngineInput,
  EngineRule,
  EvidenceAdapter,
} from "@isola-node/rule-engine";
import { useFincaSatellite } from "./useFincaSatellite";

// Finca actual (una sola). Cuando haya varias zonas con polígono
// propio, este bloque pasa a ser un loop sobre zonas + query por polígono.
const CURRENT_FARM = { id: "finca-assoro", name: "Finca Assoro" };

// Reglas deterministas sobre índices Copernicus Sentinel-2.
// Umbrales agronómicos estándar; ajustables por cultivo o fase.
const RECOMMENDATION_RULES: EngineRule[] = [
  {
    id: "sat-water-stress",
    label: "Posible estrés hídrico",
    conditions: [{ field: "ndmi", operator: "lessThan", value: 0.05 }],
    votesFor: "red",
    baseConfidence: 0.85,
    criteria: ["water"],
    version: 1,
    active: true,
  },
  {
    id: "sat-water-attention",
    label: "Humedad vegetal baja",
    conditions: [{ field: "ndmi", operator: "lessThan", value: 0.15 }],
    votesFor: "yellow",
    baseConfidence: 0.75,
    criteria: ["water"],
    version: 1,
    active: true,
  },
  {
    id: "sat-soil-erosion",
    label: "Aumento de suelo desnudo",
    conditions: [{ field: "bsi", operator: "greaterThan", value: 0.25 }],
    votesFor: "yellow",
    baseConfidence: 0.8,
    criteria: ["soil"],
    version: 1,
    active: true,
  },
  {
    id: "sat-vigor-low",
    label: "Vigor vegetal bajo",
    conditions: [{ field: "ndvi", operator: "lessThan", value: 0.35 }],
    votesFor: "yellow",
    baseConfidence: 0.85,
    criteria: ["soil"],
    version: 1,
    active: true,
  },
  {
    id: "sat-healthy",
    label: "Finca en estado saludable",
    conditions: [
      { field: "ndvi", operator: "greaterThan", value: 0.5 },
      { field: "ndmi", operator: "greaterThan", value: 0.2 },
      { field: "bsi", operator: "lessThan", value: 0.1 },
    ],
    votesFor: "green",
    baseConfidence: 0.9,
    criteria: ["general"],
    version: 1,
    active: true,
  },
];

const evidenceAdapter: EvidenceAdapter<EngineInput> = {
  read: (input, path) => {
    const val = (input as any).data?.[path];
    return typeof val === "number" ? val : undefined;
  },
  detectConflicts: () => [],
  sourcesUsed: () => ["copernicus-sentinel-2"],
};

export function useRecommendations(): RecommendationItem[] {
  const { latest, loading } = useFincaSatellite(12);

  return useMemo(() => {
    // Sin datos todavía → no inventamos alertas
    if (loading) return [];

    const ndvi = latest.NDVI?.mean;
    const ndmi = latest.NDMI?.mean;
    const bsi = latest.BSI?.mean;

    // Si no hay ni una lectura satelital, no evaluamos
    if (ndvi == null && ndmi == null && bsi == null) return [];

    const input: EngineInput = {
      data: {
        ndvi: ndvi ?? null,
        ndmi: ndmi ?? null,
        bsi: bsi ?? null,
      } as unknown as Record<string, number | string | boolean | null>,
      context: {
        zoneId: CURRENT_FARM.id,
        zoneName: CURRENT_FARM.name,
      },
    };

    const output = decide(input, RECOMMENDATION_RULES, evidenceAdapter);
    if (output.firedRules.length === 0) return [];

    // Fecha real de la escena (fin de la ventana de agregación)
    const observationDate =
      latest.NDVI?.to ??
      latest.NDMI?.to ??
      latest.BSI?.to ??
      new Date().toISOString();

    const recommendations: RecommendationItem[] = [];

    for (const firedRule of output.firedRules) {
      const ruleDef = RECOMMENDATION_RULES.find(
        (r) => r.id === firedRule.ruleId,
      );
      const isRed = firedRule.vote === "red";
      const isGreen = firedRule.vote === "green";

      recommendations.push({
        id: `rec-${CURRENT_FARM.id}-${firedRule.ruleId}`,
        topic: isRed ? "water" : isGreen ? "general" : "soil",
        title: ruleDef?.label ?? "Alerta satelital",
        description: output.explanation,
        confidence: Math.round(output.confidence * 100),
        priority: isRed ? "urgent" : isGreen ? "info" : "medium",
        zoneId: CURRENT_FARM.id,
        zoneName: CURRENT_FARM.name,
        dataSource: "copernicus",
        category: ruleDef?.criteria[0] ?? "general",
        action: output.suggestedAction ?? "Revisar la finca",
        createdAt: observationDate,
      } as unknown as RecommendationItem);
    }

    return recommendations;
  }, [latest, loading]);
}
