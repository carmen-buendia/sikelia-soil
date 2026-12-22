// apps/web/hooks/useTodayEngine.ts
"use client";

import { useMemo } from "react";
import {
  ENGINE_CONTEXT_DEFAULT,
  type EngineContext,
  type EngineEvidence,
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
import { useTranslations } from "@/i18n/LocaleProvider";
import type { FieldLearningMeta } from "@/types/engine.types";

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

const BASE_RULES: Omit<EngineRule, "label">[] = [
  {
    id: "sat-water-stress",
    conditions: [{ field: "ndmi", operator: "lessThan", value: 0.05 }],
    votesFor: "red",
    baseConfidence: 0.85,
    criteria: ["water"],
    version: 1,
    active: true,
  },
  {
    id: "sat-water-attention",
    conditions: [{ field: "ndmi", operator: "lessThan", value: 0.12 }],
    votesFor: "yellow",
    baseConfidence: 0.75,
    criteria: ["water"],
    version: 1,
    active: true,
  },
  {
    id: "sat-soil-erosion",
    conditions: [{ field: "bsi", operator: "greaterThan", value: 0.25 }],
    votesFor: "yellow",
    baseConfidence: 0.8,
    criteria: ["soil"],
    version: 1,
    active: true,
  },
  {
    id: "sat-vigor-low",
    conditions: [{ field: "ndvi", operator: "lessThan", value: 0.35 }],
    votesFor: "yellow",
    baseConfidence: 0.85,
    criteria: ["soil"],
    version: 1,
    active: true,
  },
  {
    id: "sat-healthy",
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
    conditions: [{ field: "bioScoreAvg", operator: "lessThan", value: 2.2 }],
    votesFor: "red",
    baseConfidence: 0.92,
    criteria: ["soil"],
    version: 1,
    active: true,
  },
  {
    id: "bio-soil-attention",
    conditions: [{ field: "bioScoreAvg", operator: "lessThan", value: 3.2 }],
    votesFor: "yellow",
    baseConfidence: 0.84,
    criteria: ["soil"],
    version: 1,
    active: true,
  },
  {
    id: "bio-soil-healthy",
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
  conflictDescription: string,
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
            description: conflictDescription,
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
  const translations = useTranslations().systemStatus;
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
      scopeName: resolvedFarm?.name ?? translations.unconfiguredFarm,
      areaM2: resolvedFarm?.areaM2,
    }),
    [resolvedFarm, translations.unconfiguredFarm],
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
    const localizedRules = BASE_RULES.map((rule) => ({
      ...rule,
      label:
        translations.rules.labels[
          rule.id as keyof typeof translations.rules.labels
        ] ?? rule.id,
    }));
    const calibratedRules = calibrateRulesWithFieldLearning(
      localizedRules,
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
      createDualEngineAdapter(
        hasSatellite,
        hasFieldData,
        translations.rules.conflictDescription,
      ),
    );
  }, [ndvi, ndmi, bsi, bioScoreAvg, observations, context, translations]);

  return { output, context, evidence, learningMeta };
}
