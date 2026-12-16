// apps/web/lib/dashboard/kpiHelpers.ts
import { Leaf, type LucideIcon } from "lucide-react";
import { DASHBOARD_ICONS } from "@/config/icon-map";
import { getLocale } from "@sicilia-soil/core";

const kpisContent = getLocale("es").kpis;

export type KpiLabel = { label?: string; subtext?: string; help?: string };

/**
 * Fallbacks para KPIs satelitales que pueden no existir aún en
 * packages/core/src/content/locales/es/kpis.ts.
 * TODO: mover a locale cuando se estabilicen.
 */
export const KPI_FALLBACK: Record<string, KpiLabel> = {
  "kpi-ndvi": {
    label: "NDVI",
    subtext: "vigor satelital",
    help: "Índice de vegetación medio de la finca en la última escena Sentinel-2 sin nubes. Verde alto = cultivo sano; marrón = suelo desnudo o estrés.",
  },
  "kpi-ndmi": {
    label: "NDMI",
    subtext: "humedad vegetal",
    help: "Normalized Difference Moisture Index. Contenido de agua en la vegetación. Valores altos = más humedad; < 0,05 = posible estrés hídrico.",
  },
  "kpi-bsi": {
    label: "BSI",
    subtext: "suelo desnudo",
    help: "Bare Soil Index. Valores altos indican más suelo sin cobertura (erosión, degradación). Complemento inverso de la cobertura vegetal.",
  },
};

const kpiLabelMap: Record<string, KpiLabel> = kpisContent as unknown as Record<
  string,
  KpiLabel
>;

export function getKpiLabels(id: string | undefined): KpiLabel {
  if (!id) return {};
  return kpiLabelMap[id] ?? KPI_FALLBACK[id] ?? { label: id };
}

const iconMap: Record<string, LucideIcon> =
  DASHBOARD_ICONS as unknown as Record<string, LucideIcon>;

export function getIcon(name: string | undefined): LucideIcon {
  if (!name) return Leaf;
  return iconMap[name] ?? Leaf;
}

export function formatSceneDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "short",
    });
  } catch {
    return iso.slice(0, 10);
  }
}
