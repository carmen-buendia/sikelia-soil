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

// Dedup a nivel de módulo: todos los componentes que pidan el mismo
// (from, to, indices) comparten una sola tanda de fetches.
const inflight = new Map<
  string,
  Promise<Record<string, SatelliteStatPoint[]>>
>();

function fetchMulti(
  from: string,
  to: string,
  indices: string[],
): Promise<Record<string, SatelliteStatPoint[]>> {
  const key = `${from}|${to}|${indices.join(",")}`;
  const existing = inflight.get(key);
  if (existing) return existing;

  const promise = (async () => {
    const settled = await Promise.allSettled(
      indices.map(async (index) => {
        const res = await fetch("/api/satellite-stats", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ from, to, index }),
        });
        if (!res.ok) {
          const body = await res.text();
          throw new Error(
            `${index}: HTTP ${res.status} — ${body.slice(0, 500)}`,
          );
        }
        const json = await res.json();
        return [index, sortSeries(json.series ?? [])] as const;
      }),
    );

    const data: Record<string, SatelliteStatPoint[]> = {};
    for (const r of settled) {
      if (r.status === "fulfilled") {
        data[r.value[0]] = r.value[1];
      } else {
        console.warn("[useMultiIndexStats] failed:", r.reason);
      }
    }
    return data;
  })();

  inflight.set(key, promise);
  promise.finally(() => {
    // Permite refetch después de 2 s
    setTimeout(() => inflight.delete(key), 2000);
  });

  return promise;
}

export function useSatelliteStats(
  from: string,
  to: string,
  index: string = "NDVI",
  autoFetch: boolean = true,
): SatelliteStatsState & { refetch: () => void } {
  const [state, setState] = useState<SatelliteStatsState>({
    series: [],
    latest: null,
    previous: null,
    loading: autoFetch,
    error: null,
  });

  const load = useCallback(async () => {
    await Promise.resolve();
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const res = await fetch("/api/satellite-stats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ from, to, index }),
      });
      if (!res.ok) {
        const body = await res.text();
        throw new Error(`HTTP ${res.status} — ${body.slice(0, 200)}`);
      }
      const json = await res.json();
      const series = sortSeries(json.series ?? []);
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
  }, [from, to, index]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (autoFetch) void load();
  }, [autoFetch, load]);

  return { ...state, refetch: load };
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
  const [tick, setTick] = useState(0);
  const indicesKey = indices.join(",");

  const [state, setState] = useState<{
    data: Record<string, SatelliteStatPoint[]>;
    loading: boolean;
    error: string | null;
  }>({ data: {}, loading: true, error: null });

  useEffect(() => {
    let cancelled = false;

    (async () => {
      await Promise.resolve();
      if (!cancelled) setState((s) => ({ ...s, loading: true, error: null }));

      try {
        const data = await fetchMulti(from, to, indices);
        if (!cancelled) {
          setState({ data, loading: false, error: null });
        }
      } catch (e) {
        if (!cancelled) {
          setState({ data: {}, loading: false, error: String(e) });
        }
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from, to, indicesKey, tick]);

  return {
    ...state,
    refetch: () => {
      const key = `${from}|${to}|${indicesKey}`;
      inflight.delete(key);
      setTick((t) => t + 1);
    },
  };
}
