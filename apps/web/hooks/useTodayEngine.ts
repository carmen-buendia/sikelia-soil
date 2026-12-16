// apps/web/hooks/useTodayEngine.ts
"use client";

import { useMemo } from "react";
import {
  ENGINE_CONTEXT_DEFAULT,
  type EngineEvidence,
} from "@sicilia-soil/core";
import { decide } from "@isola-node/rule-engine";
import type {
  EngineRule,
  EvidenceAdapter,
  EngineInput,
  EngineOutput as IsolaEngineOutput,
} from "@isola-node/rule-engine";
import { useFincaSatellite } from "./useFincaSatellite";
import { buildEngineEvidence } from "@/lib/buildEngineEvidence";

const SICILIA_RULES: EngineRule[] = [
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
    conditions: [{ field: "ndmi", operator: "lessThan", value: 0.12 }],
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
      { field: "ndmi", operator: "greaterThan", value: 0.1 },
      { field: "bsi", operator: "lessThan", value: 0.1 },
    ],
    votesFor: "green",
    baseConfidence: 0.9,
    criteria: ["general"],
    version: 1,
    active: true,
  },
  {
    // Respaldo: si NDVI es bueno pero NDMI/BSI no se han evaluado (p. ej. fallo de fetch),
    // al menos sale un estado saludable en lugar de "indeterminado".
    id: "sat-vegetation-ok",
    label: "Vigor vegetal adecuado",
    conditions: [{ field: "ndvi", operator: "greaterThan", value: 0.5 }],
    votesFor: "green",
    baseConfidence: 0.7,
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

export interface UseTodayEngineReturn {
  output: IsolaEngineOutput;
  context: typeof ENGINE_CONTEXT_DEFAULT;
  evidence: EngineEvidence;
}

export function useTodayEngine(): UseTodayEngineReturn {
  const { latest, series } = useFincaSatellite(12);

  const ndvi = latest.NDVI?.mean ?? null;
  const ndmi = latest.NDMI?.mean ?? null;
  const bsi = latest.BSI?.mean ?? null;

  const evidence = useMemo(
    () =>
      buildEngineEvidence({
        ndvi: { latest: latest.NDVI, series: series.NDVI ?? [] },
        ndmi: { latest: latest.NDMI, series: series.NDMI ?? [] },
        bsi: { latest: latest.BSI, series: series.BSI ?? [] },
      }),
    [latest, series],
  );

  return useMemo(() => {
    const input: EngineInput = {
      data: {
        ndvi: ndvi ?? null,
        ndmi: ndmi ?? null,
        bsi: bsi ?? null,
      } as unknown as Record<string, number | string | boolean | null>,
      context: {
        zoneId: "farm-assoro",
        zoneName: "SikeliaSoil — Assoro",
      },
    };

    const output = decide(input, SICILIA_RULES, evidenceAdapter);

    // Diagnóstico temporal (quítalo cuando veas que salta la regla)
    if (typeof window !== "undefined") {
      console.log("[useTodayEngine] input:", input.data, "output:", {
        fired: output.firedRules.map((r) => r.ruleId),
        confidence: output.confidence,
      });
    }

    return {
      output,
      context: ENGINE_CONTEXT_DEFAULT,
      evidence,
    };
  }, [ndvi, ndmi, bsi, evidence]);
}
