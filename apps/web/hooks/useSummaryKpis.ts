// apps/web/hooks/useSummaryKpis.ts
"use client";

import { useMemo } from "react";
import type { LucideIcon } from "lucide-react";
import type { DashboardKpi } from "@sicilia-soil/core";
import { useDashboardData } from "@/hooks/useDashboardData";
import { useFincaSatellite } from "@/hooks/useFincaSatellite";
import {
  ndviToStatus,
  ndmiToStatus,
  bsiToStatus,
  trend,
  type NdviStatus,
  type SatelliteStatPoint,
} from "@/hooks/useSatelliteStats";
import {
  formatSceneDate,
  getIcon,
  getKpiLabels,
  type KpiLabel,
} from "@/lib/dashboard/kpiHelpers";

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

/**
 * Construye la fila de KPIs del Panel combinando:
 *  - SHI / humedad / carbono de useDashboardData (real o null)
 *  - NDVI / NDMI / BSI de Sentinel-2 (Copernicus)
 *
 * Cada KPI sale enriquecido con label, icono, subtexto, status y trend
 * para que el componente solo tenga que pintarlo.
 */
export function useSummaryKpis(): KpiDisplay[] {
  const { kpis: dashboardKpis } = useDashboardData();
  const { latest, previous, loading } = useFincaSatellite(12);

  return useMemo(() => {
    const satelliteMap: Record<string, SatelliteInfo> = {
      "kpi-ndvi": {
        latest: latest.NDVI,
        status: ndviToStatus(latest.NDVI?.mean),
        trend: trend(latest.NDVI, previous.NDVI),
      },
      "kpi-ndmi": {
        latest: latest.NDMI,
        status: ndmiToStatus(latest.NDMI?.mean),
        trend: trend(latest.NDMI, previous.NDMI),
      },
      "kpi-bsi": {
        latest: latest.BSI,
        status: bsiToStatus(latest.BSI?.mean),
        trend: trend(latest.BSI, previous.BSI),
      },
    };

    const byId = (id: string): DashboardKpi | undefined =>
      dashboardKpis.find((k) => k.id === id);

    const satelliteKpis: DashboardKpi[] = [
      {
        id: "kpi-ndvi",
        value: latest.NDVI ? latest.NDVI.mean.toFixed(2) : "—",
        icon: "leaf",
      },
      {
        id: "kpi-ndmi",
        value: latest.NDMI ? latest.NDMI.mean.toFixed(2) : "—",
        icon: "droplet",
      },
      {
        id: "kpi-bsi",
        value: latest.BSI ? latest.BSI.mean.toFixed(2) : "—",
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
      const labels = getKpiLabels(kpi.id);
      const icon = getIcon(kpi.icon);
      const isEmpty = kpi.value === "—";
      const satInfo = kpi.id ? satelliteMap[kpi.id] : undefined;
      const isSatellite = Boolean(satInfo);

      let subtext: string | undefined;
      if (satInfo?.latest) {
        subtext = `mín ${satInfo.latest.min.toFixed(2)} · máx ${satInfo.latest.max.toFixed(2)} · ${formatSceneDate(satInfo.latest.to)}`;
      } else if (isSatellite) {
        subtext = loading ? undefined : "sin escenas recientes";
      } else if (isEmpty) {
        subtext = "pendiente sensor / muestra";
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
  }, [dashboardKpis, latest, previous, loading]);
}
