// apps/web/hooks/buildSystemObservations.ts
import type { CropSystem, CropObservation } from "@sikelia-soil/core";

export function buildSystemObservations(system: CropSystem): CropObservation[] {
  return system.observations ?? [];
}
