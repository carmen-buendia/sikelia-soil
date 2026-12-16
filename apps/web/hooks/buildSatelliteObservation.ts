// apps/web/hooks/buildSatelliteObservation.ts
import type { CropObservation, CropSystem } from "@sicilia-soil/core";
import {
  ndviToStatus,
  trend,
  type SatelliteStatPoint,
} from "./useSatelliteStats";

/**
 * Construye una observación NDVI a partir de la Statistical API.
 * - `latest`: última escena disponible
 * - `previous`: escena anterior (para tendencia); puede ser null
 */
export function buildSatelliteObservation(
  system: CropSystem,
  latest: SatelliteStatPoint,
  previous: SatelliteStatPoint | null,
): CropObservation {
  const status = ndviToStatus(latest.mean);
  const t = trend(latest, previous);

  const level: CropObservation["level"] =
    status === "healthy"
      ? "success"
      : status === "attention"
        ? "info"
        : "warning";

  const trendPart = t
    ? t.direction === "up"
      ? ` ▲ ${t.delta.toFixed(2)}`
      : t.direction === "down"
        ? ` ▼ ${Math.abs(t.delta).toFixed(2)}`
        : ""
    : "";

  const sceneDate = latest.to.slice(0, 10);

  return {
    id: `${system.id}-ndvi`,
    systemId: system.id,
    key: "ndvi",
    text: `NDVI satelital ${latest.mean.toFixed(2)}${trendPart} — mín ${latest.min.toFixed(
      2,
    )}, máx ${latest.max.toFixed(2)} (${sceneDate})`,
    level,
    value: latest.mean,
    threshold: 0.5, // umbral "healthy"
    meta: {
      source: "Copernicus Sentinel-2",
      date: latest.to,
    },
  };
}
