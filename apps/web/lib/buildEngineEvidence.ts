// apps/web/lib/buildEngineEvidence.ts
import type { EngineEvidence, EOEvidence } from "@sikelia-soil/core";
import type { SatelliteStatPoint } from "@/hooks/useSatelliteStats";

interface IndexInput {
  latest: SatelliteStatPoint | null;
  series: SatelliteStatPoint[];
}

/**
 * Construye la evidencia del motor de reglas a partir de las series
 * satelitales reales de Copernicus Sentinel-2.
 *
 * Reglas de honestidad:
 * - Solo se añaden índices con dato (si no hay `latest`, no se empuja nada).
 * - `validPixelPercent` se omite (la Statistical API no lo devuelve).
 * - `weather` se omite mientras no integremos Open-Meteo.
 * - `sensors`, `kpis`, `observations` van como arrays vacíos hasta que
 *   existan sensores IoT, muestras de laboratorio o CRUD de campo.
 */
export function buildEngineEvidence(params: {
  ndvi?: IndexInput;
  ndmi?: IndexInput;
  bsi?: IndexInput;
}): EngineEvidence {
  const eoIndices: EOEvidence[] = [];

  const push = (
    indexType: EOEvidence["indexType"],
    input?: IndexInput,
  ): void => {
    if (!input?.latest) return;
    eoIndices.push({
      indexType,
      value: input.latest.mean,
      timestamp: input.latest.to,
      source: "sentinel2",
    });
  };

  push("NDVI", params.ndvi);
  push("NDMI", params.ndmi);
  push("BSI", params.bsi);

  const ndvi7d = params.ndvi?.series.slice(-7).map((p) => p.mean) ?? [];

  return {
    eoIndices,
    sensors: [],
    kpis: [],
    observations: [],
    ...(ndvi7d.length > 0 ? { history: { ndvi7d } } : {}),
  };
}
