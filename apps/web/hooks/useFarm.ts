// apps/web/hooks/useFarm.ts
"use client";

import useSWR from "swr";

export interface FarmInfo {
  id: string;
  name: string;
  ownerId: string;
  boundary: any;
  createdAt?: string;
  updatedAt?: string;
}

async function fetcher(url: string): Promise<FarmInfo[]> {
  const res = await fetch(url);
  if (res.status === 401) throw new Error("unauthorized");
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

/**
 * Devuelve:
 *   - farm:  la finca activa (la primera con boundary; o la primera).
 *   - farms: lista completa del usuario (owned + member).
 *
 * `farm` es lo que usan useTodayEngine/useRecommendations/Navbar.
 * `farms` es para la UI multi-farm (FarmsManager).
 */
export function useFarm() {
  const { data, error, isLoading, mutate } = useSWR<FarmInfo[]>(
    "/api/farm",
    fetcher,
    {
      revalidateOnFocus: false,
      dedupingInterval: 30_000,
    },
  );

  const farms = data ?? [];
  const activeFarm = farms.find((f) => f.boundary) ?? farms[0] ?? null;

  return {
    farm: activeFarm,
    farms,
    loading: isLoading,
    error: error?.message ?? null,
    refresh: mutate,
  };
}
