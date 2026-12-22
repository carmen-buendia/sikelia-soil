// apps/web/hooks/useSummaryKpis.ts
"use client";

import { useMemo } from "react";
import type { LucideIcon } from "lucide-react";
import type {
  DashboardKpi,
  NdviStatus,
  SatelliteStatPoint,
} from "@sikelia-soil/core";
import { useDashboardData } from "@/hooks/useDashboardData";
import { useFincaSatellite } from "@/hooks/useFincaSatellite";
import {
  ndviToStatus,
  ndmiToStatus,
  bsiToStatus,
  trend,
} from "@/hooks/useSatelliteStats";
import {
  formatSceneDate,
  getIcon,
  getKpiLabels,
  KpiLabel,
} from "@/lib/dashboard/kpiHelpers";
import { useLocale, useTranslations } from "@/i18n/LocaleProvider";

type TrendResult = { delta: number; direction: "up" | "down" | "flat" } | null;

export interface KpiDisplay {
  kpi: DashboardKpi;
  labels: KpiLabel;
  icon: LucideIcon;
  isSatellite: boolean;
  isEmpty: boolean;
  status?: NdviStatus;
  trend?: TrendResult;
  subtext?: string;
  loading?: boolean;
}

interface SatelliteInfo {
  latest: SatelliteStatPoint | null;
  status: NdviStatus;
  trend: TrendResult;
}

/** Coacciona a número: number, string numérico o array de 1 elemento. */
function toNum(v: unknown): number | null {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string") {
    const n = parseFloat(v);
    return Number.isFinite(n) ? n : null;
  }
  if (Array.isArray(v) && v.length > 0) return toNum(v[0]);
  return null;
}

/** Normalize statistics without inventing fields the service did not return. */
function normalizePoint(p: unknown): SatelliteStatPoint | null {
  if (!p || typeof p !== "object") return null;
  const src = p as Record<string, unknown>;
  const mean = toNum(src.mean);
  if (mean == null) return null;
  return {
    from: typeof src.from === "string" ? src.from : "",
    to: typeof src.to === "string" ? src.to : "",
    mean,
    min: toNum(src.min) ?? undefined,
    max: toNum(src.max) ?? undefined,
    stDev: toNum(src.stDev) ?? undefined,
  };
}

/**
 * Construye la fila de KPIs del Panel combinando:
 *  - SHI / humedad / carbono de useDashboardData (real o null)
 *  - NDVI / NDMI / BSI de Sentinel-2 (Copernicus)
 */
export function useSummaryKpis(): KpiDisplay[] {
  const language = useLocale();
  const translations = useTranslations();
  const { kpis: dashboardKpis } = useDashboardData();
  const { latest, previous, loading } = useFincaSatellite(12);

  return useMemo(() => {
    // Normalizamos una vez por render — todo lo de abajo consume ya números
    const ndviPoint = normalizePoint(latest.NDVI);
    const ndmiPoint = normalizePoint(latest.NDMI);
    const bsiPoint = normalizePoint(latest.BSI);

    const prevNdvi = normalizePoint(previous.NDVI);
    const prevNdmi = normalizePoint(previous.NDMI);
    const prevBsi = normalizePoint(previous.BSI);

    const satelliteMap: Record<string, SatelliteInfo> = {
      "kpi-ndvi": {
        latest: ndviPoint,
        status: ndviToStatus(ndviPoint?.mean),
        trend: trend(ndviPoint, prevNdvi),
      },
      "kpi-ndmi": {
        latest: ndmiPoint,
        status: ndmiToStatus(ndmiPoint?.mean),
        trend: trend(ndmiPoint, prevNdmi),
      },
      "kpi-bsi": {
        latest: bsiPoint,
        status: bsiToStatus(bsiPoint?.mean),
        trend: trend(bsiPoint, prevBsi),
      },
    };

    const byId = (id: string): DashboardKpi | undefined =>
      dashboardKpis.find((k) => k.id === id);

    const satelliteKpis: DashboardKpi[] = [
      {
        id: "kpi-ndvi",
        value: ndviPoint ? ndviPoint.mean.toFixed(2) : "—",
        icon: "leaf",
      },
      {
        id: "kpi-ndmi",
        value: ndmiPoint ? ndmiPoint.mean.toFixed(2) : "—",
        icon: "droplet",
      },
      {
        id: "kpi-bsi",
        value: bsiPoint ? bsiPoint.mean.toFixed(2) : "—",
        icon: "leaf",
      },
    ];

    const rawKpis: DashboardKpi[] = [
      byId("kpi-soil-health") ?? {
        id: "kpi-soil-health",
        value: "—",
        icon: "leaf",
      },
      ...satelliteKpis,
      byId("kpi-soil-moisture") ?? {
        id: "kpi-soil-moisture",
        value: "—",
        icon: "droplet",
      },
      byId("kpi-organic-carbon") ?? {
        id: "kpi-organic-carbon",
        value: "—",
        icon: "leaf",
      },
    ];

    return rawKpis.map<KpiDisplay>((kpi) => {
      const labels = getKpiLabels(kpi.id, language);
      const icon = getIcon(kpi.icon);
      const isEmpty = kpi.value === "—";
      const satInfo = kpi.id ? satelliteMap[kpi.id] : undefined;
      const isSatellite = Boolean(satInfo);

      let subtext: string | undefined;
      if (satInfo?.latest) {
        const stats = [
          satInfo.latest.min != null
            ? `min ${satInfo.latest.min.toFixed(2)}`
            : null,
          satInfo.latest.max != null
            ? `max ${satInfo.latest.max.toFixed(2)}`
            : null,
          satInfo.latest.to
            ? formatSceneDate(satInfo.latest.to, language)
            : null,
        ].filter(Boolean);
        subtext = stats.join(" · ") || undefined;
      } else if (isSatellite) {
        subtext = loading
          ? undefined
          : translations.ui.states.noScenes;
      } else if (isEmpty) {
        subtext = translations.ui.states.pendingSensorSample;
      } else {
        subtext = labels.subtext;
      }

      return {
        kpi,
        labels,
        icon,
        isSatellite,
        isEmpty,
        status: satInfo?.status,
        trend: satInfo?.trend ?? null,
        subtext,
        loading: isSatellite ? loading : undefined,
      };
    });
  }, [
    dashboardKpis,
    latest,
    previous,
    loading,
    language,
    translations.ui.states.noScenes,
    translations.ui.states.pendingSensorSample,
  ]);
}
