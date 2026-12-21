// apps/web/hooks/useDashboardData.ts
"use client";

import { useMemo } from "react";
import type {
  CarbonSummary,
  DashboardData,
  DashboardKpi,
  ZoneData,
  ZoneStatus,
} from "@sikelia-soil/core";
import { useFincaSatellite } from "@/hooks/useFincaSatellite";

const FINCA_AREA_HA = 0.5; // pendiente: calcular con L.GeometryUtil.geodesicArea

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

// SHI satelital provisional (0-100), determinista y auditable.
// Sustituir por SHI de laboratorio cuando exista muestreo.
function satelliteSHI(
  ndvi: number | null,
  ndmi: number | null,
  bsi: number | null,
): number | null {
  const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
  const parts: { w: number; v: number }[] = [];
  if (ndvi != null) parts.push({ w: 0.55, v: clamp01(ndvi / 0.8) });
  if (ndmi != null) parts.push({ w: 0.3, v: clamp01((ndmi + 0.2) / 0.7) });
  if (bsi != null) parts.push({ w: 0.15, v: 1 - clamp01(bsi / 0.4) });
  const totalW = parts.reduce((s, p) => s + p.w, 0);
  if (totalW === 0) return null;
  const score = parts.reduce((s, p) => s + p.w * p.v, 0) / totalW;
  return Math.round(score * 100);
}

function statusFromNdvi(mean: number | null): ZoneStatus | "unknown" {
  if (mean == null) return "unknown";
  if (mean >= 0.5) return "healthy";
  if (mean >= 0.35) return "attention";
  return "alert";
}

export function useDashboardData() {
  const { loading, error, latest } = useFincaSatellite(12);
  const ndvi = latest.NDVI;
  const ndmi = latest.NDMI;
  const bsi = latest.BSI;

  const ndviMean = pointMean(ndvi);
  const ndmiMean = pointMean(ndmi);
  const bsiMean = pointMean(bsi);

  const shiSat = satelliteSHI(ndviMean, ndmiMean, bsiMean);

  const kpis: DashboardKpi[] = useMemo(
    () => [
      {
        id: "kpi-soil-health",
        value: shiSat != null ? `${shiSat}/100` : "—",
        icon: "leaf",
      },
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
    [shiSat, ndviMean],
  );

  const zones: ZoneData[] = useMemo(() => {
    if (!ndvi || ndviMean == null) return [];
    return [
      {
        id: "finca-assoro",
        name: "Finca Assoro",
        icon: "🌱",
        areaHa: FINCA_AREA_HA,
        soilHealth: shiSat,
        moisture: null,
        organicCarbon: null,
        mycorrhizae: null,
        status: statusFromNdvi(ndviMean),
        lastObservation: ndvi.to,
      },
    ];
  }, [ndvi, ndviMean, shiSat]);

  const carbon: CarbonSummary = useMemo(
    () => ({
      organicCarbonPercent: null,
      bulkDensity: null,
      depth: 30,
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
        activeAlerts: 0, // lo calcula el motor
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
