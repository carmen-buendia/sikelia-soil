// apps/web/hooks/useTodayEngine.ts
"use client";

import { useMemo } from "react";
import {
  ENGINE_CONTEXT_DEFAULT,
  type EngineContext,
  type EngineEvidence,
  type FieldLearningMeta,
} from "@sikelia-soil/core";
import { decide } from "@isola-node/rule-engine";
import type {
  EngineRule,
  EvidenceAdapter,
  EngineInput,
  EngineOutput as IsolaEngineOutput,
} from "@isola-node/rule-engine";
import { useFincaSatellite } from "./useFincaSatellite";
import { useFarm } from "./useFarm";
import { buildEngineEvidence } from "@/lib/buildEngineEvidence";

export interface BioindicatorEntry {
  id: string;
  date: string;
  indicator: string;
  score: number;
  validatedPrediction?: boolean;
}

export interface ActiveFarmMeta {
  id: string;
  name: string;
  areaM2?: number;
}

const BASE_RULES: EngineRule[] = [
  {
    id: "sat-water-stress",
    label: "Posible estrés hídrico (Satélite)",
    conditions: [{ field: "ndmi", operator: "lessThan", value: 0.05 }],
    votesFor: "red",
    baseConfidence: 0.85,
    criteria: ["water"],
    version: 1,
    active: true,
  },
  {
    id: "sat-water-attention",
    label: "Humedad vegetal baja (Satélite)",
    conditions: [{ field: "ndmi", operator: "lessThan", value: 0.12 }],
    votesFor: "yellow",
    baseConfidence: 0.75,
    criteria: ["water"],
    version: 1,
    active: true,
  },
  {
    id: "sat-soil-erosion",
    label: "Aumento de suelo desnudo (Satélite)",
    conditions: [{ field: "bsi", operator: "greaterThan", value: 0.25 }],
    votesFor: "yellow",
    baseConfidence: 0.8,
    criteria: ["soil"],
    version: 1,
    active: true,
  },
  {
    id: "sat-vigor-low",
    label: "Vigor vegetal bajo (Satélite)",
    conditions: [{ field: "ndvi", operator: "lessThan", value: 0.35 }],
    votesFor: "yellow",
    baseConfidence: 0.85,
    criteria: ["soil"],
    version: 1,
    active: true,
  },
  {
    id: "sat-healthy",
    label: "Finca en estado saludable (Satélite)",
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
    id: "sat-vegetation-ok",
    label: "Vigor vegetal adecuado (Satélite)",
    conditions: [{ field: "ndvi", operator: "greaterThan", value: 0.5 }],
    votesFor: "green",
    baseConfidence: 0.7,
    criteria: ["general"],
    version: 1,
    active: true,
  },

  // --- MOTOR 2: BIOINDICADORES DE CAMPO (pendiente de cuaderno de campo) ---
  {
    id: "bio-soil-critical",
    label: "Degradación biológica / compactación en campo",
    conditions: [{ field: "bioScoreAvg", operator: "lessThan", value: 2.2 }],
    votesFor: "red",
    baseConfidence: 0.92,
    criteria: ["soil"],
    version: 1,
    active: true,
  },
  {
    id: "bio-soil-attention",
    label: "Bioindicadores de campo en alerta moderada",
    conditions: [{ field: "bioScoreAvg", operator: "lessThan", value: 3.2 }],
    votesFor: "yellow",
    baseConfidence: 0.84,
    criteria: ["soil"],
    version: 1,
    active: true,
  },
  {
    id: "bio-soil-healthy",
    label: "Actividad biológica y estructura óptimas en campo",
    conditions: [{ field: "bioScoreAvg", operator: "greaterThan", value: 3.8 }],
    votesFor: "green",
    baseConfidence: 0.92,
    criteria: ["soil"],
    version: 1,
    active: true,
  },
];

function calibrateRulesWithFieldLearning(
  rules: EngineRule[],
  observations: BioindicatorEntry[],
): EngineRule[] {
  if (observations.length === 0) return rules;

  const validatedCount = observations.filter(
    (o) => o.validatedPrediction === true,
  ).length;
  const rejectedCount = observations.filter(
    (o) => o.validatedPrediction === false,
  ).length;

  const learningDelta = (validatedCount - rejectedCount) * 0.03;

  return rules.map((rule) => {
    const isFieldRule = rule.id.startsWith("bio-");
    const fieldBoost = isFieldRule
      ? Math.min(0.08, observations.length * 0.015)
      : learningDelta;

    const calibrated = Math.max(
      0.5,
      Math.min(0.99, rule.baseConfidence + fieldBoost),
    );
    return { ...rule, baseConfidence: calibrated };
  });
}

