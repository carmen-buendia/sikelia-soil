// apps/web/hooks/useFincaSatellite.ts
"use client";

import { useMemo } from "react";
import { useMultiIndexStats } from "./useSatelliteStats";

export const FINCA_INDICES = ["NDVI", "NDMI", "BSI"] as const;

export function useFincaSatellite(monthsBack = 12) {
  const { from, to } = useMemo(() => {
    const now = new Date();
    // Redondea "to" a medianoche UTC para que todos los componentes
    // generen la misma clave de dedup (sin milisegundos distintos)
    const toDay = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
    );
    const fromDate = new Date(toDay);
    fromDate.setUTCMonth(fromDate.getUTCMonth() - monthsBack);
    return {
      from: fromDate.toISOString(),
      to: toDay.toISOString(),
    };
  }, [monthsBack]);

  const { data, loading, error, refetch } = useMultiIndexStats(from, to, [
    ...FINCA_INDICES,
  ]);

  const latestOf = (k: string) => data[k]?.at(-1) ?? null;
  const prevOf = (k: string) => data[k]?.at(-2) ?? null;

  return {
    from,
    to,
    loading,
    error,
    refetch,
    series: data,
    latest: {
      NDVI: latestOf("NDVI"),
      NDMI: latestOf("NDMI"),
      BSI: latestOf("BSI"),
    },
    previous: {
      NDVI: prevOf("NDVI"),
      NDMI: prevOf("NDMI"),
      BSI: prevOf("BSI"),
    },
  };
}
