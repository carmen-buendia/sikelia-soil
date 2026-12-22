// apps/web/hooks/useAllObservations.ts
"use client";

import { useMemo } from "react";
import type { SystemObservation } from "@sikelia-soil/core";
import { useCropSystemsContext } from "@/components/features/crops/CropSystemsProvider";
import { buildSystemObservations } from "./buildSystemObservations";

export function useAllObservations(): SystemObservation[] {
  const { systems } = useCropSystemsContext();

  return useMemo(
    () =>
      systems.flatMap((system) =>
        buildSystemObservations(system).map((o) => ({
        ...o,
        systemName: system.name,
        systemIcon: system.icon,
        template: system.template,
        })),
      ),
    [systems],
  );
}