function createDualEngineAdapter(
  hasSatellite: boolean,
  hasFieldData: boolean,
): EvidenceAdapter<EngineInput> {
  return {
    read: (input, path) => {
      const val = (input as any).data?.[path];
      return typeof val === "number" ? val : undefined;
    },
    detectConflicts: (input) => {
      const data = (input as any).data ?? {};
      const ndvi = typeof data.ndvi === "number" ? data.ndvi : null;
      const bioScore =
        typeof data.bioScoreAvg === "number" ? data.bioScoreAvg : null;

      if (ndvi !== null && bioScore !== null && ndvi > 0.55 && bioScore < 2.5) {
        return [
          {
            ruleIds: ["sat-healthy", "bio-soil-critical"],
            sources: ["sentinel2", "observation"],
            resolution: "weighted",
            description:
              "El satélite muestra vigor superficial alto, pero los bioindicadores de campo alertan de estrés o compactación en suelo.",
          },
        ];
      }
      return [];
    },
    sourcesUsed: () => {
      const sources: string[] = [];
      if (hasSatellite) sources.push("sentinel2");
      if (hasFieldData) sources.push("observation");
      return sources.length > 0 ? sources : ["sentinel2"];
    },
  };
}

export interface UseTodayEngineReturn {
  output: IsolaEngineOutput;
  context: EngineContext;
  evidence: EngineEvidence;
  learningMeta: FieldLearningMeta;
}

export function useTodayEngine(
  externalObservations?: BioindicatorEntry[],
  activeFarm?: ActiveFarmMeta | null,
): UseTodayEngineReturn {
  const { latest, series } = useFincaSatellite(12);
  const { farm: farmFromHook } = useFarm();

  // TODO: cuando exista el cuaderno de campo (tabla DB + endpoint
  // /api/field-journal), recuperar el fetch para traer observaciones.
  // Por ahora, solo vienen por la prop `externalObservations`.
  const observations = useMemo<BioindicatorEntry[]>(() => {
    const raw = externalObservations ?? [];
    return [...raw].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );
  }, [externalObservations]);

  const resolvedFarm: ActiveFarmMeta | null = useMemo(() => {
    if (activeFarm) return activeFarm;
    if (!farmFromHook) return null;
    return { id: farmFromHook.id, name: farmFromHook.name };
  }, [activeFarm, farmFromHook]);

  const ndvi = latest.NDVI?.mean ?? null;
  const ndmi = latest.NDMI?.mean ?? null;
  const bsi = latest.BSI?.mean ?? null;

  const bioScoreAvg = useMemo(() => {
    if (observations.length === 0) return null;
    let weightedSum = 0;
    let totalWeight = 0;
    observations.forEach((obs, idx) => {
      const recencyWeight = 1 + (observations.length - idx) * 0.1;
      weightedSum += obs.score * recencyWeight;
      totalWeight += recencyWeight;
    });
    return totalWeight > 0 ? weightedSum / totalWeight : null;
  }, [observations]);

  const evidence = useMemo<EngineEvidence>(() => {
    const base = buildEngineEvidence({
      ndvi: { latest: latest.NDVI, series: series.NDVI ?? [] },
      ndmi: { latest: latest.NDMI, series: series.NDMI ?? [] },
      bsi: { latest: latest.BSI, series: series.BSI ?? [] },
    });

    return {
      ...base,
      observations: observations.map((obs) => ({
        observationId: obs.id,
        type: obs.indicator,
        severity: obs.score < 2.2 ? "high" : obs.score < 3.2 ? "medium" : "low",
        timestamp: obs.date,
      })),
    };
  }, [latest, series, observations]);

  const context = useMemo<EngineContext>(
    () => ({
      ...ENGINE_CONTEXT_DEFAULT,
      farmId: resolvedFarm?.id ?? "unconfigured",
      scopeId: resolvedFarm?.id ?? "unconfigured",
      scopeName: resolvedFarm?.name ?? "Sin parcela configurada",
      areaM2: resolvedFarm?.areaM2,
    }),
    [resolvedFarm],
  );

  const learningMeta = useMemo<FieldLearningMeta>(() => {
    const validatedCount = observations.filter(
      (o) => typeof o.validatedPrediction === "boolean",
    ).length;
    return {
      bioindicatorCount: observations.length,
      calibratedCycles:
        validatedCount > 0 ? validatedCount : observations.length,
      lastObservationAt: observations[0]?.date ?? null,
    };
  }, [observations]);

  const output = useMemo(() => {
    const calibratedRules = calibrateRulesWithFieldLearning(
      BASE_RULES,
      observations,
    );
    const hasSatellite = ndvi !== null || ndmi !== null || bsi !== null;
    const hasFieldData = bioScoreAvg !== null;
    const input: EngineInput = {
      data: {
        ndvi,
        ndmi,
        bsi,
        bioScoreAvg,
      } as unknown as Record<string, number | string | boolean | null>,
      context: {
        zoneId: context.scopeId,
        zoneName: context.scopeName,
      },
    };
    return decide(
      input,
      calibratedRules,
      createDualEngineAdapter(hasSatellite, hasFieldData),
    );
  }, [ndvi, ndmi, bsi, bioScoreAvg, observations, context]);

  return { output, context, evidence, learningMeta };
}
