import type { CropObservation } from "@sikelia-soil/core";

export type BioindicatorCategory = "fungi" | "pest" | "weather" | "other";

export function createBioindicatorObservation(
  systemId: string,
  text: string,
  category: BioindicatorCategory,
  source: string,
  id: string,
  date = new Date().toISOString(),
): CropObservation {
  return {
    id,
    systemId,
    key: "bioindicator",
    text,
    level: "info",
    category,
    meta: { source, date },
  };
}
