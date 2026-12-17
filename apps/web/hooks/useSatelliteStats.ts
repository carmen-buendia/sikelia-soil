// apps/web/hooks/useSatelliteStats.ts
"use client";

import { useCallback, useEffect, useState } from "react";

export interface SatelliteStatPoint {
  from: string;
  to: string;
  mean: number;
  min: number;
  max: number;
  stDev: number;
}

export type NdviStatus = "healthy" | "attention" | "alert";

export interface SatelliteStatsState {
  series: SatelliteStatPoint[];
  latest: SatelliteStatPoint | null;
  previous: SatelliteStatPoint | null;
  loading: boolean;
  error: string | null;
}

export function ndviToStatus(mean: number | null | undefined): NdviStatus {
  if (mean == null) return "attention";
  if (mean >= 0.5) return "healthy";
  if (mean >= 0.35) return "attention";
  return "alert";
}

export function ndmiToStatus(mean: number | null | undefined): NdviStatus {
  if (mean == null) return "attention";
  if (mean >= 0.12) return "healthy";
  if (mean >= 0.05) return "attention";
  return "alert";
}

export function bsiToStatus(mean: number | null | undefined): NdviStatus {
  if (mean == null) return "attention";
  if (mean <= 0.1) return "healthy";
  if (mean <= 0.25) return "attention";
  return "alert";
}

export function trend(
  latest: SatelliteStatPoint | null,
  previous: SatelliteStatPoint | null,
): { delta: number; direction: "up" | "down" | "flat" } | null {
  if (!latest || !previous) return null;
  const delta = latest.mean - previous.mean;
  if (Math.abs(delta) < 0.01) return { delta, direction: "flat" };
  return { delta, direction: delta > 0 ? "up" : "down" };
}

function sortSeries(series: SatelliteStatPoint[]): SatelliteStatPoint[] {
  return [...series].sort(
    (a, b) => new Date(a.to).getTime() - new Date(b.to).getTime(),
  );
}

const clientCache = new Map<string, Record<string, SatelliteStatPoint[]>>();
const inflight = new Map<
  string,
  Promise<Record<string, SatelliteStatPoint[]>>
>();

export function invalidateStatsCache() {
  clientCache.clear();
  inflight.clear();
}

function fetchMulti(
  from: string,
  to: string,
  indices: string[],
  forceRefresh = false,
): Promise<Record<string, SatelliteStatPoint[]>> {
  const key = `${from}|${to}|${indices.join(",")}`;

  if (!forceRefresh && clientCache.has(key)) {
    return Promise.resolve(clientCache.get(key)!);
  }

  const existing = inflight.get(key);
  if (existing && !forceRefresh) return existing;

  const promise = (async () => {
    const settled = await Promise.allSettled(
      indices.map(
        async (index): Promise<readonly [string, SatelliteStatPoint[]]> => {
          try {
            const res = await fetch("/api/satellite-stats", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ from, to, index, refresh: forceRefresh }),
            });
            if (!res.ok) {
              console.warn(`[useMultiIndexStats] ${index}: HTTP ${res.status}`);
              return [index, []];
            }
            const json = await res.json();
            return [index, sortSeries(json.series ?? [])];
          } catch (err) {
            console.warn(`[useMultiIndexStats] ${index} offline/error:`, err);
            return [index, []];
          }
        },
      ),
    );

    const data: Record<string, SatelliteStatPoint[]> = {};
    let hasAnyData = false;
    for (const r of settled) {
      if (r.status === "fulfilled") {
        data[r.value[0]] = r.value[1];
        if (r.value[1].length > 0) hasAnyData = true;
      }
    }

    if (hasAnyData) {
      clientCache.set(key, data);
    }
    return data;
  })();

  inflight.set(key, promise);
  promise.finally(() => {
    inflight.delete(key);
  });

  return promise;
}

export function useSatelliteStats(
  from: string,
  to: string,
  index: string = "NDVI",
  autoFetch: boolean = true,
): SatelliteStatsState & { refetch: () => void } {
  const [state, setState] = useState<SatelliteStatsState>(() => {
    const cached = clientCache.get(`${from}|${to}|${index}`)?.[index];
    return {
      series: cached ?? [],
      latest: cached?.at(-1) ?? null,
      previous: cached?.at(-2) ?? null,
      loading: autoFetch && !cached,
      error: null,
    };
  });

  const load = useCallback(
    async (forceRefresh = false) => {
      setState((s) => ({ ...s, loading: true, error: null }));
      try {
        const data = await fetchMulti(from, to, [index], forceRefresh);
        const series = data[index] ?? [];
        setState({
          series,
          latest: series.at(-1) ?? null,
          previous: series.at(-2) ?? null,
          loading: false,
          error: null,
        });
      } catch (e) {
        setState({
          series: [],
          latest: null,
          previous: null,
          loading: false,
          error: e instanceof Error ? e.message : String(e),
        });
      }
    },
    [from, to, index],
  );

  useEffect(() => {
    if (!autoFetch) return;
    if (clientCache.has(`${from}|${to}|${index}`)) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load(false);
  }, [autoFetch, from, to, index, load]);

  return { ...state, refetch: () => void load(true) };
}

export function useMultiIndexStats(
  from: string,
  to: string,
  indices: string[] = ["NDVI", "NDMI", "BSI"],
): {
  data: Record<string, SatelliteStatPoint[]>;
  loading: boolean;
  error: string | null;
  refetch: () => void;
} {
  const [refreshTick, setRefreshTick] = useState(0);
  const indicesKey = indices.join(",");

  const [state, setState] = useState<{
    data: Record<string, SatelliteStatPoint[]>;
    loading: boolean;
    error: string | null;
  }>(() => {
    const key = `${from}|${to}|${indicesKey}`;
    const cached = clientCache.get(key);
    return {
      data: cached ?? {},
      loading: !cached,
      error: null,
    };
  });

  useEffect(() => {
    let cancelled = false;
    const key = `${from}|${to}|${indicesKey}`;
    const isManualRefresh = refreshTick > 0;

    if (!isManualRefresh && clientCache.has(key)) {
      return;
    }

    fetchMulti(from, to, indices, isManualRefresh)
      .then((data) => {
        if (!cancelled) {
          setState({ data, loading: false, error: null });
        }
      })
      .catch((e) => {
        if (!cancelled) {
          setState({ data: {}, loading: false, error: String(e) });
        }
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from, to, indicesKey, refreshTick]);

  return {
    ...state,
    refetch: () => {
      setState((s) => ({ ...s, loading: true, error: null }));
      setRefreshTick((t) => t + 1);
    },
  };
}
