// apps/web/hooks/useCopernicusStatus.ts
"use client";

import useSWR from "swr";
import type {
  CopernicusCredentialsResponse,
  CopernicusStatus,
} from "@sikelia-soil/core";

export type { CopernicusStatus };

async function fetcher(url: string) {
  const res = await fetch(url);
  if (res.status === 401) throw new Error("unauthorized");
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export function useCopernicusStatus(userId?: string | null) {
  // Incluir userId en la clave evita mezclar estados de Copernicus al cambiar de cuenta
  const swrKey =
    userId === null
      ? null
      : ["/api/user/copernicus-credentials", userId ?? "current"];

  const { data, error, isLoading, mutate } =
    useSWR<CopernicusCredentialsResponse | null>(
      swrKey,
      ([url]) => fetcher(url),
      {
        revalidateOnFocus: false,
        dedupingInterval: 30_000,
      },
    );

  let status: CopernicusStatus;
  if (isLoading) status = { kind: "loading" };
  else if (error) status = { kind: "none" };
  else if (data && (data.configured === true || data.secretSet === true)) {
    status = {
      kind: "configured",
      instanceId: data.instanceId,
      clientId: data.clientId,
      updatedAt: data.updatedAt,
    };
  } else status = { kind: "none" };

  return { status, error, refresh: mutate };
}
