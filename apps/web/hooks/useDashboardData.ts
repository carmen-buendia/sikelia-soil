// apps/web/hooks/useDashboardData.ts
"use client";

import { useMemo } from "react";
import type {
  CarbonSummary,
  DashboardData,
  DashboardKpi,
} from "@sikelia-soil/core";
import { useFincaSatellite } from "@/hooks/useFincaSatellite";

/** Coacciona a número: number, string numérico, o array de un elemento. */
function asNumber(v: unknown): number | null {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string") {
    const n = parseFloat(v);
    return Number.isFinite(n) ? n : null;
  }
  if (Array.isArray(v) && v.length > 0) return asNumber(v[0]);
  return null;
}

/** Toma el valor numérico de un punto de serie, sea cual sea su forma. */
function pointMean(p: unknown): number | null {
  if (!p || typeof p !== "object") return null;
  return asNumber((p as { mean?: unknown }).mean);
}

export function useDashboardData() {
  const { loading, error, latest } = useFincaSatellite(12);
  const ndviMean = pointMean(latest.NDVI);

  const kpis: DashboardKpi[] = useMemo(
    () => [
      {
        id: "kpi-ndvi",
        value: ndviMean != null ? ndviMean.toFixed(2) : "—",
        icon: "leaf",
      },
      { id: "kpi-soil-moisture", value: "—", icon: "droplet" },
      { id: "kpi-organic-carbon", value: "—", icon: "leaf" },
      { id: "kpi-co2", value: "—", icon: "trees" },
      { id: "kpi-mycorrhiza", value: "—", icon: "activity" },
    ],
    [ndviMean],
  );

  const zones = useMemo<DashboardData["zones"]>(() => [], []);

  const carbon: CarbonSummary = useMemo(
    () => ({
      organicCarbonPercent: null,
      bulkDensity: null,
      depth: null,
      co2Sequestration: null,
    }),
    [],
  );

  const data: DashboardData | null = useMemo(() => {
    if (loading) return null;
    return {
      stats: {
        avgHumidity: null,
        avgTemperature: null,
        avgLight: null,
        activeAlerts: null,
      },
      zones,
    };
  }, [loading, zones]);

  return {
    data,
    isLoading: loading,
    error,
    zones,
    kpis,
    carbon,
  };
}
