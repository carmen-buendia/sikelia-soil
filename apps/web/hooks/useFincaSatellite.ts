// apps/web/hooks/useFincaSatellite.ts
"use client";

import { useMemo } from "react";
import { useMultiIndexStats } from "./useSatelliteStats";
import { SatelliteStatPoint } from "@sikelia-soil/core";

export const FINCA_INDICES = [
  "NDVI",
  "NDVI_GREEN",
  "NDMI",
  "BSI",
  "NDWI",
  "RED_EDGE_NDVI",
  "RE_NDWI",
  "NDI45",
] as const;

export type FincaIndex = (typeof FINCA_INDICES)[number];
export type LatestMap = Record<FincaIndex, SatelliteStatPoint | null>;

export function useFincaSatellite(monthsBack = 12) {
  //  redondeo a medianoche UTC
  // Sin esto, 2 componentes que monten con 1ms de diferencia generan
  // `from`/`to` con milisegundos distintos → claves distintas en el inflight
  // Map → dedup no funciona → 3 POSTs en lugar de 1.
  const { from, to } = useMemo(() => {
    const now = new Date();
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

  const latest = Object.fromEntries(
    FINCA_INDICES.map((k) => [k, data[k]?.at(-1) ?? null]),
  ) as LatestMap;

  const previous = Object.fromEntries(
    FINCA_INDICES.map((k) => [k, data[k]?.at(-2) ?? null]),
  ) as LatestMap;

  return { from, to, loading, error, refetch, series: data, latest, previous };
}
