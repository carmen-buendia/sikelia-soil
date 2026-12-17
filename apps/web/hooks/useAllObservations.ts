// apps/web/hooks/useAllObservations.ts
"use client";

import { useMemo } from "react";
import type { CropObservation } from "@sikelia-soil/core";
import { useCropSystemsContext } from "@/components/features/crops/CropSystemsProvider";
import { buildSystemObservations } from "./buildSystemObservations";
import { buildSatelliteObservation } from "./buildSatelliteObservation";
import { useSatelliteStats } from "./useSatelliteStats";

export interface SystemObservation extends CropObservation {
  systemName: string;
  systemIcon: string;
  template: string;
}

export function useAllObservations(): SystemObservation[] {
  const { systems } = useCropSystemsContext();

  // Fechas memoizadas para no re-disparar el fetch en cada render
  const { from, to } = useMemo(() => {
    const now = new Date();
    const fromDate = new Date(now);
    fromDate.setFullYear(fromDate.getFullYear() - 1);
    return { from: fromDate.toISOString(), to: now.toISOString() };
  }, []);

  const { latest, previous } = useSatelliteStats(from, to);

  return useMemo(() => {
    const now = new Date().toISOString();

    // 1. Observaciones por sistema (moisture, AMF, SHI, manuales)
    const systemObservations: SystemObservation[] = systems.flatMap((system) =>
      buildSystemObservations(system, now).map((o) => ({
        ...o,
        systemName: system.name,
        systemIcon: system.icon,
        template: system.template,
      })),
    );

    // 2. Observaciones satelitales (NDVI real, por sistema)
    const satelliteObservations: SystemObservation[] = latest
      ? systems.map((system) => ({
          ...buildSatelliteObservation(system, latest, previous),
          systemName: system.name,
          systemIcon: system.icon,
          template: system.template,
        }))
      : [];

    return [...systemObservations, ...satelliteObservations];
  }, [systems, latest, previous]);
}
