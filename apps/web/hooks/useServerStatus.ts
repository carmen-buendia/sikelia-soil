// apps/web/hooks/useServerStatus.ts
"use client";

import { useEffect, useState } from "react";

export type ConnectionStatus = "checking" | "online" | "offline";

export interface SystemStatus {
  sensors: ConnectionStatus;
  satellite: ConnectionStatus;
}

const SENSORS_ENDPOINT = process.env.NEXT_PUBLIC_SENSORS_URL;
const TIMEOUT_MS = 5000;

// Caché de sesión para no repetir la comprobación al navegar entre páginas
let cachedSatelliteStatus: ConnectionStatus | null = null;

export function useServerStatus(): SystemStatus {
  const [sensors, setSensors] = useState<ConnectionStatus>(
    SENSORS_ENDPOINT ? "checking" : "offline",
  );
  const [satellite, setSatellite] = useState<ConnectionStatus>(
    cachedSatelliteStatus ?? "checking",
  );

  // 1. Comprueba sensores solo si hay un nodo local configurado
  useEffect(() => {
    if (!SENSORS_ENDPOINT) return;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

    fetch(SENSORS_ENDPOINT, { signal: controller.signal })
      .then((res) => setSensors(res.ok ? "online" : "offline"))
      .catch(() => setSensors("offline"))
      .finally(() => clearTimeout(timeoutId));

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, []);

  // 2. Comprueba que la configuración satelital local esté lista (0 PU gastados)
  useEffect(() => {
    if (cachedSatelliteStatus) return;

    fetch("/api/farm/boundary")
      .then((res) => {
        const next: ConnectionStatus = res.ok ? "online" : "offline";
        cachedSatelliteStatus = next;
        setSatellite(next);
      })
      .catch(() => {
        cachedSatelliteStatus = "offline";
        setSatellite("offline");
      });
  }, []);

  return { sensors, satellite };
}
