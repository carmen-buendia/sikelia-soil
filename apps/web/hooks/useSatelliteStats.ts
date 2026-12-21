// apps/web/hooks/useSatelliteStats.ts
"use client";

import { useCallback, useEffect, useState } from "react";
import { registerCacheInvalidator } from "@/lib/cache/clientCacheRegistry";
import {
  NdviStatus,
  SatelliteStatPoint,
  SatelliteStatsState,
} from "@sikelia-soil/core";

// Umbrales agronómicos → status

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

// Cache + dedup a nivel de módulo
// Se comparte entre todos los componentes que usen estos hooks.
// Se pierde al recargar la página (memoria de la pestaña).

const clientCache = new Map<string, Record<string, SatelliteStatPoint[]>>();
const inflight = new Map<
  string,
  Promise<Record<string, SatelliteStatPoint[]>>
>();

/** Limpia el cache. Llamar al guardar/borrar credenciales BYOK. */
export function invalidateStatsCache() {
  clientCache.clear();
  inflight.clear();
}
registerCacheInvalidator(invalidateStatsCache);

// fetchMulti — UNA sola request con todos los indices
// El endpoint `/api/satellite-stats` (versión multi-output) acepta:
//   body: { from, to, indices: ["NDVI","NDMI",...], refresh?: boolean }
//   resp: { series: { NDVI: [...], NDMI: [...], ... } }
//
// Antes se hacían N requests con { index } (single). Ahora 1 request con
// { indices } (array). El endpoint ejecuta un único evalscript multi-output
// sobre Sentinel Hub → 1 SH call en lugar de 3.

async function fetchMulti(
  from: string,
  to: string,
  indices: string[],
  forceRefresh = false,
): Promise<Record<string, SatelliteStatPoint[]>> {
  const key = `${from}|${to}|${indices.join(",")}`;

  // 1. Cache hit (excepto si se pide refresh manual)
  if (!forceRefresh && clientCache.has(key)) {
    return clientCache.get(key)!;
  }

  // 2. Dedup: si ya hay un fetch en curso para la misma key, devuelve esa promesa
  const existing = inflight.get(key);
  if (existing && !forceRefresh) return existing;

  // 3. Fetch real
  const promise = (async () => {
    const res = await fetch("/api/satellite-stats", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ from, to, indices, refresh: forceRefresh }),
    });

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(`HTTP ${res.status} — ${body.slice(0, 200)}`);
    }

    const json = await res.json();

    // Respuesta esperada (multi-output):
    //   { series: { NDVI: [...], NDMI: [...], BSI: [...], ... } }
    // Defensivo: si el endpoint devolviera algo raro, no explota.
    const rawSeries: Record<string, SatelliteStatPoint[]> =
      json && typeof json.series === "object" && !Array.isArray(json.series)
        ? (json.series as Record<string, SatelliteStatPoint[]>)
        : {};

    const out: Record<string, SatelliteStatPoint[]> = {};
    let hasAnyData = false;
    for (const idx of indices) {
      const arr = rawSeries[idx] ?? [];
      out[idx] = sortSeries(arr);
      if (arr.length > 0) hasAnyData = true;
    }

    // Solo cachea si hay datos (si todo está vacío, mejor reintentar)
    if (hasAnyData) {
      clientCache.set(key, out);
    }
    return out;
  })();

  inflight.set(key, promise);
  promise.finally(() => {
    inflight.delete(key);
  });

  return promise;
}

// useSatelliteStats — un solo índice (wrapper de fetchMulti([index]))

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

// useMultiIndexStats — varios índices en UNA request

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

    // Si hay cache y no es refresh manual → no fetchear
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
